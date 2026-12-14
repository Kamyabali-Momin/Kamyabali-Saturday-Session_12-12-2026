import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  Award,
  Briefcase,
  CalendarClock,
  ChevronDown,
  FolderKanban,
  Laptop,
  LayoutGrid,
  LifeBuoy,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
  X,
  XCircle,
  CheckCircle2,
} from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { Role } from '../../types/hrms';
import { Breadcrumbs, BreadcrumbItem } from '../ui/Primitives';

const ROLES: Role[] = [
  'HR Manager',
  'Employee',
  'Reporting Manager',
  'Payroll Admin',
  'Finance Approver',
  'IT Admin',
  'Asset Manager',
  'Project Manager',
  'Tenant Admin',
];

interface SubItem {
  label: string;
  to: string;
}

interface NavGroupItem {
  id: string;
  label: string;
  icon: React.FC<{ className?: string; strokeWidth?: number }>;
  to?: string;
  children?: SubItem[];
}

const SIDEBAR_ITEMS: NavGroupItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid, to: '/' },
  {
    id: 'recruitment',
    label: 'Recruitment',
    icon: Briefcase,
    to: '/hiring',
    children: [
      { label: 'Requisitions (Module C)', to: '/hiring' },
      { label: 'Sourcing & AI Screen (D)', to: '/hiring' },
      { label: 'Interviews & Selection (E)', to: '/hiring' },
      { label: 'Partner Portal (Module X)', to: '/ecosystem' },
    ],
  },
  {
    id: 'onboarding',
    label: 'Onboarding',
    icon: UserPlus,
    to: '/phase6/onboarding',
    children: [
      { label: 'Candidate Links & Wording', to: '/phase6/onboarding' },
      { label: 'Negotiation & Offers', to: '/phase6/onboarding' },
      { label: 'BGV & Readiness', to: '/phase6/onboarding' },
      { label: 'Probation & Outcome', to: '/phase6/onboarding' },
    ],
  },
  {
    id: 'employees',
    label: 'Employees',
    icon: Users,
    to: '/phase6/lifecycle',
    children: [
      { label: 'Profiles', to: '/phase6/lifecycle?tab=directory' },
      { label: 'Employees', to: '/phase6/lifecycle?tab=directory' },
      { label: 'Employee Life Cycle', to: '/phase6/lifecycle?tab=mobility' },
      { label: 'Profile Change Requests', to: '/phase6/lifecycle?tab=directory' },
      { label: 'Document Requests', to: '/phase6/lifecycle?tab=documents' },
      { label: 'Shift Requests', to: '/phase7/attendance' },
      { label: 'Work Type Requests', to: '/phase7/attendance' },
      { label: 'Rotating Shift Assign', to: '/phase7/attendance' },
      { label: 'Rotating Work Type Assign', to: '/phase7/attendance' },
      { label: 'Disciplinary Actions', to: '/phase6/lifecycle?tab=discipline' },
      { label: 'Policies', to: '/phase6/lifecycle?tab=policies' },
      { label: 'Organization Chart', to: '/phase6/lifecycle?tab=orgchart' },
    ],
  },
  {
    id: 'attendance',
    label: 'Attendance',
    icon: CheckCircle2,
    to: '/phase7/attendance',
    children: [
      { label: 'Punch & Biometrics', to: '/phase7/attendance' },
      { label: 'Punch Review Queue', to: '/phase7/attendance' },
      { label: 'Monthly Lock & LOP', to: '/phase7/attendance' },
      { label: 'Mobile Contracts (T)', to: '/ecosystem' },
    ],
  },
  {
    id: 'leave',
    label: 'Leave',
    icon: XCircle,
    to: '/phase7/attendance',
    children: [
      { label: 'Leave Requests & Balances', to: '/phase7/attendance' },
      { label: 'Team Coverage Calendar', to: '/phase7/attendance' },
    ],
  },
  {
    id: 'payroll',
    label: 'Payroll',
    icon: Wallet,
    to: '/finance',
    children: [
      { label: 'Payroll Runs (Module J)', to: '/finance' },
      { label: 'Compensation & Merit (I)', to: '/finance' },
      { label: 'Expenses & Travel (K)', to: '/finance' },
    ],
  },
  {
    id: 'performance',
    label: 'Performance Management',
    icon: TrendingUp,
    to: '/phase7/performance?tab=okrs',
    children: [
      { label: 'Goals & OKRs (FR-141)', to: '/phase7/performance?tab=okrs' },
      { label: '1:1 Meetings (FR-138)', to: '/phase7/performance?tab=meetings' },
      { label: '360 Feedback & Insights', to: '/phase7/performance?tab=appraisals' },
      { label: 'Appraisal & Calibration', to: '/phase7/performance?tab=calibration' },
      { label: 'PIP / DAP Plans (FR-091)', to: '/phase7/performance?tab=pip' },
    ],
  },
  {
    id: 'engagement',
    label: 'Engagement & Rewards',
    icon: Award,
    to: '/phase7/engagement',
    children: [
      { label: 'Social Wall & Kudos (FR-171)', to: '/phase7/engagement' },
      { label: 'Surveys & eNPS (FR-172)', to: '/phase7/engagement' },
      { label: 'Rewards Wallet (FR-185)', to: '/phase7/engagement' },
    ],
  },
  {
    id: 'helpdesk',
    label: 'Employee Helpdesk',
    icon: LifeBuoy,
    to: '/phase7/helpdesk',
    children: [
      { label: 'Tickets & SLA Queue (FR-174)', to: '/phase7/helpdesk' },
      { label: 'AI Triage & Deflection (FR-071)', to: '/phase7/helpdesk' },
      { label: 'Claims, Reopen & CSAT', to: '/phase7/helpdesk' },
    ],
  },
  {
    id: 'assets',
    label: 'Asset Management',
    icon: Laptop,
    to: '/phase6/assets',
    children: [
      { label: 'Asset Register & Maintenance', to: '/phase6/assets' },
      { label: 'Asset Requests (FR-1050)', to: '/phase6/assets' },
      { label: 'Bulk Import (FR-1052)', to: '/phase6/assets' },
    ],
  },
  {
    id: 'projects',
    label: 'Projects & Resourcing',
    icon: FolderKanban,
    to: '/phase7/projects',
    children: [
      { label: 'Timesheets & Interlock (FR-191)', to: '/phase7/projects' },
      { label: 'Project Health & Burn (FR-203)', to: '/phase7/projects' },
      { label: 'Resource Bench (FR-199)', to: '/phase7/projects' },
    ],
  },
  {
    id: 'skills',
    label: 'Skills & Learning',
    icon: Users,
    to: '/phase7/skills',
    children: [
      { label: 'Skills Taxonomy & Profiles', to: '/phase7/skills' },
      { label: 'Career Paths & Mobility', to: '/phase7/skills' },
      { label: 'Training Record (OD-37)', to: '/phase7/skills' },
    ],
  },
  {
    id: 'offboarding',
    label: 'Offboarding',
    icon: LogOut,
    to: '/phase6/offboarding',
    children: [
      { label: 'Exit Cases & 5 Gates', to: '/phase6/offboarding' },
      { label: 'Final Settlement & Docs', to: '/phase6/offboarding' },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    to: '/platform/security',
    children: [
      { label: 'Platform & Security (A1-A2)', to: '/platform/security' },
      { label: 'Workflows & BI (P, R-S)', to: '/platform/workflows' },
      { label: '21-Module Checklist', to: '/checklist' },
      { label: 'Audit Trail (FR-010)', to: '/audit' },
    ],
  },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { role, setRole, actorName, theme, toggleTheme, rtl, toggleRtl, toasts, auditLog, companies, activeCompanyId, switchCompany } = useHrms();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string>('employees');
  const [activeSubLabel, setActiveSubLabel] = useState<string>('Profiles');
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const initials = actorName
    .split(' ')
    .filter((w) => !w.startsWith('('))
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  const handleGroupClick = (item: NavGroupItem) => {
    if (!item.children) {
      setExpandedId(item.id);
      if (item.to) navigate(item.to);
      setMobileOpen(false);
      return;
    }
    setExpandedId((prev) => (prev === item.id ? '' : item.id));
    if (item.to) {
      navigate(item.to);
      setActiveSubLabel(item.children[0]?.label ?? '');
    }
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const isGroupActive =
            expandedId === item.id ||
            (item.id === 'dashboard' && location.pathname === '/');
          const isExpanded = expandedId === item.id && Boolean(item.children) && !collapsed;

          return (
            <div key={item.id}>
              <button
                type="button"
                onClick={() => handleGroupClick(item)}
                className={`flex w-full min-h-[40px] items-center gap-3 rounded-[8px] px-3 text-[13px] font-medium transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                  isGroupActive
                    ? 'bg-[var(--action-bg)] text-[var(--on-action)] font-semibold shadow-[var(--shadow-1)]'
                    : 'text-[var(--text)] hover:bg-[var(--surface-alt)]'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0 transition-transform duration-200" strokeWidth={1.75} />
                {!collapsed && <span className="flex-1 truncate text-start">{item.label}</span>}
              </button>

              {item.children && !collapsed && (
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="mt-1 ms-5 border-s border-[var(--border)] ps-3 space-y-0.5 pb-1">
                      {item.children.map((sub) => {
                        const currentFull = location.pathname + location.search;
                        const isSubActive = activeSubLabel === sub.label && (currentFull === sub.to || location.pathname === sub.to);
                        return (
                          <NavLink
                            key={sub.label}
                            to={sub.to}
                            onClick={() => {
                              setActiveSubLabel(sub.label);
                              setMobileOpen(false);
                            }}
                            className={`block rounded-[6px] px-3 py-2 text-[13px] transition-all duration-150 ease-out ${
                              isSubActive
                                ? 'bg-[var(--primary-subtle)] text-[var(--action-bg)] font-medium'
                                : 'text-[var(--text-muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--text)] hover:translate-x-0.5'
                            }`}
                          >
                            {sub.label}
                          </NavLink>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Profile Card matching reference */}
      {!collapsed && (
        <div className="relative border-t border-[var(--border)] p-3">
          {roleMenuOpen && (
            <div className="absolute bottom-[74px] start-3 end-3 z-40 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-[var(--shadow-3)]">
              {ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRole(r);
                    setRoleMenuOpen(false);
                  }}
                  className={`block w-full rounded-[6px] px-2.5 py-1.5 text-start text-[12px] cursor-pointer ${
                    role === r
                      ? 'bg-[var(--primary-subtle)] font-semibold text-[var(--action-bg)]'
                      : 'text-[var(--text)] hover:bg-[var(--surface-alt)]'
                  }`}
                >
                  {r}
                </button>
              ))}
              <div className="my-1 border-t border-[var(--border)]" />
              <button
                type="button"
                onClick={() => {
                  setRoleMenuOpen(false);
                  navigate('/login');
                }}
                className="block w-full rounded-[6px] px-2.5 py-1.5 text-start text-[12px] font-medium text-[var(--danger)] hover:bg-[var(--danger-bg)] cursor-pointer"
              >
                Sign Out / MFA Login
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setRoleMenuOpen((o) => !o)}
            className="flex w-full items-center justify-between gap-2.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-2.5 shadow-[var(--shadow-1)] hover:bg-[var(--surface-alt)] cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-[12px] font-semibold text-white">
                {initials}
              </div>
              <div className="min-w-0 text-start">
                <div className="truncate text-[13px] font-semibold text-[var(--text)]">
                  {actorName.split(' (')[0]}
                </div>
                <div className="truncate text-[11px] text-[var(--text-muted)]">{role}</div>
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
                roleMenuOpen ? 'rotate-180' : ''
              }`}
              strokeWidth={1.75}
            />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--canvas)] text-[var(--text)]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col border-e border-[var(--border)] bg-[var(--surface)] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          collapsed ? 'w-[68px]' : 'w-[260px]'
        } shrink-0 sticky top-0 h-screen`}
      >
        <div className="flex h-[60px] items-center justify-between border-b border-[var(--border)] px-3.5">
          {!collapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[var(--brand-primary)] text-white font-semibold text-[13px]">
                SQ
              </div>
              <div className="min-w-0">
                <div className="truncate text-[14px] font-bold leading-tight text-[var(--text)]">Sqalible HRMS</div>
                <div className="truncate text-[11px] text-[var(--text-muted)]">All companies</div>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-[var(--text-muted)] hover:bg-[var(--surface-alt)] cursor-pointer"
          >
            <Menu className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
        <div className="flex-1 min-h-0">{navContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-[268px] flex-col bg-[var(--surface)] shadow-[var(--shadow-3)]">
            <div className="flex h-[60px] items-center justify-between border-b border-[var(--border)] px-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[var(--brand-primary)] text-white font-semibold text-[12px]">
                  SQ
                </div>
                <span className="font-bold text-[14px]">Sqalible HRMS</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="p-2 text-[var(--text-muted)]"
              >
                <X className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>
            <div className="flex-1 min-h-0">{navContent}</div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-[8px] text-[var(--text)] hover:bg-[var(--surface-alt)] md:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-subtle)] px-3 py-1 text-[12px] font-medium text-[var(--action-bg)]">
              <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.75} />
              Active Actor: {actorName}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="company-switcher">
              Switch Company
            </label>
            <select
              id="company-switcher"
              value={activeCompanyId}
              onChange={(e) => void switchCompany(e.target.value)}
              className="hidden lg:block min-h-[36px] rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-2.5 text-[12px] font-medium text-[var(--text)]"
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.currency})
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="role-switcher">
              Switch Role
            </label>
            <select
              id="role-switcher"
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className="min-h-[36px] rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-2.5 text-[12px] font-medium text-[var(--text)]"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  Role: {r}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={toggleRtl}
              title="Toggle LTR / RTL"
              className="inline-flex min-h-[36px] items-center gap-1 rounded-[8px] border border-[var(--border)] px-2.5 text-[12px] font-medium text-[var(--text-muted)] hover:bg-[var(--surface-alt)] cursor-pointer"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              {rtl ? 'RTL' : 'LTR'}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-alt)] cursor-pointer"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" strokeWidth={1.75} /> : <Sun className="h-4 w-4" strokeWidth={1.75} />}
            </button>

            <NavLink
              to="/audit"
              className="hidden sm:inline-flex min-h-[36px] items-center gap-1 rounded-[8px] bg-[var(--surface-alt)] px-2.5 text-[12px] font-medium text-[var(--text)] hover:bg-[var(--border)]"
            >
              <Award className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} />
              Audit ({auditLog.length})
            </NavLink>
          </div>
        </header>

        <main key={location.pathname + location.search} className="animate-page-enter hrms-container flex-1 p-4 md:p-6">
          {(() => {
            const activeGroup = SIDEBAR_ITEMS.find(
              (g) =>
                (g.to && g.to === location.pathname) ||
                g.children?.some((c) => c.to.split('?')[0] === location.pathname)
            );
            const activeChild = activeGroup?.children?.find(
              (c) => c.to === location.pathname + location.search || c.to.split('?')[0] === location.pathname
            );
            const crumbs: BreadcrumbItem[] = [{ label: 'Sqalible HRMS', onClick: () => navigate('/') }];
            if (activeGroup && activeGroup.id !== 'dashboard') {
              crumbs.push({ label: activeGroup.label, onClick: activeGroup.to ? () => navigate(activeGroup.to!) : undefined });
            }
            if (activeChild) {
              crumbs.push({ label: activeChild.label });
            } else if (location.pathname === '/audit') {
              crumbs.push({ label: 'Audit Trail' });
            } else if (location.pathname === '/') {
              crumbs.push({ label: 'Dashboard' });
            }
            return <Breadcrumbs items={crumbs} />;
          })()}
          {children}
        </main>
      </div>

      {/* Toast Stack */}
      <div className="fixed bottom-4 end-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => {
          const colors =
            t.tone === 'success'
              ? 'border-[var(--success)] bg-[var(--success-bg)] text-[var(--success)]'
              : t.tone === 'warning'
                ? 'border-[var(--warning)] bg-[var(--warning-bg)] text-[var(--warning)]'
                : t.tone === 'danger'
                  ? 'border-[var(--danger)] bg-[var(--danger-bg)] text-[var(--danger)]'
                  : 'border-[var(--info)] bg-[var(--info-bg)] text-[var(--info)]';
          return (
            <div
              key={t.id}
              role="status"
              className={`animate-toast-in max-w-[360px] rounded-[8px] border px-4 py-2.5 text-[13px] font-medium shadow-[var(--shadow-2)] ${colors}`}
            >
              {t.message}
            </div>
          );
        })}
      </div>
    </div>
  );
};
