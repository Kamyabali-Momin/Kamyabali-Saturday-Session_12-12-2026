export type Role =
  | 'HR Manager'
  | 'Employee'
  | 'Reporting Manager'
  | 'Payroll Admin'
  | 'Finance Approver'
  | 'IT Admin'
  | 'Asset Manager'
  | 'Project Manager'
  | 'Tenant Admin';

export type EmploymentStatus =
  | 'Pre-joining'
  | 'Probation'
  | 'Confirmed'
  | 'Notice Period'
  | 'Long Leave/Sabbatical'
  | 'Suspended'
  | 'Relieved'
  | 'Rehired';

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  role: Role;
  module: string;
  action: string;
  target: string;
  reason?: string;
}

/* ==================== PHASE 6: 6.1 ONBOARDING ==================== */
export type LinkStatus = 'Active' | 'Expired' | 'Revoked';
export interface CandidateLink {
  id: string;
  candidateName: string;
  type: 'Pre-Negotiation' | 'Offer' | 'Onboarding Portal' | 'Resignation Verification';
  status: LinkStatus;
  issuedAt: string;
  expiresAt: string;
  extensionsUsed: number;
  otpRequired: boolean;
}

export interface NegotiationRound {
  round: number;
  date: string;
  mode: 'Call' | 'Portal' | 'Email';
  proposedFixed: number;
  proposedVariable: number;
  joiningBonus: number;
  candidateCounter: number;
  notes: string;
}

export interface CandidateOnboarding {
  id: string;
  name: string;
  email: string;
  roleTitle: string;
  country: 'India' | 'US' | 'UAE';
  workMode: 'Hybrid' | 'Remote' | 'Onsite';
  fresher: boolean;
  joiningDate: string;
  bandMin: number;
  bandMid: number;
  bandMax: number;
  parityCohortCount: number; // >=5 required to show internal parity (FR-108)
  parityMedian: number;
  currentCtc: number;
  expectedCtc: number;
  lockedCtc: number | null;
  exceptionStatus: 'None' | 'Pending HR Manager' | 'Pending CXO' | 'Approved' | 'Rejected';
  offerStatus: 'Not Sent' | 'Sent' | 'Accepted' | 'Declined' | 'Lapsed';
  offerAcceptedAt?: string;
  offerAcceptedIp?: string;
  eSignMode: 'Mode 1 (Built-in Hash)' | 'Mode 2 (Qualified Provider)';
  bgvConsent: 'Pending' | 'Granted' | 'Declined';
  bgvConsentVersion: string;
  resignationStatus: 'Pending Response' | 'Not Initiated' | 'Initiated' | 'Notice Period Ongoing' | 'Completed' | 'Not Applicable';
  bgvStatus: 'Pending' | 'Pending Resignation Confirmation' | 'Sent' | 'Completed' | 'HR Review Needed' | 'HR Override' | 'No Response';
  bgvOverrideBy?: string;
  bgvOverrideSecondApprover?: string;
  provisioningStatus: 'Blocked (BGV)' | 'Ready' | 'Provisioned';
  readinessAssigned: boolean;
  dayOneConfirmed: boolean;
  rounds: NegotiationRound[];
  probationDay: 15 | 30 | 60 | 90;
  probationEmployeeSubmitted: boolean;
  probationManagerSubmitted: boolean;
  probationStatus: 'Probation' | 'Extended' | 'Confirmed' | 'Exited';
  aiPrepTopics: string[];
}

/* ==================== PHASE 6: 6.2 EMPLOYEE LIFECYCLE ==================== */
export interface EmployeeRecord {
  id: string;
  code: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  grade: string;
  location: string;
  country: 'India' | 'US' | 'UAE';
  managerName: string;
  workType: 'Full Time' | 'Remote' | 'Contract' | 'Intern';
  status: EmploymentStatus;
  panOrSsn: string;
  bankAccount: string;
  joiningDate: string;
  ctc: number;
  eligibleForRehire: boolean;
}

export interface ProfileChangeRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  field: 'Bank Account' | 'Legal Name' | 'Current Address' | 'Personal Email';
  oldValue: string;
  newValue: string;
  documentAttached: boolean;
  status: 'Pending' | 'Approved' | 'Rejected';
  reason?: string;
}

