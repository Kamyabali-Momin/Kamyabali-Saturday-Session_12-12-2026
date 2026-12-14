import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useHrms } from '../store/HrmsStore';
import { AIBadge, KpiCard, StatusBadge } from '../components/ui/Primitives';

export const OverviewScreen: React.FC = () => {
  const { candidates, employees, assets, exitCases, okrs, reviews, tickets, role, auditLog } = useHrms();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[24px] md:text-[32px] font-bold leading-tight text-[var(--text)]">
            Sqalible HRMS · Executive Workspace
          </h1>
          <p className="mt-1 text-[14px] text-[var(--text-muted)]">
            Phase 6 (Onboarding, Lifecycle, Assets, Offboarding) &amp; Phase 7 (Performance, Engagement, Skills, Time, Projects, Helpdesk)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AIBadge label="AI Gateway Active · Human Confirmed" />
          <StatusBadge label={`Role: ${role}`} tone="info" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Active Candidates (6.1)" value={candidates.length} sub="1 BGV HR Review Needed" />
        <KpiCard label="Employees & Mobility (6.2)" value={employees.length} sub="1 Pending Transfer" />
        <KpiCard label="Open Exit Cases (6.4)" value={exitCases.filter((e) => !e.caseClosed).length} sub="5-Gate Governance Active" />
        <KpiCard label="Helpdesk & OKRs (7.1/7.6)" value={`${tickets.length} / ${okrs.length}`} sub={`${reviews.length} Appraisal Cycles · ${auditLog.length} Audits`} tone="ai" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)]">
          <h2 className="text-[18px] font-semibold text-[var(--text)]">Phase 6 · Onboarding, Lifecycle &amp; Offboarding</h2>
          <p className="mt-1 text-[13px] text-[var(--text-muted)]">
            4 modules · 23 submodules · 84 FRs. Enforces BGV gating, 4-eyes mobility, asset exit recovery, and maker-checker FnF settlement.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              { to: '/phase6/onboarding', title: '6.1 Onboarding & Probation', meta: `${candidates.length} candidates` },
              { to: '/phase6/lifecycle', title: '6.2 Employee Lifecycle', meta: `${employees.length} employees` },
              { to: '/phase6/assets', title: '6.3 Asset Management', meta: `${assets.length} assets` },
              { to: '/phase6/offboarding', title: '6.4 Offboarding & Exit', meta: `${exitCases.length} exit cases` },
            ].map((card) => (
              <Link
                key={card.to}
                to={card.to}
                className="flex items-center justify-between rounded-[8px] border border-[var(--border)] bg-[var(--surface-alt)] p-3 hover:border-[var(--brand-primary)]"
              >
                <div>
                  <div className="text-[13px] font-semibold text-[var(--text)]">{card.title}</div>
                  <div className="text-[12px] text-[var(--text-muted)]">{card.meta}</div>
                </div>
                <ArrowRight className="h-4 w-4 text-[var(--action-bg)]" strokeWidth={1.75} />
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)]">
          <h2 className="text-[18px] font-semibold text-[var(--text)]">Phase 7 · 7 Major Modules (Excel &amp; FRD Aligned)</h2>
          <p className="mt-1 text-[13px] text-[var(--text-muted)]">
            01 Performance, 02 Appraisal &amp; PIP, 03 Engagement, 04 Employee Helpdesk, 05 Asset Management, 06 Projects, 07 Skills &amp; Learning.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              { to: '/phase7/performance?tab=okrs', title: '01 · Performance Management', meta: 'Goals, 1:1s, feedback & insights' },
              { to: '/phase7/performance?tab=calibration', title: '02 · Appraisal & PIP Management', meta: 'Cycles, calibration & PIP/DAP' },
              { to: '/phase7/engagement', title: '03 · Employee Engagement & Rewards', meta: 'Social wall, eNPS & wallet' },
              { to: '/phase7/helpdesk', title: '04 · Employee Helpdesk Management', meta: `${tickets.length} tickets · Desks & SLAs` },
              { to: '/phase6/assets', title: '05 · Asset Management', meta: `${assets.length} assets · Allocation & recovery` },
              { to: '/phase7/projects', title: '06 · Projects & Resourcing', meta: 'Timesheets, burn & capacity' },
              { to: '/phase7/skills', title: '07 · Skills, Career & Learning', meta: 'Taxonomy, mobility & training' },
              { to: '/phase7/attendance', title: '7.4 · Time, Shifts & Leave', meta: 'Punch, roster & leave balances' },
            ].map((card) => (
              <Link
                key={card.to}
                to={card.to}
                className="flex items-center justify-between rounded-[8px] border border-[var(--border)] bg-[var(--surface-alt)] p-3 hover:border-[var(--brand-primary)]"
              >
                <div>
                  <div className="text-[13px] font-semibold text-[var(--text)]">{card.title}</div>
                  <div className="text-[12px] text-[var(--text-muted)]">{card.meta}</div>
                </div>
                <ArrowRight className="h-4 w-4 text-[var(--action-bg)]" strokeWidth={1.75} />
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--text)]">
            <ShieldCheck className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            Latest Immutable Audit Events (FR-010)
          </div>
          <Link to="/audit" className="text-[12px] font-medium text-[var(--action-bg)] hover:underline">
            View Full Audit Trail
          </Link>
        </div>
        <div className="mt-3 divide-y divide-[var(--border)]">
          {auditLog.slice(0, 4).map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-[12px]">
              <div>
                <span className="font-semibold text-[var(--text)]">{a.action}</span> ·{' '}
                <span className="text-[var(--text-muted)]">{a.target}</span>
                {a.reason && <span className="ms-2 italic text-[var(--text-muted)]">({a.reason})</span>}
              </div>
              <div className="text-[var(--text-muted)] tabular-nums">
                {a.actor} · {a.at}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
