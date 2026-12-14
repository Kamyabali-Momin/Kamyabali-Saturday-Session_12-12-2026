import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppraisalReview,
  AssetItem,
  AssetRequest,
  AttendancePunch,
  AuditEntry,
  CandidateLink,
  CandidateOnboarding,
  DisciplinaryAction,
  EmployeeRecord,
  ExitCase,
  HelpdeskTicket,
  ImprovementPlan,
  LeaveRequest,
  MobilityEvent,
  OkrObjective,
  PolicyItem,
  ProfileChangeRequest,
  ProjectItem,
  Role,
  SkillEntry,
  SocialPost,
  SurveyItem,
  TimesheetWeek,
  TrainingRecord,
  VoucherItem,
} from '../types/hrms';

export interface ToastItem {
  id: string;
  tone: 'success' | 'warning' | 'danger' | 'info';
  message: string;
}

export interface CompanySummary {
  id: string;
  name: string;
  country: string;
  currency: string;
}

export interface AuthSession {
  token: string;
  email: string;
  mfaVerified: boolean;
}

interface HrmsContextValue {
  tenantId: string;
  companies: CompanySummary[];
  activeCompanyId: string;
  switchCompany: (companyId: string) => Promise<boolean>;
  authSession: AuthSession | null;
  loginWithMfa: (email: string, role: Role, otp: string) => Promise<{ ok: boolean; error?: string }>;
  role: Role;
  setRole: (r: Role) => void;
  actorName: string;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  rtl: boolean;
  toggleRtl: () => void;
  toasts: ToastItem[];
  notify: (message: string, tone?: ToastItem['tone']) => void;
  auditLog: AuditEntry[];
  logAudit: (module: string, action: string, target: string, reason?: string) => void;

  // Phase 6 state
  links: CandidateLink[];
  setLinks: React.Dispatch<React.SetStateAction<CandidateLink[]>>;
  candidates: CandidateOnboarding[];
  setCandidates: React.Dispatch<React.SetStateAction<CandidateOnboarding[]>>;
  employees: EmployeeRecord[];
  setEmployees: React.Dispatch<React.SetStateAction<EmployeeRecord[]>>;
  profileRequests: ProfileChangeRequest[];
  setProfileRequests: React.Dispatch<React.SetStateAction<ProfileChangeRequest[]>>;
  mobilityEvents: MobilityEvent[];
  setMobilityEvents: React.Dispatch<React.SetStateAction<MobilityEvent[]>>;
  policies: PolicyItem[];
  setPolicies: React.Dispatch<React.SetStateAction<PolicyItem[]>>;
  disciplinaryActions: DisciplinaryAction[];
  setDisciplinaryActions: React.Dispatch<React.SetStateAction<DisciplinaryAction[]>>;
  assets: AssetItem[];
  setAssets: React.Dispatch<React.SetStateAction<AssetItem[]>>;
  assetRequests: AssetRequest[];
  setAssetRequests: React.Dispatch<React.SetStateAction<AssetRequest[]>>;
  exitCases: ExitCase[];
  setExitCases: React.Dispatch<React.SetStateAction<ExitCase[]>>;
  openExitFromWorkflow: (
    employeeName: string,
    department: string,
    exitType: ExitCase['exitType'],
    reason: string,
    employeeId?: string
  ) => void;

