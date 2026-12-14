import test from 'node:test';
import assert from 'node:assert/strict';

const BASE = 'http://127.0.0.1:4000/api/v1';

test('Batch 1: Tenant isolation blocks unknown X-Tenant-Id with 403 problem+json', async () => {
  const res = await fetch(`${BASE}/health`, { headers: { 'X-Tenant-Id': 'TEN-FOREIGN' } });
  assert.equal(res.status, 403);
  const body = await res.json();
  assert.equal(body.title, 'Tenant Isolation Violation');
});

test('Batch 1: Config returns tenant and release flags', async () => {
  const res = await fetch(`${BASE}/config`, { headers: { 'X-Tenant-Id': 'TEN-KOMBEE' } });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.tenant.id, 'TEN-KOMBEE');
  assert.equal(body.releaseFlags.R1, true);
  assert.equal(body.releaseFlags.R2, false);
});

test('Batch 1: MFA Login validates 6-digit OTP and issues session', async () => {
  const bad = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'priya@kombee.io', role: 'HR Manager', otp: '123' }),
  });
  assert.equal(bad.status, 422);

  const ok = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'priya@kombee.io', role: 'HR Manager', otp: '482910' }),
  });
  assert.equal(ok.status, 200);
  const sess = await ok.json();
  assert.equal(sess.mfaVerified, true);
  assert.ok(sess.token.startsWith('sq_sess_'));
});

test('Batch 1: Company switch and step-up challenge work end-to-end', async () => {
  const sw = await fetch(`${BASE}/companies/switch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Tenant-Id': 'TEN-KOMBEE' },
    body: JSON.stringify({ companyId: 'CMP-AE' }),
  });
  assert.equal(sw.status, 200);
  const swBody = await sw.json();
  assert.equal(swBody.activeCompany.id, 'CMP-AE');

  const su = await fetch(`${BASE}/auth/step-up`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ operation: 'kms.rotate' }),
  });
  assert.equal(su.status, 200);
  const suBody = await su.json();
  assert.equal(suBody.singleUse, true);
  assert.equal(suBody.operation, 'kms.rotate');
});

test('Batch 1: Audit log persists and returns entries', async () => {
  const create = await fetch(`${BASE}/audit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Tenant-Id': 'TEN-KOMBEE' },
    body: JSON.stringify({ module: 'A1 Batch1', action: 'Verified Audit Sync', target: 'TEN-KOMBEE' }),
  });
  assert.equal(create.status, 201);
  const list = await fetch(`${BASE}/audit`);
  assert.equal(list.status, 200);
  const body = await list.json();
  assert.ok(body.items.some((x) => x.module === 'A1 Batch1'));
});
