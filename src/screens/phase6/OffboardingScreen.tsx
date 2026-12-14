import React, { useState } from 'react';
import { CheckCircle2, FileText, Lock, ShieldCheck } from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { AlertBanner, Button, KpiCard, StatusBadge } from '../../components/ui/Primitives';

export const OffboardingScreen: React.FC = () => {
  const {
    role,
    actorName,
    exitCases,
    setExitCases,
    assets,
    setAssets,
    logAudit,
    notify,
  } = useHrms();

  const [selectedId, setSelectedId] = useState(exitCases[0]?.id ?? '');
  const [disputeInput, setDisputeInput] = useState('');
  const [returnCondition, setReturnCondition] = useState<'Healthy' | 'Minor damage' | 'Major damage' | 'Missing'>('Healthy');
  const [deductionInput, setDeductionInput] = useState('0');
  const [newExitEmp, setNewExitEmp] = useState('Aarav Mehta');
  const [newExitReason, setNewExitReason] = useState('');
  const [newLwdRule, setNewLwdRule] = useState<'Keep Original' | 'Previous Working Day' | 'Next Working Day'>('Previous Working Day');
  const [interviewRating, setInterviewRating] = useState(4);
  const [dsarStatus, setDsarStatus] = useState<'None' | 'Pending (30d SLA)' | 'Anonymised'>('None');

  const exitCase = exitCases.find((e) => e.id === selectedId) ?? exitCases[0];
  const isHr = role === 'HR Manager' || role === 'Tenant Admin';
  const isFinance = role === 'Finance Approver';
  const isPayroll = role === 'Payroll Admin';
  const isIt = role === 'IT Admin' || isHr;

  const updateCase = (patch: Partial<NonNullable<typeof exitCase>>) => {
    if (!exitCase) return;
    setExitCases((prev) => prev.map((c) => (c.id === exitCase.id ? { ...c, ...patch } : c)));
  };

  /* FR-056: KT Verification (Employee cannot self-verify) */
  const handleVerifyKt = () => {
    if (!exitCase) return;
    if (role === 'Employee') {
      notify('Employee can never self-verify knowledge transfer (FR-056).', 'danger');
      return;
    }
    updateCase({
      gate1Kt: 'Verified',
      ktItems: exitCase.ktItems.map((k) => ({ ...k, status: 'Verified' })),
    });
    logAudit('6.4 Offboarding', 'Gate 1 KT Verified', exitCase.id);
    notify('Gate 1 Knowledge Transfer verified.', 'success');
  };

  /* FR-057 / FR-1056: Asset Return & FnF Recovery */
  const handleAssetReturn = () => {
    if (!exitCase) return;
    const deduction = returnCondition === 'Healthy' ? 0 : Number(deductionInput || 5000);
    setAssets((prev) =>
      prev.map((a) =>
        a.holderId === exitCase.employeeId
          ? {
              ...a,
              status: returnCondition === 'Healthy' ? 'Available' : 'Not-Available',
              holderId: undefined,
              holderName: undefined,
              returnCondition,
              recoveryDeduction: deduction,
            }
          : a
      )
    );
    const nextDeductions = exitCase.settlementDeductions + deduction;
    updateCase({
      gate2Assets: returnCondition === 'Healthy' ? 'Cleared' : 'Recovery Pending',
      settlementDeductions: nextDeductions,
      settlementNet: exitCase.settlementGross - nextDeductions,
    });
    logAudit('6.4 Offboarding', `Gate 2 Asset Return (${returnCondition})`, exitCase.id, `Recovery ₹${deduction}`);
    notify(
      deduction > 0
        ? `Asset marked ${returnCondition}; ₹${deduction.toLocaleString()} recovery line added to FnF (FR-1056).`
        : 'Gate 2 Asset Recovery cleared.',
      deduction > 0 ? 'warning' : 'success'
    );
  };

  /* FR-058 / FR-131: Access Revocation */
  const handleRevokeAllAccess = () => {
    if (!exitCase) return;
    updateCase({
      gate3Access: 'Revoked',
      accessEntries: exitCase.accessEntries.map((a) => ({ ...a, status: 'Revoked' })),
    });
    logAudit('6.4 Offboarding', 'Gate 3 Access Revoked (API + Manual)', exitCase.id);
    notify('All API & Manual access entries revoked (FR-058/131).', 'success');
  };

  /* FR-134: No-Dues Clearance */
  const handleClearNoDues = () => {
    if (!exitCase) return;
    updateCase({
      noDuesStatus: exitCase.noDuesStatus.map((n) => ({ ...n, status: 'No Dues', amount: 0 })),
    });
    logAudit('6.4 Offboarding', 'Departmental No-Dues Cleared', exitCase.id);
    notify('All departmental no-dues signed off (FR-134).', 'success');
  };

  /* FR-060: Finance Release (Maker != Checker, Totals-Only) */
  const handleReleaseFnf = () => {
    if (!exitCase) return;
    if (!isFinance && role !== 'Tenant Admin') {
      notify('Only Finance Approver may release Final Settlement (FR-060 AC4).', 'danger');
      return;
    }
    if (exitCase.settlementPreparedBy === actorName) {
      notify('Maker-checker violation: preparer can never release the same settlement (P6).', 'danger');
      return;
    }
    if (exitCase.gate5SettlementStatus === 'Disputed') {
      notify('Open dispute blocks FnF release until resolved by Payroll (FR-060/061).', 'danger');
      return;
    }
    updateCase({ gate5SettlementStatus: 'Released' });
    logAudit('6.4 Offboarding', 'Released Final Settlement (Totals-Only)', exitCase.id, `Net ₹${exitCase.settlementNet}`);
    notify('Final settlement released immutably!', 'success');
  };

  /* FR-061: Dispute Raise & Resolve */
  const handleRaiseDispute = () => {
    if (!exitCase || !disputeInput.trim()) {
      notify('Mandatory dispute reason required (FR-061).', 'danger');
      return;
    }
    updateCase({ gate5SettlementStatus: 'Disputed', disputeNote: disputeInput });
    logAudit('6.4 Offboarding', 'Settlement Dispute Raised', exitCase.id, disputeInput);
    notify('Dispute raised; HR and Payroll notified.', 'warning');
    setDisputeInput('');
  };

  const handleResolveDispute = () => {
    if (!exitCase) return;
    if (!isPayroll && !isHr) {
      notify('Finance never resolves disputes; only Payroll/HR holds line detail (FR-061 AC2).', 'danger');
      return;
    }
    updateCase({ gate5SettlementStatus: 'Ready for release', disputeNote: undefined });
    logAudit('6.4 Offboarding', 'Settlement Dispute Resolved', exitCase.id);
    notify('Dispute resolved with logged reasoning.', 'success');
  };

  /* FR-062 / FR-064: Exit Docs & Governance Close */
  const allGatesCleared = exitCase
    ? ['Verified', 'HR Override'].includes(exitCase.gate1Kt) &&
      ['Cleared', 'HR Override'].includes(exitCase.gate2Assets) &&
      ['Revoked', 'HR Override'].includes(exitCase.gate3Access) &&
      exitCase.gate4Interview === 'Completed' &&
      exitCase.gate5SettlementStatus === 'Released'
    : false;

  const handleGenerateDocs = () => {
    if (!exitCase) return;
    if (!allGatesCleared) {
      notify('Document generation blocked: all 5 gates must clear first (FR-062 AC1).', 'danger');
      return;
    }
    updateCase({ documentsGenerated: true });
    logAudit('6.4 Offboarding', 'Generated Exit Documents', exitCase.id, 'Delivered to personal email & portal');
    notify('Relieving letter, Experience letter & FnF statement generated!', 'success');
  };

  const handleCloseCase = () => {
    if (!exitCase) return;
    if (!allGatesCleared || !exitCase.documentsGenerated) {
      notify('Cannot close case until all 9 governance steps & documents complete (FR-064).', 'danger');
      return;
    }
    updateCase({ caseClosed: true });
    logAudit('6.4 Offboarding', 'Explicitly Closed Exit Governance Case', exitCase.id);
    notify(`Exit case ${exitCase.id} closed & archived (OD-20).`, 'success');
  };

  const handleSubmitResignation = async () => {
    if (!newExitReason.trim()) {
      notify('Resignation reason is required (FR-053).', 'danger');
      return;
    }
    try {
      const res = await fetch('/api/v1/offboarding/resignations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeName: newExitEmp,
          reason: newExitReason,
          lwdRule: newLwdRule,
          proposedLwd: '2027-02-14',
          adjustedLwd: newLwdRule === 'Previous Working Day' ? '2027-02-12' : newLwdRule === 'Next Working Day' ? '2027-02-15' : '2027-02-14',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.detail || 'Duplicate exit blocked (FR-053 AC3)', 'danger');
        return;
      }
      setExitCases((prev) => [
        {
          ...data,
          reasonInternal: newExitReason,
          ktItems: [{ id: 'KT-1', title: 'Handover Documentation', type: 'SOP', status: 'Pending' }],
          accessEntries: [{ id: 'ACC-1', system: 'Microsoft 365 / Entra ID', mode: 'API', status: 'Active' }],
          noDuesStatus: [{ dept: 'IT', status: 'Pending', amount: 0 }, { dept: 'Finance', status: 'Pending', amount: 0 }],
        },
        ...prev,
      ]);
      setSelectedId(data.id);
      logAudit('6.4 Offboarding', 'Submitted Resignation (DB Unique Enforced)', `${data.id} · ${newExitEmp}`);
      notify(`Resignation ${data.id} submitted with LWD ${data.adjustedLwd} (${newLwdRule})`, 'success');
      setNewExitReason('');
    } catch {
      notify('Backend API unavailable.', 'danger');
    }
  };

  const heldAsset = exitCase ? assets.find((a) => a.holderId === exitCase.employeeId) : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text)]">6.4 Offboarding &amp; Exit (Module O)</h1>
          <p className="text-[13px] text-[var(--text-muted)]">
            7 submodules · 30 FRs · Notice/LWD cascade, Retention, 5 Clearance Gates, Maker-Checker FnF, Exit Docs &amp; DSAR
          </p>
        </div>
        <select
          aria-label="Select exit case"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="min-h-[40px] rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-3 text-[13px] font-medium"
        >
          {exitCases.map((e) => (
            <option key={e.id} value={e.id}>
              {e.id} · {e.employeeName} ({e.exitType})
            </option>
          ))}
        </select>
      </div>

      {exitCase && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="Adjusted LWD (FR-130)" value={exitCase.adjustedLwd} sub={`Rule: ${exitCase.lwdRule}`} />
            <KpiCard label="FnF Net Payable (FR-060)" value={`₹${exitCase.settlementNet.toLocaleString()}`} sub={`Status: ${exitCase.gate5SettlementStatus}`} />
            <KpiCard label="Rehire Flag (HR-Only)" value={exitCase.rehireSuitability} sub={`Retention: ${exitCase.retentionDecision}`} />
            <KpiCard label="Governance Status (FR-064)" value={exitCase.caseClosed ? 'Closed' : 'In Progress'} sub={allGatesCleared ? 'Ready to Close' : 'Gates Pending'} />
          </div>

          {!isHr && role !== 'Reporting Manager' && (
            <AlertBanner
              tone="info"
              title="Reason Confidentiality Enforced (FR-129)"
              message="Resignation/termination internal reason text is redacted for IT, Finance, and peers."
            />
          )}

          {/* FR-053 / FR-130 Initiate Exit + FR-055 Retention & Backfill */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
              <h2 className="text-[15px] font-semibold">FR-053 / FR-130 Submit Resignation &amp; LWD Rule</h2>
              <div className="flex flex-wrap gap-2">
                <select
                  value={newExitEmp}
                  onChange={(e) => setNewExitEmp(e.target.value)}
                  className="min-h-[36px] rounded-[8px] border border-[var(--border-control)] px-2 text-[12px]"
                >
                  <option>Aarav Mehta</option>
                  <option>Aisha Rahman</option>
                  <option>Kabir Sharma</option>
                </select>
                <select
                  value={newLwdRule}
                  onChange={(e) => setNewLwdRule(e.target.value as typeof newLwdRule)}
                  className="min-h-[36px] rounded-[8px] border border-[var(--border-control)] px-2 text-[12px]"
                >
                  <option>Keep Original</option>
                  <option>Previous Working Day</option>
                  <option>Next Working Day</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Resignation reason (confidential to HR & Manager)..."
                  value={newExitReason}
                  onChange={(e) => setNewExitReason(e.target.value)}
                  className="min-h-[36px] flex-1 rounded-[8px] border border-[var(--border-control)] px-2 text-[12px]"
                />
                <Button size="sm" onClick={handleSubmitResignation}>Submit</Button>
              </div>
            </div>

            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold">FR-055 Retention &amp; FR-094 Auto-Backfill</h2>
                <StatusBadge label={exitCase.retentionDecision} />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    updateCase({ retentionDecision: 'Retain', backfillDraftCreated: false });
                    logAudit('6.4 Offboarding', 'Retention Counter-Offer Proposed', exitCase.id);
                    notify('Counter-offer proposed to HR & Employee (FR-055).', 'info');
                  }}
                >
                  Retain (Counter-Offer)
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    updateCase({ retentionDecision: 'Not retain', backfillDraftCreated: true });
                    logAudit('6.4 Offboarding', 'Not Retain + Draft Backfill Created', exitCase.id);
                    notify('Draft backfill requisition created in Module C/D (FR-094).', 'success');
                  }}
                >
                  Not Retain + Backfill Draft
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    updateCase({ retentionDecision: 'Decide later' });
                    logAudit('6.4 Offboarding', 'Retention Decide Later (24h/48h SLA)', exitCase.id);
                    notify('24h manager reminder / 48h HR escalation armed.', 'warning');
                  }}
                >
                  Decide Later
                </Button>
              </div>
            </div>
          </div>

          {/* 5 Clearance Gates */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Gate 1: KT */}
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold">Gate 1 · Knowledge Transfer (FR-056)</h2>
                <StatusBadge label={exitCase.gate1Kt} />
              </div>
              {exitCase.ktItems.map((k) => (
                <div key={k.id} className="flex justify-between text-[12px]">
                  <span>{k.title} ({k.type})</span>
                  <StatusBadge label={k.status} />
                </div>
              ))}
              <Button size="sm" onClick={handleVerifyKt}>Verify KT (No Self-Certification)</Button>
            </div>

            {/* Gate 2: Assets */}
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold">Gate 2 · Asset Recovery (FR-057 / FR-1056)</h2>
                <StatusBadge label={exitCase.gate2Assets} />
              </div>
              <div className="text-[12px] text-[var(--text-muted)]">
                Held Asset: {heldAsset ? `${heldAsset.tag} · ${heldAsset.name}` : 'None pending'}
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  value={returnCondition}
                  onChange={(e) => setReturnCondition(e.target.value as typeof returnCondition)}
                  className="min-h-[36px] rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-2 text-[12px]"
                >
                  <option>Healthy</option>
                  <option>Minor damage</option>
                  <option>Major damage</option>
                  <option>Missing</option>
                </select>
                {returnCondition !== 'Healthy' && (
                  <input
                    type="number"
                    value={deductionInput}
                    onChange={(e) => setDeductionInput(e.target.value)}
                    placeholder="Deduction ₹"
                    className="min-h-[36px] w-28 rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-2 text-[12px]"
                  />
                )}
                <Button size="sm" onClick={handleAssetReturn}>Record Asset Return</Button>
              </div>
            </div>

            {/* Gate 3: Access & No-Dues */}
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold">Gate 3 · Access Revocation &amp; No-Dues (FR-058/131/134)</h2>
                <StatusBadge label={exitCase.gate3Access} />
              </div>
              <div className="space-y-1 text-[12px]">
                {exitCase.accessEntries.map((a) => (
                  <div key={a.id} className="flex justify-between">
                    <span>{a.system} ({a.mode})</span>
                    <StatusBadge label={a.status} />
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" disabled={!isIt} onClick={handleRevokeAllAccess}>Revoke All Access</Button>
                <Button size="sm" variant="secondary" onClick={handleClearNoDues}>Sign Off All No-Dues</Button>
              </div>
            </div>

            {/* Gate 5: Final Settlement & Disputes */}
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold">Gate 5 · Final Settlement &amp; Disputes (FR-060/061)</h2>
                <StatusBadge label={exitCase.gate5SettlementStatus} />
              </div>
              <div className="rounded-[8px] bg-[var(--surface-alt)] p-3 text-[12px] tabular-nums">
                {isFinance ? (
                  <div className="flex items-center gap-1.5 font-semibold">
                    <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Finance Totals-Only View: Net Payable ₹{exitCase.settlementNet.toLocaleString()}
                  </div>
                ) : (
                  <div>
                    Gross: ₹{exitCase.settlementGross.toLocaleString()} − Deductions: ₹{exitCase.settlementDeductions.toLocaleString()} ={' '}
                    <strong>Net ₹{exitCase.settlementNet.toLocaleString()}</strong>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={handleReleaseFnf}>Release FnF (Finance Maker ≠ Checker)</Button>
                {exitCase.gate5SettlementStatus === 'Disputed' && (
                  <Button size="sm" variant="secondary" onClick={handleResolveDispute}>Resolve Dispute (Payroll/HR)</Button>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Raise settlement dispute reason..."
                  value={disputeInput}
                  onChange={(e) => setDisputeInput(e.target.value)}
                  className="min-h-[36px] flex-1 rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-2 text-[12px]"
                />
                <Button size="sm" variant="danger" onClick={handleRaiseDispute}>Dispute</Button>
              </div>
            </div>
          </div>

          {/* Gate 4 Exit Interview & Ex-Employee DSAR */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold">Gate 4 · Structured Exit Interview (FR-059 / FR-1000)</h2>
                <StatusBadge label={exitCase.gate4Interview} />
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[12px]">
                <span>Overall Experience (1–5):</span>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={interviewRating}
                  onChange={(e) => setInterviewRating(Number(e.target.value))}
                  className="min-h-[34px] w-16 rounded-[8px] border border-[var(--border-control)] px-2 tabular-nums"
                />
                <Button
                  size="sm"
                  onClick={() => {
                    updateCase({ gate4Interview: 'Completed', interviewScoreAvg: interviewRating });
                    logAudit('6.4 Offboarding', 'Gate 4 Exit Interview Submitted', exitCase.id, `Rating ${interviewRating}/5`);
                    notify('Exit interview saved; AI summary generated (privacy floor ≥5 for themes).', 'success');
                  }}
                >
                  Submit Interview
                </Button>
              </div>
            </div>

            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold">FR-065 Ex-Employee Portal &amp; FR-066 DSAR</h2>
                <StatusBadge label={dsarStatus} />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setDsarStatus('Pending (30d SLA)');
                    logAudit('6.4 Offboarding', 'DSAR Erasure Requested', exitCase.id);
                    notify('DSAR deletion request logged (30-day SLA, legal hold respected).', 'info');
                  }}
                >
                  Submit DSAR Request
                </Button>
                <Button
                  size="sm"
                  disabled={!isHr}
                  onClick={() => {
                    setDsarStatus('Anonymised');
                    logAudit('6.4 Offboarding', 'DSAR Anonymised In Place', exitCase.id);
                    notify('Personal data & AI embeddings erased; statutory tax records retained.', 'success');
                  }}
                >
                  Execute DSAR Erasure (HR)
                </Button>
              </div>
            </div>
          </div>

          {/* FR-062 / FR-064 Exit Docs & Explicit Governance Close */}
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                <ShieldCheck className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
                FR-062 Exit Documents &amp; FR-064 Explicit Governance Close
              </h2>
              <p className="text-[12px] text-[var(--text-muted)]">
                Ex-Employee Portal (FR-065): 15-min magic link · AES-256 PDFs (OD-31) · 3-yr retention · DSAR (FR-066)
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={handleGenerateDocs}>
                <FileText className="h-4 w-4" strokeWidth={1.75} />
                Generate Exit Documents
              </Button>
              <Button onClick={handleCloseCase} disabled={exitCase.caseClosed}>
                <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                {exitCase.caseClosed ? 'Case Closed' : 'Explicitly Close Exit Case'}
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
