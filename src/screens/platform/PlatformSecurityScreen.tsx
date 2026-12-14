import React, { useEffect, useState } from 'react';
import { Building2, KeyRound, Lock, Plug, Shield } from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { AlertBanner, Button, KpiCard, StatusBadge } from '../../components/ui/Primitives';

interface ApiKeyItem {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
  expiresAt: string;
  status: string;
}

export const PlatformSecurityScreen: React.FC = () => {
  const { role, logAudit, notify } = useHrms();
  const [tab, setTab] = useState<'a1' | 'a2'>('a1');
  const [plan, setPlan] = useState<'Standard' | 'Professional' | 'Enterprise'>('Enterprise');
  const [partnerAddon, setPartnerAddon] = useState(true);
  const [supportStatus, setSupportStatus] = useState<'None' | 'Requested' | 'Tenant Approved (Time-Boxed)'>('None');
  const [aiCapUsd, setAiCapUsd] = useState(1500);
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>([]);
  const [newKeyName, setNewKeyName] = useState('');

  useEffect(() => {
    fetch('/api/v1/state')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.apiKeys)) setApiKeys(d.apiKeys);
      })
      .catch(() => {});
  }, []);

  const isAdmin = role === 'Tenant Admin' || role === 'HR Manager';

  const handleIssueKey = async () => {
    if (!newKeyName.trim()) return;
    try {
      const res = await fetch('/api/v1/platform/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newKeyName, scopes: ['employees:read', 'attendance:write'] }),
      });
      if (res.ok) {
        const created = await res.json();
        setApiKeys((prev) => [created, ...prev]);
        logAudit('A2 Security', 'Issued Scoped API Key', created.name);
        notify(`API key ${created.prefix}*** issued (shown once, FR-149).`, 'success');
        setNewKeyName('');
      }
    } catch {
      notify('Backend API unavailable.', 'danger');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[var(--text)]">Platform, Tenancy &amp; Security (Modules A1 &amp; A2)</h1>
        <p className="text-[13px] text-[var(--text-muted)]">
          35 FRs · Multi-tenant RLS isolation, Subscriptions, Legal Entities, Connectors, RBAC, Support Access, AI Spend &amp; API Keys
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <KpiCard label="Tenant Isolation (FR-001)" value="RLS Active" sub="Fail-closed cross-tenant 404" />
        <KpiCard label="Commercial Plan (FR-003)" value={plan} sub={partnerAddon ? '+ Partner Portal Add-on' : 'No Partner Add-on'} />
        <KpiCard label="AI Monthly Spend Cap (FR-011)" value={`$${aiCapUsd}`} sub="Current: $412 (27%) · Gateway Active" tone="ai" />
        <KpiCard label="Active API Keys (FR-149)" value={apiKeys.length} sub="90-day rotation & sunset headers" />
      </div>

      <div className="flex gap-2 border-b border-[var(--border)] pb-2">
        <button
          type="button"
          onClick={() => setTab('a1')}
          className={`min-h-[38px] rounded-[8px] px-3 text-[13px] font-medium cursor-pointer ${
            tab === 'a1' ? 'bg-[var(--action-bg)] text-[var(--on-action)]' : 'bg-[var(--surface)] text-[var(--text-muted)]'
          }`}
        >
          A1 · Tenancy, Plans &amp; Connectors
        </button>
        <button
          type="button"
          onClick={() => setTab('a2')}
          className={`min-h-[38px] rounded-[8px] px-3 text-[13px] font-medium cursor-pointer ${
            tab === 'a2' ? 'bg-[var(--action-bg)] text-[var(--on-action)]' : 'bg-[var(--surface)] text-[var(--text-muted)]'
          }`}
        >
          A2 · RBAC, Support Access, AI Safety &amp; Keys
        </button>
      </div>

      {tab === 'a1' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <Building2 className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
              FR-003 / FR-006 Plan Entitlements &amp; Legal Entities
            </h2>
            <div className="flex flex-wrap gap-2">
              {(['Standard', 'Professional', 'Enterprise'] as const).map((p) => (
                <Button
                  key={p}
                  size="sm"
                  variant={plan === p ? 'primary' : 'secondary'}
                  disabled={!isAdmin}
                  onClick={() => {
                    setPlan(p);
                    logAudit('A1 Platform', 'Updated Subscription Tier', p);
                    notify(`Plan entitlement updated to ${p}`, 'success');
                  }}
                >
                  {p}
                </Button>
              ))}
              <Button
                size="sm"
                variant="ghost"
                disabled={!isAdmin || plan === 'Standard'}
                onClick={() => setPartnerAddon((v) => !v)}
              >
                Partner Add-on: {partnerAddon ? 'Enabled' : 'Disabled'}
              </Button>
            </div>
            <div className="space-y-2 text-[13px]">
              <div className="rounded-[8px] border border-[var(--border)] p-3 flex justify-between">
                <span><strong>Kombee India Pvt Ltd</strong> (INR · AABCK1234F)</span>
                <StatusBadge label="Active" tone="success" />
              </div>
              <div className="rounded-[8px] border border-[var(--border)] p-3 flex justify-between">
                <span><strong>Kombee Middle East FZ-LLC</strong> (AED · TRN-100293847)</span>
                <StatusBadge label="Active" tone="success" />
              </div>
            </div>
          </div>

          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <Plug className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
              FR-005 / FR-310 Pluggable Connector Console
            </h2>
            {[
              { name: 'Microsoft 365 / Entra ID', cat: 'Identity & Mail', status: 'Connected' },
              { name: 'SpringVerify BGV', cat: 'Background Verification', status: 'Connected' },
              { name: 'Xoxoday Plum', cat: 'Rewards Aggregator', status: 'Pending Commercial DPA' },
              { name: 'Zoho Books', cat: 'Accounting / ERP', status: 'Connected' },
            ].map((c) => (
              <div key={c.name} className="flex items-center justify-between rounded-[8px] border border-[var(--border)] p-3 text-[13px]">
                <div>
                  <div className="font-semibold">{c.name}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">{c.cat} · AES-256-GCM Credentials</div>
                </div>
                <StatusBadge label={c.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'a2' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <Shield className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
              FR-009 Support Access &amp; FR-011/012 AI Guardrails
            </h2>
            <div className="rounded-[8px] bg-[var(--surface-alt)] p-3 text-[13px] flex items-center justify-between">
              <span>Platform Support Session: <strong>{supportStatus}</strong></span>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => setSupportStatus('Requested')}>Request</Button>
                <Button
                  size="sm"
                  disabled={!isAdmin}
                  onClick={() => {
                    setSupportStatus('Tenant Approved (Time-Boxed)');
                    logAudit('A2 Security', 'Approved Time-Boxed Support Session', '2h window');
                    notify('Support session approved by Tenant Admin (FR-009).', 'success');
                  }}
                >
                  Approve
                </Button>
              </div>
            </div>
            <div className="flex items-center gap-3 text-[13px]">
              <label className="text-[var(--text-muted)]">AI Monthly Cap (USD):</label>
              <input
                type="number"
                value={aiCapUsd}
                onChange={(e) => setAiCapUsd(Number(e.target.value))}
                className="min-h-[36px] w-28 rounded-[8px] border border-[var(--border-control)] px-2 tabular-nums"
              />
            </div>
            <AlertBanner
              tone="ai"
              title="FR-012 / FR-013 AI Safety Boundaries Active"
              message="All 11 high-risk AI prohibitions enforced; PII redacted before egress; manual fallback always available."
            />
          </div>

          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <KeyRound className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
              FR-149 / FR-1254 Scoped API Keys &amp; Webhooks
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="New API key label..."
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                className="min-h-[38px] flex-1 rounded-[8px] border border-[var(--border-control)] px-3 text-[13px]"
              />
              <Button size="sm" onClick={handleIssueKey}>Issue Key</Button>
            </div>
            {apiKeys.map((k) => (
              <div key={k.id} className="flex items-center justify-between rounded-[8px] border border-[var(--border)] p-3 text-[12px]">
                <div>
                  <div className="font-semibold">{k.name}</div>
                  <div className="font-mono text-[var(--text-muted)]">{k.prefix}*** · Expires {k.expiresAt}</div>
                </div>
                <StatusBadge label={k.status} tone="success" />
              </div>
            ))}
            <div className="flex items-center gap-2 text-[12px] text-[var(--text-muted)] pt-1">
              <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
              FR-150 SSO/SCIM &amp; FR-151 Privileged MFA enforced for Admin &amp; Payroll roles.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
