import { groupAchievements } from '../engagement.js';
import { useApp } from '../state.js';
import { AchievementCard, NextGoalCard, StreakCard, XpCard } from '../components/Engagement.js';
import { Badge, ErrorBox, Loading, PageHeader } from '../components/ui.js';
import { XP_EXPLAINER } from '../xpExplainer.js';

export function AchievementsPage() {
  const { engagement } = useApp();
  if (engagement.error && !engagement.data) {
    return (
      <>
        <PageHeader title="Achievements" />
        <ErrorBox error={engagement.error} onRetry={engagement.reload} />
      </>
    );
  }
  if (!engagement.data) return <Loading label="Loading achievements" />;
  const s = engagement.data;
  const { earned, locked } = groupAchievements(s.achievements);
  return (
    <>
      <PageHeader
        title="Achievements"
        subtitle={`${earned.length} of ${s.achievements.length} earned. Every one comes from real evidence: validated runs, finished quizzes and completed lessons.`}
      />
      {engagement.error && <p role="alert" className="text-sm bg-warnsoft text-warn rounded-md p-3 mb-4">Could not refresh: {engagement.error.message}. Showing the last values.</p>}
      <div className="grid grid-cols-3 gap-5 mb-6">
        <StreakCard s={s} />
        <XpCard s={s} />
        <NextGoalCard s={s} />
      </div>

      <section aria-labelledby="earned-h" className="mb-8">
        <h2 id="earned-h" className="text-xl font-bold mb-3">Earned ({earned.length})</h2>
        {earned.length === 0 ? (
          <p className="card text-sm text-muted">Nothing earned yet. Get your first exercise validated and this fills up.</p>
        ) : (
          <ul className="grid grid-cols-3 gap-4">
            {earned.map((a) => (
              <AchievementCard key={a.id} a={a} />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="locked-h" className="mb-8">
        <h2 id="locked-h" className="text-xl font-bold mb-3">Still to earn ({locked.length})</h2>
        <ul className="grid grid-cols-3 gap-4">
          {locked.map((a) => (
            <AchievementCard key={a.id} a={a} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="miles-h" className="mb-8">
        <h2 id="miles-h" className="text-xl font-bold mb-3">Skill milestones</h2>
        {s.milestones.length === 0 ? (
          <p className="card text-sm text-muted">Milestones appear when a skill reaches Practising or higher, based on your exercise evidence.</p>
        ) : (
          <ul className="card space-y-2">
            {s.milestones.map((m) => (
              <li key={`${m.skillId}-${m.language}`} className="text-sm flex items-center gap-2">
                <Badge tone="accent">{m.state}</Badge>
                <span>{m.label}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="how-h" className="card">
        <h2 id="how-h" className="font-bold mb-2">How XP and streaks work</h2>
        <ul className="list-disc pl-5 text-sm space-y-1">
          {XP_EXPLAINER.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="text-xs text-muted mt-2">
          Totals so far: {s.xp.breakdown.exercises} XP from exercises, {s.xp.breakdown.hintFreeBonus} hint-free bonus, {s.xp.breakdown.quizzes} from
          quizzes, {s.xp.breakdown.lessons} from lessons. Practice days: {s.stats.practiceDays}.
        </p>
      </section>
    </>
  );
}
