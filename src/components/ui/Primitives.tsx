import React, { useEffect } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Inbox,
  Info,
  Lock,
  Search,
  ShieldAlert,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'ai';
  size?: 'sm' | 'md';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}) => {
  const height = size === 'sm' ? 'min-h-[34px] px-3 text-[13px]' : 'min-h-[40px] px-4 text-[13px]';
  const base = `inline-flex items-center justify-center gap-2 rounded-[8px] font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${height}`;
  const styles: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-[var(--action-bg)] hover:bg-[var(--action-hover)] text-[var(--on-action)]',
    secondary: 'bg-[var(--surface)] border border-[var(--border-control)] text-[var(--text)] hover:bg-[var(--surface-alt)]',
    ghost: 'bg-transparent text-[var(--action-bg)] hover:bg-[var(--primary-subtle)]',
    danger: 'bg-[var(--danger)] text-white hover:opacity-90',
    ai: 'bg-[var(--ai-accent)] text-white hover:opacity-90',
  };
  return (
    <button className={`${base} ${styles[variant]} ${className}`} {...rest}>
      {children}
    </button>
  );
};

type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'ai';

export const StatusBadge: React.FC<{ label: string; tone?: Tone }> = ({ label, tone }) => {
  const inferred: Tone =
    tone ??
    (/approved|accepted|cleared|confirmed|verified|completed|issued|active|green|on track|healthy|released/i.test(label)
      ? 'success'
      : /pending|hold|review|amber|extended|warning|at risk|behind|disputed|escalated|75%|unverified|waiting/i.test(label)
        ? 'warning'
        : /rejected|failed|revoked|lapsed|breached|dismissal|missing|major|overdue|red|not eligible|blocked|withdrawn|exited/i.test(label)
          ? 'danger'
          : /sent|in progress|submitted|processing|open|scheduled|ready|pm approved/i.test(label)
            ? 'info'
            : 'neutral');

  const map: Record<Tone, { bg: string; fg: string; Icon: React.FC<{ className?: string; strokeWidth?: number }> }> = {
    success: { bg: 'bg-[var(--success-bg)]', fg: 'text-[var(--success)]', Icon: CheckCircle2 },
    warning: { bg: 'bg-[var(--warning-bg)]', fg: 'text-[var(--warning)]', Icon: Clock },
    danger: { bg: 'bg-[var(--danger-bg)]', fg: 'text-[var(--danger)]', Icon: XCircle },
    info: { bg: 'bg-[var(--info-bg)]', fg: 'text-[var(--info)]', Icon: Info },
    neutral: { bg: 'bg-[var(--surface-alt)]', fg: 'text-[var(--text-muted)]', Icon: AlertCircle },
    ai: { bg: 'bg-[var(--ai-accent-subtle)]', fg: 'text-[var(--ai-accent)]', Icon: Sparkles },
  };
  const { bg, fg, Icon } = map[inferred];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-medium ${bg} ${fg}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
      <span>{label}</span>
    </span>
  );
};

export const AIBadge: React.FC<{ label?: string }> = ({ label = 'AI Assisted · Advisory Only' }) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ai-accent-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ai-accent)]">
    <Sparkles className="h-3 w-3" strokeWidth={1.75} />
    {label}
  </span>
);

export const KpiCard: React.FC<{
  label: string;
  value: string | number;
  sub?: string;
  tone?: 'default' | 'ai';
}> = ({ label, value, sub, tone = 'default' }) => (
  <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)]">
    <div className="text-[12px] font-medium text-[var(--text-muted)]">{label}</div>
    <div
      className={`mt-1 text-[24px] leading-[32px] font-semibold tabular-nums ${
        tone === 'ai' ? 'text-[var(--ai-accent)]' : 'text-[var(--text)]'
      }`}
    >
      {value}
    </div>
    {sub && <div className="mt-1 text-[12px] text-[var(--text-muted)]">{sub}</div>}
  </div>
);

