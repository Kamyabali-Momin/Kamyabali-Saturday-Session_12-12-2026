import React, { useEffect, useState } from 'react';
import { Briefcase, CalendarCheck, Search, Sparkles } from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { AIBadge, AlertBanner, Button, KpiCard, StatusBadge } from '../../components/ui/Primitives';

interface Requisition {
  id: string;
  title: string;
  type: string;
  department: string;
  grade: string;
  location: string;
  budgetCtc: number;
  headcountAvailable: number;
  status: string;
  approvals: { level: number; role: string; status: string; actor?: string }[];
}

interface SourcingCandidate {
  id: string;
  reqId: string;
  name: string;
  source: string;
  aiScore: number;
  stage: string;
  consentVersion: string;
  duplicateFlag: boolean;
}

interface InterviewItem {
  id: string;
  candidateName: string;
  roleTitle: string;
  round: string;
  mode: string;
  scheduledAt: string;
  status: string;
  dropoutRisk: string;
  executiveDecision: string;
}

export const HiringScreen: React.FC = () => {
  const { actorName, logAudit, notify } = useHrms();
  const [tab, setTab] = useState<'c' | 'd' | 'e'>('c');
  const [reqs, setReqs] = useState<Requisition[]>([]);
  const [sourcing, setSourcing] = useState<SourcingCandidate[]>([]);
  const [interviews, setInterviews] = useState<InterviewItem[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [aiJd, setAiJd] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/v1/state')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.requisitions)) setReqs(d.requisitions);
        if (Array.isArray(d.sourcingCandidates)) setSourcing(d.sourcingCandidates);
        if (Array.isArray(d.interviews)) setInterviews(d.interviews);
      })
      .catch(() => {});
  }, []);

  const handleCreateReq = async () => {
    if (!newTitle.trim()) return;
    const res = await fetch('/api/v1/hiring/requisitions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTitle, type: 'New Headcount', department: 'Engineering', grade: 'L4' }),
    });
    if (res.ok) {
      const created = await res.json();
      setReqs((prev) => [created, ...prev]);
      logAudit('C Requisitions', 'Submitted Hiring Request', created.id);
      notify(`Requisition ${created.id} submitted to approval chain (FR-014/016).`, 'success');
      setNewTitle('');
      setAiJd(null);
    }
  };

  const handleApproveReq = async (id: string) => {
    const res = await fetch(`/api/v1/hiring/requisitions/${id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actor: actorName }),
    });
    if (res.ok) {
      const updated = await res.json();
      setReqs((prev) => prev.map((r) => (r.id === id ? updated : r)));
      logAudit('C Requisitions', 'Approved Requisition Step', id);
      notify(`Requisition ${id}: ${updated.status}`, 'success');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[var(--text)]">Hiring Chain: Requisitions, Sourcing &amp; Interviews (Modules C, D &amp; E)</h1>
        <p className="text-[13px] text-[var(--text-muted)]">
          54 FRs · Headcount-gated Requisitions, Immutable Source &amp; AI Resume Scoring, +1 Level Rule, AI Live Interview &amp; Executive Approval
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Requisitions (Module C)" value={reqs.length} sub={`${reqs.filter((r) => r.status === 'Released to Sourcing').length} Released`} />
        <KpiCard label="Sourced Candidates (Module D)" value={sourcing.length} sub="Immutable source + bias audit" />
        <KpiCard label="Scheduled Interviews (Module E)" value={interviews.length} sub="NOT ASSESSED guardrail active" />
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-2">
        {[
          { id: 'c', label: 'C · Requisitions & Approval' },
          { id: 'd', label: 'D · Sourcing & AI Screening' },
          { id: 'e', label: 'E · Interviews & Selection' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`min-h-[38px] rounded-[8px] px-3 text-[13px] font-medium cursor-pointer ${
              tab === t.id ? 'bg-[var(--action-bg)] text-[var(--on-action)]' : 'bg-[var(--surface)] text-[var(--text-muted)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'c' && (
        <div className="space-y-4">
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[16px] font-semibold">
                <Briefcase className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
                FR-014 / FR-092 New Hiring Requisition &amp; AI JD Generator
              </h2>
              <AIBadge />
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                placeholder="Role title (e.g. Senior React Engineer)..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="min-h-[40px] flex-1 rounded-[8px] border border-[var(--border-control)] px-3 text-[13px]"
              />
              <Button variant="ai" onClick={() => setAiJd(`AI JD for ${newTitle || 'Role'}: Responsibilities, Skills, and EU/US Pay Transparency Band.`)}>
                <Sparkles className="h-4 w-4" strokeWidth={1.75} />
                Generate AI JD
              </Button>
              <Button onClick={handleCreateReq}>Submit Requisition</Button>
            </div>
            {aiJd && <div className="rounded-[8px] bg-[var(--ai-accent-subtle)] p-3 text-[12px]">{aiJd}</div>}
          </div>

          <div className="space-y-3">
            {reqs.map((r) => (
              <div key={r.id} className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-[14px]">{r.id} · {r.title}</span>
                    <div className="text-[12px] text-[var(--text-muted)]">
                      {r.type} · {r.department} · {r.grade} · {r.location} · Headcount Open: {r.headcountAvailable}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge label={r.status} />
                    {r.status === 'Pending Approval' && (
                      <Button size="sm" onClick={() => handleApproveReq(r.id)}>Approve Step</Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'd' && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <Search className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
              FR-019 / FR-028 Multi-Channel Sourcing &amp; AI Resume Scoring
            </h2>
            <AIBadge label="FR-029 Bias Audit Active" />
          </div>
          {sourcing.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border)] p-3 text-[13px]">
              <div>
                <div className="font-semibold">{c.name} ({c.reqId})</div>
                <div className="text-[12px] text-[var(--text-muted)]">
                  Immutable Source: <strong>{c.source}</strong> · Consent: {c.consentVersion} · AI Score: <strong className="tabular-nums">{c.aiScore}/100</strong>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {c.duplicateFlag && <StatusBadge label="Duplicate Flag (FR-027)" tone="warning" />}
                <StatusBadge label={c.stage} />
                {c.stage !== 'Shortlisted' && (
                  <Button
                    size="sm"
                    onClick={() => {
                      setSourcing((prev) => prev.map((x) => (x.id === c.id ? { ...x, stage: 'Shortlisted' } : x)));
                      logAudit('D Sourcing', 'HR Shortlisted Candidate', c.name);
                      notify(`${c.name} shortlisted (FR-031)`, 'success');
                    }}
                  >
                    Shortlist
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'e' && (
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <CalendarCheck className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
              FR-038 / FR-041 / FR-042 AI Live Interview &amp; Executive Selection
            </h2>
            <StatusBadge label="+1 Level Rule Active (FR-101)" tone="info" />
          </div>
          <AlertBanner
            tone="ai"
            title="FR-105 Evidence-Based Assessment Guardrail"
            message="Missing scorecard evidence automatically displays NOT ASSESSED; unconfirmed AI drafts never count toward ranking."
          />
          {interviews.map((i) => (
            <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border)] p-4 text-[13px]">
              <div>
                <div className="font-semibold">{i.candidateName} · {i.roleTitle}</div>
                <div className="text-[12px] text-[var(--text-muted)]">
                  {i.round} · {i.mode} · {i.scheduledAt} · Dropout Risk: {i.dropoutRisk}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={i.executiveDecision} />
                {i.executiveDecision === 'Pending' && (
                  <Button
                    size="sm"
                    onClick={() => {
                      setInterviews((prev) => prev.map((x) => (x.id === i.id ? { ...x, executiveDecision: 'Final Selected' } : x)));
                      logAudit('E Interviews', 'One-Click Executive Final Selection', i.candidateName);
                      notify(`${i.candidateName} Final Selected! Ready for 6.1 Pre-Negotiation.`, 'success');
                    }}
                  >
                    One-Click Executive Approve (FR-041)
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