  // Phase 7 state
  okrs: OkrObjective[];
  setOkrs: React.Dispatch<React.SetStateAction<OkrObjective[]>>;
  reviews: AppraisalReview[];
  setReviews: React.Dispatch<React.SetStateAction<AppraisalReview[]>>;
  pips: ImprovementPlan[];
  setPips: React.Dispatch<React.SetStateAction<ImprovementPlan[]>>;
  posts: SocialPost[];
  setPosts: React.Dispatch<React.SetStateAction<SocialPost[]>>;
  surveys: SurveyItem[];
  setSurveys: React.Dispatch<React.SetStateAction<SurveyItem[]>>;
  wallet: { available: number; reserved: number; spent: number; expiring30d: number };
  setWallet: React.Dispatch<React.SetStateAction<{ available: number; reserved: number; spent: number; expiring30d: number }>>;
  vouchers: VoucherItem[];
  skills: SkillEntry[];
  setSkills: React.Dispatch<React.SetStateAction<SkillEntry[]>>;
  trainings: TrainingRecord[];
  setTrainings: React.Dispatch<React.SetStateAction<TrainingRecord[]>>;
  punches: AttendancePunch[];
  setPunches: React.Dispatch<React.SetStateAction<AttendancePunch[]>>;
  leaves: LeaveRequest[];
  setLeaves: React.Dispatch<React.SetStateAction<LeaveRequest[]>>;
  leaveBalance: { casual: number; privilege: number; sick: number; compOff: number };
  setLeaveBalance: React.Dispatch<React.SetStateAction<{ casual: number; privilege: number; sick: number; compOff: number }>>;
  projects: ProjectItem[];
  setProjects: React.Dispatch<React.SetStateAction<ProjectItem[]>>;
  timesheets: TimesheetWeek[];
  setTimesheets: React.Dispatch<React.SetStateAction<TimesheetWeek[]>>;
  tickets: HelpdeskTicket[];
  setTickets: React.Dispatch<React.SetStateAction<HelpdeskTicket[]>>;
}

const ROLE_ACTOR: Record<Role, string> = {
  'HR Manager': 'Priya Nair (HR)',
  Employee: 'Aarav Mehta',
  'Reporting Manager': 'Vikram Rao (Mgr)',
  'Payroll Admin': 'Sneha Kulkarni (Payroll)',
  'Finance Approver': 'Rohan Deshmukh (Finance)',
  'IT Admin': 'Karan Verma (IT)',
  'Asset Manager': 'Deepak Joshi (Assets)',
  'Project Manager': 'Ananya Iyer (PM)',
  'Tenant Admin': 'Siddharth Shah (Admin)',
};

const HrmsContext = createContext<HrmsContextValue | null>(null);

