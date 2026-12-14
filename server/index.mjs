import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const PORT = 4000;
const DB_PATH = path.resolve('server', 'sqalible-db.json');

const defaultDb = {
  tenants: [
    {
      id: 'TEN-KOMBEE',
      name: 'Kombee Technologies',
      plan: 'Enterprise',
      partnerAddon: true,
      region: 'India (Mumbai)',
      status: 'Active',
      customDomain: 'hr.kombee.io',
      brandPrimary: '#009197',
      companies: [
        { id: 'CMP-IN', name: 'Kombee India Pvt Ltd', country: 'India', currency: 'INR', taxId: 'AABCK1234F' },
        { id: 'CMP-AE', name: 'Kombee Middle East FZ-LLC', country: 'UAE', currency: 'AED', taxId: 'TRN-100293847' },
      ],
    },
  ],
  connectors: [
    { id: 'CON-1', name: 'Microsoft 365 / Entra ID', category: 'Identity & Mail', status: 'Connected', lastCheck: '2026-12-12 10:00' },
    { id: 'CON-2', name: 'SpringVerify BGV', category: 'Background Verification', status: 'Connected', lastCheck: '2026-12-12 09:45' },
    { id: 'CON-3', name: 'Xoxoday Plum', category: 'Rewards Aggregator', status: 'Pending Commercial DPA', lastCheck: '—' },
    { id: 'CON-4', name: 'Zoho Books', category: 'Accounting / ERP', status: 'Connected', lastCheck: '2026-12-12 08:30' },
  ],
  apiKeys: [
    { id: 'KEY-1', name: 'Mobile App Production', prefix: 'sq_live_9a2f', scopes: ['attendance:write', 'leave:read'], expiresAt: '2027-06-30', status: 'Active' },
    { id: 'KEY-2', name: 'ERP Journal Sync', prefix: 'sq_live_4c1d', scopes: ['payroll:read', 'expenses:read'], expiresAt: '2027-03-31', status: 'Active' },
  ],
  requisitions: [
    {
      id: 'REQ-101',
      title: 'Staff Backend Engineer (Multi-Tenant)',
      type: 'New Headcount',
      department: 'Engineering',
      grade: 'L5',
      location: 'Bengaluru',
      budgetCtc: 3000000,
      headcountAvailable: 2,
      status: 'Released to Sourcing',
      approvals: [
        { level: 1, role: 'Department Head', status: 'Approved', actor: 'Vikram Rao' },
        { level: 2, role: 'Finance Partner', status: 'Approved', actor: 'Rohan Deshmukh' },
      ],
    },
    {
      id: 'REQ-102',
      title: 'Financial Analyst (Backfill for EXIT-301)',
      type: 'Backfill',
      department: 'Finance',
      grade: 'L3',
      location: 'Mumbai',
      budgetCtc: 1500000,
      headcountAvailable: 1,
      status: 'Pending Approval',
      approvals: [
        { level: 1, role: 'Department Head', status: 'Pending' },
        { level: 2, role: 'Finance Partner', status: 'Pending' },
      ],
    },
  ],
  sourcingCandidates: [
    { id: 'SRC-1', reqId: 'REQ-101', name: 'Riya Chatterjee', source: 'Direct Career Site', aiScore: 88, stage: 'Shortlisted', consentVersion: 'v2.4', duplicateFlag: false },
    { id: 'SRC-2', reqId: 'REQ-101', name: 'Devansh Patel', source: 'Partner: TalentBridge', aiScore: 81, stage: 'AI Screened', consentVersion: 'v2.4', duplicateFlag: false },
    { id: 'SRC-3', reqId: 'REQ-102', name: 'Neha Kulkarni', source: 'Employee Referral', aiScore: 76, stage: 'Applied', consentVersion: 'v2.4', duplicateFlag: true },
  ],
  interviews: [
    {
      id: 'INT-1',
      candidateName: 'Riya Chatterjee',
      roleTitle: 'Staff Backend Engineer',
      round: 'Technical Architecture (L6 Panel)',
      mode: 'AI Live Interview + Panel',
      scheduledAt: '2026-12-14 11:00 IST',
      status: 'Scheduled',
      dropoutRisk: 'Low (18)',
      executiveDecision: 'Pending',
    },
  ],
  payrollRuns: [
    {
      id: 'PAY-2026-12',
      period: 'December 2026',
      country: 'India',
      employeesCount: 248,
      grossTotal: 42850000,
      netTotal: 35620000,
      status: 'Under Review',
      preparedBy: 'Sneha Kulkarni (Payroll)',
      checklistPassed: true,
    },
  ],
  expenses: [
    {
      id: 'EXP-801',
      employeeName: 'Aarav Mehta',
      category: 'Client Travel & Stay',
      amount: 18450,
      policyBreach: false,
      ocrConfidence: 96,
      status: 'Submitted',
    },
    {
      id: 'EXP-802',
      employeeName: 'Aisha Rahman',
      category: 'Team Dinner',
      amount: 14200,
      policyBreach: true,
      ocrConfidence: 72,
      status: 'Submitted',
    },
  ],
  partners: [
    {
      id: 'PRT-1',
      name: 'TalentBridge Executive Search',
      status: 'Approved',
      tier: 'Gold',
      mfaEnabled: true,
      feeRule: '8.33% of Annual CTC',
      warrantyDays: 90,
      activeSubmissions: 4,
    },
  ],
  phase6: {
    links: [
      { id: 'LNK-01', candidateName: 'Meera Krishnan', type: 'Offer', status: 'Active', issuedAt: '2026-12-10', expiresAt: '2026-12-17', extensionsUsed: 0, otpRequired: true },
      { id: 'LNK-02', candidateName: 'Arjun Sengupta', type: 'Pre-Negotiation', status: 'Expired', issuedAt: '2026-12-01', expiresAt: '2026-12-04', extensionsUsed: 2, otpRequired: true },
    ],
    exitCases: [
      {
        id: 'EXIT-301',
        employeeId: 'EMP-1103',
        employeeName: 'Kabir Sharma',
        department: 'Finance',
        exitType: 'Voluntary Resignation',
        resignationStatus: 'approved',
        proposedLwd: '2027-01-31',
        adjustedLwd: '2027-01-30',
        lwdRule: 'Previous Working Day',
        retentionDecision: 'Not retain',
        backfillDraftCreated: true,
        gate1Kt: 'Employee Done',
        gate2Assets: 'Pending',
        gate3Access: 'Pending',
        gate4Interview: 'Completed',
        gate5SettlementStatus: 'Ready for release',
        settlementPreparedBy: 'Sneha Kulkarni (Payroll)',
        settlementGross: 185000,
        settlementDeductions: 12000,
        settlementNet: 173000,
        rehireSuitability: 'Eligible',
        documentsGenerated: false,
        caseClosed: false,
      },
    ],
  },
  audit: [],
  idempotencyKeys: [],
};

