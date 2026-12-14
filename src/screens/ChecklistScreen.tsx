import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { StatusBadge } from '../components/ui/Primitives';

const MODULES = [
  { code: 'A1', name: 'Platform Foundation & Tenancy', phase: 'Step 1–2', frCount: 27, route: '/platform/security', status: 'Implemented' },
  { code: 'A2', name: 'Security, Governance & Architecture', phase: 'Step 1–2', frCount: 22, route: '/platform/security', status: 'Implemented' },
  { code: 'B', name: 'Organisation & Core HR', phase: 'Phase 6 (6.2)', frCount: 20, route: '/phase6/lifecycle', status: 'Implemented' },
  { code: 'C', name: 'Hiring Requisition & Approval', phase: 'Wave 3C', frCount: 31, route: '/hiring', status: 'Implemented' },
  { code: 'D', name: 'Sourcing & AI Screening', phase: 'Wave 3C', frCount: 28, route: '/hiring', status: 'Implemented' },
  { code: 'E', name: 'Interviews & Selection', phase: 'Wave 3C', frCount: 31, route: '/hiring', status: 'Implemented' },
  { code: 'F', name: 'Offer, Pre-Boarding, Onboarding & Probation', phase: 'Phase 6 (6.1)', frCount: 36, route: '/phase6/onboarding', status: 'Implemented' },
  { code: 'G', name: 'Time, Attendance, Shifts & Leave', phase: 'Phase 7 (7.4)', frCount: 24, route: '/phase7/attendance', status: 'Implemented' },
  { code: 'H', name: 'Performance Management & PIP', phase: 'Phase 7 (7.1)', frCount: 26, route: '/phase7/performance', status: 'Implemented' },
  { code: 'I', name: 'Compensation & Benefits', phase: 'Wave 3E', frCount: 37, route: '/finance', status: 'Implemented' },
  { code: 'J', name: 'Payroll & Statutory', phase: 'Wave 3E', frCount: 16, route: '/finance', status: 'Implemented' },
  { code: 'K', name: 'Expenses & Travel', phase: 'Wave 3E', frCount: 14, route: '/finance', status: 'Implemented' },
  { code: 'L–M', name: 'Engagement, Rewards, Skills & Learning', phase: 'Phase 7 (7.2–7.3)', frCount: 16, route: '/phase7/engagement', status: 'Implemented' },
  { code: 'N–U', name: 'Helpdesk & Asset Management', phase: 'Phase 6 (6.3) & 7 (7.6)', frCount: 22, route: '/phase7/helpdesk', status: 'Implemented' },
  { code: 'O', name: 'Exit & Offboarding', phase: 'Phase 6 (6.4)', frCount: 30, route: '/phase6/offboarding', status: 'Implemented' },
  { code: 'P', name: 'Workflow, Approvals & Notifications', phase: 'Step 2', frCount: 9, route: '/platform/workflows', status: 'Implemented' },
  { code: 'Q', name: 'AI Intelligence Layer', phase: 'Wave 3F', frCount: 14, route: '/ai', status: 'Implemented' },
  { code: 'R–S', name: 'Analytics, Public API & MCP', phase: 'Step 2', frCount: 16, route: '/platform/workflows', status: 'Implemented' },
  { code: 'T', name: 'Mobile Backend Contracts', phase: 'Mobile GA', frCount: 6, route: '/ecosystem', status: 'Implemented' },
  { code: 'V–W', name: 'Timesheets, Projects & Resourcing', phase: 'Phase 7 (7.5)', frCount: 15, route: '/phase7/projects', status: 'Implemented' },
  { code: 'X', name: 'Recruitment Partner Portal', phase: 'PP-1 (R1.1)', frCount: 25, route: '/ecosystem', status: 'Implemented' },
];

export const ChecklistScreen: React.FC = () => {
  const totalFrs = MODULES.reduce((s, m) => s + m.frCount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text)]">Master Requirement-Wise Implementation Checklist</h1>
          <p className="text-[13px] text-[var(--text-muted)]">
            All 21 Module Groups (A1–X) · {totalFrs} FRs mapped to live interactive screens &amp; backend APIs
          </p>
        </div>
        <StatusBadge label="21 / 21 Modules Active" tone="success" />
      </div>

      <div className="overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-1)]">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-alt)] text-[12px] text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-3">Module</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Master Phase / Wave</th>
              <th className="px-4 py-3 text-end">FRs</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Open Screen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {MODULES.map((m) => (
              <tr key={m.code} className="hover:bg-[var(--surface-alt)]/60">
                <td className="px-4 py-3 font-mono font-semibold">{m.code}</td>
                <td className="px-4 py-3 font-medium">{m.name}</td>
                <td className="px-4 py-3 text-[var(--text-muted)]">{m.phase}</td>
                <td className="px-4 py-3 text-end tabular-nums">{m.frCount}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-[var(--success)] font-medium text-[12px]">
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {m.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Link to={m.route} className="font-medium text-[var(--action-bg)] hover:underline">
                    Verify →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
