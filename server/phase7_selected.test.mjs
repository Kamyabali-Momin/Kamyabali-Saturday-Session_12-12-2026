import test from 'node:test';
import assert from 'node:assert/strict';

const BASE = 'http://127.0.0.1:4000/api/v1';

test('Module 01 (FR-141/070/142/138/143): Goals, AI draft, HR-confidential stripping, 1:1 private note stripping, competency scope', async () => {
  const g = await fetch(`${BASE}/pms/goals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Zero-Trust Audit', owner: 'Aarav Mehta' }),
  });
  assert.equal(g.status, 201);

  const ai = await fetch(`${BASE}/pms/goals/ai-draft`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic: 'API Latency' }),
  });
  const aiBody = await ai.json();
  assert.equal(aiBody.advisoryOnly, true);
  assert.equal(aiBody.requiresHumanConfirmation, true);

  const fbEmp = await fetch(`${BASE}/pms/feedback?role=Employee`);
  const fbEmpBody = await fbEmp.json();
  assert.equal(fbEmpBody.items.some((x) => x.hrConfidential), false);
  assert.equal(fbEmpBody.anonymousPeerSummaryAvailable, false);

  const mtgEmp = await fetch(`${BASE}/pms/meetings?role=Employee`);
  const mtgEmpBody = await mtgEmp.json();
  assert.equal(mtgEmpBody.items[0].managerPrivateNotes, undefined);

  const comp = await fetch(`${BASE}/pms/competencies`);
  const compBody = await comp.json();
  assert.ok(compBody.scope.includes('calibration/9-box excluded'));
});

test('Module 04 (FR-174/071/952/959): Helpdesk privacy (Tenant Admin 403), attachment validation (422), resolve outbound event', async () => {
  const ta = await fetch(`${BASE}/helpdesk/tickets?role=Tenant+Admin`);
  assert.equal(ta.status, 403);

  const emp = await fetch(`${BASE}/helpdesk/tickets?role=Employee&actor=Aarav+Mehta`);
  const empBody = await emp.json();
  assert.equal(empBody.items.every((t) => t.requester === 'Aarav Mehta'), true);

  const badAtt = await fetch(`${BASE}/helpdesk/tickets/HD-101/attachments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: 'malware.exe', sizeBytes: 1024 }),
  });
  assert.equal(badAtt.status, 422);

  const okAtt = await fetch(`${BASE}/helpdesk/tickets/HD-101/attachments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: 'proof.pdf', sizeBytes: 2048 }),
  });
  assert.equal(okAtt.status, 201);

  const resv = await fetch(`${BASE}/helpdesk/tickets/HD-101/resolve`, { method: 'POST' });
  const resvBody = await resv.json();
  assert.equal(resvBody.eventEmitted, 'ticket.resolved');
});

test('Module 05 (FR-148/1050/1052): Asset lifecycle transition, request RBAC (403), bulk import dry-run (422)', async () => {
  const reg = await fetch(`${BASE}/assets/register`);
  const regBody = await reg.json();
  assert.ok(regBody.items[0].bookValue > 0);

  if (regBody.items[0].state !== 'Available') {
    await fetch(`${BASE}/assets/AST-501/transition`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nextState: 'Available' }),
    });
  }

  const trOk = await fetch(`${BASE}/assets/AST-501/transition`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nextState: 'Allocated', assignee: 'Aarav Mehta' }),
  });
  assert.equal(trOk.status, 200);

  const trBad = await fetch(`${BASE}/assets/AST-501/transition`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nextState: 'Allocated' }),
  });
  assert.equal(trBad.status, 409);

  const denied = await fetch(`${BASE}/assets/requests/AREQ-1/decide`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'Employee', decision: 'approve' }),
  });
  assert.equal(denied.status, 403);

  const okDec = await fetch(`${BASE}/assets/requests/AREQ-1/decide`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'Asset Manager', decision: 'approve' }),
  });
  assert.equal(okDec.status, 200);

  const bulkBad = await fetch(`${BASE}/assets/bulk-import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rows: [{ name: 'Desk', serial: '' }] }),
  });
  assert.equal(bulkBad.status, 422);
});
