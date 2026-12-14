import React, { useState } from 'react';
import { LifeBuoy, Sparkles } from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { AIBadge, AlertBanner, Button, KpiCard, StatusBadge } from '../../components/ui/Primitives';

export const HelpdeskScreen: React.FC = () => {
  const { actorName, tickets, setTickets, logAudit, notify } = useHrms();
  const [draftSubject, setDraftSubject] = useState('');
  const [salaryPin, setSalaryPin] = useState('');
  const [pinVerified, setPinVerified] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [deskFilter, setDeskFilter] = useState<string>('All');
  const [csatRating, setCsatRating] = useState<Record<string, number>>({});

  const handleClaimTicket = (id: string) => {
    const t = tickets.find((x) => x.id === id);
    if (!t) return;
    if (t.assignee) {
      notify('409 Conflict: ticket is already claimed and assigned (FR-950 AC2).', 'danger');
      return;
    }
    setTickets((prev) => prev.map((x) => (x.id === id ? { ...x, assignee: actorName, status: 'In Progress' } : x)));
    logAudit('7.6 Helpdesk', 'Approved Ticket Claim', id);
    notify(`Ticket ${id} claimed and assigned to ${actorName} (FR-950).`, 'success');
  };

  const handleReopenTicket = (id: string) => {
    if (!reopenReason.trim()) {
      notify('Please enter a reopen reason (FR-955).', 'warning');
      return;
    }
    setTickets((prev) =>
      prev.map((x) => (x.id === id ? { ...x, status: 'In Progress', reopenReason } : x))
    );
    logAudit('7.6 Helpdesk', 'Reopened Resolved Ticket', id, reopenReason);
    notify(`Ticket ${id} reopened and paused SLA clock resumed (FR-955).`, 'info');
    setReopenReason('');
  };

  const handleCreateTicket = () => {
    if (!draftSubject.trim()) return;
    const desk = /pay|salary|tax|form 16/i.test(draftSubject)
      ? 'Payroll Desk'
      : /vpn|laptop|wifi/i.test(draftSubject)
        ? 'IT Desk'
        : 'HR Desk';
    const newId = `TKT-${Math.floor(710 + Math.random() * 200)}`;
    setTickets((prev) => [
      {
        id: newId,
        subject: draftSubject,
        desk,
        requester: actorName.split(' (')[0],
        assignee: null,
        priority: 'Medium',
        status: 'New',
        slaPercent: 10,
      },
      ...prev,
    ]);
    logAudit('7.6 Helpdesk', 'Raised Ticket', `${newId} (${desk})`);
    notify(`Ticket ${newId} routed to ${desk} (FR-174).`, 'success');
    setDraftSubject('');
  };

  const isPayQuery = /pay|salary|payslip|tax/i.test(draftSubject);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[var(--text)]">7.6 Helpdesk &amp; Employee Cases (Module N)</h1>
        <p className="text-[13px] text-[var(--text-muted)]">
          3 submodules · 13 FRs · Multi-Desk SLA (75%/100%/150%), AI Deflection &amp; Salary-PIN Gate, Concurrent Claim Decisions &amp; Reopen
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Total Tickets" value={tickets.length} sub={`${tickets.filter((t) => t.slaPercent >= 75).length} SLA ≥75% Alert`} />
        <KpiCard label="Avg First Response" value="42 mins" sub="Location Holiday Calendar SLA" />
        <KpiCard label="AI Deflection (FR-071)" value="Advisory" sub="Salary answers gated by FR-751 PIN" tone="ai" />
      </div>

      {/* Intake & AI Deflection */}
      <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold">
            <Sparkles className="h-4 w-4 text-[var(--ai-accent)]" strokeWidth={1.75} />
            FR-071 AI Helpdesk Triage &amp; FAQ Deflection
          </h2>
          <AIBadge />
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            placeholder="Describe your issue (try typing 'payslip' or 'vpn')..."
            value={draftSubject}
            onChange={(e) => setDraftSubject(e.target.value)}
            className="min-h-[40px] flex-1 rounded-[8px] border border-[var(--border-control)] px-3 text-[13px]"
          />
          <Button onClick={handleCreateTicket}>Submit Ticket</Button>
        </div>

        {isPayQuery && (
          <div className="rounded-[8px] bg-[var(--ai-accent-subtle)] p-3 text-[13px] space-y-2">
            {!pinVerified ? (
              <div className="flex flex-wrap items-center gap-2">
                <span>
                  <strong>FR-751 Salary PIN Required:</strong> Enter your session PIN (try <code>1234</code>) to view net pay via AI, or open the Payslip screen.
                </span>
                <input
                  type="password"
                  placeholder="PIN"
                  value={salaryPin}
                  onChange={(e) => setSalaryPin(e.target.value)}
                  className="min-h-[34px] w-24 rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-2 text-[12px]"
                />
                <Button
                  size="sm"
                  variant="ai"
                  onClick={() => {
                    if (salaryPin === '1234') {
                      setPinVerified(true);
                      notify('Salary PIN verified for current session (FR-751).', 'success');
                    } else {
                      notify('Invalid PIN (use 1234 in demo).', 'danger');
                    }
                  }}
                >
                  Verify PIN
                </Button>
              </div>
            ) : (
              <div className="text-[var(--success)] font-medium">
                AI Deflection Answer: Your latest released Nov 2026 net pay is ₹1,72,450 (PIN verified).
              </div>
            )}
          </div>
        )}
      </div>

      {/* Desk Queue & Request Catalogue */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['All', 'HR Desk', 'IT Desk', 'Payroll Desk', 'Admin/Facilities'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDeskFilter(d)}
              className={`min-h-[34px] rounded-[8px] px-3 text-[12px] font-medium cursor-pointer ${
                deskFilter === d ? 'bg-[var(--action-bg)] text-[var(--on-action)]' : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['VPN Access', 'Payslip Clarification', 'Laptop Issue'].map((tpl) => (
            <Button
              key={tpl}
              size="sm"
              variant="ghost"
              onClick={() => setDraftSubject(tpl)}
            >
              + {tpl}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {tickets
          .filter((t) => deskFilter === 'All' || t.desk === deskFilter)
          .map((t) => (
          <div key={t.id} className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <LifeBuoy className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
                <span className="font-semibold text-[14px]">{t.id} · {t.subject}</span>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={t.desk} tone="info" />
                <StatusBadge label={`SLA ${t.slaPercent}%`} tone={t.slaPercent >= 75 ? 'warning' : 'success'} />
                <StatusBadge label={t.status} />
              </div>
            </div>
            <div className="text-[12px] text-[var(--text-muted)]">
              Requester: {t.requester} · Assignee: {t.assignee ?? 'Unassigned'} · Priority: {t.priority}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {!t.assignee && (
                <Button size="sm" onClick={() => handleClaimTicket(t.id)}>Claim Ticket (FR-950)</Button>
              )}
              {t.status === 'In Progress' && (
                <Button
                  size="sm"
                  onClick={() => {
                    setTickets((prev) => prev.map((x) => (x.id === t.id ? { ...x, status: 'Resolved' } : x)));
                    logAudit('04 Helpdesk', 'Resolved Ticket (Outbound Event FR-959)', t.id);
                    notify(`Ticket ${t.id} resolved; ticket-resolved event emitted (FR-959).`, 'success');
                  }}
                >
                  Resolve Ticket
                </Button>
              )}
              {t.status === 'Resolved' && (
                <>
                  <select
                    aria-label="CSAT Rating"
                    value={csatRating[t.id] ?? t.csat ?? 5}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setCsatRating((prev) => ({ ...prev, [t.id]: val }));
                      setTickets((prev) => prev.map((x) => (x.id === t.id ? { ...x, csat: val } : x)));
                      notify(`CSAT ${val}/5 recorded (FR-174 AC8)`, 'success');
                    }}
                    className="min-h-[34px] rounded-[8px] border border-[var(--border-control)] px-2 text-[12px]"
                  >
                    <option value={5}>CSAT: 5 ★</option>
                    <option value={4}>CSAT: 4 ★</option>
                    <option value={3}>CSAT: 3 ★</option>
                    <option value={2}>CSAT: 2 ★</option>
                    <option value={1}>CSAT: 1 ★</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Reopen reason (within 7d window)..."
                    value={reopenReason}
                    onChange={(e) => setReopenReason(e.target.value)}
                    className="min-h-[34px] rounded-[8px] border border-[var(--border-control)] px-2 text-[12px]"
                  />
                  <Button size="sm" variant="secondary" onClick={() => handleReopenTicket(t.id)}>
                    Reopen Ticket (FR-955)
                  </Button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <AlertBanner
        tone="info"
        title="R2 Confidential & POSH Cases (FR-960)"
        message="POSH & Grievance cases route strictly to the Internal Committee with suppressed notification subjects and a 90-day statutory inquiry window."
      />
    </div>
  );
};
