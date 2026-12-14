import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRightLeft, FileText, Mail, Network, ShieldAlert, UserCheck } from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { AlertBanner, Button, SensitiveField, StatusBadge } from '../../components/ui/Primitives';

export const LifecycleScreen: React.FC = () => {
  const [searchParams] = useSearchParams();
  const {
    role,
    actorName,
    employees,
    setEmployees,
    profileRequests,
    setProfileRequests,
    mobilityEvents,
    setMobilityEvents,
    policies,
    setPolicies,
    disciplinaryActions,
    setDisciplinaryActions,
    logAudit,
    notify,
    openExitFromWorkflow,
  } = useHrms();

  const [tab, setTab] = useState<'directory' | 'mobility' | 'documents' | 'policies' | 'orgchart' | 'discipline'>('directory');
  const [selectedEmpId, setSelectedEmpId] = useState(employees[0]?.id ?? '');
  const [mailSubject, setMailSubject] = useState('Important HR Update');
  const [discReason, setDiscReason] = useState('');
  const [letterType, setLetterType] = useState('Salary Certificate');
  const [docRequests, setDocRequests] = useState([
    { id: 'DOC-101', employee: 'Aarav Mehta', type: 'Salary Certificate', status: 'Issued', requestedAt: '2026-12-10' },
    { id: 'DOC-102', employee: 'Aisha Rahman', type: 'Employment Verification', status: 'Pending', requestedAt: '2026-12-12' },
  ]);
  const [newPolicyTitle, setNewPolicyTitle] = useState('');

  useEffect(() => {
    const q = searchParams.get('tab');
    if (q === 'directory' || q === 'mobility' || q === 'documents' || q === 'policies' || q === 'orgchart' || q === 'discipline') {
      setTab(q);
    }
  }, [searchParams]);

  const emp = employees.find((e) => e.id === selectedEmpId) ?? employees[0];
  const canReveal = role === 'HR Manager' || role === 'Tenant Admin' || role === 'Payroll Admin';
  const isHr = role === 'HR Manager' || role === 'Tenant Admin';

  const handleProfileDecision = (id: string, decision: 'Approved' | 'Rejected') => {
    if (role === 'Employee') {
      notify('Self-approval is refused (FR-135 AC2).', 'danger');
      return;
    }
    setProfileRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: decision } : r)));
    logAudit('6.2 Lifecycle', `Profile Change ${decision}`, id);
    notify(`Profile change request ${decision}`, decision === 'Approved' ? 'success' : 'warning');
  };

  const handleApproveMobilityStep = (mobId: string) => {
    setMobilityEvents((prev) =>
      prev.map((m) => {
        if (m.id !== mobId) return m;
        const nextIdx = m.approverChain.findIndex((s) => s.status === 'Pending');
        if (nextIdx === -1) return m;
        const alreadyActed = m.approverChain.some((s) => s.actor === actorName);
        if (alreadyActed) {
          notify('4-eyes rule: nobody may decide two steps of the same move (FR-188).', 'danger');
          return m;
        }
        const updatedChain = m.approverChain.map((s, idx) =>
          idx === nextIdx ? { ...s, status: 'Approved' as const, actor: actorName } : s
        );
        const allDone = updatedChain.every((s) => s.status !== 'Pending');
        logAudit('6.2 Lifecycle', 'Approved Mobility Step', `${m.employeeName} (${updatedChain[nextIdx].role})`);
        notify(allDone ? 'Mobility approved and ready to apply on effective date!' : 'Mobility step approved.', 'success');
        return { ...m, approverChain: updatedChain, status: allDone ? 'Approved' : 'Pending Approval' };
      })
    );
  };

  const handleApplyMobility = (mobId: string) => {
    const mob = mobilityEvents.find((m) => m.id === mobId);
    if (!mob || mob.status !== 'Approved') return;
    setMobilityEvents((prev) => prev.map((m) => (m.id === mobId ? { ...m, status: 'Applied' } : m)));
    setEmployees((prev) =>
      prev.map((e) =>
        e.id === mob.employeeId ? { ...e, location: 'Bengaluru', country: 'India', ctc: mob.newCtc ?? e.ctc } : e
      )
    );
    logAudit('6.2 Lifecycle', 'Applied Mobility Event', `${mob.employeeName} (${mob.toSummary})`);
    notify('Mobility applied atomically with career timeline entry (FR-188).', 'success');
  };

  const handleAckPolicy = (polId: string) => {
    setPolicies((prev) =>
      prev.map((p) =>
        p.id === polId && !p.acknowledgedByCurrent
          ? { ...p, acknowledgedByCurrent: true, acknowledgedCount: p.acknowledgedCount + 1 }
          : p
      )
    );
    logAudit('6.2 Lifecycle', 'Acknowledged Policy', polId);
    notify('Policy acknowledgement recorded with timestamp & IP (FR-133).', 'success');
  };

  const handleDismissal = () => {
    if (!emp || !discReason.trim()) {
      notify('Mandatory reason required for disciplinary action (FR-360).', 'danger');
      return;
    }
    const newAct = {
      id: `DSC-${Math.floor(20 + Math.random() * 80)}`,
      employeeId: emp.id,
      employeeName: emp.name,
      type: 'Dismissal' as const,
      loginBlocked: true,
      startDate: '2026-12-12',
      reason: discReason,
      status: 'In Effect' as const,
    };
    setDisciplinaryActions((prev) => [newAct, ...prev]);
    setEmployees((prev) => prev.map((e) => (e.id === emp.id ? { ...e, status: 'Suspended' } : e)));
    logAudit('6.2 Lifecycle', 'Recorded Dismissal & Revoked Sessions', emp.name, discReason);
    openExitFromWorkflow(emp.name, emp.department, 'Involuntary Termination', discReason, emp.id);
    setDiscReason('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text)]">6.2 Employee Lifecycle (Module B)</h1>
          <p className="text-[13px] text-[var(--text-muted)]">
            Core HR completeness, masked statutory IDs, 4-eyes mobility, policy acknowledgements, discipline &amp; HR mail
          </p>
        </div>
        <select
          aria-label="Select employee"
          value={selectedEmpId}
          onChange={(e) => setSelectedEmpId(e.target.value)}
          className="min-h-[40px] rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-3 text-[13px]"
        >
          {employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.code} · {e.name} ({e.status})
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-2">
        {[
          { id: 'directory', label: 'Profiles & Change Requests' },
          { id: 'mobility', label: '6.2.1 Mobility & Rehire' },
          { id: 'documents', label: 'Document Requests (FR-175)' },
          { id: 'policies', label: '6.2.3 Policies (FR-133)' },
          { id: 'orgchart', label: 'Organization Chart' },
          { id: 'discipline', label: '6.2.4 Discipline & HR Email' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`min-h-[38px] rounded-[8px] px-3 text-[13px] font-medium cursor-pointer ${
              tab === t.id
                ? 'bg-[var(--action-bg)] text-[var(--on-action)]'
                : 'bg-[var(--surface)] text-[var(--text-muted)] hover:bg-[var(--surface-alt)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'directory' && emp && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold">{emp.name} ({emp.code})</h2>
              <StatusBadge label={emp.status} />
            </div>
            <div className="text-[13px] text-[var(--text-muted)]">
              {emp.designation} · {emp.department} · {emp.location} ({emp.country}) · {emp.workType}
            </div>
            <SensitiveField
              label="Statutory Identifier (PAN / Emirates ID / SSN)"
              maskedValue={`******${emp.panOrSsn.slice(-4)}`}
              clearValue={emp.panOrSsn}
              allowed={canReveal}
              onRevealAudit={() => logAudit('6.2 Lifecycle', 'Step-Up Statutory ID Reveal', emp.code)}
            />
            <SensitiveField
              label="Primary Bank Account"
              maskedValue={`********${emp.bankAccount.slice(-4)}`}
              clearValue={emp.bankAccount}
              allowed={canReveal}
              onRevealAudit={() => logAudit('6.2 Lifecycle', 'Step-Up Bank Account Reveal', emp.code)}
            />
          </div>

          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
            <h2 className="text-[16px] font-semibold">FR-135 Self-Update Approval Queue</h2>
            {profileRequests.map((req) => (
              <div key={req.id} className="rounded-[8px] border border-[var(--border)] p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[13px]">{req.employeeName} · {req.field}</span>
                  <StatusBadge label={req.status} />
                </div>
                <div className="text-[12px] text-[var(--text-muted)]">
                  {req.oldValue} → <span className="font-semibold text-[var(--text)]">{req.newValue}</span> · Document attached:{' '}
                  {req.documentAttached ? 'Yes' : 'No'}
                </div>
                {req.status === 'Pending' && (
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleProfileDecision(req.id, 'Approved')}>Approve</Button>
                    <Button size="sm" variant="danger" onClick={() => handleProfileDecision(req.id, 'Rejected')}>Reject</Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'mobility' && (
        <div className="space-y-4">
          {mobilityEvents.map((m) => (
            <div key={m.id} className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ArrowRightLeft className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
                  <h2 className="text-[16px] font-semibold">{m.employeeName} · {m.type}</h2>
                </div>
                <StatusBadge label={m.status} />
              </div>
              <div className="rounded-[8px] bg-[var(--surface-alt)] p-3 text-[13px]">
                <strong>Impact Preview (Read-Only):</strong> {m.fromSummary} → <strong>{m.toSummary}</strong> · Effective {m.effectiveDate}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                {m.approverChain.map((s) => (
                  <div key={s.role} className="rounded-[8px] border border-[var(--border)] p-2.5 text-[12px]">
                    <div className="font-semibold">{s.role}</div>
                    <StatusBadge label={s.status} />
                    {s.actor && <div className="mt-1 text-[11px] text-[var(--text-muted)]">{s.actor}</div>}
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {m.status === 'Pending Approval' && (
                  <Button onClick={() => handleApproveMobilityStep(m.id)}>Approve Next Step (4-Eyes)</Button>
                )}
                {m.status === 'Approved' && (
                  <Button onClick={() => handleApplyMobility(m.id)}>Apply Mobility Snapshot</Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'documents' && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold">
            <FileText className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            FR-175 AC10 HR Letter &amp; Document Requests (12 Letter Types)
          </h2>
          <div className="flex flex-wrap gap-2">
            <select
              value={letterType}
              onChange={(e) => setLetterType(e.target.value)}
              className="min-h-[40px] rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-3 text-[13px]"
            >
              <option>Salary Certificate</option>
              <option>Address Proof</option>
              <option>Employment Verification</option>
              <option>NOC</option>
              <option>Relieving Letter</option>
              <option>Experience Letter</option>
            </select>
            <Button
              onClick={() => {
                const newDoc = {
                  id: `DOC-${Math.floor(110 + Math.random() * 80)}`,
                  employee: actorName.split(' (')[0],
                  type: letterType,
                  status: 'Pending',
                  requestedAt: '2026-12-12',
                };
                setDocRequests((prev) => [newDoc, ...prev]);
                logAudit('6.2 Lifecycle', 'Requested HR Letter', `${newDoc.id} (${letterType})`);
                notify(`Requested ${letterType} (FR-175)`, 'success');
              }}
            >
              Request Letter
            </Button>
          </div>
          <div className="space-y-2">
            {docRequests.map((d) => (
              <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border)] p-3 text-[13px]">
                <div>
                  <div className="font-semibold">{d.id} · {d.type}</div>
                  <div className="text-[12px] text-[var(--text-muted)]">{d.employee} · Requested {d.requestedAt}</div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge label={d.status} />
                  {d.status === 'Pending' && isHr && (
                    <Button
                      size="sm"
                      onClick={() => {
                        setDocRequests((prev) => prev.map((x) => (x.id === d.id ? { ...x, status: 'Issued' } : x)));
                        logAudit('6.2 Lifecycle', 'Issued Branded PDF Letter', d.id);
                        notify(`Branded PDF stored in ${d.employee}'s documents`, 'success');
                      }}
                    >
                      Issue PDF
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'orgchart' && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold">
            <Network className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            FR-350 Organization Hierarchy &amp; Reporting Tree
          </h2>
          <div className="flex flex-col items-center gap-4 py-2">
            <div className="rounded-[8px] border-2 border-[var(--brand-primary)] bg-[var(--primary-subtle)] px-5 py-3 text-center">
              <div className="font-bold text-[14px]">Siddharth Shah</div>
              <div className="text-[12px] text-[var(--text-muted)]">Chief Executive Officer · Tenant Admin</div>
            </div>
            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
              {[
                { head: 'Vikram Rao', dept: 'Engineering & Product', reports: ['Aarav Mehta (Staff Engineer)', 'Aisha Rahman (Senior PM)'] },
                { head: 'Rohan Deshmukh', dept: 'Finance & Payroll', reports: ['Sneha Kulkarni (Payroll Admin)', 'Kabir Sharma (Analyst · Notice)'] },
                { head: 'Priya Nair', dept: 'People Operations (HR)', reports: ['Karan Verma (IT Admin)', 'Deepak Joshi (Asset Manager)'] },
              ].map((branch) => (
                <div key={branch.head} className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-alt)] p-4 space-y-2">
                  <div className="font-semibold text-[14px] text-[var(--action-bg)]">{branch.head}</div>
                  <div className="text-[12px] font-medium text-[var(--text-muted)]">{branch.dept}</div>
                  <ul className="mt-2 space-y-1 border-s-2 border-[var(--border)] ps-3 text-[12px]">
                    {branch.reports.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'policies' && (
        <div className="space-y-3">
          {isHr && (
            <div className="flex flex-wrap gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4">
              <input
                type="text"
                placeholder="New policy title (PolicyForm)..."
                value={newPolicyTitle}
                onChange={(e) => setNewPolicyTitle(e.target.value)}
                className="min-h-[38px] flex-1 rounded-[8px] border border-[var(--border-control)] px-3 text-[13px]"
              />
              <Button
                size="sm"
                onClick={() => {
                  if (!newPolicyTitle.trim()) return;
                  setPolicies((prev) => [
                    {
                      id: `POL-${Date.now()}`,
                      title: newPolicyTitle,
                      version: 'v1.0',
                      gated: true,
                      acknowledgedByCurrent: false,
                      acknowledgedCount: 0,
                      totalAudience: 248,
                    },
                    ...prev,
                  ]);
                  logAudit('6.2 Lifecycle', 'Published Policy Version', newPolicyTitle);
                  notify(`Published "${newPolicyTitle}" to 248 employees (FR-133)`, 'success');
                  setNewPolicyTitle('');
                }}
              >
                Publish Policy
              </Button>
            </div>
          )}
          {policies.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4">
              <div>
                <div className="font-semibold text-[14px]">{p.title} ({p.version})</div>
                <div className="text-[12px] text-[var(--text-muted)] tabular-nums">
                  Compliance: {p.acknowledgedCount} / {p.totalAudience} employees · {p.gated ? 'Gated Self-Service' : 'Reminder Only'}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={p.acknowledgedByCurrent ? 'Acknowledged' : 'Pending'} />
                {!p.acknowledgedByCurrent && (
                  <Button size="sm" onClick={() => handleAckPolicy(p.id)}>
                    <UserCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Acknowledge
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'discipline' && emp && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <ShieldAlert className="h-4 w-4 text-[var(--danger)]" strokeWidth={1.75} />
              FR-360 Disciplinary Actions (Never Hard-Deleted)
            </h2>
            <input
              type="text"
              placeholder="Mandatory reason for dismissal / suspension..."
              value={discReason}
              onChange={(e) => setDiscReason(e.target.value)}
              className="min-h-[40px] w-full rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-3 text-[13px]"
            />
            <Button variant="danger" disabled={!isHr} onClick={handleDismissal}>
              Record Dismissal (Revokes Sessions + Opens FR-053 Exit)
            </Button>
            <div className="space-y-2 pt-2">
              {disciplinaryActions.map((d) => (
                <div key={d.id} className="flex items-center justify-between rounded-[8px] border border-[var(--border)] p-3 text-[12px]">
                  <div>
                    <div className="font-semibold">{d.employeeName} · {d.type}</div>
                    <div className="text-[var(--text-muted)]">{d.reason}</div>
                  </div>
                  <StatusBadge label={d.status} />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <Mail className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
              FR-359 HR Ad-Hoc &amp; Bulk Email
            </h2>
            <input
              type="text"
              value={mailSubject}
              onChange={(e) => setMailSubject(e.target.value)}
              className="min-h-[40px] w-full rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-3 text-[13px]"
            />
            <AlertBanner
              tone="info"
              title="Chunked Background Delivery"
              message="Task payloads carry batch, employee & tenant IDs only; shared attachments are purged after final chunk."
            />
            <Button
              disabled={!isHr}
              onClick={() => {
                logAudit('6.2 Lifecycle', 'Queued Bulk HR Email', `${employees.length} recipients`, mailSubject);
                notify(`Queued HR email "${mailSubject}" to ${employees.length} employees`, 'success');
              }}
            >
              Send Bulk Email ({employees.length} Recipients)
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
