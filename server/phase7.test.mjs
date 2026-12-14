import test from 'node:test';
import assert from 'node:assert/strict';

const BASE = 'http://127.0.0.1:4000/api/v1';

test('FR-091: PIP HR approval blocked for non-HR (403) and past LWD rejected (422)', async () => {
  const denied = await fetch(`${BASE}/pms/pips`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'hr-approve', role: 'Reporting Manager', employeeName: 'Aarav Mehta' }),
  });
  assert.equal(denied.status, 403);

  const past = await fetch(`${BASE}/pms/pips`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'hr-approve', role: 'HR Manager', exitLwd: '2020-01-01' }),
  });
  assert.equal(past.status, 422);
});

test('FR-171 / FR-172 / FR-652: Kudos pair cap (429), survey cohort suppression (<5), and milestone dedup (409)', async () => {
  const sender = `EMP-${Date.now()}`;
  for (let i = 0; i < 3; i++) {
    const ok = await fetch(`${BASE}/engagement/kudos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ senderId: sender, recipientId: 'EMP-TARGET' }),
    });
    assert.equal(ok.status, 201);
  }
  const cap = await fetch(`${BASE}/engagement/kudos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ senderId: sender, recipientId: 'EMP-TARGET' }),
  });
  assert.equal(cap.status, 429);

  const sup = await fetch(`${BASE}/engagement/surveys/SUR-1/results?cohortCount=4`);
  const supBody = await sup.json();
  assert.equal(supBody.suppressed, true);

  const key = `MS-${Date.now()}`;
  const m1 = await fetch(`${BASE}/rewards/milestones`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dedupKey: key, points: 500 }),
  });
  assert.equal(m1.status, 201);
  const m2 = await fetch(`${BASE}/rewards/milestones`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dedupKey: key, points: 500 }),
  });
  assert.equal(m2.status, 409);
});

test('FR-950 / FR-955 / FR-191: Helpdesk claim conflict (409), reopen reason (422), and billable export (200)', async () => {
  const c1 = await fetch(`${BASE}/helpdesk/tickets/TKT-701/claim`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ agent: 'Agent-A' }),
  });
  assert.equal(c1.status, 200);

  const c2 = await fetch(`${BASE}/helpdesk/tickets/TKT-701/claim`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ agent: 'Agent-B' }),
  });
  assert.equal(c2.status, 409);

  const reopenBad = await fetch(`${BASE}/helpdesk/tickets/TKT-701/reopen`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(reopenBad.status, 422);

  const exp = await fetch(`${BASE}/projects/timesheets/billable-export`);
  assert.equal(exp.status, 200);
});
