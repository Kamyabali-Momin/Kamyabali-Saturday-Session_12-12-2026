import test from 'node:test';
import assert from 'node:assert/strict';

const BASE = 'http://127.0.0.1:4000/api/v1';

test('FR-111: 3rd link extension blocked for non-HR Manager (403) and allowed for HR Manager (200)', async () => {
  const denied = await fetch(`${BASE}/onboarding/links/LNK-02/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'extend', role: 'Employee' }),
  });
  assert.equal(denied.status, 403);

  const ok = await fetch(`${BASE}/onboarding/links/LNK-02/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'extend', role: 'HR Manager' }),
  });
  assert.equal(ok.status, 200);
  const body = await ok.json();
  assert.equal(body.status, 'Active');
});

test('FR-053: Resignation blocks duplicate pending exit (409) and validates reason (422)', async () => {
  const invalid = await fetch(`${BASE}/offboarding/resignations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ employeeName: 'Aarav Mehta' }),
  });
  assert.equal(invalid.status, 422);

  const dup = await fetch(`${BASE}/offboarding/resignations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ employeeName: 'Kabir Sharma', reason: 'Duplicate test' }),
  });
  assert.equal(dup.status, 409);
});

test('FR-060 / FR-061: FnF enforces Maker != Checker (409), Finance-only release (403), and Finance cannot resolve dispute (403)', async () => {
  const makerSelf = await fetch(`${BASE}/offboarding/exits/EXIT-301/settlement`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'release', role: 'Tenant Admin', actor: 'Sneha Kulkarni (Payroll)' }),
  });
  assert.equal(makerSelf.status, 409);

  const nonFin = await fetch(`${BASE}/offboarding/exits/EXIT-301/settlement`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'release', role: 'HR Manager', actor: 'Priya Nair (HR)' }),
  });
  assert.equal(nonFin.status, 403);

  const finDispute = await fetch(`${BASE}/offboarding/exits/EXIT-301/settlement`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'resolve-dispute', role: 'Finance Approver' }),
  });
  assert.equal(finDispute.status, 403);
});

test('FR-551 / FR-552: BGV callback rejects invalid signature (401) and accepts valid signed consent (200)', async () => {
  const bad = await fetch(`${BASE}/onboarding/bgv-callback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ candidateName: 'Meera Krishnan', consentVersion: 'v2.4', signatureValid: false }),
  });
  assert.equal(bad.status, 401);

  const ok = await fetch(`${BASE}/onboarding/bgv-callback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ candidateName: 'Meera Krishnan', consentVersion: 'v2.4', signatureValid: true }),
  });
  assert.equal(ok.status, 200);
});

test('FR-047 R1.1 / Manual Handoff: Convert candidate blocked for Employee (403) and allowed for HR Manager (201)', async () => {
  const denied = await fetch(`${BASE}/onboarding/convert-employee`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'Employee', candidateName: 'Meera Krishnan', department: 'Engineering' }),
  });
  assert.equal(denied.status, 403);

  const ok = await fetch(`${BASE}/onboarding/convert-employee`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'HR Manager', candidateName: 'Meera Krishnan', department: 'Engineering' }),
  });
  assert.equal(ok.status, 201);
  const emp = await ok.json();
  assert.equal(emp.itProvisioningMode, 'Manual Handoff (R1)');
});

test('FR-059 / FR-131 / FR-1000: 5-gate exit permissions & exit interview theme RBAC', async () => {
  const deniedGate = await fetch(`${BASE}/offboarding/exits/EXIT-301/gates/gate3Access`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'Employee', status: 'Revoked' }),
  });
  assert.equal(deniedGate.status, 403);

  const deniedThemes = await fetch(`${BASE}/offboarding/exit-interview-themes?role=Reporting+Manager`);
  assert.equal(deniedThemes.status, 403);

  const okThemes = await fetch(`${BASE}/offboarding/exit-interview-themes?role=HR+Manager`);
  assert.equal(okThemes.status, 200);
});
