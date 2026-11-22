import { Link } from 'react-router-dom';
import type { AchievementStatus, EngagementSummary } from '../../shared/engagement.js';
import { formatEarnedDate, progressPct } from '../engagement.js';
import { useApp } from '../state.js';
import { Badge, ErrorBox, Loading, ProgressBar } from './ui.js';

const TIER_TONE = { bronze: 'warn', silver: 'neutral', gold: 'accent', platinum: 'info' } as const;

export function TierBadge({ tier }: { tier: AchievementStatus['tier'] }) {
  return <Badge tone={TIER_TONE[tier]}>{tier}</Badge>;
}

export function AchievementCard({ a }: { a: AchievementStatus }) {
  const pct = progressPct(a.progress);
  return (
    <li className={`card achievement ${a.earned ? 'is-earned' : 'is-locked'}`}>
      <div className="flex items-center gap-2 mb-1 flex-wrap">
        <h3 className="font-semibold">{a.title}</h3>
        <TierBadge tier={a.tier} />
        {a.earned ? <Badge tone="good">earned {formatEarnedDate(a.earnedAt)}</Badge> : <Badge>locked</Badge>}
      </div>
      <p className="text-sm text-muted">{a.description}</p>
      {!a.earned && a.progress && (
        <div className="mt-2">
          <div className="flex justify-between text-xs text-muted mb-1">
            <span>Progress</span>
            <span>{a.progress.current} / {a.progress.target}</span>
          </div>
          <ProgressBar pct={pct} label={`${a.title} progress`} />
        </div>
      )}
    </li>
  );
}

/** Small header chip: level, XP and streak, linking to the achievements page. Hidden when the API cannot say. */
export function EngagementChip() {
  const { engagement } = useApp();
  const s = engagement.data;
  if (!s) return null;
  return (
    <Link
      to="/achievements"
      className="badge bg-surface2 text-fg border-line! hover:bg-accentsoft"
      aria-label={`Level ${s.xp.level}, ${s.xp.total} XP, ${s.streak.current}-day streak. Open achievements.`}
      title={s.streak.message}
    >
      Lv {s.xp.level} - {s.xp.total} XP - {s.streak.current > 0 ? `${s.streak.current}-day streak` : 'no streak yet'}
    </Link>
  );
}

export function XpCard({ s }: { s: EngagementSummary }) {
  const x = s.xp;
  return (
    <section className="card" aria-labelledby="xp-h">
      <h2 id="xp-h" className="font-bold mb-1">Level {x.level}: {x.levelTitle}</h2>
      <p className="text-sm text-muted mb-2">{x.total} XP earned from validated practice, quizzes and completed lessons.</p>
      <ProgressBar pct={x.pct} label={`Progress to level ${x.level + 1}`} />
      <p className="text-xs text-muted mt-1">{x.intoLevel} / {x.nextLevelXp - x.levelStartXp} XP to level {x.level + 1}</p>
    </section>
  );
}

export function StreakCard({ s }: { s: EngagementSummary }) {
  const k = s.streak;
  return (
    <section className="card" aria-labelledby="streak-h">
      <h2 id="streak-h" className="font-bold mb-1">Streak</h2>
      <p className="text-2xl font-bold">{k.current} <span className="text-base font-semibold text-muted">{k.current === 1 ? 'day' : 'days'}</span></p>
      <p className="text-sm text-muted">{k.message}</p>
      <p className="text-xs text-muted mt-1">Longest: {k.longest}. A day counts when you attempt an exercise or finish a quiz.</p>
    </section>
  );
}

export function NextGoalCard({ s }: { s: EngagementSummary }) {
  const g = s.nextGoal;
  return (
    <section className="card" aria-labelledby="goal-h">
      <h2 id="goal-h" className="font-bold mb-1">Next goal</h2>
      {g ? (
        <>
          <p className="font-semibold">{g.title}</p>
          <p className="text-sm text-muted mb-2">{g.description}</p>
          <ProgressBar pct={progressPct(g.progress)} label={`${g.title} progress`} />
          <p className="text-xs text-muted mt-1">{g.progress.current} / {g.progress.target}</p>
        </>
      ) : (
        <p className="text-sm text-muted">No open goals right now. New achievements appear as content grows.</p>
      )}
    </section>
  );
}

/** Dashboard block: streak, XP, next goal, recent achievements. Honest error with retry when the API fails. */
export function EngagementOverview() {
  const { engagement } = useApp();
  if (engagement.error && !engagement.data) return <div className="col-span-2"><ErrorBox error={engagement.error} onRetry={engagement.reload} /></div>;
  if (!engagement.data) return <div className="col-span-2"><Loading label="Loading your streak and XP" /></div>;
  const s = engagement.data;
  return (
    <>
      <div className="col-span-2 grid grid-cols-3 gap-5">
        <StreakCard s={s} />
        <XpCard s={s} />
        <NextGoalCard s={s} />
      </div>
      <section className="card col-span-2" aria-labelledby="ach-h">
        <div className="flex items-center justify-between mb-2">
          <h2 id="ach-h" className="font-bold">Recent achievements</h2>
          <Link className="text-sm text-info hover:underline" to="/achievements">See all</Link>
        </div>
        {s.recentlyEarned.length === 0 ? (
          <p className="text-sm text-muted">None yet. Get one exercise validated to earn your first.</p>
        ) : (
          <ul className="grid grid-cols-3 gap-3">
            {s.recentlyEarned.map((a) => (
              <AchievementCard key={a.id} a={a} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

/** Dismissible, non-blocking announcement of newly earned achievements (role=status, polite). */
export function AchievementToast() {
  const { notice, dismissNotice } = useApp();
  if (!notice) return null;
  const n = notice.achievements.length;
  return (
    <div role="status" aria-live="polite" className="toast">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <p className="font-bold">
            {n > 0 ? (n === 1 ? 'Achievement earned' : `${n} achievements earned`) : `Level ${notice.level} reached`}
          </p>
          {notice.achievements.map((a) => (
            <p key={a.id} className="text-sm"><b>{a.title}</b>: {a.description}</p>
          ))}
          {notice.level !== null && n > 0 && <p className="text-sm">You are now level {notice.level}.</p>}
          <Link to="/achievements" className="text-sm text-info hover:underline" onClick={dismissNotice}>See all achievements</Link>
        </div>
        <button className="btn" onClick={dismissNotice} aria-label="Dismiss notification">Dismiss</button>
      </div>
    </div>
  );
}