export interface MobilityEvent {
  id: string;
  employeeId: string;
  employeeName: string;
  type: 'Promotion' | 'Location Transfer' | 'Department Move' | 'Manager Change' | 'Rehire';
  effectiveDate: string;
  fromSummary: string;
  toSummary: string;
  newCtc?: number;
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Applied' | 'Cancelled';
  approverChain: { role: string; status: 'Pending' | 'Approved' | 'Skipped'; actor?: string }[];
}

export interface PolicyItem {
  id: string;
  title: string;
  version: string;
  gated: boolean;
  acknowledgedByCurrent: boolean;
  acknowledgedCount: number;
  totalAudience: number;
}

export interface DisciplinaryAction {
  id: string;
  employeeId: string;
  employeeName: string;
  type: 'Warning' | 'Suspension' | 'Dismissal';
  loginBlocked: boolean;
  startDate: string;
  reason: string;
  status: 'In Effect' | 'Ended' | 'Withdrawn';
}

/* ==================== PHASE 6: 6.3 ASSET MANAGEMENT ==================== */
export interface AssetItem {
  id: string;
  tag: string;
  name: string;
  category: 'Laptop' | 'Monitor' | 'Access Card' | 'Mobile';
  serialNumber: string;
  status: 'In use' | 'Available' | 'Not-Available' | 'Disposed';
  holderId?: string;
  holderName?: string;
  purchaseCost: number;
  salvageValue: number;
  bookValue: number;
  depreciationMethod: 'Straight Line' | 'WDV';
  returnCondition?: 'Healthy' | 'Minor damage' | 'Major damage' | 'Missing';
  recoveryDeduction?: number;
}

export interface AssetRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  category: string;
  description: string;
  status: 'Requested' | 'Approved' | 'Rejected' | 'Fulfilled' | 'Withdrawn';
  reason?: string;
}

/* ==================== PHASE 6: 6.4 OFFBOARDING & EXIT ==================== */
export interface ExitCase {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  exitType: 'Voluntary Resignation' | 'Involuntary Termination' | 'PIP Escalation' | 'Probation Exit';
  resignationStatus: 'requested' | 'approved' | 'rejected' | 'withdrawn';
  reasonInternal: string; // Redacted from IT & peers (FR-129)
  proposedLwd: string;
  adjustedLwd: string;
  lwdRule: 'Keep Original' | 'Previous Working Day' | 'Next Working Day';
  retentionDecision: 'Pending' | 'Retain' | 'Not retain' | 'Decide later' | 'Cancelled';
  backfillDraftCreated: boolean;
  gate1Kt: 'Pending' | 'Employee Done' | 'Verified' | 'HR Override';
  ktItems: { id: string; title: string; type: string; status: 'Pending' | 'Completed' | 'Verified' }[];
  gate2Assets: 'Pending' | 'Cleared' | 'Recovery Pending' | 'HR Override';
  gate3Access: 'Pending' | 'Revoked' | 'HR Override';
  accessEntries: { id: string; system: string; mode: 'API' | 'Manual'; status: 'Active' | 'Revoked' }[];
  noDuesStatus: { dept: string; status: 'Pending' | 'No Dues' | 'Dues Recorded'; amount: number }[];
  gate4Interview: 'Pending' | 'Completed';
  interviewScoreAvg?: number;
  gate5SettlementStatus: 'Draft' | 'Pending payroll review' | 'Ready for release' | 'Released' | 'Disputed';
  settlementPreparedBy?: string;
  settlementGross: number;
  settlementDeductions: number;
  settlementNet: number;
  disputeNote?: string;
  rehireSuitability: 'Eligible' | 'Not eligible';
  documentsGenerated: boolean;
  caseClosed: boolean;
}

/* ==================== PHASE 7: 7.1 PERFORMANCE ==================== */
export interface OkrObjective {
  id: string;
  level: 'Company' | 'Department' | 'Team' | 'Individual';
  title: string;
  owner: string;
  weight: number;
  progress: number;
  status: 'On Track' | 'Behind' | 'At Risk' | 'Closed';
  aiGenerated?: boolean;
}

