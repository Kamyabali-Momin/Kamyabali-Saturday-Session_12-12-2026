import React, { useState } from 'react';
import { Bot, ShieldAlert, Sparkles } from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { AIBadge, AlertBanner, Button, KpiCard, StatusBadge } from '../../components/ui/Primitives';

export const AiIntelligenceScreen: React.FC = () => {
  const { role, logAudit, notify } = useHrms();
  const [query, setQuery] = useState('What is our InfoSec policy version and my remaining leave?');
  const [answer, setAnswer] = useState<string | null>(null);

  const isHr = role === 'HR Manager' || role === 'Tenant Admin';

  const handleAsk = () => {
    if (!query.trim()) return;
    setAnswer(
      'Citation [InfoSec Policy v3.2 §4.1]: All employees must acknowledge v3.2 before gated self-service. Your scoped Privilege Leave balance is 14.5 days.'
    );
    logAudit('Q AI Workspace', 'Executed Scoped Policy Q&A', query);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text)]">AI Workforce Intelligence (Module Q)</h1>
          <p className="text-[13px] text-[var(--text-muted)]">
            12 FRs · Data-Readiness Waves, Conversational Workspace with Citations, HR-Only Attrition Risk &amp; Universal Attribution
          </p>
        </div>
        <AIBadge label="FR-096 Attribution & Safety Active" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <KpiCard label="Data Readiness (FR-067)" value="Wave 2 Active" sub="12+ months operational data" tone="ai" />
        <KpiCard label="Policy Q&A (FR-069)" value="Citation-Only" sub="Refuses when no policy exists" tone="ai" />
        <KpiCard label="Attrition Risk (FR-078)" value={isHr ? '3 Elevated' : 'Restricted'} sub="HR-Only · Never shown to Managers" tone="ai" />
        <KpiCard label="Log Purge (BR-174)" value="30 Days" sub="PII redacted before egress" tone="ai" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold">
            <Bot className="h-4 w-4 text-[var(--ai-accent)]" strokeWidth={1.75} />
            FR-068 / FR-069 Ask Sqalible AI (Role-Scoped)
          </h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-h-[40px] flex-1 rounded-[8px] border border-[var(--border-control)] px-3 text-[13px]"
            />
            <Button variant="ai" onClick={handleAsk}>
              <Sparkles className="h-4 w-4" strokeWidth={1.75} />
              Ask AI
            </Button>
          </div>
          {answer && <AlertBanner tone="ai" title="Sqalible AI Response (Verified Citation)" message={answer} />}
        </div>

        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold">
            <ShieldAlert className="h-4 w-4 text-[var(--ai-accent)]" strokeWidth={1.75} />
            FR-078 Attrition Risk &amp; FR-080 Workforce Forecast
          </h2>
          {!isHr ? (
            <AlertBanner
              tone="danger"
              title="HR-Only Boundary Enforced (BR-137 / FR-078)"
              message="Reporting Managers and Employees cannot view individual attrition or flight-risk scores."
            />
          ) : (
            <div className="space-y-2 text-[13px]">
              <div className="flex items-center justify-between rounded-[8px] border border-[var(--border)] p-3">
                <span>Engineering L4–L5 Retention Watch</span>
                <StatusBadge label="Medium Risk (Advisory)" tone="warning" />
              </div>
              <div className="flex items-center justify-between rounded-[8px] border border-[var(--border)] p-3">
                <span>Q1 2027 Hiring Demand Forecast (FR-080)</span>
                <StatusBadge label="+6 Engineers Projected" tone="ai" />
              </div>
              <Button size="sm" variant="secondary" onClick={() => notify('Human review logged; no automated HR action taken.', 'info')}>
                Acknowledge Advisory Insight
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