export const SensitiveField: React.FC<{
  label: string;
  maskedValue: string;
  clearValue: string;
  allowed: boolean;
  onRevealAudit: () => void;
}> = ({ label, maskedValue, clearValue, allowed, onRevealAudit }) => {
  const [revealed, setRevealed] = React.useState(false);

  const toggle = () => {
    if (!allowed) return;
    if (!revealed) onRevealAudit();
    setRevealed((r) => !r);
  };

  return (
    <div className="flex items-center justify-between rounded-[8px] border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-2">
      <div>
        <div className="text-[11px] font-medium text-[var(--text-muted)]">{label}</div>
        <div className="font-mono text-[13px] font-medium text-[var(--text)]">
          {revealed && allowed ? clearValue : maskedValue}
        </div>
      </div>
      {allowed ? (
        <button
          type="button"
          onClick={toggle}
          aria-label={revealed ? `Mask ${label}` : `Reveal ${label}`}
          className="inline-flex min-h-[32px] items-center gap-1 rounded-[4px] px-2 text-[12px] font-medium text-[var(--action-bg)] hover:bg-[var(--primary-subtle)] cursor-pointer"
        >
          {revealed ? <EyeOff className="h-3.5 w-3.5" strokeWidth={1.75} /> : <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />}
          {revealed ? 'Hide' : 'Step-up Reveal'}
        </button>
      ) : (
        <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
          <Lock className="h-3 w-3" strokeWidth={1.75} /> Masked
        </span>
      )}
    </div>
  );
};

export const AlertBanner: React.FC<{
  tone: 'success' | 'warning' | 'danger' | 'info' | 'ai';
  title: string;
  message: string;
}> = ({ tone, title, message }) => {
  const map = {
    success: 'bg-[var(--success-bg)] text-[var(--success)] border-[var(--success)]/30',
    warning: 'bg-[var(--warning-bg)] text-[var(--warning)] border-[var(--warning)]/30',
    danger: 'bg-[var(--danger-bg)] text-[var(--danger)] border-[var(--danger)]/30',
    info: 'bg-[var(--info-bg)] text-[var(--info)] border-[var(--info)]/30',
    ai: 'bg-[var(--ai-accent-subtle)] text-[var(--ai-accent)] border-[var(--ai-accent)]/30',
  };
  return (
    <div role="alert" className={`rounded-[8px] border px-4 py-3 ${map[tone]}`}>
      <div className="text-[13px] font-semibold">{title}</div>
      <div className="mt-0.5 text-[12px] opacity-90">{message}</div>
    </div>
  );
};

export const ProgressBar: React.FC<{ value: number; label?: string }> = ({ value, label }) => {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="w-full">
      {label && (
        <div className="mb-1 flex justify-between text-[12px] text-[var(--text-muted)]">
          <span>{label}</span>
          <span className="tabular-nums font-medium text-[var(--text)]">{clamped}%</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-alt)]">
        <div
          className="h-full rounded-full bg-[var(--brand-primary)] transition-all"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};

/* ============================================================================
 * Layout, Navigation, Forms, Tables, Overlays & System States
 * ============================================================================ */

export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