export interface AppraisalReview {
  id: string;
  employeeName: string;
  cycleName: string;
  cycleStatus: 'Draft' | 'Open' | 'Completed' | 'Published';
  selfSubmitted: boolean;
  managerSubmitted: boolean;
  provisionalRating: number;
  calibratedRating: number;
  calibrationNote?: string;
  potential: 'Low' | 'Moderate' | 'High';
  peerCount: number; // >=3 required (FR-119/142)
  acknowledged: boolean;
}

export interface ImprovementPlan {
  id: string;
  employeeName: string;
  managerName: string;
  creatorName: string;
  tier: 'DAP' | 'PIP';
  durationDays: 30 | 60 | 90;
  status: 'Draft' | 'Active' | 'Extended' | 'Disputed' | 'Pending HR Exit Review' | 'Escalated to Exit' | 'Completed';
  hrSignedOffBy?: string;
  employeeCheckIn?: string;
  managerCheckIn?: string;
  disputeReason?: string;
}

/* ==================== PHASE 7: 7.2 ENGAGEMENT & REWARDS ==================== */
export interface SocialPost {
  id: string;
  author: string;
  department: string;
  type: 'Post' | 'Kudos' | 'Announcement';
  coreValue?: string;
  recipient?: string;
  content: string;
  likes: number;
  likedByMe: boolean;
  reported: boolean;
  hiddenReason?: string;
  createdAt: string;
}

export interface SurveyItem {
  id: string;
  title: string;
  type: 'Anonymous Pulse' | 'Lifecycle Check-In (Identified)';
  status: 'Draft' | 'Open' | 'Closed';
  respondentCount: number; // Suppressed < 5
  enpsScore: number;
}

export interface VoucherItem {
  id: string;
  title: string;
  brand: string;
  pointsCost: number;
  currencyValue: string;
}

/* ==================== PHASE 7: 7.3 SKILLS & LEARNING ==================== */
export interface SkillEntry {
  id: string;
  name: string;
  category: 'Technical' | 'Functional' | 'Leadership' | 'Certification';
  selfLevel: number;
  targetLevel: number;
  verifiedLevel: number | null;
  verifier?: string;
  status: 'Approved' | 'Pending';
}

export interface TrainingRecord {
  id: string;
  courseTitle: string;
  provider: string;
  dueDate: string;
  status: 'Assigned' | 'In Progress' | 'Completed' | 'Overdue';
  certificateId?: string;
  expiryDate?: string;
}

/* ==================== PHASE 7: 7.4 TIME, ATTENDANCE & LEAVE ==================== */
export interface AttendancePunch {
  id: string;
  employeeName: string;
  time: string;
  type: 'Clock In' | 'Clock Out';
  method: 'GPS' | 'Face Liveness' | 'Offline Queue' | 'Biometric Terminal';
  distanceMeters: number;
  verificationStatus: 'Verified' | 'Unverified – Pending Review' | 'Rejected';
  note?: string;
}

export interface LeaveRequest {
  id: string;
  employeeName: string;
  leaveType: 'Casual Leave' | 'Privilege Leave' | 'Sick Leave' | 'Comp-Off' | 'Hourly Permission';
  dates: string;
  days: number;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
  reason: string;
  coverageWarning?: string;
}

/* ==================== PHASE 7: 7.5 TIMESHEETS & PROJECTS ==================== */
export interface ProjectItem {
  id: string;
  name: string;
  owner: string;
  budgetHours: number;
  actualHours: number;
  costBudget: number;
  actualCost: number;
  health: 'Green' | 'Amber' | 'Red';
  overdueTasks: number;
  aiRiskReason: string;
}

export interface TimesheetWeek {
  id: string;
  employeeName: string;
  weekLabel: string;
  projectName: string;
  billableHours: number;
  nonBillableHours: number;
  attendanceHours: number;
  status: 'Draft' | 'Submitted' | 'PM Approved' | 'Approved' | 'Rejected';
  varianceNote?: string;
}

/* ==================== PHASE 7: 7.6 HELPDESK ==================== */
export interface HelpdeskTicket {
  id: string;
  subject: string;
  desk: 'HR Desk' | 'IT Desk' | 'Payroll Desk' | 'Admin/Facilities';
  requester: string;
  assignee: string | null;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'New' | 'In Progress' | 'Waiting for employee' | 'Resolved' | 'Closed';
  slaPercent: number;
  claimPendingBy?: string;
  csat?: number;
  reopenReason?: string;
}
