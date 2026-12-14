import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { useHrms } from '../store/HrmsStore';
import { AlertBanner, Button, FormField, SelectInput, TextInput } from '../components/ui/Primitives';
import { Role } from '../types/hrms';

export const LoginScreen: React.FC = () => {
  const { loginWithMfa } = useHrms();
  const navigate = useNavigate();
  const [email, setEmail] = useState('priya.nair@kombee.io');
  const [selectedRole, setSelectedRole] = useState<Role>('HR Manager');
  const [otp, setOtp] = useState('482910');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await loginWithMfa(email, selectedRole, otp);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Authentication failed');
      return;
    }
    navigate('/');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--canvas)] p-4">
      <div className="w-full max-w-[420px] space-y-5 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-2)]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[var(--brand-primary)] text-[16px] font-bold text-white">
            SQ
          </div>
          <div>
            <h1 className="hrms-h3 text-[var(--text)]">Sqalible HRMS</h1>
            <p className="text-[12px] text-[var(--text-muted)]">Sign in to Kombee Technologies workspace</p>
          </div>
        </div>

        {error && <AlertBanner tone="danger" title="Sign-in Failed" message={error} />}

        <form onSubmit={handleLogin} className="space-y-4">
          <FormField label="Work Email" htmlFor="login-email" required>
            <TextInput
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </FormField>

          <FormField label="Persona / Role" htmlFor="login-role" required>
            <SelectInput
              id="login-role"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as Role)}
            >
              <option>HR Manager</option>
              <option>Employee</option>
              <option>Reporting Manager</option>
              <option>Payroll Admin</option>
              <option>Finance Approver</option>
              <option>IT Admin</option>
              <option>Asset Manager</option>
              <option>Project Manager</option>
              <option>Tenant Admin</option>
            </SelectInput>
          </FormField>

          <FormField label="6-Digit MFA / OTP (FR-151)" htmlFor="login-otp" required>
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.75} />
              <TextInput
                id="login-otp"
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="font-mono tracking-widest"
              />
            </div>
          </FormField>

          <Button type="submit" disabled={submitting} className="w-full">
            <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
            {submitting ? 'Verifying MFA…' : 'Sign In with MFA'}
          </Button>
        </form>
      </div>
    </div>
  );
};
