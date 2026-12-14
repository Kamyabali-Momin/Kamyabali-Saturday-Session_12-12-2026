import React, { useEffect, useState } from 'react';
import { Banknote, Receipt, Scale } from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { AIBadge, AlertBanner, Button, KpiCard, StatusBadge } from '../../components/ui/Primitives';

interface PayrollRun {
  id: string;
  period: string;
  country: string;
  employeesCount: number;
  grossTotal: number;
  netTotal: number;
  status: string;
  preparedBy: string;
  checklistPassed: boolean;
}

interface ExpenseClaim {
  id: string;
  employeeName: string;
  category: string;
  amount: number;
  policyBreach: boolean;
  ocrConfidence: number;
  status: string;
}

export const CompPayrollExpensesScreen: React.FC = () => {
  const { actorName, logAudit, notify } = useHrms();
  const [tab, setTab] = useState<'i' | 'j' | 'k'>('j');
  const [runs, setRuns] = useState<PayrollRun[]>([]);
  const [expenses, setExpenses] = useState<ExpenseClaim[]>([]);
  const [meritPct, setMeritPct] = useState(12);
  const [overrideNote, setOverrideNote] = useState('');

  useEffect(() => {
    fetch('/api/v1/state')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.payrollRuns)) setRuns(d.payrollRuns);
        if (Array.isArray(d.expenses)) setExpenses(d.expenses);
      })
      .catch(() => {});
  }, []);

  const handlePayrollTransition = async (id: string, targetStatus: string) => {
    const res = await fetch(`/api/v1/payroll/runs/${id}/transition`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetStatus, actor: actorName }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.detail || 'Transition blocked', 'danger');
      return;
    }
    setRuns((prev) => prev.map((r) => (r.id === id ? data : r)));
    logAudit('J Payroll', `Payroll Run → ${targetStatus}`, id);
    notify(`Payroll run ${id} moved to ${targetStatus}`, 'success');
  };

  const handleExpenseDecision = async (id: string, decision: 'Approved' | 'Rejected') => {
    const res = await fetch(`/api/v1/expenses/${id}/decide`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision }),
    });
    if (res.ok) {
      const updated = await res.json();
      setExpenses((prev) => prev.map((e) => (e.id === id ? updated : e)));
      logAudit('K Expenses', `Expense ${decision}`, id);
      notify(`Expense ${id} ${decision}`, decision === 'Approved' ? 'success' : 'warning');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[var(--text)]">Compensation, Payroll &amp; Expenses (Modules I, J &amp; K)</h1>
        <p className="text-[13px] text-[var(--text-muted)]">
          34 FRs · Pay Bands &amp; Merit Grid, Country Packs (IN/AU/NZ/UAE/US) &amp; Maker-Checker Payroll Runs, AI OCR Expenses &amp; ERP Journals
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Merit Budget Thermometer (I)" value="74% Used" sub="Band Warn/Block + Audit Ledger" />
        <KpiCard label="Payroll Run (J)" value={runs[0]?.status ?? '—'} sub={`${runs[0]?.employeesCount ?? 0} employees · AES-256 Payslips`} />
        <KpiCard label="Open Expense Claims (K)" value={expenses.filter((e) => e.status === 'Submitted').length} sub="AI OCR + Zoho/QBO/Xero Sync" />
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-2">
        {[
          { id: 'i', label: 'I · Compensation & Benefits' },
          { id: 'j', label: 'J · Payroll & Statutory' },
          { id: 'k', label: 'K · Expenses & Travel' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`min-h-[38px] rounded-[8px] px-3 text-[13px] font-medium cursor-pointer ${
              tab === t.id ? 'bg-[var(--action-bg)] text-[var(--on-action)]' : 'bg-[var(--surface)] text-[var(--text-muted)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'i' && (
        <div className="space-y-4">
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <Scale className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
              FR-090 / FR-124 / FR-700 Merit Recommendation &amp; Out-of-Band Override
            </h2>
            <div className="text-[13px]">
              Employee: <strong>Aarav Mehta</strong> · Current CTC: ₹28.0L · Recommended Band (Rating 4): <strong>8% – 10%</strong>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-[12px] text-[var(--text-muted)]">Proposed Increment %:</label>
              <input
                type="number"
                value={meritPct}
                onChange={(e) => setMeritPct(Number(e.target.value))}
                className="min-h-[38px] w-24 rounded-[8px] border border-[var(--border-control)] px-2 tabular-nums"
              />
              {meritPct > 10 && (
                <input
                  type="text"
                  placeholder="Mandatory justification (≥20 chars)..."
                  value={overrideNote}
                  onChange={(e) => setOverrideNote(e.target.value)}
                  className="min-h-[38px] flex-1 rounded-[8px] border border-[var(--border-control)] px-3 text-[12px]"
                />
              )}
              <Button
                size="sm"
                onClick={() => {
                  if (meritPct > 10 && overrideNote.trim().length < 10) {
                    notify('Out-of-band merit override requires mandatory justification (FR-124).', 'danger');
                    return;
                  }
                  logAudit('I Compensation', 'Submitted Merit Recommendation', `Aarav Mehta (${meritPct}%)`, overrideNote);
                  notify('Merit recommendation submitted to approval chain (FR-126).', 'success');
                }}
              >
                Submit Merit Proposal
              </Button>
            </div>
          </div>

          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
            <h2 className="text-[16px] font-semibold">FR-146 / FR-702–704 My Enrollments &amp; All Enrollments (HR)</h2>
            {[
              { emp: 'Aarav Mehta', plan: 'Group Medical Insurance (Family + 2 Dependants)', premium: '₹2,400/mo', status: 'Active' },
              { emp: 'Aisha Rahman', plan: 'UAE Health Gold Plan', premium: 'AED 850/mo', status: 'Active' },
            ].map((b) => (
              <div key={b.emp} className="flex items-center justify-between rounded-[8px] border border-[var(--border)] p-3 text-[13px]">
                <div>
                  <div className="font-semibold">{b.emp} · {b.plan}</div>
                  <div className="text-[12px] text-[var(--text-muted)] tabular-nums">Payroll Deduction: {b.premium}</div>
                </div>
                <StatusBadge label={b.status} tone="success" />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'j' && (
        <div className="space-y-4">
          <AlertBanner
            tone="info"
            title="FR-182 Maker-Checker & OD-31 Payslip Protection"
            message="Payroll preparer cannot approve the same run. Released payslips are AES-256 password-protected (PAN/Name + DDMM)."
          />
          {runs.map((r) => (
            <div key={r.id} className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Banknote className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
                  <span className="font-semibold text-[15px]">{r.id} · {r.period} ({r.country} Pack)</span>
                </div>
                <StatusBadge label={r.status} />
              </div>
              <div className="text-[13px] text-[var(--text-muted)] tabular-nums">
                Prepared by: {r.preparedBy} · Gross: ₹{r.grossTotal.toLocaleString()} · Net: ₹{r.netTotal.toLocaleString()}
              </div>
              <div className="flex flex-wrap gap-2">
                {r.status === 'Under Review' && (
                  <Button size="sm" onClick={() => handlePayrollTransition(r.id, 'Approved')}>
                    Approve Run (Checker Only)
                  </Button>
                )}
                {r.status === 'Approved' && (
                  <Button size="sm" onClick={() => handlePayrollTransition(r.id, 'Locked')}>Lock Run</Button>
                )}
                {r.status === 'Locked' && (
                  <Button size="sm" onClick={() => handlePayrollTransition(r.id, 'Paid')}>Mark Paid &amp; Issue Payslips</Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'k' && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <Receipt className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
              FR-165 / FR-168 Expense Claims &amp; AI OCR Receipt Scanning
            </h2>
            <AIBadge label="OCR Advisory Only" />
          </div>
          {expenses.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border)] p-3 text-[13px]">
              <div>
                <div className="font-semibold">{e.employeeName} · {e.category} (₹{e.amount.toLocaleString()})</div>
                <div className="text-[12px] text-[var(--text-muted)]">
                  OCR Confidence: <strong className={e.ocrConfidence < 80 ? 'text-[var(--warning)]' : 'text-[var(--success)]'}>{e.ocrConfidence}%</strong>
                  {e.policyBreach ? ' · ⚠ Policy Limit Breach (Dept Head Escalation)' : ' · Within Policy'}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={e.status} />
                {e.status === 'Submitted' && (
                  <>
                    <Button size="sm" onClick={() => handleExpenseDecision(e.id, 'Approved')}>Approve</Button>
                    <Button size="sm" variant="danger" onClick={() => handleExpenseDecision(e.id, 'Rejected')}>Reject</Button>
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
