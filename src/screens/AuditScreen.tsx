import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { useHrms } from '../store/HrmsStore';
import { Button, StatusBadge } from '../components/ui/Primitives';

export const AuditScreen: React.FC = () => {
  const { auditLog, notify } = useHrms();
  const [filter, setFilter] = useState('');

  const filtered = auditLog.filter(
    (a) =>
      a.module.toLowerCase().includes(filter.toLowerCase()) ||
      a.action.toLowerCase().includes(filter.toLowerCase()) ||
      a.target.toLowerCase().includes(filter.toLowerCase())
  );

  const exportCsv = () => {
    const csv = ['ID,Timestamp,Actor,Role,Module,Action,Target,Reason']
      .concat(
        filtered.map(
          (a) =>
            `"${a.id}","${a.at}","${a.actor}","${a.role}","${a.module}","${a.action}","${a.target}","${a.reason ?? ''}"`
        )
      )
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sqalible-audit-log.csv';
    link.click();
    URL.revokeObjectURL(url);
    notify('Audit CSV exported (FR-010)', 'success');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text)]">Append-Only Audit Trail (FR-010)</h1>
          <p className="text-[13px] text-[var(--text-muted)]">7-year retention floor · Immutable actor, timestamp, and reason log</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Filter module, action, target..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="min-h-[40px] rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-3 text-[13px]"
          />
          <Button variant="secondary" onClick={exportCsv}>
            <Download className="h-4 w-4" strokeWidth={1.75} />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-1)]">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-alt)] text-[12px] text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Module</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Target &amp; Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {filtered.map((a) => (
              <tr key={a.id} className="hover:bg-[var(--surface-alt)]/60">
                <td className="px-4 py-3 font-mono text-[12px]">{a.id}</td>
                <td className="px-4 py-3 tabular-nums text-[12px] text-[var(--text-muted)]">{a.at}</td>
                <td className="px-4 py-3">
                  <div className="font-medium">{a.actor}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">{a.role}</div>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge label={a.module} tone="info" />
                </td>
                <td className="px-4 py-3 font-medium">{a.action}</td>
                <td className="px-4 py-3">
                  <div>{a.target}</div>
                  {a.reason && <div className="text-[12px] italic text-[var(--text-muted)]">Reason: {a.reason}</div>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
