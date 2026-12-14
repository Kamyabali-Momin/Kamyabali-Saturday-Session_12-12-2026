import React, { useState } from 'react';
import { Link2, ShieldAlert, Sparkles, UserCheck } from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { AIBadge, AlertBanner, Button, KpiCard, ProgressBar, StatusBadge } from '../../components/ui/Primitives';

export const OnboardingScreen: React.FC = () => {
  const {
    role,
    actorName,
    candidates,
    setCandidates,
    links,
    setLinks,
    logAudit,
    notify,
    openExitFromWorkflow,
  } = useHrms();

  const [tab, setTab] = useState<'links' | 'negotiation' | 'offers' | 'bgv' | 'readiness' | 'probation'>('negotiation');
  const [selectedId, setSelectedId] = useState(candidates[0]?.id ?? '');
  const [lockAmount, setLockAmount] = useState('2250000');
  const [overrideReason, setOverrideReason] = useState('');
  const [portalPrompt, setPortalPrompt] = useState("Welcome to the team, [First Name]! Let's get your Day One ready.");
  const [roundFixed, setRoundFixed] = useState('2100000');
  const [roundCounter, setRoundCounter] = useState('2280000');
  const [roundNotes, setRoundNotes] = useState('');
  const [docSlots, setDocSlots] = useState([
    { id: 'DS-1', name: 'Last 3 Months Payslips', status: 'Verified' },
    { id: 'DS-2', name: 'Current Offer / Increment Letter', status: 'Verified' },
    { id: 'DS-3', name: 'Current Compensation Self-Declaration', status: 'Pending Review' },
  ]);
  const [empCheckIn, setEmpCheckIn] = useState('Role expectations are clear; onboarding support is great.');
  const [mgrCheckIn, setMgrCheckIn] = useState('Strong ramp-up on multi-tenant APIs; on track for Day 30.');
  const [welcomeKitStatus, setWelcomeKitStatus] = useState<'Not Requested' | 'Requested' | 'Dispatched' | 'Delivered'>('Not Requested');

  const candidate = candidates.find((c) => c.id === selectedId) ?? candidates[0];
  const isHr = role === 'HR Manager' || role === 'Tenant Admin';

  const updateCandidate = (patch: Partial<NonNullable<typeof candidate>>) => {
    if (!candidate) return;
    setCandidates((prev) => prev.map((c) => (c.id === candidate.id ? { ...c, ...patch } : c)));
  };

  /* FR-111: Extend / Regenerate / Revoke candidate link */
  const handleExtendLink = (id: string) => {
    setLinks((prev) =>
      prev.map((l) => {
        if (l.id !== id) return l;
        if (l.status === 'Revoked') {
          notify('Revoked link cannot be extended — regenerate instead (FR-111).', 'danger');
          return l;
        }
        if (l.extensionsUsed >= 2 && role !== 'HR Manager' && role !== 'Tenant Admin') {
          notify('3rd extension requires HR Manager approval (FR-111 AC4).', 'warning');
          return l;
        }
        logAudit('6.1 Onboarding', 'Extended Candidate Link', `${l.candidateName} (${l.id})`);
        notify(`Extended ${l.id} within 30-day cap`, 'success');
        return { ...l, status: 'Active', extensionsUsed: l.extensionsUsed + 1, expiresAt: '2026-12-24' };
      })
    );
  };

  const handleRegenerateLink = (id: string) => {
    setLinks((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status: 'Active', issuedAt: '2026-12-12', expiresAt: '2026-12-19' } : l))
    );
    logAudit('6.1 Onboarding', 'Regenerated Candidate Link', id, 'Old token invalidated immediately');
    notify('New token generated; previous link now shows "This link is no longer valid"', 'info');
  };

  /* FR-108: Lock CTC & Band Exception Routing */
  const handleLockCtc = () => {
    if (!candidate) return;
    const amt = Number(lockAmount);
    if (!amt || amt <= 0) return;
    const overPct = ((amt - candidate.bandMax) / candidate.bandMax) * 100;
    let exceptionStatus: NonNullable<typeof candidate>['exceptionStatus'] = 'None';
    if (amt > candidate.bandMax) {
      exceptionStatus = overPct <= 10 ? 'Pending HR Manager' : 'Pending CXO';
      notify(`Locked CTC exceeds band max by ${overPct.toFixed(1)}% → routed to ${exceptionStatus}`, 'warning');
    } else {
      notify('Final CTC locked within band. Proceed to Offer.', 'success');
    }
    updateCandidate({ lockedCtc: amt, exceptionStatus });
    logAudit('6.1 Onboarding', 'Locked Compensation CTC', `${candidate.name}: ₹${amt.toLocaleString()}`, exceptionStatus);
  };

  /* FR-043 / FR-044: Offer Send & Accept */
  const handleSendOffer = () => {
    if (!candidate) return;
    if (candidate.exceptionStatus === 'Pending HR Manager' || candidate.exceptionStatus === 'Pending CXO') {
      notify('Offer blocked while offer-exception approval is pending (FR-043).', 'danger');
      return;
    }
    updateCandidate({ offerStatus: 'Sent' });
    logAudit('6.1 Onboarding', 'Sent Offer', candidate.name);
    notify('Offer sent (7-day link validity; never lapses from inactivity per FR-553)', 'success');
  };

  const handleAcceptOffer = () => {
    if (!candidate) return;
    updateCandidate({
      offerStatus: 'Accepted',
      offerAcceptedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' IST',
      offerAcceptedIp: '103.21.44.18',
    });
    logAudit('6.1 Onboarding', 'Candidate Accepted Offer', candidate.name, `eSign: ${candidate.eSignMode}`);
    notify('Offer accepted immutably! Unbundled BGV consent step is now available.', 'success');
  };

  /* FR-045 / FR-113: Resignation Verification & BGV Gate */
  const handleVerifyResignation = () => {
    if (!candidate) return;
    updateCandidate({
      resignationStatus: 'Notice Period Ongoing',
      bgvStatus: candidate.bgvStatus === 'Pending Resignation Confirmation' ? 'Sent' : candidate.bgvStatus,
    });
    logAudit('6.1 Onboarding', 'Resignation Verified', candidate.name);
    notify('Current-employer BGV hold released (FR-113 AC7).', 'success');
  };

  const handleOverrideBgv = () => {
    if (!candidate) return;
    if (!overrideReason.trim()) {
      notify('Mandatory override reason required (FR-045 AC6).', 'danger');
      return;
    }
    updateCandidate({
      bgvStatus: 'HR Override',
      bgvOverrideBy: actorName,
      bgvOverrideSecondApprover: 'Siddharth Shah (Exec)',
      provisioningStatus: 'Ready',
    });
    logAudit('6.1 Onboarding', 'BGV Override (2-Person Approved)', candidate.name, overrideReason);
    notify('BGV Gate cleared with 2-person approval. Start Onboard is now unlocked.', 'success');
    setOverrideReason('');
  };

  /* FR-047 / FR-049: Start Onboard & Day One */
  const handleStartOnboard = () => {
    if (!candidate) return;
    if (!['Completed', 'HR Override', 'No Response'].includes(candidate.bgvStatus) && !candidate.fresher) {
      notify('Start Onboard blocked until BGV Gate clears (FR-045).', 'danger');
      return;
    }
    updateCandidate({ provisioningStatus: 'Provisioned', readinessAssigned: true });
    logAudit('6.1 Onboarding', 'Start Onboard Executed (Idempotent)', candidate.name);
    notify('IT Provisioning & Readiness completed (FR-047/117).', 'success');
  };

  /* FR-052: Probation Outcome */
  const handleProbationDecision = (decision: 'Confirmed' | 'Extended' | 'Exited') => {
    if (!candidate) return;
    updateCandidate({ probationStatus: decision });
    logAudit('6.1 Onboarding', `Probation ${decision}`, candidate.name);
    if (decision === 'Exited') {
      openExitFromWorkflow(candidate.name, 'Engineering', 'Probation Exit', 'Probation outcome recorded as Exit (FR-052)');
    } else {
      notify(`Probation status updated to ${decision}`, 'success');
    }
  };

  const completedSteps = candidate
    ? [
        candidate.lockedCtc !== null,
        candidate.offerStatus === 'Accepted',
        candidate.bgvConsent === 'Granted',
        ['Completed', 'HR Override'].includes(candidate.bgvStatus),
        candidate.provisioningStatus === 'Provisioned',
        candidate.dayOneConfirmed,
      ].filter(Boolean).length
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text)]">6.1 Onboarding, Pre-boarding &amp; Probation (Module F)</h1>
          <p className="text-[13px] text-[var(--text-muted)]">
            9 submodules · 36 FRs · Candidate links, Negotiation ledger, Offer &amp; E-sign, BGV gate, Readiness &amp; Probation
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            aria-label="Select candidate"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="min-h-[40px] rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-3 text-[13px] font-medium"
          >
            {candidates.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} · {c.roleTitle}
              </option>
            ))}
          </select>
        </div>
      </div>

      {candidate && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Offer Status (FR-043/044)" value={candidate.offerStatus} sub={`eSign: ${candidate.eSignMode}`} />
          <KpiCard label="BGV Gate (FR-045)" value={candidate.bgvStatus} sub={`Consent: ${candidate.bgvConsent}`} />
          <KpiCard label="Provisioning (FR-047)" value={candidate.provisioningStatus} sub={`DOJ: ${candidate.joiningDate}`} />
          <KpiCard label="Probation (FR-051/052)" value={candidate.probationStatus} sub={`Day ${candidate.probationDay} Check-in`} />
        </div>
      )}

      {candidate && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4">
          <ProgressBar value={Math.round((completedSteps / 6) * 100)} label={`FR-050 Recruitment-to-Joining Progress Tracker (${completedSteps}/6 milestones)`} />
        </div>
      )}

      {/* Submodule Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-2">
        {[
          { id: 'links', label: '6.1.1 Links & Wording' },
          { id: 'negotiation', label: '6.1.2 Negotiation Ledger' },
          { id: 'offers', label: '6.1.3 Offer & E-Sign' },
          { id: 'bgv', label: '6.1.4 Resignation & BGV Gate' },
          { id: 'readiness', label: '6.1.5–6.1.8 Readiness & Day 1' },
          { id: 'probation', label: '6.1.9 Probation' },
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

      {/* 6.1.1 Links & Wording */}
      {tab === 'links' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)]">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <Link2 className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
              FR-111 Candidate Link Lifecycle (Max 30-day Cap)
            </h2>
            <div className="mt-4 space-y-3">
              {links.map((l) => (
                <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border)] p-3">
                  <div>
                    <div className="font-semibold text-[13px]">{l.candidateName} · {l.type}</div>
                    <div className="text-[12px] text-[var(--text-muted)]">
                      Issued {l.issuedAt} · Expires {l.expiresAt} · Extensions: {l.extensionsUsed}/2
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge label={l.status} />
                    <Button size="sm" variant="secondary" onClick={() => handleExtendLink(l.id)}>Extend</Button>
                    <Button size="sm" variant="ghost" onClick={() => handleRegenerateLink(l.id)}>Regenerate</Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)]">
            <h2 className="text-[16px] font-semibold">FR-112 Positive &amp; Celebratory Candidate Wording</h2>
            <p className="mt-1 text-[12px] text-[var(--text-muted)]">
              Placeholder validation active; blank text restores shipped default.
            </p>
            <textarea
              rows={3}
              value={portalPrompt}
              onChange={(e) => setPortalPrompt(e.target.value)}
              className="mt-3 w-full rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] p-3 text-[13px]"
            />
            <div className="mt-3 flex justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => setPortalPrompt("Welcome to the team, [First Name]! Let's get your Day One ready.")}
              >
                Restore Default
              </Button>
              <Button
                onClick={() => {
                  logAudit('6.1 Onboarding', 'Updated Candidate Prompt', 'Welcome Banner');
                  notify('Celebratory prompt saved & audited (FR-112)', 'success');
                }}
              >
                Save Wording
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 6.1.2 Negotiation Ledger */}
      {tab === 'negotiation' && candidate && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
          {!isHr ? (
            <AlertBanner
              tone="danger"
              title="Access Restricted (FR-108 AC5)"
              message="Negotiation workspace and compensation ledger are visible only to HR and Compensation Approvers."
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[16px] font-semibold">FR-108 Salary Negotiation Workspace &amp; Benchmark</h2>
                <AIBadge label="AI Recommended Range: ₹21.0L – ₹23.2L" />
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="rounded-[8px] bg-[var(--surface-alt)] p-3">
                  <div className="text-[11px] text-[var(--text-muted)]">Approved Band ({candidate.roleTitle})</div>
                  <div className="mt-1 font-semibold tabular-nums">
                    ₹{(candidate.bandMin / 100000).toFixed(1)}L – ₹{(candidate.bandMax / 100000).toFixed(1)}L
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">Midpoint: ₹{(candidate.bandMid / 100000).toFixed(1)}L</div>
                </div>
                <div className="rounded-[8px] bg-[var(--surface-alt)] p-3">
                  <div className="text-[11px] text-[var(--text-muted)]">Internal Parity (Cohort ≥ 5 rule)</div>
                  {candidate.parityCohortCount >= 5 ? (
                    <div className="mt-1 font-semibold tabular-nums">
                      Median ₹{(candidate.parityMedian / 100000).toFixed(1)}L ({candidate.parityCohortCount} peers)
                    </div>
                  ) : (
                    <div className="mt-1 text-[13px] font-medium text-[var(--warning)]">
                      Not enough data ({candidate.parityCohortCount} &lt; 5 minimum cohort)
                    </div>
                  )}
                </div>
                <div className="rounded-[8px] bg-[var(--surface-alt)] p-3">
                  <div className="text-[11px] text-[var(--text-muted)]">Candidate Expectation</div>
                  <div className="mt-1 font-semibold tabular-nums">₹{(candidate.expectedCtc / 100000).toFixed(1)}L</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Current: ₹{(candidate.currentCtc / 100000).toFixed(1)}L</div>
                </div>
              </div>

              <div className="flex flex-wrap items-end gap-3 border-t border-[var(--border)] pt-4">
                <div>
                  <label className="block text-[12px] font-medium text-[var(--text-muted)]">Final Agreed CTC (INR)</label>
                  <input
                    type="number"
                    value={lockAmount}
                    onChange={(e) => setLockAmount(e.target.value)}
                    className="mt-1 min-h-[40px] rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-3 text-[13px] tabular-nums"
                  />
                </div>
                <Button onClick={handleLockCtc}>Lock Final Agreed CTC &amp; Proceed</Button>
                {candidate.exceptionStatus !== 'None' && <StatusBadge label={candidate.exceptionStatus} />}
              </div>

              {/* FR-108 Immutable Round Logger & FR-109 Pre-Negotiation Docs */}
              <div className="grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-4 lg:grid-cols-2">
                <div className="space-y-2">
                  <div className="text-[13px] font-semibold">FR-108 Immutable Negotiation Ledger ({candidate.rounds.length} rounds)</div>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="number"
                      value={roundFixed}
                      onChange={(e) => setRoundFixed(e.target.value)}
                      placeholder="Proposed Fixed"
                      className="min-h-[36px] w-32 rounded-[8px] border border-[var(--border-control)] px-2 text-[12px] tabular-nums"
                    />
                    <input
                      type="number"
                      value={roundCounter}
                      onChange={(e) => setRoundCounter(e.target.value)}
                      placeholder="Counter"
                      className="min-h-[36px] w-32 rounded-[8px] border border-[var(--border-control)] px-2 text-[12px] tabular-nums"
                    />
                    <input
                      type="text"
                      value={roundNotes}
                      onChange={(e) => setRoundNotes(e.target.value)}
                      placeholder="Round notes..."
                      className="min-h-[36px] flex-1 rounded-[8px] border border-[var(--border-control)] px-2 text-[12px]"
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const nextRound = {
                          round: candidate.rounds.length + 1,
                          date: '2026-12-12',
                          mode: 'Call' as const,
                          proposedFixed: Number(roundFixed),
                          proposedVariable: 150000,
                          joiningBonus: 50000,
                          candidateCounter: Number(roundCounter),
                          notes: roundNotes || 'Logged negotiation round.',
                        };
                        updateCandidate({ rounds: [...candidate.rounds, nextRound] });
                        logAudit('6.1 Onboarding', `Logged Negotiation Round #${nextRound.round}`, candidate.name);
                        notify(`Round #${nextRound.round} saved immutably (FR-108)`, 'success');
                        setRoundNotes('');
                      }}
                    >
                      Log Round
                    </Button>
                  </div>
                  <div className="space-y-1.5">
                    {candidate.rounds.map((r) => (
                      <div key={r.round} className="rounded-[6px] border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-2 text-[12px]">
                        <strong>Round {r.round}</strong> ({r.date} · {r.mode}) · Proposed ₹{(r.proposedFixed / 100000).toFixed(1)}L vs Counter ₹{(r.candidateCounter / 100000).toFixed(1)}L — {r.notes}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-[13px] font-semibold">FR-109 Pre-Negotiation Document Portal ({candidate.country} Rules)</div>
                  {docSlots.map((ds) => (
                    <div key={ds.id} className="flex items-center justify-between rounded-[6px] border border-[var(--border)] px-3 py-2 text-[12px]">
                      <span>{ds.name}</span>
                      <div className="flex items-center gap-2">
                        <StatusBadge label={ds.status} />
                        {ds.status !== 'Verified' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setDocSlots((prev) => prev.map((x) => (x.id === ds.id ? { ...x, status: 'Verified' } : x)));
                              logAudit('6.1 Onboarding', 'Verified Pre-Negotiation Doc', ds.name);
                              notify(`${ds.name} marked Verified (FR-109)`, 'success');
                            }}
                          >
                            Verify
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* 6.1.3 Offer & E-Sign */}
      {tab === 'offers' && candidate && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold">FR-043 / FR-044 / FR-136 Offer &amp; E-Signature</h2>
            <StatusBadge label={candidate.offerStatus} />
          </div>
          <p className="text-[13px] text-[var(--text-muted)]">
            FR-553 enforced: Offers never lapse from portal inactivity; only FR-111 link expiry ends an offer.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleSendOffer} disabled={!isHr}>Send Offer Letter</Button>
            <Button variant="secondary" onClick={handleAcceptOffer}>Simulate Candidate Accept (IP + Timestamp)</Button>
            <Button
              variant="secondary"
              disabled={candidate.offerStatus !== 'Accepted'}
              onClick={() => {
                updateCandidate({ bgvConsent: 'Granted' });
                logAudit('6.1 Onboarding', 'Unbundled BGV Consent Granted', candidate.name, candidate.bgvConsentVersion);
                notify('Versioned BGV consent recorded (FR-552)', 'success');
              }}
            >
              Grant Unbundled BGV Consent ({candidate.bgvConsentVersion})
            </Button>
          </div>
          {candidate.offerAcceptedAt && (
            <AlertBanner
              tone="success"
              title="Immutable Offer Acceptance Recorded"
              message={`Accepted at ${candidate.offerAcceptedAt} · IP ${candidate.offerAcceptedIp} · Mode: ${candidate.eSignMode}`}
            />
          )}
        </div>
      )}

      {/* 6.1.4 Resignation & BGV Gate */}
      {tab === 'bgv' && candidate && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold">FR-113 Resignation &amp; FR-045 BGV Provisioning Gate</h2>
            <StatusBadge label={candidate.bgvStatus} />
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-[8px] border border-[var(--border)] p-3">
              <div className="text-[12px] font-medium text-[var(--text-muted)]">Current-Employer Protection (FR-045 AC2)</div>
              <div className="mt-1 font-semibold">Resignation Status: {candidate.resignationStatus}</div>
              <Button size="sm" variant="secondary" className="mt-3" onClick={handleVerifyResignation}>
                Verify Resignation &amp; Release BGV Hold
              </Button>
            </div>
            <div className="rounded-[8px] border border-[var(--border)] p-3">
              <div className="text-[12px] font-medium text-[var(--text-muted)]">HR Review Needed / Override (2nd Approver Required)</div>
              <input
                type="text"
                placeholder="Mandatory override reason..."
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                className="mt-2 min-h-[36px] w-full rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-3 text-[12px]"
              />
              <Button size="sm" className="mt-2" disabled={!isHr} onClick={handleOverrideBgv}>
                Approve BGV Override (with 2nd Approver)
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 6.1.5–6.1.8 Readiness & Day One */}
      {tab === 'readiness' && candidate && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold">FR-046 / FR-047 / FR-117 Readiness &amp; Day One</h2>
            <AIBadge label="AI Pre-Joining Topics (FR-046)" />
          </div>
          <ul className="list-disc ps-5 text-[13px] text-[var(--text-muted)]">
            {candidate.aiPrepTopics.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleStartOnboard}>
              <UserCheck className="h-4 w-4" strokeWidth={1.75} />
              Start Onboard (BGV-Gated)
            </Button>
            <Button
              variant="secondary"
              disabled={candidate.provisioningStatus !== 'Provisioned'}
              onClick={() => {
                updateCandidate({ dayOneConfirmed: true });
                logAudit('6.1 Onboarding', 'Day One Arrival Confirmed', candidate.name);
                notify('Candidate converted to Employee (Probation) — FR-049', 'success');
              }}
            >
              Confirm Day-One Arrival
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                const next = welcomeKitStatus === 'Not Requested' ? 'Requested' : welcomeKitStatus === 'Requested' ? 'Dispatched' : 'Delivered';
                setWelcomeKitStatus(next);
                logAudit('6.1 Onboarding', `Welcome Kit → ${next} (R2 FR-560)`, candidate.name);
                notify(`Welcome kit status: ${next} (FR-560 R2)`, 'info');
              }}
            >
              Welcome Kit (R2): {welcomeKitStatus}
            </Button>
          </div>
        </div>
      )}

      {/* 6.1.9 Probation */}
      {tab === 'probation' && candidate && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold">FR-051 / FR-052 Probation Monitoring &amp; Outcome</h2>
            <StatusBadge label={candidate.probationStatus} />
          </div>
          <AlertBanner
            tone="info"
            title="Server-Side Answer Privacy Enforced (FR-051)"
            message="Employee and Reporting Manager never see each other's raw check-in answers. AI risk analysis is HR-only."
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-[8px] border border-[var(--border)] p-3 space-y-2">
              <div className="text-[12px] font-semibold">Employee Day-{candidate.probationDay} Check-In (HR-Only Raw View)</div>
              {role === 'Reporting Manager' ? (
                <div className="text-[12px] italic text-[var(--text-muted)]">Hidden from Reporting Manager (FR-051 AC6)</div>
              ) : (
                <textarea
                  rows={2}
                  value={empCheckIn}
                  onChange={(e) => setEmpCheckIn(e.target.value)}
                  className="w-full rounded-[6px] border border-[var(--border-control)] p-2 text-[12px]"
                />
              )}
            </div>
            <div className="rounded-[8px] border border-[var(--border)] p-3 space-y-2">
              <div className="text-[12px] font-semibold">Manager Day-{candidate.probationDay} Check-In</div>
              {role === 'Employee' ? (
                <div className="text-[12px] italic text-[var(--text-muted)]">Hidden from Employee (FR-051 AC6)</div>
              ) : (
                <textarea
                  rows={2}
                  value={mgrCheckIn}
                  onChange={(e) => setMgrCheckIn(e.target.value)}
                  className="w-full rounded-[6px] border border-[var(--border-control)] p-2 text-[12px]"
                />
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => handleProbationDecision('Confirmed')} disabled={!isHr}>
              Confirm Employment
            </Button>
            <Button variant="secondary" onClick={() => handleProbationDecision('Extended')} disabled={!isHr}>
              Extend Probation Cycle
            </Button>
            <Button variant="danger" onClick={() => handleProbationDecision('Exited')} disabled={!isHr}>
              <ShieldAlert className="h-4 w-4" strokeWidth={1.75} />
              Record Exit (Auto-Initiates FR-053)
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
