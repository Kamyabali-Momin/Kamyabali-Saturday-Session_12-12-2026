import React, { useState } from 'react';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { AlertBanner, Button, KpiCard, StatusBadge } from '../../components/ui/Primitives';

export const AttendanceScreen: React.FC = () => {
  const { role, actorName, punches, setPunches, leaves, setLeaves, leaveBalance, setLeaveBalance, logAudit, notify } = useHrms();
  const [punchDistance, setPunchDistance] = useState(45);
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveDays, setLeaveDays] = useState('1');
  const [monthlyLocked, setMonthlyLocked] = useState(false);
  const [attTab, setAttTab] = useState<'overview' | 'biometrics' | 'hours' | 'shifts'>('overview');
  const [devices, setDevices] = useState([
    { id: 'DEV-01', name: 'ZKTeco SpeedFace V5L', location: 'Bengaluru HQ', status: 'Online', lastSync: '2 mins ago', users: 142 },
    { id: 'DEV-02', name: 'Matrix COSEC Door', location: 'Mumbai Finance', status: 'Online', lastSync: '5 mins ago', users: 64 },
  ]);
  const [hourAccount] = useState([
    { id: 'HA-1', employee: 'Aarav Mehta', date: '2026-12-10', overtimeHrs: 2.0, status: 'Approved (Credited)' },
    { id: 'HA-2', employee: 'Aisha Rahman', date: '2026-12-11', overtimeHrs: 1.5, status: 'Pending Manager' },
  ]);
  const [shiftRequests, setShiftRequests] = useState([
    { id: 'SHF-1', employee: 'Aarav Mehta', type: 'Rotating Shift Assign', shift: 'Day Shift (09:30–18:30)', status: 'Active' },
    { id: 'SHF-2', employee: 'Aisha Rahman', type: 'Work Type Request', shift: 'Remote (WFH Window)', status: 'Pending' },
  ]);

  const isMgrOrHr = role === 'Reporting Manager' || role === 'HR Manager' || role === 'Tenant Admin';

  const handlePunch = (method: 'GPS' | 'Face Liveness') => {
    if (punchDistance > 200) {
      notify(`Punch blocked: ${punchDistance}m outside 200m active geofence with no On-Duty/WFH exception (FR-158 AC3).`, 'danger');
      return;
    }
    const status = method === 'Face Liveness' ? 'Unverified – Pending Review' : 'Verified';
    setPunches((prev) => [
      {
        id: `PUN-${Date.now()}`,
        employeeName: actorName.split(' (')[0],
        time: new Date().toTimeString().slice(0, 5),
        type: 'Clock In',
        method,
        distanceMeters: punchDistance,
        verificationStatus: status,
        note: method === 'Face Liveness' ? 'Manual review fallback (FR-189 AC1)' : undefined,
      },
      ...prev,
    ]);
    logAudit('7.4 Attendance', `Clock In (${method})`, `${punchDistance}m · ${status}`);
    notify(status === 'Verified' ? 'Punch recorded within geofence (FR-158).' : 'Face punch queued as Unverified – Pending Review (FR-189).', 'success');
  };

  const handleResolvePunch = (id: string, decision: 'Verified' | 'Rejected') => {
    setPunches((prev) => prev.map((p) => (p.id === id ? { ...p, verificationStatus: decision } : p)));
    logAudit('7.4 Attendance', `Punch Review ${decision}`, id);
    notify(`Punch review resolved as ${decision} (FR-607)`, 'success');
  };

  const handleApplyLeave = () => {
    const days = Number(leaveDays);
    if (!leaveReason.trim() || days <= 0) return;
    if (days > leaveBalance.privilege) {
      notify('Insufficient privilege leave balance (FR-605).', 'danger');
      return;
    }
    setLeaves((prev) => [
      {
        id: `LVE-${Date.now()}`,
        employeeName: actorName.split(' (')[0],
        leaveType: 'Privilege Leave',
        dates: '2026-12-28',
        days,
        status: 'Pending',
        reason: leaveReason,
        coverageWarning: 'Team presence remains above 70% threshold.',
      },
      ...prev,
    ]);
    logAudit('7.4 Leave', 'Applied for Leave', `${days} day(s) Privilege Leave`, leaveReason);
    notify('Leave application submitted for approval (FR-605).', 'success');
    setLeaveReason('');
  };

  const handleLeaveDecision = (id: string, decision: 'Approved' | 'Rejected') => {
    const lv = leaves.find((l) => l.id === id);
    if (!lv) return;
    if (actorName.includes(lv.employeeName)) {
      notify('Employees cannot approve their own leave application (FR-605 AC4).', 'danger');
      return;
    }
    setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status: decision } : l)));
    if (decision === 'Approved') {
      setLeaveBalance((b) => ({ ...b, privilege: b.privilege - lv.days }));
    }
    logAudit('7.4 Leave', `Leave ${decision}`, `${lv.employeeName} (${lv.days}d)`);
    notify(`Leave ${decision}`, decision === 'Approved' ? 'success' : 'warning');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text)]">7.4 Time, Attendance &amp; Leave (Module G)</h1>
          <p className="text-[13px] text-[var(--text-muted)]">
            4 submodules · 23 FRs · Geo-fenced &amp; Face Liveness Punch, Punch Review, Shift Roster, Leave Balances &amp; Monthly Lock
          </p>
        </div>
        <Button
          variant={monthlyLocked ? 'secondary' : 'primary'}
          onClick={() => {
            setMonthlyLocked((v) => !v);
            logAudit('7.4 Attendance', monthlyLocked ? 'Unlocked Attendance Month' : 'Locked Attendance Month', 'Dec 2026');
            notify(monthlyLocked ? 'Month unlocked with audit' : 'Attendance locked for Payroll LOP handoff (FR-609)', 'info');
          }}
        >
          {monthlyLocked ? 'Unlock Dec 2026' : 'Lock Month for Payroll (FR-609)'}
        </Button>
      </div>

      <AlertBanner
        tone="info"
        title="OD-27 / OD-28 Location Privacy & Mobile GA Gate"
        message="Location is captured strictly at punch instant (never off-duty). Coordinates purge after 90 days by default. Probe images have 0-day retention."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <KpiCard label="Privilege Leave Balance" value={leaveBalance.privilege} sub="Exact decimal arithmetic (FR-157)" />
        <KpiCard label="Casual / Sick / Comp-Off" value={`${leaveBalance.casual} / ${leaveBalance.sick} / ${leaveBalance.compOff}`} sub="90-day Comp-Off lifespan" />
        <KpiCard label="Open Punch Reviews (FR-607)" value={punches.filter((p) => p.verificationStatus.includes('Unverified')).length} sub="3-day HR escalation" />
        <KpiCard label="Monthly Payroll Lock (FR-609)" value={monthlyLocked ? 'Locked' : 'Open'} sub="Dec 2026 Cycle" />
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-2">
        {[
          { id: 'overview', label: 'Attendances & Leaves' },
          { id: 'biometrics', label: 'Biometric Devices (FR-600)' },
          { id: 'hours', label: 'Hour Account (FR-601)' },
          { id: 'shifts', label: 'Shifts & Work Types (FR-152/611)' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setAttTab(t.id as typeof attTab)}
            className={`min-h-[36px] rounded-[8px] px-3 text-[12px] font-medium cursor-pointer transition-colors ${
              attTab === t.id ? 'bg-[var(--action-bg)] text-[var(--on-action)]' : 'bg-[var(--surface)] text-[var(--text-muted)] hover:bg-[var(--surface-alt)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {attTab === 'biometrics' && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold">FR-600 Hardware Biometric Devices</h2>
            <Button
              size="sm"
              onClick={() => {
                setDevices((prev) => prev.map((d) => ({ ...d, lastSync: 'Just now' })));
                logAudit('7.4 Attendance', 'Polled Biometric Terminals', `${devices.length} devices`);
                notify('All biometric terminals synced cleanly (FR-600)', 'success');
              }}
            >
              Sync All Devices
            </Button>
          </div>
          {devices.map((d) => (
            <div key={d.id} className="flex items-center justify-between rounded-[8px] border border-[var(--border)] p-3 text-[13px]">
              <div>
                <div className="font-semibold">{d.name} ({d.location})</div>
                <div className="text-[12px] text-[var(--text-muted)]">{d.users} enrolled users · Last sync: {d.lastSync}</div>
              </div>
              <StatusBadge label={d.status} tone="success" />
            </div>
          ))}
        </div>
      )}

      {attTab === 'hours' && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
          <h2 className="text-[16px] font-semibold">FR-601 Hour Account &amp; Overtime Settlement</h2>
          {hourAccount.map((h) => (
            <div key={h.id} className="flex items-center justify-between rounded-[8px] border border-[var(--border)] p-3 text-[13px]">
              <div>
                <div className="font-semibold">{h.employee} · {h.date}</div>
                <div className="text-[12px] text-[var(--text-muted)] tabular-nums">Verified Overtime: +{h.overtimeHrs} hrs</div>
              </div>
              <StatusBadge label={h.status} />
            </div>
          ))}
        </div>
      )}

      {attTab === 'shifts' && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
          <h2 className="text-[16px] font-semibold">FR-152 / FR-610 / FR-611 Shift &amp; Work-Type Requests</h2>
          {shiftRequests.map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded-[8px] border border-[var(--border)] p-3 text-[13px]">
              <div>
                <div className="font-semibold">{s.employee} · {s.type}</div>
                <div className="text-[12px] text-[var(--text-muted)]">{s.shift}</div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={s.status} />
                {s.status === 'Pending' && isMgrOrHr && (
                  <Button
                    size="sm"
                    onClick={() => {
                      setShiftRequests((prev) => prev.map((x) => (x.id === s.id ? { ...x, status: 'Approved' } : x)));
                      logAudit('7.4 Shifts', 'Approved Shift/Work-Type Request', s.id);
                      notify('Shift / Work-Type request approved', 'success');
                    }}
                  >
                    Approve
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {attTab === 'overview' && (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Punch & Review Queue */}
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold">
            <MapPin className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            FR-158 / FR-189 Attendance Punch &amp; Review Queue
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-[12px] text-[var(--text-muted)]">Simulated distance from 200m fence (m):</label>
            <input
              type="number"
              value={punchDistance}
              onChange={(e) => setPunchDistance(Number(e.target.value))}
              className="min-h-[36px] w-24 rounded-[8px] border border-[var(--border-control)] px-2 text-[12px] tabular-nums"
            />
            <Button size="sm" onClick={() => handlePunch('GPS')}>GPS Clock In</Button>
            <Button size="sm" variant="secondary" onClick={() => handlePunch('Face Liveness')}>Face Liveness Punch</Button>
          </div>
          <div className="space-y-2">
            {punches.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border)] p-3 text-[12px]">
                <div>
                  <div className="font-semibold">{p.employeeName} · {p.type} ({p.method})</div>
                  <div className="text-[var(--text-muted)]">{p.time} · {p.distanceMeters}m from fence {p.note ? `· ${p.note}` : ''}</div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge label={p.verificationStatus} />
                  {p.verificationStatus.includes('Unverified') && isMgrOrHr && (
                    <>
                      <Button size="sm" onClick={() => handleResolvePunch(p.id, 'Verified')}>Accept</Button>
                      <Button size="sm" variant="danger" onClick={() => handleResolvePunch(p.id, 'Rejected')}>Reject</Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Leave & Coverage */}
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold">
            <Calendar className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            FR-156 / FR-605 Leave Application &amp; Coverage Warnings
          </h2>
          <div className="flex flex-wrap gap-2">
            <input
              type="number"
              min="0.5"
              step="0.5"
              value={leaveDays}
              onChange={(e) => setLeaveDays(e.target.value)}
              className="min-h-[38px] w-20 rounded-[8px] border border-[var(--border-control)] px-2 text-[12px] tabular-nums"
            />
            <input
              type="text"
              placeholder="Leave reason..."
              value={leaveReason}
              onChange={(e) => setLeaveReason(e.target.value)}
              className="min-h-[38px] flex-1 rounded-[8px] border border-[var(--border-control)] px-3 text-[12px]"
            />
            <Button size="sm" onClick={handleApplyLeave}>Apply Leave</Button>
          </div>
          <div className="space-y-2">
            {leaves.map((l) => (
              <div key={l.id} className="rounded-[8px] border border-[var(--border)] p-3 text-[12px] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{l.employeeName} · {l.leaveType} ({l.days}d)</span>
                  <StatusBadge label={l.status} />
                </div>
                <div className="text-[var(--text-muted)]">{l.dates} · {l.reason}</div>
                {l.coverageWarning && <div className="text-[var(--warning)] font-medium">⚠ {l.coverageWarning}</div>}
                {l.status === 'Pending' && isMgrOrHr && (
                  <div className="flex gap-2 pt-1">
                    <Button size="sm" onClick={() => handleLeaveDecision(l.id, 'Approved')}>Approve</Button>
                    <Button size="sm" variant="danger" onClick={() => handleLeaveDecision(l.id, 'Rejected')}>Reject</Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      )}

      {/* Shift Rule Summary */}
      <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 flex items-center gap-3 text-[13px]">
        <Clock className="h-4 w-4 text-[var(--brand-primary)] shrink-0" strokeWidth={1.75} />
        <span>
          <strong>FR-152 Roster Guardrails Active:</strong> Min 11h rest between shifts · Max 12h/day · Max 48h/week · Max 6 consecutive working days. Weekly-off source: Effective Shift → Location → Company.
        </span>
      </div>
    </div>
  );
};
