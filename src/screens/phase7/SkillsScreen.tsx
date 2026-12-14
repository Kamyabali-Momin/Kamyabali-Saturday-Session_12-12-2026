import React from 'react';
import { BookOpen, Compass, ExternalLink } from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { AIBadge, AlertBanner, Button, StatusBadge } from '../../components/ui/Primitives';

export const SkillsScreen: React.FC = () => {
  const { role, actorName, skills, setSkills, trainings, logAudit, notify } = useHrms();
  const canVerify = role === 'Reporting Manager' || role === 'HR Manager' || role === 'Tenant Admin';

  const handleVerifySkill = (skillId: string) => {
    if (!canVerify) {
      notify('Skill owner cannot self-verify proficiency; requires Manager or HR (FR-160 AC2).', 'danger');
      return;
    }
    setSkills((prev) =>
      prev.map((s) => (s.id === skillId ? { ...s, verifiedLevel: s.selfLevel, verifier: actorName } : s))
    );
    logAudit('7.3 Skills', 'Verified Skill Proficiency', skillId);
    notify('Skill proficiency verified (FR-160).', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[var(--text)]">7.3 Skills, Careers &amp; Learning (Module M)</h1>
        <p className="text-[13px] text-[var(--text-muted)]">
          3 submodules · 10 FRs · Skills Taxonomy, Manager-Verified Profiles, Internal Mobility &amp; External LMS Training Record (OD-37)
        </p>
      </div>

      <AlertBanner
        tone="info"
        title="Owner Decision OD-37: Training Record Only (No Native LMS)"
        message="Sqalible maintains compliance training records, due dates, and certificates. Course authoring, hosting, and SCORM/xAPI players run on the connected external learning product."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold">
            <Compass className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            FR-159 / FR-160 Skill Profiles &amp; Verification
          </h2>
          {skills.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border)] p-3 text-[13px]">
              <div>
                <div className="font-semibold">{s.name}</div>
                <div className="text-[12px] text-[var(--text-muted)] tabular-nums">
                  {s.category} · Self: L{s.selfLevel} · Target: L{s.targetLevel} · Verified:{' '}
                  {s.verifiedLevel ? `L${s.verifiedLevel} (${s.verifier})` : 'Pending'}
                </div>
              </div>
              {s.verifiedLevel ? (
                <StatusBadge label="Verified" tone="success" />
              ) : (
                <Button size="sm" onClick={() => handleVerifySkill(s.id)}>Verify Proficiency</Button>
              )}
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold">FR-077 Internal Mobility Suggestions</h2>
              <AIBadge label="Advisory Only · ≥70% Verified Match" />
            </div>
            <div className="rounded-[8px] border border-[var(--border)] p-3 text-[13px]">
              <div className="font-semibold">Principal Security Architect (Internal Opening)</div>
              <div className="text-[12px] text-[var(--text-muted)]">82% verified skill overlap · HR notified per FR-077 AC2</div>
            </div>
          </div>

          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <BookOpen className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
              FR-163 Compliance Training Record (External LMS)
            </h2>
            {trainings.map((t) => (
              <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border)] p-3 text-[13px]">
                <div>
                  <div className="font-semibold">{t.courseTitle}</div>
                  <div className="text-[12px] text-[var(--text-muted)]">
                    {t.provider} · Due {t.dueDate} {t.certificateId ? `· Cert ${t.certificateId}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge label={t.status} />
                  {t.status !== 'Completed' && (
                    <Button size="sm" variant="secondary" onClick={() => notify('Opening SSO deep link to External LMS (OD-37)...', 'info')}>
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Launch
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
