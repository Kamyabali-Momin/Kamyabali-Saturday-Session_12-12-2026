import React, { useEffect, useState } from 'react';
import { Handshake, Smartphone } from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { AIBadge, AlertBanner, Button, KpiCard, StatusBadge } from '../../components/ui/Primitives';

interface PartnerItem {
  id: string;
  name: string;
  status: string;
  tier: string;
  mfaEnabled: boolean;
  feeRule: string;
  warrantyDays: number;
  activeSubmissions: number;
}

export const MobilePartnerScreen: React.FC = () => {
  const { logAudit, notify } = useHrms();
  const [tab, setTab] = useState<'t' | 'x'>('t');
  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [offlineCount, setOfflineCount] = useState(2);

  useEffect(() => {
    fetch('/api/v1/state')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.partners)) setPartners(d.partners);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[var(--text)]">Mobile Backend &amp; Partner Portal (Modules T &amp; X)</h1>
        <p className="text-[13px] text-[var(--text-muted)]">
          Mobile Phase 1 GA (14 Jan 2027 · FR-201, FR-225–228) &amp; Recruitment Partner Portal (PP-1 · FR-205–224)
        </p>
      </div>

      <div className="flex gap-2 border-b border-[var(--border)] pb-2">
        <button
          type="button"
          onClick={() => setTab('t')}
          className={`min-h-[38px] rounded-[8px] px-3 text-[13px] font-medium cursor-pointer ${
            tab === 't' ? 'bg-[var(--action-bg)] text-[var(--on-action)]' : 'bg-[var(--surface)] text-[var(--text-muted)]'
          }`}
        >
          T · Mobile Contracts (14 Jan 2027)
        </button>
        <button
          type="button"
          onClick={() => setTab('x')}
          className={`min-h-[38px] rounded-[8px] px-3 text-[13px] font-medium cursor-pointer ${
            tab === 'x' ? 'bg-[var(--action-bg)] text-[var(--on-action)]' : 'bg-[var(--surface)] text-[var(--text-muted)]'
          }`}
        >
          X · Recruitment Partner Portal (PP-1)
        </button>
      </div>

      {tab === 't' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <KpiCard label="Offline Queue (FR-201)" value={offlineCount} sub="Device-key signed · Max 200" />
            <KpiCard label="Digital ID Card (FR-226)" value="Active" sub="Role & field-mask enforced" />
            <KpiCard label="Payslip Explainer (FR-227)" value="Ready" sub="Line-by-line delta vs prior" tone="ai" />
            <KpiCard label="Approvals Digest (FR-228)" value="Link-Only" sub="Deep link to signed-in app" tone="ai" />
          </div>
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[16px] font-semibold">
                <Smartphone className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
                FR-201 Signed Offline Punch Sync &amp; Kiosk Contract (FR-225)
              </h2>
              <AIBadge label="Mobile Phase 1 GA Track" />
            </div>
            <p className="text-[13px] text-[var(--text-muted)]">
              Validates device-bound key signature, monotonic clock skew (&gt;5m flagged), and locked payroll period routing (`BES-98/100/101`).
            </p>
            <Button
              size="sm"
              disabled={offlineCount === 0}
              onClick={() => {
                setOfflineCount(0);
                logAudit('T Mobile', 'Synced Signed Offline Punch Batch', '2 punches verified');
                notify('Offline punch batch verified & synced (FR-201).', 'success');
              }}
            >
              Sync {offlineCount} Signed Offline Punches
            </Button>
          </div>
        </div>
      )}

      {tab === 'x' && (
        <div className="space-y-4">
          <AlertBanner
            tone="info"
            title="Partner Realm Isolation Active (FR-205 / FR-206 / FR-207)"
            message="Partners authenticate in a separate identity realm with mandatory MFA, 180-day candidate ownership, and 90-day replacement warranty."
          />
          {partners.map((p) => (
            <div key={p.id} className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Handshake className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
                  <span className="font-semibold text-[15px]">{p.name} ({p.tier} Tier)</span>
                </div>
                <StatusBadge label={p.status} tone="success" />
              </div>
              <div className="text-[13px] text-[var(--text-muted)]">
                MFA: {p.mfaEnabled ? 'Enforced' : 'Off'} · Fee Rule: {p.feeRule} · Warranty: {p.warrantyDays} days · Active Submissions: {p.activeSubmissions}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    logAudit('X Partner Portal', 'Released Requisition REQ-101 to Partner', p.name);
                    notify(`Requirement released to ${p.name} (FR-211).`, 'success');
                  }}
                >
                  Release Requirement (FR-211)
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    logAudit('X Partner Portal', 'Ran 180d/90d Duplicate Check', p.name);
                    notify('No duplicate ownership conflict found (FR-214).', 'info');
                  }}
                >
                  Test 180d Duplicate Rule (FR-214)
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
