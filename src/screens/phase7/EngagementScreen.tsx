import React, { useState } from 'react';
import { Award, Gift, Heart, MessageSquare } from 'lucide-react';
import { useHrms } from '../../store/HrmsStore';
import { AlertBanner, Button, KpiCard, StatusBadge } from '../../components/ui/Primitives';

export const EngagementScreen: React.FC = () => {
  const { role, actorName, posts, setPosts, surveys, wallet, setWallet, vouchers, logAudit, notify } = useHrms();
  const [kudosRecipient, setKudosRecipient] = useState('Aisha Rahman');
  const [kudosValue, setKudosValue] = useState('Integrity');
  const [kudosText, setKudosText] = useState('');
  const [kudosTodayCount, setKudosTodayCount] = useState(1);

  const handleSendKudos = () => {
    if (!kudosText.trim()) return;
    if (actorName.includes(kudosRecipient)) {
      notify('Self-kudos is refused (FR-171 AC7).', 'danger');
      return;
    }
    if (kudosTodayCount >= 5) {
      notify('Daily limit reached: max 5 kudos per giver per day (FR-171 AC7).', 'danger');
      return;
    }
    setKudosTodayCount((c) => c + 1);
    setPosts((prev) => [
      {
        id: `PST-${Date.now()}`,
        author: actorName,
        department: 'Engineering',
        type: 'Kudos',
        coreValue: kudosValue,
        recipient: kudosRecipient,
        content: kudosText,
        likes: 0,
        likedByMe: false,
        reported: false,
        createdAt: 'Just now',
      },
      ...prev,
    ]);
    logAudit('7.2 Engagement', 'Sent Core-Value Kudos (D-12 Unweighted)', `${kudosRecipient} (${kudosValue})`);
    notify('Kudos posted to company feed! Carries zero weight in ratings/pay (D-12).', 'success');
    setKudosText('');
  };

  const handleRedeemVoucher = (pointsCost: number, title: string) => {
    if (wallet.available < pointsCost) {
      notify('Insufficient available points.', 'danger');
      return;
    }
    setWallet((w) => ({
      ...w,
      available: w.available - pointsCost,
      reserved: w.reserved + pointsCost,
    }));
    notify(`Reserving ${pointsCost} pts (Processing)...`, 'info');
    setTimeout(() => {
      setWallet((w) => ({
        ...w,
        reserved: w.reserved - pointsCost,
        spent: w.spent + pointsCost,
      }));
      logAudit('7.2 Rewards', 'Voucher Issued (Idempotent)', title, `${pointsCost} pts`);
      notify(`Voucher Issued: ${title}! Encrypted code available in wallet (FR-185).`, 'success');
    }, 500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[var(--text)]">7.2 Engagement &amp; Rewards (Module L)</h1>
        <p className="text-[13px] text-[var(--text-muted)]">
          3 submodules · 7 FRs · Company-scoped Social Wall, Kudos (D-12), Anonymous Surveys (floor ≥5), Engagement Score &amp; Rewards Wallet
        </p>
      </div>

      <AlertBanner
        tone="info"
        title="Decision D-12 & Privacy Floor Active"
        message="Kudos and rewards carry zero weight in appraisals or pay. Anonymous survey cohorts below 5 respondents are suppressed."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <KpiCard label="Available Points (FR-185)" value={wallet.available} sub={`${wallet.expiring30d} expiring in 30d`} />
        <KpiCard label="Reserved / Spent" value={`${wallet.reserved} / ${wallet.spent}`} sub="Idempotent Redemption Ledger" />
        <KpiCard label="Team Engagement (FR-073)" value="78 / 100" sub="High Band · Protected leave excluded" />
        <KpiCard label="Kudos Sent Today" value={`${kudosTodayCount} / 5`} sub="Max 3 to same colleague / 30d" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Social Wall & Kudos */}
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-4">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold">
            <Award className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            FR-171 Social Wall &amp; Core-Value Kudos
          </h2>
          <div className="flex flex-wrap gap-2">
            <select
              value={kudosRecipient}
              onChange={(e) => setKudosRecipient(e.target.value)}
              className="min-h-[38px] rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-2.5 text-[12px]"
            >
              <option>Aisha Rahman</option>
              <option>Aarav Mehta</option>
              <option>Kabir Sharma</option>
            </select>
            <select
              value={kudosValue}
              onChange={(e) => setKudosValue(e.target.value)}
              className="min-h-[38px] rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-2.5 text-[12px]"
            >
              <option>Integrity</option>
              <option>People First</option>
              <option>Simplicity</option>
            </select>
            <input
              type="text"
              placeholder="Write public praise..."
              value={kudosText}
              onChange={(e) => setKudosText(e.target.value)}
              className="min-h-[38px] flex-1 rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-3 text-[12px]"
            />
            <Button size="sm" onClick={handleSendKudos}>Send Kudos</Button>
          </div>

          <div className="space-y-3">
            {posts.filter((p) => !p.hiddenReason).map((p) => (
              <div key={p.id} className="rounded-[8px] border border-[var(--border)] p-3 text-[13px] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">
                    {p.author} {p.recipient ? `→ ${p.recipient}` : ''}
                  </span>
                  <div className="flex items-center gap-2">
                    {p.coreValue && <StatusBadge label={p.coreValue} tone="info" />}
                    <span className="text-[11px] text-[var(--text-muted)]">{p.createdAt}</span>
                  </div>
                </div>
                <p className="text-[var(--text-muted)]">{p.content}</p>
                <div className="flex items-center gap-3 text-[12px]">
                  <button
                    type="button"
                    onClick={() =>
                      setPosts((prev) =>
                        prev.map((x) =>
                          x.id === p.id ? { ...x, likedByMe: !x.likedByMe, likes: x.likedByMe ? x.likes - 1 : x.likes + 1 } : x
                        )
                      )
                    }
                    className="inline-flex items-center gap-1 text-[var(--action-bg)] cursor-pointer"
                  >
                    <Heart className="h-3.5 w-3.5" strokeWidth={1.75} /> {p.likes}
                  </button>
                  {(role === 'HR Manager' || role === 'Tenant Admin') && (
                    <button
                      type="button"
                      onClick={() => {
                        setPosts((prev) => prev.map((x) => (x.id === p.id ? { ...x, hiddenReason: 'Moderated by HR' } : x)));
                        logAudit('7.2 Engagement', 'Moderated/Hid Wall Post', p.id, 'HR Moderation');
                        notify('Post hidden with audit trail (FR-171 AC4)', 'warning');
                      }}
                      className="text-[var(--danger)] cursor-pointer"
                    >
                      Hide (HR)
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Surveys & Rewards */}
        <div className="space-y-4">
          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <MessageSquare className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
              FR-172 Surveys, eNPS &amp; Lifecycle Check-ins
            </h2>
            {surveys.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-[8px] border border-[var(--border)] p-3 text-[13px]">
                <div>
                  <div className="font-semibold">{s.title}</div>
                  <div className="text-[12px] text-[var(--text-muted)]">{s.type} · {s.respondentCount} responses</div>
                </div>
                {s.type.includes('Anonymous') && s.respondentCount < 5 ? (
                  <StatusBadge label="Suppressed (<5 Cohort)" tone="warning" />
                ) : (
                  <StatusBadge label={`eNPS: ${s.enpsScore}`} tone="success" />
                )}
              </div>
            ))}
          </div>

          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] space-y-3">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <Gift className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
              FR-185 Voucher Aggregator Marketplace
            </h2>
            {vouchers.map((v) => (
              <div key={v.id} className="flex items-center justify-between rounded-[8px] border border-[var(--border)] p-3 text-[13px]">
                <div>
                  <div className="font-semibold">{v.title} ({v.currencyValue})</div>
                  <div className="text-[12px] text-[var(--text-muted)] tabular-nums">{v.pointsCost} pts</div>
                </div>
                <Button size="sm" onClick={() => handleRedeemVoucher(v.pointsCost, v.title)}>Redeem</Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
