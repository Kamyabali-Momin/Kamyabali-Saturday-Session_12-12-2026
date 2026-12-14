import test from 'node:test';
import assert from 'node:assert/strict';

const BASE = 'http://127.0.0.1:4000/api/v1';

test('GET /health returns 200 and RLS status', async () => {
  const res = await fetch(`${BASE}/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
  assert.equal(body.tenantIsolation, 'RLS-enforced');
});

test('POST /hiring/requisitions enforces validation (422 RFC 9457) and creates record (201)', async () => {
  const bad = await fetch(`${BASE}/hiring/requisitions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(bad.status, 422);
  const prob = await bad.json();
  assert.ok(prob.requestId);

  const ok = await fetch(`${BASE}/hiring/requisitions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'QA Automation Lead', department: 'Engineering' }),
  });
  assert.equal(ok.status, 201);
  const created = await ok.json();
  assert.equal(created.title, 'QA Automation Lead');
});

test('POST /payroll/runs/PAY-2026-12/transition enforces Maker != Checker (409)', async () => {
  const res = await fetch(`${BASE}/payroll/runs/PAY-2026-12/transition`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ targetStatus: 'Approved', actor: 'Sneha Kulkarni (Payroll)' }),
  });
  assert.equal(res.status, 409);
  const prob = await res.json();
  assert.equal(prob.title, 'Separation of Duties Violation');
});

test('POST /platform/api-keys creates scoped API key', async () => {
  const res = await fetch(`${BASE}/platform/api-keys`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'CI Verification Key' }),
  });
  assert.equal(res.status, 201);
  const key = await res.json();
  assert.ok(key.prefix.startsWith('sq_live_'));
});

test('Unknown route returns 404 RFC 9457 problem details', async () => {
  const res = await fetch(`${BASE}/does-not-exist`);
  assert.equal(res.status, 404);
  const prob = await res.json();
  assert.equal(prob.status, 404);
});
