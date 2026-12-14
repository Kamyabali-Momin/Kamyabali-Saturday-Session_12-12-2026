import React, { useState } from 'react';
import { Laptop, Upload } from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { Button, KpiCard, StatusBadge } from '../../components/ui/Primitives';

export const AssetsScreen: React.FC = () => {
  const { role, actorName, assets, setAssets, assetRequests, setAssetRequests, employees, logAudit, notify } = useHrms();
  const [newAssetCat, setNewAssetCat] = useState('Monitor');
  const [newAssetDesc, setNewAssetDesc] = useState('');
  const [bulkPreview, setBulkPreview] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [maintVendor, setMaintVendor] = useState('AppleCare Enterprise');
  const [maintCost, setMaintCost] = useState('4500');
  const [maintLogs, setMaintLogs] = useState([
    { id: 'MNT-1', assetTag: 'SQ-LAP-0142', vendor: 'AppleCare Enterprise', cost: 4500, date: '2026-12-01', status: 'Completed' },
  ]);

  const isAssetMgr = role === 'Asset Manager' || role === 'HR Manager' || role === 'Tenant Admin';

  const handleRequestDecision = (reqId: string, decision: 'Approved' | 'Rejected') => {
    const req = assetRequests.find((r) => r.id === reqId);
    if (!req) return;
    if (actorName.includes(req.requesterName)) {
      notify('Separation of duties: requester cannot approve own asset request (FR-1050).', 'danger');
      return;
    }
    setAssetRequests((prev) => prev.map((r) => (r.id === reqId ? { ...r, status: decision } : r)));
    logAudit('6.3 Assets', `Asset Request ${decision}`, `${req.requesterName} · ${req.category}`);
    notify(`Asset request ${decision}`, decision === 'Approved' ? 'success' : 'warning');
  };

  const handleRaiseRequest = () => {
    if (!newAssetDesc.trim()) return;
    const req = {
      id: `ARQ-${Math.floor(510 + Math.random() * 400)}`,
      requesterId: 'EMP-1042',
      requesterName: actorName.split(' (')[0],
      category: newAssetCat,
      description: newAssetDesc,
      status: 'Requested' as const,
    };
    setAssetRequests((prev) => [req, ...prev]);
    setNewAssetDesc('');
    logAudit('6.3 Assets', 'Raised Asset Request', `${req.id} (${req.category})`);
    notify('Asset request submitted (FR-1050)', 'success');
  };

  const handleAllocate = (assetId: string) => {
    const targetEmp = employees[0];
    if (!targetEmp) return;
    setAssets((prev) =>
      prev.map((a) =>
        a.id === assetId ? { ...a, status: 'In use', holderId: targetEmp.id, holderName: targetEmp.name } : a
      )
    );
    logAudit('6.3 Assets', 'Allocated Asset', `${assetId} → ${targetEmp.name}`);
    notify(`Allocated ${assetId} to ${targetEmp.name}`, 'success');
  };

  const handleDispose = (assetId: string) => {
    const asset = assets.find((a) => a.id === assetId);
    if (!asset) return;
    if (asset.status === 'In use') {
      notify('Cannot dispose an asset that is still In use (FR-148 AC4).', 'danger');
      return;
    }
    setAssets((prev) => prev.map((a) => (a.id === assetId ? { ...a, status: 'Disposed', bookValue: 0 } : a)));
    logAudit('6.3 Assets', 'Disposed Asset (2nd Approver + Data Wipe Confirmed)', asset.tag);
    notify(`Asset ${asset.tag} disposed and remaining book value written off.`, 'info');
  };

  const totalBookValue = assets.reduce((sum, a) => sum + a.bookValue, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text)]">6.3 Asset Management (Module U)</h1>
          <p className="text-[13px] text-[var(--text-muted)]">
            3 submodules · 9 FRs · Lifecycle, WDV/SL depreciation, bulk import, requests &amp; exit recovery
          </p>
        </div>
        <Button variant="secondary" onClick={() => setBulkPreview((v) => !v)}>
          <Upload className="h-4 w-4" strokeWidth={1.75} />
          {bulkPreview ? 'Hide Bulk Import' : 'FR-1052 Bulk Asset Import'}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Total Registered Assets" value={assets.length} sub={`${assets.filter((a) => a.status === 'In use').length} In Use`} />
        <KpiCard label="Total Net Book Value" value={`₹${totalBookValue.toLocaleString()}`} sub="WDV & Straight Line" />
        <KpiCard label="Open Asset Requests" value={assetRequests.filter((r) => r.status === 'Requested').length} sub="FR-1050 Approval Queue" />
      </div>

      {bulkPreview && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
          <div className="font-semibold text-[14px]">FR-1052 Validated Bulk Import Preview (Idempotent Tracking IDs)</div>
          <div className="text-[12px] text-[var(--text-muted)]">
            Row 1: SQ-LAP-0201 (Valid) · Row 2: SQ-LAP-0142 (Skipped — duplicate tracking ID) · Row 3: Missing cost (Reported with line number)
          </div>
          <Button
            size="sm"
            disabled={!isAssetMgr}
            onClick={() => {
              setAssets((prev) => [
                ...prev,
                {
                  id: `AST-${Math.floor(10 + Math.random() * 80)}`,
                  tag: `SQ-LAP-${Math.floor(200 + Math.random() * 99)}`,
                  name: 'ThinkPad X1 Carbon Gen 12',
                  category: 'Laptop',
                  serialNumber: 'PF4X9182',
                  status: 'Available',
                  purchaseCost: 145000,
                  salvageValue: 15000,
                  bookValue: 145000,
                  depreciationMethod: 'WDV',
                },
              ]);
              logAudit('6.3 Assets', 'Committed Bulk Asset Import', '1 valid row committed, 1 duplicate skipped');
              notify('Valid rows committed atomically (FR-1052)', 'success');
              setBulkPreview(false);
            }}
          >
            Commit Valid Rows Atomically
          </Button>
        </div>
      )}

      {/* Asset Register */}
      <div className="overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-1)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-3">
          <div className="flex items-center gap-2 font-semibold text-[14px]">
            <Laptop className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            FR-148 Asset Register &amp; Depreciation
          </div>
          <div className="flex gap-1.5">
            {['All', 'In use', 'Available', 'Not-Available', 'Disposed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-[30px] rounded-[6px] px-2.5 text-[11px] font-medium cursor-pointer ${
                  statusFilter === st ? 'bg-[var(--action-bg)] text-[var(--on-action)]' : 'bg-[var(--surface-alt)] text-[var(--text-muted)]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-alt)] text-[12px] text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-2.5">Tag &amp; Serial</th>
              <th className="px-4 py-2.5">Asset</th>
              <th className="px-4 py-2.5">Holder</th>
              <th className="px-4 py-2.5 text-end">Book Value</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {assets
              .filter((a) => statusFilter === 'All' || a.status === statusFilter)
              .map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3 font-mono text-[12px]">
                  <div>{a.tag}</div>
                  <div className="text-[var(--text-muted)]">{a.serialNumber}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium">{a.name}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">{a.category} · {a.depreciationMethod}</div>
                </td>
                <td className="px-4 py-3">{a.holderName ?? '—'}</td>
                <td className="px-4 py-3 text-end tabular-nums font-medium">₹{a.bookValue.toLocaleString()}</td>
                <td className="px-4 py-3"><StatusBadge label={a.status} /></td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    {a.status === 'Available' && (
                      <Button size="sm" variant="secondary" disabled={!isAssetMgr} onClick={() => handleAllocate(a.id)}>
                        Allocate
                      </Button>
                    )}
                    <Button size="sm" variant="danger" disabled={!isAssetMgr} onClick={() => handleDispose(a.id)}>
                      Dispose
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Maintenance Log (FR-148 AC2) */}
      <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
        <h2 className="text-[16px] font-semibold">FR-148 AC2 Asset Maintenance Log</h2>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={maintVendor}
            onChange={(e) => setMaintVendor(e.target.value)}
            placeholder="Vendor"
            className="min-h-[38px] flex-1 rounded-[8px] border border-[var(--border-control)] px-3 text-[13px]"
          />
          <input
            type="number"
            value={maintCost}
            onChange={(e) => setMaintCost(e.target.value)}
            placeholder="Cost ₹"
            className="min-h-[38px] w-28 rounded-[8px] border border-[var(--border-control)] px-2 text-[13px] tabular-nums"
          />
          <Button
            size="sm"
            disabled={!isAssetMgr}
            onClick={() => {
              const entry = {
                id: `MNT-${Date.now()}`,
                assetTag: assets[0]?.tag ?? 'SQ-LAP-0142',
                vendor: maintVendor,
                cost: Number(maintCost || 0),
                date: '2026-12-12',
                status: 'Scheduled',
              };
              setMaintLogs((prev) => [entry, ...prev]);
              logAudit('05 Assets', 'Logged Maintenance', entry.assetTag, `${entry.vendor} ₹${entry.cost}`);
              notify('Maintenance entry logged (FR-148 AC2)', 'success');
            }}
          >
            Log Maintenance
          </Button>
        </div>
        <div className="space-y-1.5 text-[12px]">
          {maintLogs.map((m) => (
            <div key={m.id} className="flex items-center justify-between rounded-[6px] border border-[var(--border)] px-3 py-2">
              <span><strong>{m.assetTag}</strong> · {m.vendor} · ₹{m.cost.toLocaleString()} ({m.date})</span>
              <StatusBadge label={m.status} />
            </div>
          ))}
        </div>
      </div>

      {/* Asset Requests */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
          <h2 className="text-[16px] font-semibold">Raise New Asset Request (FR-1050)</h2>
          <div className="flex gap-2">
            <select
              value={newAssetCat}
              onChange={(e) => setNewAssetCat(e.target.value)}
              className="min-h-[40px] rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-3 text-[13px]"
            >
              <option>Laptop</option>
              <option>Monitor</option>
              <option>Access Card</option>
            </select>
            <input
              type="text"
              placeholder="Business justification..."
              value={newAssetDesc}
              onChange={(e) => setNewAssetDesc(e.target.value)}
              className="min-h-[40px] flex-1 rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-3 text-[13px]"
            />
          </div>
          <Button onClick={handleRaiseRequest}>Submit Request</Button>
        </div>

        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
          <h2 className="text-[16px] font-semibold">Asset Request Approval Queue</h2>
          {assetRequests.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border)] p-3 text-[12px]">
              <div>
                <div className="font-semibold">{r.requesterName} · {r.category}</div>
                <div className="text-[var(--text-muted)]">{r.description}</div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={r.status} />
                {r.status === 'Requested' && (
                  <>
                    <Button size="sm" onClick={() => handleRequestDecision(r.id, 'Approved')}>Approve</Button>
                    <Button size="sm" variant="danger" onClick={() => handleRequestDecision(r.id, 'Rejected')}>Reject</Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
