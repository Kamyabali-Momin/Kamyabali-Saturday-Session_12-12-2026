import React, { useState } from 'react';
import { Download, FolderKanban } from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { AIBadge, AlertBanner, Button, KpiCard, ProgressBar, StatusBadge } from '../../components/ui/Primitives';

export const ProjectsScreen: React.FC = () => {
  const { role, actorName, projects, timesheets, setTimesheets, logAudit, notify } = useHrms();
  const [allocA, setAllocA] = useState(60);
  const [allocB, setAllocB] = useState(50);

  const totalAlloc = allocA + allocB;

  const handleApproveTimesheet = (id: string) => {
    const ts = timesheets.find((t) => t.id === id);
    if (!ts) return;
    if (actorName.includes(ts.employeeName)) {
      notify('Timesheet author cannot approve own week (FR-191).', 'danger');
      return;
    }
    if (ts.status === 'Submitted') {
      if (role !== 'Project Manager' && role !== 'Tenant Admin') {
        notify('Stage 1 requires Project Manager approval (FR-191 AC3).', 'warning');
        return;
      }
      setTimesheets((prev) => prev.map((t) => (t.id === id ? { ...t, status: 'PM Approved' } : t)));
      logAudit('7.5 Timesheets', 'Stage 1 PM Approved', id);
      notify('Stage 1 PM Approved; routed to Reporting Manager for Stage 2.', 'success');
    } else if (ts.status === 'PM Approved') {
      if (role !== 'Reporting Manager' && role !== 'HR Manager' && role !== 'Tenant Admin') {
        notify('Stage 2 requires Reporting Manager approval (FR-191 AC3).', 'warning');
        return;
      }
      setTimesheets((prev) => prev.map((t) => (t.id === id ? { ...t, status: 'Approved' } : t)));
      logAudit('7.5 Timesheets', 'Stage 2 RM Approved & Locked (Payroll Ready)', id);
      notify('Week locked and eligible for FR-204 Timesheet-to-Pay!', 'success');
    }
  };

  const handleExportBillable = () => {
    const csv = ['Employee,Week,Project,BillableHrs,NonBillableHrs,Status']
      .concat(timesheets.map((t) => `"${t.employeeName}","${t.weekLabel}","${t.projectName}",${t.billableHours},${t.nonBillableHours},"${t.status}"`))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sqalible-billable-hours.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Billable hours CSV exported (FR-1351)', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text)]">7.5 Timesheets, Projects &amp; Resource Planning (Module V–W)</h1>
          <p className="text-[13px] text-[var(--text-muted)]">
            3 submodules · 10 FRs · Attendance-Interlocked Timesheets, 2-Stage Approval, Project Burn &amp; Over-Allocation Warnings
          </p>
        </div>
        <Button variant="secondary" onClick={handleExportBillable}>
          <Download className="h-4 w-4" strokeWidth={1.75} />
          Export Billable Hours (FR-1351)
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Active Projects (FR-203)" value={projects.length} sub="1 Amber · 1 Green" />
        <KpiCard label="Timesheets in Queue (FR-191)" value={timesheets.length} sub="2-Stage PM → RM Workflow" />
        <KpiCard label="Resource Load Check (FR-199)" value={`${totalAlloc}%`} sub={totalAlloc > 100 ? 'Over-Allocated!' : 'Within Capacity'} />
      </div>

      {/* Timesheet Approval */}
      <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
        <h2 className="flex items-center gap-2 text-[16px] font-semibold">
          <FolderKanban className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
          FR-191 / FR-1350 Weekly Timesheet &amp; Attendance Interlock
        </h2>
        {timesheets.map((t) => {
          const total = t.billableHours + t.nonBillableHours;
          const varianceMins = Math.round(Math.abs(total - t.attendanceHours) * 60);
          return (
            <div key={t.id} className="rounded-[8px] border border-[var(--border)] p-4 space-y-2 text-[13px]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold">{t.employeeName}</span> · {t.projectName} ({t.weekLabel})
                </div>
                <StatusBadge label={t.status} />
              </div>
              <div className="text-[12px] text-[var(--text-muted)] tabular-nums">
                Billable: {t.billableHours}h · Non-Billable: {t.nonBillableHours}h · Total: {total}h vs Attendance: {t.attendanceHours}h (Variance:{' '}
                <strong>{varianceMins} mins</strong>)
              </div>
              {varianceMins > 60 && (
                <div className="text-[12px] text-[var(--warning)]">Mandatory variance note (&gt;60m): {t.varianceNote}</div>
              )}
              {(t.status === 'Submitted' || t.status === 'PM Approved') && (
                <Button size="sm" onClick={() => handleApproveTimesheet(t.id)}>
                  {t.status === 'Submitted' ? 'Stage 1: PM Approve' : 'Stage 2: RM Approve & Lock'}
                </Button>
              )}
            </div>
          );
        })}
      </div>

      {/* Project Health & Resource Allocation */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold">FR-203 Project Health &amp; Cost Burn</h2>
            <AIBadge label="AI Delivery Risk" />
          </div>
          {projects.map((p) => {
            const pct = Math.round((p.actualHours / p.budgetHours) * 100);
            return (
              <div key={p.id} className="rounded-[8px] border border-[var(--border)] p-3 space-y-2 text-[13px]">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{p.name}</span>
                  <StatusBadge label={p.health} />
                </div>
                <ProgressBar value={pct} label={`Hours Burn (${p.actualHours} / ${p.budgetHours}h)`} />
                <div className="text-[12px] text-[var(--text-muted)]">{p.aiRiskReason}</div>
              </div>
            );
          })}
        </div>

        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
          <h2 className="text-[16px] font-semibold">FR-199 Resource Allocation &amp; Over-Allocation Guard</h2>
          <div className="flex gap-3 text-[12px]">
            <div>
              <label className="block text-[var(--text-muted)]">Project A %</label>
              <input
                type="number"
                value={allocA}
                onChange={(e) => setAllocA(Number(e.target.value))}
                className="mt-1 min-h-[36px] w-24 rounded-[8px] border border-[var(--border-control)] px-2 tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[var(--text-muted)]">Project B %</label>
              <input
                type="number"
                value={allocB}
                onChange={(e) => setAllocB(Number(e.target.value))}
                className="mt-1 min-h-[36px] w-24 rounded-[8px] border border-[var(--border-control)] px-2 tabular-nums"
              />
            </div>
          </div>
          {totalAlloc > 100 ? (
            <AlertBanner
              tone="warning"
              title={`Over-Allocation Warning (${totalAlloc}% > 100%)`}
              message="Overlapping allocation detected on 2026-12-14 across Project A and Project B (FR-199 AC1)."
            />
          ) : (
            <AlertBanner
              tone="success"
              title={`Healthy Allocation (${totalAlloc}%)`}
              message={`Remaining bench capacity: ${100 - totalAlloc}%`}
            />
          )}
        </div>
      </div>
    </div>
  );
};
