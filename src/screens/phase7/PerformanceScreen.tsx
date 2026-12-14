import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Sparkles, TrendingUp } from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { AIBadge, AlertBanner, Button, KpiCard, ProgressBar, StatusBadge } from '../../components/ui/Primitives';

export const PerformanceScreen: React.FC = () => {
  const [searchParams] = useSearchParams();
  const {
    role,
    actorName,
    okrs,
    setOkrs,
    reviews,
    setReviews,
    pips,
    setPips,
    logAudit,
    notify,
    openExitFromWorkflow,
  } = useHrms();

  const [tab, setTab] = useState<'okrs' | 'meetings' | 'appraisals' | 'calibration' | 'pip'>('okrs');
  const [okrIntent, setOkrIntent] = useState('');
  const [aiDraftTitle, setAiDraftTitle] = useState<string | null>(null);
  const [calNote, setCalNote] = useState('');
  const [pipNote, setPipNote] = useState('');
  const [meetingAgenda, setMeetingAgenda] = useState('Review Q4 OKR progress & biometric hardening blockers');
  const [privateMgrNote, setPrivateMgrNote] = useState('Ready for L6 stretch assignment in Q1.');
  const [actionItems, setActionItems] = useState([
    { id: 'ACT-1', text: 'Complete RFC 9457 error audit (Carried forward)', owner: 'Aarav Mehta', done: false },
  ]);
  const [newActionText, setNewActionText] = useState('');

  useEffect(() => {
    const q = searchParams.get('tab');
    if (q === 'okrs' || q === 'meetings' || q === 'appraisals' || q === 'calibration' || q === 'pip') {
      setTab(q);
    }
  }, [searchParams]);

  const isHr = role === 'HR Manager' || role === 'Tenant Admin';
  const isEmployee = role === 'Employee';

  const handleGenerateAiOkr = () => {
    if (!okrIntent.trim()) return;
    setAiDraftTitle(`Deliver ${okrIntent.trim()} with ≥95% SLA & zero regressions`);
  };

  const handleConfirmAiOkr = () => {
    if (!aiDraftTitle) return;
    setOkrs((prev) => [
      {
        id: `OKR-${Math.floor(10 + Math.random() * 90)}`,
        level: 'Individual',
        title: aiDraftTitle,
        owner: actorName,
        weight: 25,
        progress: 0,
        status: 'On Track',
        aiGenerated: true,
      },
      ...prev,
    ]);
    logAudit('7.1 Performance', 'Confirmed AI OKR Draft', aiDraftTitle);
    notify('AI-drafted OKR saved after human confirmation (FR-070)', 'success');
    setAiDraftTitle(null);
    setOkrIntent('');
  };

  const handlePublishReview = (revId: string) => {
    if (!isHr) {
      notify('Only HR Admin can publish appraisal cycles (FR-119).', 'danger');
      return;
    }
    setReviews((prev) => prev.map((r) => (r.id === revId ? { ...r, cycleStatus: 'Published' } : r)));
    logAudit('7.1 Performance', 'Published Appraisal Results', revId);
    notify('Cycle published! Employees can now view permitted ratings & acknowledge.', 'success');
  };

  const handleAckReview = (revId: string) => {
    setReviews((prev) => prev.map((r) => (r.id === revId ? { ...r, acknowledged: true } : r)));
    logAudit('7.1 Performance', 'Acknowledged Published Review', revId);
    notify('Review acknowledgement recorded with timestamp (FR-651).', 'success');
  };

  const handleCalibrate = (revId: string, delta: number) => {
    if (!calNote.trim()) {
      notify('Calibration adjustment requires a mandatory rationale note (FR-143 AC2).', 'danger');
      return;
    }
    setReviews((prev) =>
      prev.map((r) =>
        r.id === revId
          ? { ...r, calibratedRating: Math.max(1, Math.min(5, r.calibratedRating + delta)), calibrationNote: calNote }
          : r
      )
    );
    logAudit('7.1 Performance', 'Calibration Rating Adjusted', revId, calNote);
    notify('Calibration adjustment committed to audit ledger.', 'success');
    setCalNote('');
  };

  const handlePipSignOff = (pipId: string) => {
    const pip = pips.find((p) => p.id === pipId);
    if (!pip) return;
    if (!isHr) {
      notify('Only HR can sign off a Draft PIP/DAP (FR-091 AC1).', 'danger');
      return;
    }
    if (actorName === pip.creatorName || actorName.includes(pip.employeeName) || actorName === pip.managerName) {
      notify('HR sign-off must be from someone other than creator, employee, or manager (FR-091 AC5).', 'danger');
      return;
    }
    setPips((prev) => prev.map((p) => (p.id === pipId ? { ...p, status: 'Active', hrSignedOffBy: actorName } : p)));
    logAudit('7.1 Performance', 'PIP Signed Off & Activated', pipId);
    notify('PIP activated (FR-091).', 'success');
  };

  const handleEscalatePipToExit = (pipId: string) => {
    const pip = pips.find((p) => p.id === pipId);
    if (!pip || !isHr) {
      notify('Only HR may escalate an unresolved PIP to exit (FR-091 AC7).', 'danger');
      return;
    }
    setPips((prev) => prev.map((p) => (p.id === pipId ? { ...p, status: 'Escalated to Exit' } : p)));
    openExitFromWorkflow(pip.employeeName, 'Finance', 'PIP Escalation', `Unresolved PIP ${pip.id} escalated by HR`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text)]">7.1 Performance Management (Module H)</h1>
          <p className="text-[13px] text-[var(--text-muted)]">
            7 submodules · 27 FRs · OKRs, Appraisal Cycles, C-09 Visibility, 360 Floor (≥3), Calibration, 9-Box &amp; PIP/DAP
          </p>
        </div>
        <AIBadge label="AI OKR & Summaries Advisory Only" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <KpiCard label="Active OKRs (FR-141)" value={okrs.length} sub={`${okrs.filter((o) => o.status === 'At Risk').length} At Risk (≤50 cap)`} />
        <KpiCard label="Appraisal Reviews" value={reviews.length} sub={`${reviews.filter((r) => r.acknowledged).length} Acknowledged`} />
        <KpiCard label="Active PIP / DAP (FR-091)" value={pips.length} sub="Mandatory HR Sign-Off" />
        <KpiCard label="Bonus Points (FR-652)" value="Idempotent" sub="Archived settings preserved" />
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-2">
        {[
          { id: 'okrs', label: '01 · Goals & AI OKRs' },
          { id: 'meetings', label: '01 · 1:1 Meetings (FR-138)' },
          { id: 'appraisals', label: '01/02 · Cycles & 360' },
          { id: 'calibration', label: '02 · Calibration & 9-Box' },
          { id: 'pip', label: '02 · PIP / DAP Sub-Module' },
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

      {tab === 'okrs' && (
        <div className="space-y-4">
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-[14px] font-semibold">FR-070 AI-Assisted Individual Goal (OKR) Drafting</div>
              <AIBadge />
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                placeholder="Enter plain-language goal intent..."
                value={okrIntent}
                onChange={(e) => setOkrIntent(e.target.value)}
                className="min-h-[40px] flex-1 rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-3 text-[13px]"
              />
              <Button variant="ai" onClick={handleGenerateAiOkr}>
                <Sparkles className="h-4 w-4" strokeWidth={1.75} />
                Draft with Sqalible AI
              </Button>
            </div>
            {aiDraftTitle && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] bg-[var(--ai-accent-subtle)] p-3 text-[13px]">
                <span><strong>Draft:</strong> {aiDraftTitle}</span>
                <Button size="sm" onClick={handleConfirmAiOkr}>Confirm &amp; Save Goal</Button>
              </div>
            )}
          </div>

          <div className="space-y-2">
            {okrs.map((o) => (
              <div key={o.id} className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <StatusBadge label={o.level} tone="info" />
                      <span className="font-semibold text-[14px]">{o.title}</span>
                      {o.aiGenerated && <AIBadge label="AI Drafted" />}
                    </div>
                    <div className="mt-1 text-[12px] text-[var(--text-muted)]">Owner: {o.owner} · Weight: {o.weight}%</div>
                  </div>
                  <StatusBadge label={o.status} />
                </div>
                <div className="mt-3">
                  <ProgressBar value={o.progress} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'meetings' && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <Calendar className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
              FR-138 1:1 Meetings (Shared Agenda, Private Manager Notes &amp; Carry-Forward Actions)
            </h2>
            <StatusBadge label="Series Active" tone="info" />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-[12px] font-semibold text-[var(--text-muted)]">Shared Agenda &amp; Notes</label>
              <textarea
                rows={3}
                value={meetingAgenda}
                onChange={(e) => setMeetingAgenda(e.target.value)}
                className="w-full rounded-[8px] border border-[var(--border-control)] p-2.5 text-[13px]"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-[12px] font-semibold text-[var(--text-muted)]">Manager-Private Notes (Hidden from Employee)</label>
              {isEmployee ? (
                <AlertBanner tone="warning" title="Private to Manager" message="Manager-private notes are strictly inaccessible to reportees (FR-138 AC1)." />
              ) : (
                <textarea
                  rows={3}
                  value={privateMgrNote}
                  onChange={(e) => setPrivateMgrNote(e.target.value)}
                  className="w-full rounded-[8px] border border-[var(--border-control)] p-2.5 text-[13px]"
                />
              )}
            </div>
          </div>
          <div className="space-y-2 border-t border-[var(--border)] pt-3">
            <div className="text-[13px] font-semibold">Carry-Forward Action Items</div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add action item..."
                value={newActionText}
                onChange={(e) => setNewActionText(e.target.value)}
                className="min-h-[36px] flex-1 rounded-[8px] border border-[var(--border-control)] px-3 text-[12px]"
              />
              <Button
                size="sm"
                onClick={() => {
                  if (!newActionText.trim()) return;
                  setActionItems((prev) => [...prev, { id: `ACT-${Date.now()}`, text: newActionText, owner: actorName, done: false }]);
                  logAudit('01 Performance', 'Added 1:1 Action Item', newActionText);
                  setNewActionText('');
                }}
              >
                Add Action
              </Button>
            </div>
            {actionItems.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-[6px] border border-[var(--border)] px-3 py-2 text-[12px]">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={a.done}
                    onChange={() => setActionItems((prev) => prev.map((x) => (x.id === a.id ? { ...x, done: !x.done } : x)))}
                  />
                  <span className={a.done ? 'line-through text-[var(--text-muted)]' : ''}>{a.text}</span>
                </label>
                <StatusBadge label={a.done ? 'Completed' : 'Carries Forward'} tone={a.done ? 'success' : 'warning'} />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'appraisals' && (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-[14px]">{r.employeeName} · {r.cycleName}</div>
                  <div className="text-[12px] text-[var(--text-muted)]">
                    Self: {r.selfSubmitted ? 'Submitted' : 'Pending'} · Manager: {r.managerSubmitted ? 'Submitted' : 'Pending'}
                  </div>
                </div>
                <StatusBadge label={r.cycleStatus} />
              </div>

              {r.cycleStatus !== 'Published' && isEmployee ? (
                <AlertBanner
                  tone="info"
                  title="Pre-Publish Visibility Gate (FR-119 AC1)"
                  message="Final rating, manager comments, and 360 feedback remain hidden until HR publishes results."
                />
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] bg-[var(--surface-alt)] p-3 text-[13px]">
                  <div>
                    Final Rating: <strong className="tabular-nums">{r.calibratedRating} / 5</strong> · 360 Peer Summary:{' '}
                    {r.peerCount >= 3 ? (
                      <span className="text-[var(--success)]">Visible ({r.peerCount} peers)</span>
                    ) : (
                      <span className="text-[var(--warning)]">Suppressed ({r.peerCount} &lt; 3 min cohort)</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {r.cycleStatus !== 'Published' && isHr && (
                      <Button size="sm" onClick={() => handlePublishReview(r.id)}>Publish Results</Button>
                    )}
                    {r.cycleStatus === 'Published' && !r.acknowledged && (
                      <Button size="sm" variant="secondary" onClick={() => handleAckReview(r.id)}>Acknowledge Review (FR-651)</Button>
                    )}
                    {r.acknowledged && <StatusBadge label="Acknowledged" tone="success" />}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'calibration' && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
          {isEmployee ? (
            <AlertBanner
              tone="danger"
              title="HR / Leadership Only (FR-119 / FR-143)"
              message="Calibration notes, pre-calibration ratings, and 9-box potential placements are never visible to employees."
            />
          ) : (
            <>
              <div className="flex items-center gap-2 text-[16px] font-semibold">
                <TrendingUp className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
                FR-143 Calibration &amp; 9-Box Matrix (Mandatory Adjustment Rationale)
              </div>
              <input
                type="text"
                placeholder="Mandatory calibration adjustment note..."
                value={calNote}
                onChange={(e) => setCalNote(e.target.value)}
                className="min-h-[40px] w-full rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-3 text-[13px]"
              />
              {reviews.map((r) => (
                <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border)] p-3 text-[13px]">
                  <div>
                    <strong>{r.employeeName}</strong> · Provisional: {r.provisionalRating} → Calibrated: <strong>{r.calibratedRating}</strong> · 9-Box Potential: <StatusBadge label={r.potential} tone="ai" />
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => handleCalibrate(r.id, 1)}>+1</Button>
                    <Button size="sm" variant="secondary" onClick={() => handleCalibrate(r.id, -1)}>-1</Button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {tab === 'pip' && (
        <div className="space-y-3">
          {pips.map((p) => (
            <div key={p.id} className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-[15px]">{p.id} · {p.employeeName} ({p.tier} · {p.durationDays} days)</div>
                  <div className="text-[12px] text-[var(--text-muted)]">Creator: {p.creatorName} · Manager: {p.managerName}</div>
                </div>
                <StatusBadge label={p.status} />
              </div>
              <div className="flex flex-wrap gap-2">
                {p.status === 'Draft' && (
                  <Button size="sm" onClick={() => handlePipSignOff(p.id)}>HR Sign-Off &amp; Activate</Button>
                )}
                {p.status === 'Active' && (
                  <>
                    <input
                      type="text"
                      placeholder="Dispute reason..."
                      value={pipNote}
                      onChange={(e) => setPipNote(e.target.value)}
                      className="min-h-[36px] rounded-[8px] border border-[var(--border-control)] px-3 text-[12px]"
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        if (!pipNote.trim()) return;
                        setPips((prev) => prev.map((x) => (x.id === p.id ? { ...x, status: 'Disputed', disputeReason: pipNote } : x)));
                        logAudit('7.1 Performance', 'PIP Disputed', p.id, pipNote);
                        notify('PIP milestone paused pending HR dispute review (FR-091).', 'warning');
                        setPipNote('');
                      }}
                    >
                      Raise Dispute
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => handleEscalatePipToExit(p.id)}>
                      HR Escalate to Exit (FR-053)
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
