import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useApp, useAsync } from '../state.js';
import { Empty, ErrorBox, Loading, MasteryBadge, OutcomeBadge, PageHeader, ProgressBar } from '../components/ui.js';
import {
  continueLearning,
  outcomeOf,
  recentAttempts,
  sectionProgress,
  skillsNeedingPractice,
  suggestNext,
} from '../progress.js';
import { SECTIONS, navIdForLesson, sectionLabel, sectionPath } from '../sections.js';
import { EngagementOverview } from '../components/Engagement.js';

export function Dashboard() {
  const { language, lessons, progress } = useApp();
  const mastery = useAsync(api.mastery, []);

  const err = lessons.error ?? progress.error;
  if (err) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <ErrorBox
          error={err}
          onRetry={() => {
            lessons.reload();
            progress.reload();
            mastery.reload();
          }}
        />
      </>
    );
  }
  if (!lessons.data || !progress.data) return <Loading label="Loading your progress" />;

  const L = lessons.data;
  const P = progress.data;
  const next = suggestNext(L, P, language);
  const cont = continueLearning(L, P, language);
  const sections = sectionProgress(L, P, language);
  const byLang = { js: sectionProgress(L, P, 'js'), ts: sectionProgress(L, P, 'ts') };
  const progressFor = (s: (typeof SECTIONS)[number]) => (s.language ? byLang[s.language] : sections).find((x) => x.section === (s.dataSection ?? s.id));
  const recent = recentAttempts(P);
  const title = (id: string) => L.find((l) => l.id === id)?.title;
  const lessonOfExercise = (ex: string) => L.find((l) => l.exerciseIds.includes(ex));

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Showing your ${language === 'js' ? 'JavaScript' : 'TypeScript'} path, computed from your real evidence. Open JS or TS Programming Foundation in the menu to switch.`} />
      {L.length === 0 ? (
        <Empty title="No lessons found">The curriculum is empty. Content is still being written.</Empty>
      ) : (
        <div className="grid grid-cols-2 gap-5">
          <EngagementOverview />
          <section className="card" aria-labelledby="cont-h">
            <h2 id="cont-h" className="font-bold mb-2">Continue learning</h2>
            {cont ? (
              <>
                <p className="font-semibold">{cont.title}</p>
                <p className="text-sm text-muted mb-3">{sectionLabel(navIdForLesson(cont.section, cont.languages))}</p>
                <Link className="btn btn-primary" to={`/lesson/${cont.id}`}>Resume lesson</Link>
              </>
            ) : (
              <p className="text-muted text-sm">Nothing in progress. Start with the suggested lesson.</p>
            )}
          </section>
          <section className="card" aria-labelledby="next-h">
            <h2 id="next-h" className="font-bold mb-2">Suggested next</h2>
            {next ? (
              <>
                <p className="font-semibold">{next.title}</p>
                <p className="text-sm text-muted mb-3">
                  {sectionLabel(navIdForLesson(next.section, next.languages))} - about {next.minutes} min - prerequisites complete
                </p>
                <Link className="btn btn-primary" to={`/lesson/${next.id}`}>Start lesson</Link>
              </>
            ) : (
              <p className="text-muted text-sm">
                No lesson is currently available: everything with content is complete, or remaining lessons are outlines or
                blocked by prerequisites.
              </p>
            )}
          </section>

          <section className="card col-span-2" aria-labelledby="prog-h">
            <h2 id="prog-h" className="font-bold mb-3">Progress by section</h2>
            <ul className="grid grid-cols-2 gap-x-8 gap-y-3">
              {SECTIONS.filter((s) => progressFor(s)).map((s) => {
                const p = progressFor(s)!;
                return (
                  <li key={s.id}>
                    <div className="flex justify-between text-sm mb-1">
                      <Link className="hover:underline" to={sectionPath(s.id)}>{s.label}</Link>
                      <span className="text-muted">{p.done}/{p.total} lessons</span>
                    </div>
                    <ProgressBar pct={p.pct} label={`${s.label} progress`} />
                  </li>
                );
              })}
            </ul>
            {sections.length === 0 && <p className="text-muted text-sm">No lessons for this language yet.</p>}
          </section>

          <section className="card" aria-labelledby="rec-h">
            <h2 id="rec-h" className="font-bold mb-2">Recent attempts</h2>
            {recent.length === 0 ? (
              <p className="text-muted text-sm">No attempts yet. Run an exercise to see it here.</p>
            ) : (
              <ul className="space-y-2">
                {recent.map((a, i) => {
                  const les = lessonOfExercise(a.exerciseId);
                  return (
                    <li key={i} className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate">
                        {les ? <Link className="hover:underline" to={`/lesson/${les.id}`}>{title(les.id)}</Link> : a.exerciseId}
                        <span className="text-muted"> - {a.exerciseId} ({a.language})</span>
                      </span>
                      <span className="flex items-center gap-2 shrink-0">
                        <OutcomeBadge outcome={outcomeOf(a)} />
                        <time className="text-xs text-muted" dateTime={a.at}>{new Date(a.at).toLocaleString()}</time>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="card" aria-labelledby="skills-h">
            <h2 id="skills-h" className="font-bold mb-2">Skills needing practice</h2>
            {mastery.error ? (
              <ErrorBox error={mastery.error} onRetry={mastery.reload} />
            ) : !mastery.data ? (
              <Loading />
            ) : (
              (() => {
                const need = skillsNeedingPractice(mastery.data, language);
                return need.length === 0 ? (
                  <p className="text-muted text-sm">No skills are flagged. Skills in learning or practising state, or flagged for revision, appear here.</p>
                ) : (
                  <ul className="space-y-2">
                    {need.map((m) => (
                      <li key={`${m.skillId}-${m.language}`} className="text-sm flex items-center justify-between gap-2">
                        <span>
                          {m.skillId} <span className="text-muted">({m.language})</span>
                          {m.revisionFlag && <span className="ml-2 badge bg-warnsoft text-warn">revise</span>}
                        </span>
                        <MasteryBadge state={m.state} />
                      </li>
                    ))}
                  </ul>
                );
              })()
            )}
            <Link className="text-sm text-info hover:underline mt-3 inline-block" to="/mastery">Open Skill Mastery</Link>
          </section>
        </div>
      )}
    </>
  );
}