export const HrmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tenantId] = useState<string>('TEN-KOMBEE');
  const [companies, setCompanies] = useState<CompanySummary[]>([
    { id: 'CMP-IN', name: 'Kombee India Pvt Ltd', country: 'India', currency: 'INR' },
    { id: 'CMP-AE', name: 'Kombee Middle East FZ-LLC', country: 'UAE', currency: 'AED' },
  ]);
  const [activeCompanyId, setActiveCompanyId] = useState<string>('CMP-IN');
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [role, setRole] = useState<Role>('HR Manager');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [rtl, setRtl] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const actorName = ROLE_ACTOR[role];

  useEffect(() => {
    fetch('/api/v1/state', { headers: { 'X-Tenant-Id': tenantId } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        const t = data.tenants?.find((x: { id: string; companies?: CompanySummary[] }) => x.id === tenantId);
        if (t?.companies?.length) {
          setCompanies(t.companies);
        }
        if (Array.isArray(data.audit) && data.audit.length > 0) {
          setAuditLog(
            data.audit.map((a: { id: string; timestamp?: string; at?: string; actor: string; role: Role; module: string; action: string; target: string; reason?: string }) => ({
              id: a.id,
              at: a.at || (a.timestamp ? a.timestamp.replace('T', ' ').slice(0, 19) : ''),
              actor: a.actor,
              role: a.role,
              module: a.module,
              action: a.action,
              target: a.target,
              reason: a.reason,
            }))
          );
        }
      })
      .catch(() => {
        // Offline / backend not running yet — keep initial seed
      });
  }, [tenantId]);

  const switchCompany = async (companyId: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/v1/companies/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Tenant-Id': tenantId },
        body: JSON.stringify({ companyId }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        notify(err.detail || 'Unable to switch company', 'danger');
        return false;
      }
      setActiveCompanyId(companyId);
      const cmp = companies.find((c) => c.id === companyId);
      notify(`Switched company to ${cmp?.name ?? companyId}`, 'success');
      logAudit('A1 Company', 'Switched Company Context', cmp?.name ?? companyId);
      return true;
    } catch {
      setActiveCompanyId(companyId);
      return true;
    }
  };

  const loginWithMfa = async (email: string, selectedRole: Role, otp: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Tenant-Id': tenantId },
        body: JSON.stringify({ email, role: selectedRole, otp }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data.detail || 'Authentication failed' };
      }
      setRole(selectedRole);
      setAuthSession({ token: data.token, email: data.email, mfaVerified: true });
      notify(`Signed in as ${selectedRole}`, 'success');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to reach authentication service.' };
    }
  };

  const notify = (message: string, tone: ToastItem['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, tone, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const [auditLog, setAuditLog] = useState<AuditEntry[]>([
    {
      id: 'AUD-1001',
      at: '2026-12-12 09:15:00',
      actor: 'Priya Nair (HR)',
      role: 'HR Manager',
      module: '6.1 Onboarding',
      action: 'Offer Prepared',
      target: 'Meera Krishnan (CAND-101)',
    },
    {
      id: 'AUD-1002',
      at: '2026-12-12 09:40:00',
      actor: 'Sneha Kulkarni (Payroll)',
      role: 'Payroll Admin',
      module: '6.4 Offboarding',
      action: 'FnF Marked Ready',
      target: 'EXIT-301 (Kabir Sharma)',
    },
  ]);

  const logAudit = (module: string, action: string, target: string, reason?: string) => {
    const entry: AuditEntry = {
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      at: new Date().toISOString().replace('T', ' ').slice(0, 19),
      actor: actorName,
      role,
      module,
      action,
      target,
      reason,
    };
    setAuditLog((prev) => [entry, ...prev]);
    fetch('/api/v1/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Tenant-Id': tenantId },
      body: JSON.stringify({ companyId: activeCompanyId, actor: actorName, role, module, action, target, reason }),
    }).catch(() => {
      // Offline fallback — already stored in local state
    });
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      return next;
    });
  };

  const toggleRtl = () => {
    setRtl((prev) => {
      const next = !prev;
      document.documentElement.setAttribute('dir', next ? 'rtl' : 'ltr');
      return next;
    });
  };

  /* ==================== PHASE 6 SEED DATA ==================== */
  const [links, setLinks] = useState<CandidateLink[]>([
    {
      id: 'LNK-01',
      candidateName: 'Meera Krishnan',
      type: 'Offer',
      status: 'Active',
      issuedAt: '2026-12-10',
      expiresAt: '2026-12-17',
      extensionsUsed: 0,
      otpRequired: true,
    },
    {
      id: 'LNK-02',
      candidateName: 'Arjun Sengupta',
      type: 'Pre-Negotiation',
      status: 'Expired',
      issuedAt: '2026-12-01',
      expiresAt: '2026-12-04',
      extensionsUsed: 2,
      otpRequired: true,
    },
  ]);

  const [candidates, setCandidates] = useState<CandidateOnboarding[]>([
    {
      id: 'CAND-101',
      name: 'Meera Krishnan',
      email: 'meera.k@example.com',
      roleTitle: 'Senior Backend Engineer',
      country: 'India',
      workMode: 'Hybrid',
      fresher: false,
      joiningDate: '2027-01-05',
      bandMin: 1800000,
      bandMid: 2100000,
      bandMax: 2400000,
      parityCohortCount: 8,
      parityMedian: 2150000,
      currentCtc: 1750000,
      expectedCtc: 2300000,
      lockedCtc: 2250000,
      exceptionStatus: 'None',
      offerStatus: 'Accepted',
      offerAcceptedAt: '2026-12-11 14:22 IST',
      offerAcceptedIp: '103.21.44.18',
      eSignMode: 'Mode 1 (Built-in Hash)',
      bgvConsent: 'Granted',
      bgvConsentVersion: 'v2.4-IN',
      resignationStatus: 'Notice Period Ongoing',
      bgvStatus: 'HR Review Needed',
      provisioningStatus: 'Blocked (BGV)',
      readinessAssigned: false,
      dayOneConfirmed: false,
      rounds: [
        {
          round: 1,
          date: '2026-12-08',
          mode: 'Call',
          proposedFixed: 2050000,
          proposedVariable: 150000,
          joiningBonus: 50000,
          candidateCounter: 2300000,
          notes: 'Candidate requested 23L fixed; agreed at 22.5L total.',
        },
      ],
      probationDay: 30,
      probationEmployeeSubmitted: true,
      probationManagerSubmitted: false,
      probationStatus: 'Probation',
      aiPrepTopics: ['Django Multi-Tenant RLS Patterns', 'Sqalible API RFC 9457 Standards'],
    },
    {
      id: 'CAND-102',
      name: 'Arjun Sengupta',
      email: 'arjun.s@example.com',
      roleTitle: 'Product Designer',
      country: 'India',
      workMode: 'Remote',
      fresher: false,
      joiningDate: '2027-01-12',
      bandMin: 1400000,
      bandMid: 1650000,
      bandMax: 1900000,
      parityCohortCount: 3, // < 5: must hide internal parity!
      parityMedian: 1620000,
      currentCtc: 1450000,
      expectedCtc: 2050000,
      lockedCtc: null,
      exceptionStatus: 'None',
      offerStatus: 'Not Sent',
      eSignMode: 'Mode 1 (Built-in Hash)',
      bgvConsent: 'Pending',
      bgvConsentVersion: 'v2.4-IN',
      resignationStatus: 'Not Initiated',
      bgvStatus: 'Pending Resignation Confirmation',
      provisioningStatus: 'Blocked (BGV)',
      readinessAssigned: false,
      dayOneConfirmed: false,
      rounds: [],
      probationDay: 15,
      probationEmployeeSubmitted: false,
      probationManagerSubmitted: false,
      probationStatus: 'Probation',
      aiPrepTopics: ['Sqalible Design Tokens & WCAG AA'],
    },
  ]);

  const [employees, setEmployees] = useState<EmployeeRecord[]>([
    {
      id: 'EMP-1042',
      code: 'EMP-1042',
      name: 'Aarav Mehta',
      email: 'aarav.mehta@sqalible.io',
      department: 'Engineering',
      designation: 'Staff Engineer',
      grade: 'L5',
      location: 'Bengaluru',
      country: 'India',
      managerName: 'Vikram Rao (Mgr)',
      workType: 'Full Time',
      status: 'Confirmed',
      panOrSsn: 'ABCDE1234F',
      bankAccount: 'HDFC00019283746',
      joiningDate: '2023-04-10',
      ctc: 2800000,
      eligibleForRehire: true,
    },
    {
      id: 'EMP-1088',
      code: 'EMP-1088',
      name: 'Aisha Rahman',
      email: 'aisha.rahman@sqalible.io',
      department: 'Product',
      designation: 'Senior PM',
      grade: 'L5',
      location: 'Dubai',
      country: 'UAE',
      managerName: 'Vikram Rao (Mgr)',
      workType: 'Remote',
      status: 'Confirmed',
      panOrSsn: '784-1992-8841293-1',
      bankAccount: 'ENBD0092837412',
      joiningDate: '2024-01-15',
      ctc: 3200000,
      eligibleForRehire: true,
    },
    {
      id: 'EMP-1103',
      code: 'EMP-1103',
      name: 'Kabir Sharma',
      email: 'kabir.sharma@sqalible.io',
      department: 'Finance',
      designation: 'Financial Analyst',
      grade: 'L3',
      location: 'Mumbai',
      country: 'India',
      managerName: 'Rohan Deshmukh (Finance)',
      workType: 'Contract',
      status: 'Notice Period',
      panOrSsn: 'PQRSX9876K',
      bankAccount: 'ICIC0004829102',
      joiningDate: '2022-08-01',
      ctc: 1400000,
      eligibleForRehire: true,
    },
  ]);

  const [profileRequests, setProfileRequests] = useState<ProfileChangeRequest[]>([
    {
      id: 'PCR-201',
      employeeId: 'EMP-1042',
      employeeName: 'Aarav Mehta',
      field: 'Bank Account',
      oldValue: '****3746',
      newValue: '****9912',
      documentAttached: true,
      status: 'Pending',
    },
  ]);

  const [mobilityEvents, setMobilityEvents] = useState<MobilityEvent[]>([
    {
      id: 'MOB-401',
      employeeId: 'EMP-1088',
      employeeName: 'Aisha Rahman',
      type: 'Location Transfer',
      effectiveDate: '2027-02-01',
      fromSummary: 'Dubai · UAE Pack · AED',
      toSummary: 'Bengaluru · India Pack · INR',
      newCtc: 3350000,
      status: 'Pending Approval',
      approverChain: [
        { role: 'Releasing Manager', status: 'Approved', actor: 'Vikram Rao (Mgr)' },
        { role: 'Receiving Manager', status: 'Pending' },
        { role: 'HR Partner', status: 'Pending' },
        { role: 'Finance Approver', status: 'Pending' },
      ],
    },
  ]);

  const [policies, setPolicies] = useState<PolicyItem[]>([
    {
      id: 'POL-01',
      title: 'Information Security & Data Privacy Policy',
      version: 'v3.2',
      gated: true,
      acknowledgedByCurrent: false,
      acknowledgedCount: 238,
      totalAudience: 248,
    },
    {
      id: 'POL-02',
      title: 'Code of Conduct & POSH Compliance',
      version: 'v2.0',
      gated: false,
      acknowledgedByCurrent: true,
      acknowledgedCount: 245,
      totalAudience: 248,
    },
  ]);

  const [disciplinaryActions, setDisciplinaryActions] = useState<DisciplinaryAction[]>([
    {
      id: 'DSC-11',
      employeeId: 'EMP-1103',
      employeeName: 'Kabir Sharma',
      type: 'Warning',
      loginBlocked: false,
      startDate: '2026-11-20',
      reason: 'Repeated unapproved attendance discrepancy.',
      status: 'In Effect',
    },
  ]);

  const [assets, setAssets] = useState<AssetItem[]>([
    {
      id: 'AST-01',
      tag: 'SQ-LAP-0142',
      name: 'MacBook Pro 14" M3',
      category: 'Laptop',
      serialNumber: 'C02X9481Q6L7',
      status: 'In use',
      holderId: 'EMP-1103',
      holderName: 'Kabir Sharma',
      purchaseCost: 185000,
      salvageValue: 25000,
      bookValue: 132000,
      depreciationMethod: 'WDV',
    },
    {
      id: 'AST-02',
      tag: 'SQ-MON-0089',
      name: 'Dell UltraSharp 27" 4K',
      category: 'Monitor',
      serialNumber: 'DL-27U-99201',
      status: 'Available',
      purchaseCost: 42000,
      salvageValue: 5000,
      bookValue: 31500,
      depreciationMethod: 'Straight Line',
    },
  ]);

  const [assetRequests, setAssetRequests] = useState<AssetRequest[]>([
    {
      id: 'ARQ-501',
      requesterId: 'EMP-1042',
      requesterName: 'Aarav Mehta',
      category: 'Monitor',
      description: '27-inch external display for Bengaluru hybrid desk',
      status: 'Requested',
    },
  ]);

  const [exitCases, setExitCases] = useState<ExitCase[]>([
    {
      id: 'EXIT-301',
      employeeId: 'EMP-1103',
      employeeName: 'Kabir Sharma',
      department: 'Finance',
      exitType: 'Voluntary Resignation',
      resignationStatus: 'approved',
      reasonInternal: 'Accepted higher compensation offer outside',
      proposedLwd: '2027-01-31',
      adjustedLwd: '2027-01-30',
      lwdRule: 'Previous Working Day',
      retentionDecision: 'Not retain',
      backfillDraftCreated: true,
      gate1Kt: 'Employee Done',
      ktItems: [
        { id: 'KT-1', title: 'Q4 Statutory Reconciliation Runbook', type: 'SOP', status: 'Completed' },
        { id: 'KT-2', title: 'ERP Journal Credentials Handover', type: 'Access', status: 'Verified' },
      ],
      gate2Assets: 'Pending',
      gate3Access: 'Pending',
      accessEntries: [
        { id: 'ACC-1', system: 'Microsoft 365 / Entra ID', mode: 'API', status: 'Active' },
        { id: 'ACC-2', system: 'GitHub Enterprise', mode: 'API', status: 'Active' },
        { id: 'ACC-3', system: 'Tally Prime Local Vault', mode: 'Manual', status: 'Active' },
      ],
      noDuesStatus: [
        { dept: 'IT', status: 'No Dues', amount: 0 },
        { dept: 'Finance', status: 'Pending', amount: 0 },
        { dept: 'Admin/Facilities', status: 'No Dues', amount: 0 },
      ],
      gate4Interview: 'Completed',
      interviewScoreAvg: 3.8,
      gate5SettlementStatus: 'Ready for release',
      settlementPreparedBy: 'Sneha Kulkarni (Payroll)',
      settlementGross: 185000,
      settlementDeductions: 12000,
      settlementNet: 173000,
      rehireSuitability: 'Eligible',
      documentsGenerated: false,
      caseClosed: false,
    },
  ]);

  const openExitFromWorkflow = (
    employeeName: string,
    department: string,
    exitType: ExitCase['exitType'],
    reason: string,
    employeeId = `EMP-${Math.floor(2000 + Math.random() * 900)}`
  ) => {
    const newCase: ExitCase = {
      id: `EXIT-${Math.floor(400 + Math.random() * 500)}`,
      employeeId,
      employeeName,
      department,
      exitType,
      resignationStatus: 'approved',
      reasonInternal: reason,
      proposedLwd: '2027-01-15',
      adjustedLwd: '2027-01-15',
      lwdRule: 'Keep Original',
      retentionDecision: 'Cancelled',
      backfillDraftCreated: false,
      gate1Kt: 'Pending',
      ktItems: [{ id: 'KT-NEW-1', title: 'Project & Credentials Handover', type: 'SOP', status: 'Pending' }],
      gate2Assets: 'Pending',
      gate3Access: 'Pending',
      accessEntries: [{ id: 'ACC-NEW-1', system: 'Microsoft 365 / Entra ID', mode: 'API', status: 'Active' }],
      noDuesStatus: [
        { dept: 'IT', status: 'Pending', amount: 0 },
        { dept: 'Finance', status: 'Pending', amount: 0 },
      ],
      gate4Interview: 'Pending',
      gate5SettlementStatus: 'Draft',
      settlementGross: 95000,
      settlementDeductions: 0,
      settlementNet: 95000,
      rehireSuitability: 'Not eligible',
      documentsGenerated: false,
      caseClosed: false,
    };
    setExitCases((prev) => [newCase, ...prev]);
    logAudit('6.4 Offboarding', `Auto-Initiated ${exitType}`, `${newCase.id} (${employeeName})`, reason);
    notify(`Exit case ${newCase.id} created for ${employeeName}`, 'warning');
  };

  /* ==================== PHASE 7 SEED DATA ==================== */
  const [okrs, setOkrs] = useState<OkrObjective[]>([
    {
      id: 'OKR-1',
      level: 'Company',
      title: 'Achieve 99.9% Platform Availability & R1 GA Readiness',
      owner: 'Siddharth Shah',
      weight: 100,
      progress: 78,
      status: 'On Track',
    },
    {
      id: 'OKR-2',
      level: 'Department',
      title: 'Zero Cross-Tenant Leaks & Sub-500ms API p95',
      owner: 'Vikram Rao (Mgr)',
      weight: 50,
      progress: 84,
      status: 'On Track',
    },
    {
      id: 'OKR-3',
      level: 'Individual',
      title: 'Complete Biometric Offline Sync Hardening',
      owner: 'Aarav Mehta',
      weight: 50,
      progress: 42,
      status: 'At Risk',
    },
  ]);

  const [reviews, setReviews] = useState<AppraisalReview[]>([
    {
      id: 'REV-1',
      employeeName: 'Aarav Mehta',
      cycleName: 'FY 2026 Annual Appraisal',
      cycleStatus: 'Completed',
      selfSubmitted: true,
      managerSubmitted: true,
      provisionalRating: 4,
      calibratedRating: 4,
      potential: 'High',
      peerCount: 4, // >= 3 so 360 summary visible
      acknowledged: false,
    },
    {
      id: 'REV-2',
      employeeName: 'Aisha Rahman',
      cycleName: 'FY 2026 Annual Appraisal',
      cycleStatus: 'Published',
      selfSubmitted: true,
      managerSubmitted: true,
      provisionalRating: 5,
      calibratedRating: 5,
      calibrationNote: 'Top quartile product delivery',
      potential: 'High',
      peerCount: 2, // < 3: peer feedback MUST be suppressed!
      acknowledged: true,
    },
  ]);

  const [pips, setPips] = useState<ImprovementPlan[]>([
    {
      id: 'PIP-901',
      employeeName: 'Kabir Sharma',
      managerName: 'Rohan Deshmukh (Finance)',
      creatorName: 'Rohan Deshmukh (Finance)',
      tier: 'PIP',
      durationDays: 30,
      status: 'Draft',
      employeeCheckIn: '',
      managerCheckIn: '',
    },
  ]);

  const [posts, setPosts] = useState<SocialPost[]>([
    {
      id: 'PST-1',
      author: 'Vikram Rao (Mgr)',
      department: 'Engineering',
      type: 'Kudos',
      coreValue: 'Integrity',
      recipient: 'Aarav Mehta',
      content: 'Huge shoutout to Aarav for catching the cross-tenant RLS edge case before staging promotion!',
      likes: 14,
      likedByMe: false,
      reported: false,
      createdAt: '2h ago',
    },
    {
      id: 'PST-2',
      author: 'Priya Nair (HR)',
      department: 'People Ops',
      type: 'Announcement',
      content: 'Annual Policy Acknowledgement for InfoSec v3.2 is live. Please review before 20 Dec.',
      likes: 28,
      likedByMe: true,
      reported: false,
      createdAt: '1d ago',
    },
  ]);

  const [surveys, setSurveys] = useState<SurveyItem[]>([
    { id: 'SRV-1', title: 'Q4 Engineering Pulse Survey', type: 'Anonymous Pulse', status: 'Open', respondentCount: 18, enpsScore: 44 },
    { id: 'SRV-2', title: 'Finance Team Micro-Pulse', type: 'Anonymous Pulse', status: 'Closed', respondentCount: 4, enpsScore: 0 }, // < 5: suppressed!
    { id: 'SRV-3', title: 'Day-30 Joiner Check-In', type: 'Lifecycle Check-In (Identified)', status: 'Open', respondentCount: 6, enpsScore: 67 },
  ]);

  const [wallet, setWallet] = useState({ available: 2400, reserved: 0, spent: 1500, expiring30d: 400 });
  const vouchers: VoucherItem[] = [
    { id: 'VCH-1', title: 'Amazon Pay Gift Card', brand: 'Amazon', pointsCost: 1000, currencyValue: '₹1,000' },
    { id: 'VCH-2', title: 'Swiggy Dineout Voucher', brand: 'Swiggy', pointsCost: 500, currencyValue: '₹500' },
  ];

  const [skills, setSkills] = useState<SkillEntry[]>([
    { id: 'SKL-1', name: 'PostgreSQL Row-Level Security', category: 'Technical', selfLevel: 4, targetLevel: 4, verifiedLevel: 4, verifier: 'Vikram Rao (Mgr)', status: 'Approved' },
    { id: 'SKL-2', name: 'React & WCAG 2.1 AA', category: 'Technical', selfLevel: 4, targetLevel: 5, verifiedLevel: null, status: 'Approved' },
    { id: 'SKL-3', name: 'Multi-Country Statutory Payroll', category: 'Functional', selfLevel: 3, targetLevel: 4, verifiedLevel: 3, verifier: 'Priya Nair (HR)', status: 'Approved' },
  ]);

  const [trainings, setTrainings] = useState<TrainingRecord[]>([
    { id: 'TRN-1', courseTitle: 'India DPDP & GDPR Privacy Essentials', provider: 'External LMS (LinkedIn Learning)', dueDate: '2026-12-31', status: 'In Progress' },
    { id: 'TRN-2', courseTitle: 'POSH Workplace Compliance 2026', provider: 'External LMS (Udemy Business)', dueDate: '2026-11-30', status: 'Completed', certificateId: 'CERT-8821', expiryDate: '2027-11-30' },
  ]);

  const [punches, setPunches] = useState<AttendancePunch[]>([
    { id: 'PUN-1', employeeName: 'Aarav Mehta', time: '09:04 AM', type: 'Clock In', method: 'GPS', distanceMeters: 45, verificationStatus: 'Verified' },
    { id: 'PUN-2', employeeName: 'Aisha Rahman', time: '09:18 AM', type: 'Clock In', method: 'Face Liveness', distanceMeters: 18, verificationStatus: 'Unverified – Pending Review', note: 'Low ambient lighting; manual review requested.' },
  ]);

  const [leaves, setLeaves] = useState<LeaveRequest[]>([
    { id: 'LVE-1', employeeName: 'Aarav Mehta', leaveType: 'Privilege Leave', dates: '2026-12-24 to 2026-12-26', days: 3, status: 'Pending', reason: 'Year-end family travel', coverageWarning: 'Team presence drops to 68% (below 70% target).' },
    { id: 'LVE-2', employeeName: 'Aisha Rahman', leaveType: 'Casual Leave', dates: '2026-12-18', days: 1, status: 'Approved', reason: 'Personal errand' },
  ]);
  const [leaveBalance, setLeaveBalance] = useState({ casual: 6, privilege: 14.5, sick: 8, compOff: 2 });

  const [projects, setProjects] = useState<ProjectItem[]>([
    { id: 'PRJ-1', name: 'Sqalible Mobile Phase 1 GA', owner: 'Ananya Iyer (PM)', budgetHours: 1200, actualHours: 1104, costBudget: 2400000, actualCost: 2208000, health: 'Amber', overdueTasks: 2, aiRiskReason: '92% hour burn with 33 days to 14 Jan 2027 GA gate.' },
    { id: 'PRJ-2', name: 'India Payroll Statutory Engine', owner: 'Ananya Iyer (PM)', budgetHours: 900, actualHours: 540, costBudget: 1800000, actualCost: 1080000, health: 'Green', overdueTasks: 0, aiRiskReason: 'On schedule; 60% burn.' },
  ]);

  const [timesheets, setTimesheets] = useState<TimesheetWeek[]>([
    { id: 'TS-1', employeeName: 'Aarav Mehta', weekLabel: '7 Dec – 13 Dec 2026', projectName: 'Sqalible Mobile Phase 1 GA', billableHours: 34, nonBillableHours: 6, attendanceHours: 38.5, status: 'Submitted', varianceNote: '1.5h over attendance due to release checklist review' },
  ]);

  const [tickets, setTickets] = useState<HelpdeskTicket[]>([
    { id: 'TKT-701', subject: 'Form 16 / Payslip Password Format Query', desk: 'Payroll Desk', requester: 'Aarav Mehta', assignee: null, priority: 'High', status: 'New', slaPercent: 78 },
    { id: 'TKT-702', subject: 'VPN Certificate Renewal for Bengaluru Office', desk: 'IT Desk', requester: 'Aisha Rahman', assignee: 'Karan Verma (IT)', priority: 'Medium', status: 'Resolved', slaPercent: 45 },
  ]);

  return (
    <HrmsContext.Provider
      value={{
        tenantId,
        companies,
        activeCompanyId,
        switchCompany,
        authSession,
        loginWithMfa,
        role,
        setRole,
        actorName,
        theme,
        toggleTheme,
        rtl,
        toggleRtl,
        toasts,
        notify,
        auditLog,
        logAudit,
        links,
        setLinks,
        candidates,
        setCandidates,
        employees,
        setEmployees,
        profileRequests,
        setProfileRequests,
        mobilityEvents,
        setMobilityEvents,
        policies,
        setPolicies,
        disciplinaryActions,
        setDisciplinaryActions,
        assets,
        setAssets,
        assetRequests,
        setAssetRequests,
        exitCases,
        setExitCases,
        openExitFromWorkflow,
        okrs,
        setOkrs,
        reviews,
        setReviews,
        pips,
        setPips,
        posts,
        setPosts,
        surveys,
        setSurveys,
        wallet,
        setWallet,
        vouchers,
        skills,
        setSkills,
        trainings,
        setTrainings,
        punches,
        setPunches,
        leaves,
        setLeaves,
        leaveBalance,
        setLeaveBalance,
        projects,
        setProjects,
        timesheets,
        setTimesheets,
        tickets,
        setTickets,
      }}
    >
      {children}
    </HrmsContext.Provider>
  );
};

export const useHrms = () => {
  const ctx = useContext(HrmsContext);
  if (!ctx) throw new Error('useHrms must be used inside HrmsProvider');
  return ctx;
};
