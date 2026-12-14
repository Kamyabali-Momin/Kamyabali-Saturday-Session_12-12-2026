import React, { useState } from 'react';
import { BarChart3, Bell, Bot, GitBranch } from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { AIBadge, AlertBanner, Button, KpiCard, StatusBadge } from '../../components/ui/Primitives';

export const WorkflowAnalyticsScreen: React.FC = () => {
  const { logAudit, notify } = useHrms();
  const [mcpProposal, setMcpProposal] = useState<string | null>(null);
  const [smtpHost, setSmtpHost] = useState('smtp.kombee.io');
  const [cohortSize, setCohortSize] = useState(4);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[var(--text)]">Workflows, Notifications, Analytics &amp; MCP (Modules P &amp; R–S)</h1>
        <p className="text-[13px] text-[var(--text-muted)]">
          13 FRs · Unified Approval Engine, Automation Builder, SMTP/Push/WhatsApp, People Dashboards, Custom Reports &amp; MCP
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <KpiCard label="Approval Engine (FR-183)" value="Unified" sub="No self-approval · Deep-link only" />
        <KpiCard label="Headcount (FR-178)" value="248" sub="Active across India & UAE" />
        <KpiCard label="Report Cohort Floor" value="≥ 5" sub="Small groups suppressed" />
        <KpiCard label="MCP Server (FR-179)" value="Proposal-First" sub="No write without confirmation" tone="ai" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Module P */}
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold">
            <GitBranch className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            FR-183 / FR-196 Approvals, Automations &amp; SMTP (FR-1104)
          </h2>
          <div className="rounded-[8px] border border-[var(--border)] p-3 text-[13px]">
            <div className="font-semibold">Rule: On Offer Accepted → Schedule Pre-Joining Sequence</div>
            <div className="text-[12px] text-[var(--text-muted)]">Loop-depth limit: 5 · Quiet hours &amp; STOP opt-out honoured (FR-190/180)</div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Bell className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} />
            <input
              type="text"
              value={smtpHost}
              onChange={(e) => setSmtpHost(e.target.value)}
              className="min-h-[38px] flex-1 rounded-[8px] border border-[var(--border-control)] px-3 text-[13px]"
            />
            <Button
              size="sm"
              onClick={() => {
                logAudit('P Workflow', 'Tested Outbound SMTP Server', smtpHost);
                notify(`Test email sent via ${smtpHost} (FR-1104).`, 'success');
              }}
            >
              Test SMTP
            </Button>
          </div>
        </div>

        {/* Module R-S */}
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold">
            <BarChart3 className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            FR-178 / FR-184 People Analytics &amp; Privacy Floor
          </h2>
          <div className="flex items-center gap-3 text-[13px]">
            <label className="text-[var(--text-muted)]">Department Cohort Size:</label>
            <input
              type="number"
              value={cohortSize}
              onChange={(e) => setCohortSize(Number(e.target.value))}
              className="min-h-[36px] w-20 rounded-[8px] border border-[var(--border-control)] px-2 tabular-nums"
            />
            {cohortSize < 5 ? (
              <StatusBadge label="Suppressed (<5 Floor)" tone="warning" />
            ) : (
              <StatusBadge label="Visible (14.2% Attrition)" tone="success" />
            )}
          </div>
          <div className="border-t border-[var(--border)] pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[14px] font-semibold">
                <Bot className="h-4 w-4 text-[var(--ai-accent)]" strokeWidth={1.75} />
                FR-179 MCP Tool Call Console
              </span>
              <AIBadge label="Proposal → Confirmation" />
            </div>
            <Button size="sm" variant="ai" onClick={() => setMcpProposal('Propose draft OKR for Aarav Mehta (no DB write yet)')}>
              Simulate MCP Write Proposal
            </Button>
            {mcpProposal && (
              <AlertBanner
                tone="ai"
                title="Confirmation Token Required (FR-179)"
                message={`${mcpProposal}. Row count unchanged until user confirms.`}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