export const Breadcrumbs: React.FC<{ items: BreadcrumbItem[] }> = ({ items }) => (
  <nav aria-label="Breadcrumb" className="mb-2 flex flex-wrap items-center gap-1 text-[12px] text-[var(--text-muted)]">
    {items.map((item, idx) => {
      const isLast = idx === items.length - 1;
      return (
        <React.Fragment key={`${item.label}-${idx}`}>
          {idx > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" strokeWidth={1.75} />}
          {isLast || !item.onClick ? (
            <span className={isLast ? 'font-medium text-[var(--text)]' : ''} aria-current={isLast ? 'page' : undefined}>
              {item.label}
            </span>
          ) : (
            <button
              type="button"
              onClick={item.onClick}
              className="hover:text-[var(--action-bg)] hover:underline cursor-pointer"
            >
              {item.label}
            </button>
          )}
        </React.Fragment>
      );
    })}
  </nav>
);

export const PageHeader: React.FC<{
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}> = ({ title, subtitle, breadcrumbs, badge, actions }) => (
  <div className="mb-6 flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="hrms-h2 text-[var(--text)]">{title}</h1>
        {badge}
      </div>
      {subtitle && <p className="mt-1 text-[14px] leading-[20px] text-[var(--text-muted)]">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
  </div>
);

export const SectionPanel: React.FC<{
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, actions, children, className = '' }) => (
  <section className={`rounded-[8px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-1)] ${className}`}>
    {(title || actions) && (
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-3">
        <div>
          {title && <h2 className="text-[15px] font-semibold text-[var(--text)]">{title}</h2>}
          {subtitle && <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    )}
    <div className="p-4">{children}</div>
  </section>
);

export interface TabOption {
  id: string;
  label: string;
  badge?: string | number;
}

export const Tabs: React.FC<{
  tabs: TabOption[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}> = ({ tabs, activeId, onChange, className = '' }) => (
  <div
    role="tablist"
    className={`flex gap-1 overflow-x-auto border-b border-[var(--border)] ${className}`}
  >
    {tabs.map((t) => {
      const active = t.id === activeId;
      return (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(t.id)}
          className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-[13px] font-medium transition-colors cursor-pointer ${
            active
              ? 'border-[var(--brand-primary)] text-[var(--action-bg)]'
              : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          <span>{t.label}</span>
          {t.badge !== undefined && (
            <span
              className={`rounded-full px-1.5 py-0.2 text-[11px] tabular-nums ${
                active ? 'bg-[var(--primary-subtle)] text-[var(--action-bg)]' : 'bg-[var(--surface-alt)] text-[var(--text-muted)]'
              }`}
            >
              {t.badge}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export const FormField: React.FC<{
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}> = ({ label, htmlFor, required, hint, error, children }) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={htmlFor} className="text-[12px] font-medium text-[var(--text)]">
      {label}
      {required && <span className="ms-0.5 text-[var(--danger)]" aria-hidden="true">*</span>}
    </label>
    {children}
    {error ? (
      <p role="alert" className="flex items-center gap-1 text-[12px] text-[var(--danger)]">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
        <span>{error}</span>
      </p>
    ) : hint ? (
      <p className="text-[12px] text-[var(--text-muted)]">{hint}</p>
    ) : null}
  </div>
);

const controlClass = (hasError?: boolean) =>
  `w-full min-h-[40px] rounded-[8px] border bg-[var(--surface)] px-3 py-2 text-[13px] text-[var(--text)] placeholder:text-[var(--text-muted)]/70 transition-colors disabled:bg-[var(--surface-alt)] disabled:opacity-60 ${
    hasError ? 'border-[var(--danger)]' : 'border-[var(--border-control)] focus:border-[var(--brand-primary)]'
  }`;

export const TextInput: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }> = ({
  hasError,
  className = '',
  ...rest
}) => <input aria-invalid={hasError || undefined} className={`${controlClass(hasError)} ${className}`} {...rest} />;

export const SelectInput: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean }> = ({
  hasError,
  className = '',
  children,
  ...rest
}) => (
  <select aria-invalid={hasError || undefined} className={`${controlClass(hasError)} ${className}`} {...rest}>
    {children}
  </select>
);

export const TextareaInput: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { hasError?: boolean }> = ({
  hasError,
  className = '',
  ...rest
}) => (
  <textarea
    aria-invalid={hasError || undefined}
    className={`${controlClass(hasError)} min-h-[88px] resize-y ${className}`}
    {...rest}
  />
);

export const FilterBar: React.FC<{
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  children?: React.ReactNode;
}> = ({ searchValue, onSearchChange, searchPlaceholder = 'Search…', children }) => (
  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-3">
    {onSearchChange !== undefined && (
      <div className="relative min-w-[220px] flex-1 max-w-[360px]">
        <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" strokeWidth={1.75} />
        <input
          type="search"
          value={searchValue ?? ''}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="min-h-[38px] w-full rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] ps-9 pe-3 text-[13px] text-[var(--text)]"
        />
      </div>
    )}
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </div>
);

export interface DataColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  numeric?: boolean;
  render: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading,
  error,
  emptyTitle = 'No records found',
  emptyMessage = 'Adjust your filters or create a new record to get started.',
  onRetry,
}: {
  columns: DataColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  error?: string | null;
  emptyTitle?: string;
  emptyMessage?: string;
  onRetry?: () => void;
}) {
  if (loading) return <StatePanel variant="loading" title="Loading records…" />;
  if (error) return <StatePanel variant="error" title="Unable to load data" message={error} onAction={onRetry} actionLabel="Retry" />;
  if (rows.length === 0) return <StatePanel variant="empty" title={emptyTitle} message={emptyMessage} />;

  return (
    <div className="overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-1)]">
      <table className="w-full border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-[var(--border)] bg-[var(--surface-alt)] text-[12px] font-semibold text-[var(--text-muted)]">
            {columns.map((c) => (
              <th key={c.key} className={`px-4 py-3 ${c.align === 'right' ? 'text-right' : 'text-left'}`}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border)]">
          {rows.map((row) => (
            <tr key={rowKey(row)} className="hover:bg-[var(--surface-alt)]/60 transition-colors">
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={`px-4 py-3 text-[var(--text)] ${c.align === 'right' ? 'text-right' : ''} ${
                    c.numeric ? 'tabular-nums' : ''
                  }`}
                >
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const StatePanel: React.FC<{
  variant: 'loading' | 'empty' | 'error' | 'forbidden' | 'gated';
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ variant, title, message, actionLabel, onAction }) => {
  if (variant === 'loading') {
    return (
      <div role="status" aria-live="polite" className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="mb-3 h-4 w-40 animate-pulse rounded bg-[var(--surface-alt)]" />
        <div className="space-y-2.5">
          <div className="h-10 w-full animate-pulse rounded bg-[var(--surface-alt)]" />
          <div className="h-10 w-full animate-pulse rounded bg-[var(--surface-alt)]" />
          <div className="h-10 w-3/4 animate-pulse rounded bg-[var(--surface-alt)]" />
        </div>
        <span className="sr-only">{title}</span>
      </div>
    );
  }

  const meta = {
    empty: { Icon: Inbox, bg: 'bg-[var(--surface-alt)]', fg: 'text-[var(--text-muted)]' },
    error: { Icon: AlertTriangle, bg: 'bg-[var(--danger-bg)]', fg: 'text-[var(--danger)]' },
    forbidden: { Icon: ShieldAlert, bg: 'bg-[var(--danger-bg)]', fg: 'text-[var(--danger)]' },
    gated: { Icon: Lock, bg: 'bg-[var(--warning-bg)]', fg: 'text-[var(--warning)]' },
  }[variant];

  const { Icon, bg, fg } = meta;

  return (
    <div
      role={variant === 'error' || variant === 'forbidden' ? 'alert' : 'status'}
      className="flex flex-col items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-6 py-10 text-center"
    >
      <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-full ${bg} ${fg}`}>
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </div>
      <h3 className="text-[15px] font-semibold text-[var(--text)]">{title}</h3>
      {message && <p className="mt-1 max-w-md text-[13px] text-[var(--text-muted)]">{message}</p>}
      {actionLabel && onAction && (
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, footer, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/45" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col rounded-[12px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-3)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--text)]">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--text-muted)] hover:bg-[var(--surface-alt)] cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex items-center justify-end gap-2 border-t border-[var(--border)] px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
};

export const Drawer: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, footer, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[50] flex justify-end">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 flex h-full w-full max-w-md flex-col border-s border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-3)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--text)]">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--text-muted)] hover:bg-[var(--surface-alt)] cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex items-center justify-end gap-2 border-t border-[var(--border)] px-5 py-3">{footer}</div>}
      </aside>
    </div>
  );
};