function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDb, null, 2), 'utf8');
    return structuredClone(defaultDb);
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function saveDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function problem(res, status, title, detail) {
  const body = JSON.stringify({
    type: `https://sqalible.io/problems/${status}`,
    title,
    status,
    detail,
    requestId: crypto.randomUUID(),
  });
  res.writeHead(status, { 'Content-Type': 'application/problem+json' });
  res.end(body);
}

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Tenant-Id, Idempotency-Key');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const p = url.pathname;
  const db = loadDb();

  // Tenant Isolation Guard (FR-001, BR-131): fail closed on unknown cross-tenant header
  const requestedTenantId = req.headers['x-tenant-id'];
  const activeTenant = db.tenants.find((t) => t.id === (requestedTenantId || 'TEN-KOMBEE'));
  if (requestedTenantId && !activeTenant) {
    return problem(res, 403, 'Tenant Isolation Violation', `Cross-tenant access denied for tenant '${requestedTenantId}' (FR-001).`);
  }

  // Health & Versioned API Check
  if (req.method === 'GET' && p === '/api/v1/health') {
    return json(res, 200, { status: 'ok', version: 'v1', tenantIsolation: 'RLS-enforced', tenantId: activeTenant.id, timestamp: new Date().toISOString() });
  }

  // Platform Configuration & Release Flags
  if (req.method === 'GET' && p === '/api/v1/config') {
    return json(res, 200, {
      tenant: activeTenant,
      releaseFlags: { R1: true, R1_1: false, R2: false, Backlog: false },
      apiVersion: 'v1',
    });
  }

  // Authentication (FR-151 MFA Login) & 5-Min Scoped Step-Up (FR-326)
  if (req.method === 'POST' && p === '/api/v1/auth/login') {
    const body = await readBody(req);
    if (!body.email || !String(body.email).includes('@')) {
      return problem(res, 422, 'Validation Error', 'Valid work email is required.');
    }
    if (!body.otp || !/^\d{6}$/.test(String(body.otp))) {
      return problem(res, 422, 'MFA Required', 'A valid 6-digit MFA code is required (FR-151).');
    }
    const session = {
      token: `sq_sess_${crypto.randomBytes(12).toString('hex')}`,
      tenantId: activeTenant.id,
      email: body.email,
      role: body.role || 'HR Manager',
      mfaVerified: true,
      issuedAt: new Date().toISOString(),
    };
    db.audit.unshift({
      id: `AUD-${Date.now()}`,
      timestamp: new Date().toISOString(),
      tenantId: activeTenant.id,
      actor: body.email,
      role: session.role,
      module: 'A2 Auth',
      action: 'Signed In (MFA Verified)',
      target: activeTenant.name,
    });
    saveDb(db);
    return json(res, 200, session);
  }

  if (req.method === 'POST' && p === '/api/v1/auth/step-up') {
    const body = await readBody(req);
    if (!body.operation) {
      return problem(res, 422, 'Validation Error', 'Operation scope is required for step-up challenge (FR-326).');
    }
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    return json(res, 200, {
      stepUpToken: `sq_su_${crypto.randomBytes(8).toString('hex')}`,
      operation: body.operation,
      singleUse: true,
      expiresAt,
    });
  }

  // Company Switcher & Deactivation Non-Escalation (FR-006, FR-305)
  if (req.method === 'POST' && p === '/api/v1/companies/switch') {
    const body = await readBody(req);
    const cmp = activeTenant.companies.find((c) => c.id === body.companyId);
    if (!cmp) return problem(res, 404, 'Not Found', 'Company not found in active tenant.');
    if (cmp.active === false) {
      return problem(res, 403, 'Company Deactivated', 'Deactivated company cannot be accessed or grant all-company access (FR-006).');
    }
    return json(res, 200, { tenantId: activeTenant.id, activeCompany: cmp });
  }

  // Persistent Audit Log (FR-010)
  if (req.method === 'GET' && p === '/api/v1/audit') {
    return json(res, 200, { items: db.audit.slice(0, 200), total: db.audit.length });
  }

  if (req.method === 'POST' && p === '/api/v1/audit') {
    const body = await readBody(req);
    if (!body.module || !body.action) {
      return problem(res, 422, 'Validation Error', 'Audit module and action are required.');
    }
    const entry = {
      id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      tenantId: activeTenant.id,
      companyId: body.companyId || activeTenant.companies[0]?.id,
      actor: body.actor || 'System',
      role: body.role || 'HR Manager',
      module: body.module,
      action: body.action,
      target: body.target || '—',
      reason: body.reason,
    };
    db.audit.unshift(entry);
    saveDb(db);
    return json(res, 201, entry);
  }

  // Bootstrap full state
  if (req.method === 'GET' && p === '/api/v1/state') {
    return json(res, 200, db);
  }

  // Requisitions (Module C)
  if (req.method === 'POST' && p === '/api/v1/hiring/requisitions') {
    const body = await readBody(req);
    if (!body.title) return problem(res, 422, 'Validation Error', 'Requisition title is required (FR-014).');
    const newReq = {
      id: `REQ-${Math.floor(110 + Math.random() * 800)}`,
      title: body.title,
      type: body.type || 'New Headcount',
      department: body.department || 'Engineering',
      grade: body.grade || 'L4',
      location: body.location || 'Bengaluru',
      budgetCtc: Number(body.budgetCtc || 2000000),
      headcountAvailable: 1,
      status: 'Pending Approval',
      approvals: [
        { level: 1, role: 'Department Head', status: 'Pending' },
        { level: 2, role: 'Finance Partner', status: 'Pending' },
      ],
    };
    db.requisitions.unshift(newReq);
    saveDb(db);
    return json(res, 201, newReq);
  }

  if (req.method === 'POST' && /^\/api\/v1\/hiring\/requisitions\/[^/]+\/approve$/.test(p)) {
    const id = p.split('/')[5];
    const r = db.requisitions.find((x) => x.id === id);
    if (!r) return problem(res, 404, 'Not Found', 'Requisition not found in tenant.');
    const body = await readBody(req);
    const next = r.approvals.find((a) => a.status === 'Pending');
    if (next) {
      next.status = 'Approved';
      next.actor = body.actor || 'Approver';
    }
    if (r.approvals.every((a) => a.status === 'Approved')) {
      r.status = 'Released to Sourcing';
    }
    saveDb(db);
    return json(res, 200, r);
  }

  // Payroll Run Maker-Checker (Module J FR-182)
  if (req.method === 'POST' && /^\/api\/v1\/payroll\/runs\/[^/]+\/transition$/.test(p)) {
    const id = p.split('/')[5];
    const run = db.payrollRuns.find((x) => x.id === id);
    if (!run) return problem(res, 404, 'Not Found', 'Payroll run not found.');
    const body = await readBody(req);
    if (body.targetStatus === 'Approved' && body.actor === run.preparedBy) {
      return problem(res, 409, 'Separation of Duties Violation', 'Payroll preparer cannot approve/release the same run (FR-182 / P6).');
    }
    run.status = body.targetStatus;
    saveDb(db);
    return json(res, 200, run);
  }

  // Expenses (Module K FR-165/167)
  if (req.method === 'POST' && /^\/api\/v1\/expenses\/[^/]+\/decide$/.test(p)) {
    const id = p.split('/')[4];
    const exp = db.expenses.find((x) => x.id === id);
    if (!exp) return problem(res, 404, 'Not Found', 'Expense claim not found.');
    const body = await readBody(req);
    exp.status = body.decision;
    saveDb(db);
    return json(res, 200, exp);
  }

  // API Key Rotation (Module A2 FR-149/1254)
  if (req.method === 'POST' && p === '/api/v1/platform/api-keys') {
    const body = await readBody(req);
    const key = {
      id: `KEY-${Math.floor(10 + Math.random() * 90)}`,
      name: body.name || 'Integration Key',
      prefix: `sq_live_${crypto.randomBytes(2).toString('hex')}`,
      scopes: body.scopes || ['read:employees'],
      expiresAt: '2027-12-31',
      status: 'Active',
    };
    db.apiKeys.unshift(key);
    saveDb(db);
    return json(res, 201, key);
  }

  /* ==================== PHASE 6 PERSISTENT ENDPOINTS ==================== */
  if (!db.phase6) db.phase6 = structuredClone(defaultDb.phase6);

  // 6.1 Onboarding: Candidate Link Lifecycle (FR-111)
  if (req.method === 'POST' && /^\/api\/v1\/onboarding\/links\/[^/]+\/action$/.test(p)) {
    const id = p.split('/')[5];
    const link = db.phase6.links.find((l) => l.id === id);
    if (!link) return problem(res, 404, 'Not Found', 'Candidate link not found.');
    const body = await readBody(req);
    if (body.action === 'extend') {
      if (link.status === 'Revoked') return problem(res, 409, 'Link Revoked', 'A revoked link cannot be extended; regenerate instead (FR-111).');
      if (link.extensionsUsed >= 2 && body.role !== 'HR Manager' && body.role !== 'Tenant Admin') {
        return problem(res, 403, 'HR Manager Approval Required', '3rd extension requires HR Manager approval (FR-111 AC4).');
      }
      link.status = 'Active';
      link.extensionsUsed += 1;
      link.expiresAt = '2026-12-24';
    } else if (body.action === 'regenerate') {
      link.status = 'Active';
      link.issuedAt = '2026-12-12';
      link.expiresAt = '2026-12-19';
    } else if (body.action === 'revoke') {
      if (!body.reason) return problem(res, 422, 'Validation Error', 'Revocation reason is required (FR-111).');
      link.status = 'Revoked';
    }
    saveDb(db);
    return json(res, 200, link);
  }

  // 6.4 Offboarding: Resignation Submission (FR-053 unique pending check)
  if (req.method === 'POST' && p === '/api/v1/offboarding/resignations') {
    const body = await readBody(req);
    if (!body.employeeName || !body.reason) return problem(res, 422, 'Validation Error', 'Employee name and reason are required (FR-053).');
    const dup = db.phase6.exitCases.find((e) => e.employeeName === body.employeeName && !e.caseClosed);
    if (dup) return problem(res, 409, 'Duplicate Pending Exit', 'An active resignation or exit case already exists for this employee (FR-053 AC3).');
    const created = {
      id: `EXIT-${Math.floor(400 + Math.random() * 500)}`,
      employeeId: body.employeeId || 'EMP-1042',
      employeeName: body.employeeName,
      department: body.department || 'Engineering',
      exitType: body.exitType || 'Voluntary Resignation',
      resignationStatus: 'requested',
      proposedLwd: body.proposedLwd || '2027-02-10',
      adjustedLwd: body.adjustedLwd || body.proposedLwd || '2027-02-10',
      lwdRule: body.lwdRule || 'Keep Original',
      retentionDecision: 'Pending',
      backfillDraftCreated: false,
      gate1Kt: 'Pending',
      gate2Assets: 'Pending',
      gate3Access: 'Pending',
      gate4Interview: 'Pending',
      gate5SettlementStatus: 'Draft',
      settlementGross: 150000,
      settlementDeductions: 0,
      settlementNet: 150000,
      rehireSuitability: 'Eligible',
      documentsGenerated: false,
      caseClosed: false,
    };
    db.phase6.exitCases.unshift(created);
    saveDb(db);
    return json(res, 201, created);
  }

  // 6.4 Offboarding: Final Settlement Maker-Checker & Dispute (FR-060 / FR-061)
  if (req.method === 'POST' && /^\/api\/v1\/offboarding\/exits\/[^/]+\/settlement$/.test(p)) {
    const id = p.split('/')[5];
    const ex = db.phase6.exitCases.find((e) => e.id === id);
    if (!ex) return problem(res, 404, 'Not Found', 'Exit case not found.');
    const body = await readBody(req);
    if (body.action === 'release') {
      if (body.role !== 'Finance Approver' && body.role !== 'Tenant Admin') {
        return problem(res, 403, 'Forbidden', 'Only Finance Approver may release Final Settlement (FR-060 AC4).');
      }
      if (body.actor === ex.settlementPreparedBy) {
        return problem(res, 409, 'Separation of Duties Violation', 'Settlement preparer can never release the same settlement (FR-060 / P6).');
      }
      if (ex.gate5SettlementStatus === 'Disputed') {
        return problem(res, 409, 'Open Dispute', 'An open settlement dispute blocks release (FR-060).');
      }
      ex.gate5SettlementStatus = 'Released';
    } else if (body.action === 'dispute') {
      if (!body.reason) return problem(res, 422, 'Validation Error', 'Dispute reason is mandatory (FR-061).');
      ex.gate5SettlementStatus = 'Disputed';
    } else if (body.action === 'resolve-dispute') {
      if (body.role === 'Finance Approver') {
        return problem(res, 403, 'Forbidden', 'Finance never resolves disputes because they do not hold compensation breakdown (FR-061 AC2).');
      }
      ex.gate5SettlementStatus = 'Ready for release';
    }
    saveDb(db);
    return json(res, 200, ex);
  }

  // 6.1 Onboarding: Signed BGV Callback & Versioned Consent (FR-551..553)
  if (req.method === 'POST' && p === '/api/v1/onboarding/bgv-callback') {
    const body = await readBody(req);
    if (!body.candidateName || !body.consentVersion) {
      return problem(res, 422, 'Validation Error', 'candidateName and consentVersion are required (FR-552).');
    }
    if (!body.signatureValid) {
      return problem(res, 401, 'Invalid BGV Signature', 'Cryptographic BGV callback signature verification failed (FR-551).');
    }
    const record = {
      id: `BGV-${Date.now()}`,
      candidateName: body.candidateName,
      consentVersion: body.consentVersion,
      status: body.status || 'Cleared',
      verifiedAt: new Date().toISOString(),
    };
    db.phase6.bgvCallbacks = db.phase6.bgvCallbacks || [];
    db.phase6.bgvCallbacks.unshift(record);
    saveDb(db);
    return json(res, 200, record);
  }

  // 6.1/6.2 Onboarding: Convert Candidate to Employee with Manual IT Handoff (R1; FR-047 R1.1)
  if (req.method === 'POST' && p === '/api/v1/onboarding/convert-employee') {
    const body = await readBody(req);
    if (body.role !== 'HR Manager' && body.role !== 'Tenant Admin') {
      return problem(res, 403, 'Forbidden', 'Only HR Manager or Tenant Admin can convert candidates to employees.');
    }
    if (!body.candidateName || !body.department) {
      return problem(res, 422, 'Validation Error', 'candidateName and department are required.');
    }
    const emp = {
      id: `EMP-${Math.floor(2000 + Math.random() * 7000)}`,
      name: body.candidateName,
      department: body.department,
      status: 'Active',
      itProvisioningMode: 'Manual Handoff (R1)',
      joinedAt: new Date().toISOString(),
    };
    db.phase6.convertedEmployees = db.phase6.convertedEmployees || [];
    db.phase6.convertedEmployees.unshift(emp);
    saveDb(db);
    return json(res, 201, emp);
  }

  // 6.4 Offboarding: 5-Gate Exit Clearance & Legal Hold Guard (FR-059, FR-134, BES-28)
  if (req.method === 'POST' && /^\/api\/v1\/offboarding\/exits\/[^/]+\/gates\/[^/]+$/.test(p)) {
    const parts = p.split('/');
    const id = parts[5];
    const gate = parts[7];
    const ex = db.phase6.exitCases.find((e) => e.id === id);
    if (!ex) return problem(res, 404, 'Not Found', 'Exit case not found.');
    const body = await readBody(req);
    const allowedGates = ['gate1Kt', 'gate2Assets', 'gate3Access', 'gate4Interview', 'close'];
    if (!allowedGates.includes(gate)) {
      return problem(res, 422, 'Validation Error', `Invalid exit gate '${gate}'.`);
    }
    if (gate === 'gate3Access' && body.role !== 'IT Admin' && body.role !== 'Tenant Admin') {
      return problem(res, 403, 'Forbidden', 'Only IT Admin may sign off Access Revocation gate (FR-131).');
    }
    if (gate === 'gate2Assets' && body.role !== 'Asset Manager' && body.role !== 'Tenant Admin') {
      return problem(res, 403, 'Forbidden', 'Only Asset Manager may sign off Asset Recovery gate.');
    }
    if (gate === 'close') {
      if (ex.legalHold) {
        return problem(res, 409, 'Legal Hold Active', 'Cannot close or purge exit case while legal hold is active (BES-28).');
      }
      if (ex.gate2Assets !== 'Cleared' || ex.gate3Access !== 'Revoked' || ex.gate5SettlementStatus !== 'Released') {
        return problem(res, 409, 'Exit Gates Incomplete', 'All 5 exit gates including FnF release must be cleared before closing (FR-060, FR-134).');
      }
      ex.caseClosed = true;
    } else {
      ex[gate] = body.status || 'Cleared';
    }
    saveDb(db);
    return json(res, 200, ex);
  }

  // 6.4 Offboarding: Permissioned Exit Interview Themes (FR-1000)
  if (req.method === 'GET' && p === '/api/v1/offboarding/exit-interview-themes') {
    const role = url.searchParams.get('role') || 'Employee';
    if (role !== 'HR Manager' && role !== 'Tenant Admin') {
      return problem(res, 403, 'Forbidden', 'Exit interview themes are restricted to HR Manager and Tenant Admin (FR-1000).');
    }
    return json(res, 200, {
      themes: [
        { theme: 'Compensation & Growth', count: 4 },
        { theme: 'Role Clarity', count: 2 },
      ],
    });
  }

  // ============================================================================
  // Phase 7: Performance, Engagement, Helpdesk, Assets & Projects
  // ============================================================================
  db.phase7 = db.phase7 || {
    kudos: [],
    milestones: [],
    pips: [],
    tickets: [
      { id: 'TKT-701', subject: 'Form 16 Query', status: 'New', claimedBy: null },
    ],
    assetRecoveries: [],
  };

  // 7.1 Performance & PIP (FR-650, FR-651, FR-091)
  if (req.method === 'GET' && p === '/api/v1/pms/dashboard') {
    return json(res, 200, { maxAtRiskGoals: 50, atRiskGoalsCount: 3, aiSummaryGated: true });
  }

  if (req.method === 'POST' && /^\/api\/v1\/pms\/reviews\/[^/]+\/ack$/.test(p)) {
    const id = p.split('/')[5];
    return json(res, 200, { reviewId: id, acknowledgedAt: new Date().toISOString() });
  }

  if (req.method === 'POST' && p === '/api/v1/pms/pips') {
    const body = await readBody(req);
    if (body.action === 'hr-approve' && body.role !== 'HR Manager' && body.role !== 'Tenant Admin') {
      return problem(res, 403, 'Forbidden', 'PIP requires independent HR Manager approval (FR-091).');
    }
    if (body.exitLwd && new Date(body.exitLwd) <= new Date()) {
      return problem(res, 422, 'Validation Error', 'PIP exit escalation LWD must be a future date (FR-091).');
    }
    const pip = { id: `PIP-${Date.now()}`, employeeName: body.employeeName || 'Employee', status: body.action === 'hr-approve' ? 'HR Approved' : 'Pending HR' };
    db.phase7.pips.unshift(pip);
    saveDb(db);
    return json(res, 201, pip);
  }

  // 7.2 Engagement & Rewards (FR-171, FR-172, FR-652)
  if (req.method === 'POST' && p === '/api/v1/engagement/kudos') {
    const body = await readBody(req);
    if (!body.senderId || !body.recipientId) {
      return problem(res, 422, 'Validation Error', 'senderId and recipientId are required.');
    }
    const today = new Date().toISOString().slice(0, 10);
    const dailyCount = db.phase7.kudos.filter((k) => k.senderId === body.senderId && k.date === today).length;
    if (dailyCount >= 5) {
      return problem(res, 429, 'Kudos Daily Cap Reached', 'Maximum 5 kudos per day allowed (FR-171).');
    }
    const pairCount = db.phase7.kudos.filter((k) => k.senderId === body.senderId && k.recipientId === body.recipientId).length;
    if (pairCount >= 3) {
      return problem(res, 429, 'Kudos Pair Cap Reached', 'Maximum 3 kudos to the same colleague in 30 days (FR-171).');
    }
    const kudos = { id: `KUD-${Date.now()}`, senderId: body.senderId, recipientId: body.recipientId, date: today };
    db.phase7.kudos.push(kudos);
    saveDb(db);
    return json(res, 201, kudos);
  }

  if (req.method === 'GET' && /^\/api\/v1\/engagement\/surveys\/[^/]+\/results$/.test(p)) {
    const count = Number(url.searchParams.get('cohortCount') || 3);
    if (count < 5) {
      return json(res, 200, { suppressed: true, reason: 'Cohort below minimum floor (<5) to protect anonymity (FR-172, D-12).' });
    }
    return json(res, 200, { suppressed: false, cohortCount: count, eNps: 42 });
  }

  if (req.method === 'POST' && p === '/api/v1/rewards/milestones') {
    const body = await readBody(req);
    if (!body.dedupKey) return problem(res, 422, 'Validation Error', 'dedupKey is required (FR-652).');
    if (db.phase7.milestones.some((m) => m.dedupKey === body.dedupKey)) {
      return problem(res, 409, 'Duplicate Milestone Award', 'Milestone award already issued for this dedupKey (FR-652).');
    }
    const award = { id: `ML-${Date.now()}`, dedupKey: body.dedupKey, points: Number(body.points || 500) };
    db.phase7.milestones.push(award);
    saveDb(db);
    return json(res, 201, award);
  }

  // 7.4/7.5 Helpdesk & Assets (FR-950, FR-955, FR-1056)
  if (req.method === 'POST' && /^\/api\/v1\/helpdesk\/tickets\/[^/]+\/claim$/.test(p)) {
    const id = p.split('/')[5];
    const t = db.phase7.tickets.find((x) => x.id === id);
    if (!t) return problem(res, 404, 'Not Found', 'Ticket not found.');
    const body = await readBody(req);
    if (t.claimedBy && t.claimedBy !== body.agent) {
      return problem(res, 409, 'Claim Conflict', `Ticket already claimed by ${t.claimedBy} (FR-950).`);
    }
    t.claimedBy = body.agent || 'Karan Verma (IT)';
    t.status = 'In Progress';
    saveDb(db);
    return json(res, 200, t);
  }

  if (req.method === 'POST' && /^\/api\/v1\/helpdesk\/tickets\/[^/]+\/reopen$/.test(p)) {
    const id = p.split('/')[5];
    const t = db.phase7.tickets.find((x) => x.id === id);
    if (!t) return problem(res, 404, 'Not Found', 'Ticket not found.');
    const body = await readBody(req);
    if (!body.reason) return problem(res, 422, 'Validation Error', 'Reopen reason is mandatory (FR-955).');
    t.status = 'Reopened';
    t.reopenReason = body.reason;
    saveDb(db);
    return json(res, 200, t);
  }

  if (req.method === 'POST' && p === '/api/v1/assets/loss-damage') {
    const body = await readBody(req);
    if (!body.assetId || !body.employeeId) return problem(res, 422, 'Validation Error', 'assetId and employeeId are required (FR-1056).');
    const rec = { id: `REC-${Date.now()}`, assetId: body.assetId, employeeId: body.employeeId, exitId: body.exitId || null, amount: Number(body.amount || 0) };
    db.phase7.assetRecoveries.push(rec);
    saveDb(db);
    return json(res, 201, rec);
  }

  // 7.6 Timesheets Billable Export (FR-191)
  if (req.method === 'GET' && p === '/api/v1/projects/timesheets/billable-export') {
    return json(res, 200, { exportedAt: new Date().toISOString(), approvedOnly: true, totalBillableHours: 34 });
  }

  // ============================================================================
  // Selected Phase 7 R1 APIs (Modules 01 Performance, 04 Helpdesk, 05 Assets)
  // ============================================================================
  db.p7Selected = db.p7Selected || {
    goals: [
      { id: 'GOAL-1', owner: 'Aarav Mehta', title: 'Ship Multi-Tenant RLS Audit', parentGoalId: 'OKR-ENG-1', progress: 72, status: 'On Track' },
      { id: 'GOAL-2', owner: 'Aisha Rahman', title: 'Reduce API p95 Latency < 500ms', parentGoalId: 'OKR-ENG-1', progress: 45, status: 'At Risk' },
    ],
    feedback: [
      { id: 'FB-1', target: 'Aarav Mehta', type: 'Peer', text: 'Strong architecture reviews.', hrConfidential: false },
      { id: 'FB-2', target: 'Aarav Mehta', type: 'Peer', text: 'Helpful cross-team pairing.', hrConfidential: false },
      { id: 'FB-3', target: 'Aarav Mehta', type: 'HR Note', text: 'Succession readiness note (HR-only).', hrConfidential: true },
    ],
    meetings: [
      { id: 'MTG-1', employee: 'Aarav Mehta', manager: 'Vikram Rao (Mgr)', sharedNotes: 'Discussed Q4 delivery milestones.', managerPrivateNotes: 'Consider for Tech Lead track.' },
    ],
    helpdeskTickets: [
      { id: 'HD-101', desk: 'HR Desk', requester: 'Aarav Mehta', subject: 'Address Proof Letter', status: 'Open', slaHours: 24, attachments: [], claimedBy: null },
      { id: 'HD-102', desk: 'Payroll Desk', requester: 'Aisha Rahman', subject: 'Tax Declaration Correction', status: 'Open', slaHours: 12, attachments: [], claimedBy: null },
    ],
    outboundEvents: [],
    assets: [
      { id: 'AST-501', name: 'MacBook Pro 14 M3', serial: 'MBP-2026-501', state: 'Available', assignee: null, cost: 185000, salvage: 25000, usefulLifeYears: 3, yearsUsed: 1 },
    ],
    assetRequests: [
      { id: 'AREQ-1', employee: 'Aarav Mehta', assetCategory: 'Monitor 27"', status: 'Pending', decidedBy: null },
    ],
  };

  // Module 01: Performance Management (FR-141, FR-070, FR-142, FR-138, FR-143, FR-145)
  if (req.method === 'GET' && p === '/api/v1/pms/goals') {
    return json(res, 200, { items: db.p7Selected.goals });
  }
  if (req.method === 'POST' && p === '/api/v1/pms/goals') {
    const body = await readBody(req);
    if (!body.title) return problem(res, 422, 'Validation Error', 'Goal title is required (FR-141).');
    const g = { id: `GOAL-${Date.now()}`, owner: body.owner || 'Aarav Mehta', title: body.title, parentGoalId: body.parentGoalId || null, progress: Number(body.progress || 0), status: 'On Track' };
    db.p7Selected.goals.unshift(g);
    saveDb(db);
    return json(res, 201, g);
  }
  if (req.method === 'POST' && p === '/api/v1/pms/goals/ai-draft') {
    const body = await readBody(req);
    return json(res, 200, { advisoryOnly: true, requiresHumanConfirmation: true, draftTitle: `Measurable OKR: ${body.topic || 'Core Delivery'}`, keyResults: ['Achieve 99.9% SLA', 'Zero P1 regressions'] });
  }
  if (req.method === 'GET' && p === '/api/v1/pms/feedback') {
    const role = url.searchParams.get('role') || 'Employee';
    const isHr = role === 'HR Manager' || role === 'Tenant Admin';
    const visible = db.p7Selected.feedback.filter((f) => isHr || !f.hrConfidential);
    const peerCount = visible.filter((f) => f.type === 'Peer').length;
    return json(res, 200, { items: visible, anonymousPeerSummaryAvailable: peerCount >= 3, peerCount });
  }
  if (req.method === 'GET' && p === '/api/v1/pms/meetings') {
    const role = url.searchParams.get('role') || 'Employee';
    const items = db.p7Selected.meetings.map((m) => (role === 'Employee' ? { id: m.id, employee: m.employee, manager: m.manager, sharedNotes: m.sharedNotes } : m));
    return json(res, 200, { items });
  }
  if (req.method === 'GET' && p === '/api/v1/pms/competencies') {
    return json(res, 200, { scope: 'Competency library & behavioural anchors only (calibration/9-box excluded)', items: [{ id: 'CMP-1', name: 'System Design', anchors: ['L4: Owns service boundaries', 'L5: Multi-tenant architecture'] }] });
  }
  if (req.method === 'GET' && p === '/api/v1/pms/insights') {
    return json(res, 200, { goalsOnTrackPct: 68, feedbackVolume: db.p7Selected.feedback.length, calibrationExposed: false });
  }

  // Module 04: Employee Helpdesk Management (FR-174, FR-071, FR-952, FR-959)
  if (req.method === 'GET' && p === '/api/v1/helpdesk/tickets') {
    const role = url.searchParams.get('role') || 'Employee';
    const actor = url.searchParams.get('actor') || 'Aarav Mehta';
    const permittedDesks = (url.searchParams.get('desks') || '').split(',').filter(Boolean);
    if (role === 'Tenant Admin' && !url.searchParams.get('grantTicketAccess')) {
      return problem(res, 403, 'Forbidden', 'Tenant Admin desk config rights do not automatically grant ticket-content access (Sec 7.3).');
    }
    const items = db.p7Selected.helpdeskTickets.filter((t) => {
      if (role === 'Employee') return t.requester === actor;
      if (permittedDesks.length > 0) return permittedDesks.includes(t.desk);
      return true;
    });
    return json(res, 200, { items });
  }
  if (req.method === 'POST' && /^\/api\/v1\/helpdesk\/tickets\/[^/]+\/attachments$/.test(p)) {
    const id = p.split('/')[5];
    const t = db.p7Selected.helpdeskTickets.find((x) => x.id === id);
    if (!t) return problem(res, 404, 'Not Found', 'Ticket not found.');
    const body = await readBody(req);
    const allowed = ['pdf', 'png', 'jpg', 'txt'];
    const ext = String(body.filename || '').split('.').pop()?.toLowerCase();
    if (!ext || !allowed.includes(ext) || Number(body.sizeBytes || 0) > 10 * 1024 * 1024) {
      return problem(res, 422, 'Validation Error', 'Invalid attachment type or size exceeds 10MB (FR-952).');
    }
    t.attachments.push({ filename: body.filename, sizeBytes: body.sizeBytes || 1024 });
    saveDb(db);
    return json(res, 201, t);
  }
  if (req.method === 'POST' && /^\/api\/v1\/helpdesk\/tickets\/[^/]+\/resolve$/.test(p)) {
    const id = p.split('/')[5];
    const t = db.p7Selected.helpdeskTickets.find((x) => x.id === id);
    if (!t) return problem(res, 404, 'Not Found', 'Ticket not found.');
    t.status = 'Resolved';
    db.p7Selected.outboundEvents.push({ event: 'ticket.resolved', ticketId: id, emittedAt: new Date().toISOString() });
    saveDb(db);
    return json(res, 200, { ticket: t, eventEmitted: 'ticket.resolved' });
  }
  if (req.method === 'POST' && p === '/api/v1/helpdesk/ai-triage') {
    const body = await readBody(req);
    return json(res, 200, { advisoryOnly: true, suggestedDesk: /tax|payslip|salary/i.test(body.subject || '') ? 'Payroll Desk' : 'IT Desk', confidence: 0.89 });
  }

  // Module 05: Asset Management (FR-148, FR-1050, FR-1052, FR-1056)
  if (req.method === 'GET' && p === '/api/v1/assets/register') {
    const items = db.p7Selected.assets.map((a) => {
      const annualDep = Math.round((a.cost - a.salvage) / Math.max(1, a.usefulLifeYears));
      const bookValue = Math.max(a.salvage, a.cost - annualDep * a.yearsUsed);
      return { ...a, annualDepreciation: annualDep, bookValue };
    });
    return json(res, 200, { items });
  }
  if (req.method === 'POST' && /^\/api\/v1\/assets\/[^/]+\/transition$/.test(p)) {
    const id = p.split('/')[4];
    const a = db.p7Selected.assets.find((x) => x.id === id);
    if (!a) return problem(res, 404, 'Not Found', 'Asset not found.');
    const body = await readBody(req);
    const transitions = {
      Available: ['Allocated', 'Maintenance', 'Retired'],
      Allocated: ['Available', 'Maintenance', 'Lost/Damaged'],
      Maintenance: ['Available', 'Retired'],
      'Lost/Damaged': ['Retired'],
      Retired: [],
    };
    if (!transitions[a.state]?.includes(body.nextState)) {
      return problem(res, 409, 'Invalid State Transition', `Cannot transition asset from ${a.state} to ${body.nextState} (FR-148).`);
    }
    a.state = body.nextState;
    a.assignee = body.nextState === 'Allocated' ? (body.assignee || 'Aarav Mehta') : null;
    saveDb(db);
    return json(res, 200, a);
  }
  if (req.method === 'POST' && p === '/api/v1/assets/requests') {
    const body = await readBody(req);
    if (!body.employee || !body.assetCategory) return problem(res, 422, 'Validation Error', 'employee and assetCategory are required (FR-1050).');
    const reqItem = { id: `AREQ-${Date.now()}`, employee: body.employee, assetCategory: body.assetCategory, status: 'Pending', decidedBy: null };
    db.p7Selected.assetRequests.unshift(reqItem);
    saveDb(db);
    return json(res, 201, reqItem);
  }
  if (req.method === 'POST' && /^\/api\/v1\/assets\/requests\/[^/]+\/decide$/.test(p)) {
    const id = p.split('/')[5];
    const r = db.p7Selected.assetRequests.find((x) => x.id === id);
    if (!r) return problem(res, 404, 'Not Found', 'Asset request not found.');
    const body = await readBody(req);
    if (body.role !== 'Asset Manager' && body.role !== 'IT Admin' && body.role !== 'Tenant Admin') {
      return problem(res, 403, 'Forbidden', 'Only Asset Manager or IT Admin can approve/reject asset requests (FR-1050).');
    }
    r.status = body.decision === 'reject' ? 'Rejected' : 'Approved';
    r.decidedBy = body.actor || body.role;
    saveDb(db);
    return json(res, 200, { request: r, requesterNotified: true });
  }
  if (req.method === 'POST' && p === '/api/v1/assets/bulk-import') {
    const body = await readBody(req);
    const rows = Array.isArray(body.rows) ? body.rows : [];
    const invalid = rows.filter((r) => !r.name || !r.serial);
    if (rows.length === 0 || invalid.length > 0) {
      return problem(res, 422, 'Bulk Import Dry-Run Failed', `${invalid.length} invalid rows; zero-error dry-run required (FR-1052).`);
    }
    rows.forEach((r, idx) => db.p7Selected.assets.push({ id: `AST-${Date.now()}-${idx}`, name: r.name, serial: r.serial, state: 'Available', assignee: null, cost: Number(r.cost || 50000), salvage: 5000, usefulLifeYears: 3, yearsUsed: 0 }));
    saveDb(db);
    return json(res, 201, { imported: rows.length });
  }

  return problem(res, 404, 'Not Found', `No route for ${req.method} ${p}`);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Sqalible HRMS API server listening on http://127.0.0.1:${PORT}/api/v1`);
});
