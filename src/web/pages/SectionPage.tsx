import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import type { LessonMeta } from '../../shared/schemas.js';
import type { OutlineChapter, OutlineStage } from '../../shared/outline.js';
import { api } from '../api.js';
import { SECTIONS } from '../sections.js';
import { useApp, useAsync } from '../state.js';
import { DepthBadge, Empty, ErrorBox, Loading, PageHeader, StatusBadge } from '../components/ui.js';
import { lessonLanguage, lessonStatus, type LessonStatus, type ProgressData } from '../progress.js';
import { nextMission } from '../playful.js';

const TRACK_LABEL: Record<OutlineStage['tracks'], string> = {
  js: 'JavaScript course',
  ts: 'TypeScript course',
  both: 'JavaScript and TypeScript (separate exercises)',
  shared: 'Language-neutral: same for JavaScript and TypeScript learners',
};

export function SectionPage() {
  const { id = '' } = useParams();
  const { language: pathLanguage, setLanguage, lessons, progress } = useApp();
  const outline = useAsync(api.outline, []);
  const [q, setQ] = useState('');
  const [depth, setDepth] = useState('all');
  const [status, setStatus] = useState<'all' | LessonStatus>('all');

  const section = SECTIONS.find((s) => s.id === id);
  const dataSection = section?.dataSection ?? id;
  // Opening the JS or TS entry selects that language path (the sidebar entry IS the language switch)
  const language = section?.language ?? pathLanguage;
  useEffect(() => {
    if (section?.language && pathLanguage !== section.language) setLanguage(section.language);
  }, [section?.language, pathLanguage, setLanguage]);
  const byId = useMemo(() => new Map((lessons.data ?? []).map((l) => [l.id, l])), [lessons.data]);
  const stages = useMemo(() => (outline.data?.stages ?? []).filter((s) => s.section === dataSection), [outline.data, dataSection]);

  if (id === 'programming-foundations') return <Navigate to={`/section/${pathLanguage}-foundations`} replace />; // old bookmark
  if (!section) return <Empty title="Unknown section" />;
  const err = lessons.error ?? progress.error ?? outline.error;
  if (err) {
    return (
      <>
        <PageHeader title={section.label} />
        <ErrorBox error={err} onRetry={() => { lessons.reload(); progress.reload(); outline.reload(); }} />
      </>
    );
  }
  if (!lessons.data || !progress.data || !outline.data) return <Loading />;
  const P = progress.data;
  if (dataSection === 'projects') return <ProjectsSection section={section} lessons={lessons.data} P={P} language={language} />;
  const builtInSection = stages.reduce((n, s) => n + s.chapters.reduce((m, c) => m + c.lessonIds.length, 0), 0);

  if (stages.length === 0 || builtInSection === 0) {
    return (
      <>
        <PageHeader title={section.label} subtitle={section.hint} />
        <Empty title="Coming later">
          This section has no lessons yet. Nothing is shown here until real content exists.
          {stages.length > 0 && ' The chapters planned for it are listed below.'}
        </Empty>
        {stages.map((st) => (
          <PlannedStage key={st.stage} stage={st} />
        ))}
      </>
    );
  }

  const needle = q.trim().toLowerCase();
  const filtersActive = needle !== '' || depth !== 'all' || status !== 'all';
  const lessonVisible = (l: LessonMeta) =>
    lessonLanguage(l, language) !== null &&
    (!needle || l.title.toLowerCase().includes(needle) || l.id.includes(needle) || l.skills.some((s) => s.toLowerCase().includes(needle))) &&
    (depth === 'all' || l.depth === depth) &&
    (status === 'all' || lessonStatus(l, P, language) === status);
  const stageVisible = (st: OutlineStage) => st.tracks === 'shared' || st.tracks === 'both' || st.tracks === language;

  const shownStages = stages.filter(stageVisible);
  const doneIds = new Set(P.completedLessons.filter((c) => c.language === language || c.language === 'shared').map((c) => c.lessonId));
  const mission = nextMission(
    shownStages.flatMap((st) => st.chapters.flatMap((c) => c.lessonIds)).map((i) => byId.get(i)).filter((l): l is LessonMeta => !!l && lessonLanguage(l, language) !== null),
    doneIds,
  );
  const total = shownStages.reduce((n, s) => n + s.chapters.reduce((m, c) => m + c.lessonIds.filter((i) => byId.has(i)).length, 0), 0);
  const shown = shownStages.reduce(
    (n, s) => n + s.chapters.reduce((m, c) => m + c.lessonIds.map((i) => byId.get(i)).filter((l): l is LessonMeta => !!l && lessonVisible(l)).length, 0),
    0,
  );

  return (
    <>
      <PageHeader title={section.label} subtitle={section.hint} />
      {mission && (
        <section className="card mission-card mb-5 flex flex-wrap items-center gap-4" aria-label="Your next mission">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide text-accent">Your next mission</p>
            <p className="font-bold text-lg">{mission.title}</p>
            <p className="text-sm text-muted">About {mission.minutes} min - {mission.exerciseIds.length} hands-on task{mission.exerciseIds.length === 1 ? '' : 's'} - earn XP as you go</p>
          </div>
          <Link className="btn btn-primary ml-auto" to={`/lesson/${mission.id}`}>{lessonStatus(mission, P, language) === 'in-progress' ? 'Continue mission' : 'Start mission'}</Link>
        </section>
      )}
      <div className="flex flex-wrap items-center gap-3 mb-4" role="search">
        <input className="input w-64" type="search" placeholder="Search lessons or skills" aria-label="Search lessons" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="text-sm flex items-center gap-1">
          Depth
          <select className="input" value={depth} onChange={(e) => setDepth(e.target.value)}>
            <option value="all">All</option>
            <option value="hands-on">hands-on</option>
            <option value="content">content</option>
            <option value="outline">outline</option>
          </select>
        </label>
        <label className="text-sm flex items-center gap-1">
          Status
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as 'all' | LessonStatus)}>
            <option value="all">All</option>
            <option value="not-started">Not started</option>
            <option value="in-progress">In progress</option>
            <option value="complete">Complete</option>
          </select>
        </label>
        <span className="text-sm text-muted ml-auto" aria-live="polite">{shown} of {total} lessons</span>
      </div>

      {shown === 0 ? (
        <Empty title="No lessons match">Try clearing the filters.</Empty>
      ) : (
        shownStages.map((st) => (
          <CourseStage key={st.stage} stage={st} byId={byId} P={P} language={language} visible={lessonVisible} filtersActive={filtersActive} />
        ))
      )}
    </>
  );
}

// Projects have no stage of their own: they are lessons whose id starts with p03-, p06- ... p10- (plus the Phase 2 Shop Inspector mini-project).
const PROJECTS: { prefix: string; title: string; about: string }[] = [
  { prefix: 'mini', title: 'Shop Inspector (first project)', about: 'A small test robot for the practice shop, using only beginner skills.' },
  { prefix: 'p03-', title: 'Project 3: E-commerce UI automation', about: 'Sign up, search, cart, checkout and order history with Playwright.' },
  { prefix: 'p06-', title: 'Project 6: Banking-style workflow (fake money)', about: 'Accounts, transfers, history and an audit log. API and UI checks.' },
  { prefix: 'p07-', title: 'Project 7: CRM', about: 'Customers with search, filters, pages, roles and data clean-up.' },
  { prefix: 'p08-', title: 'Project 8: Insurance-style workflow', about: 'Onboarding, dummy upload, claims, status tracking and audit history.' },
  { prefix: 'p09-', title: 'Project 9: Enterprise Playwright framework', about: 'Config, fixtures, page objects, API helpers, CI example and documentation.' },
  { prefix: 'p10-', title: 'Project 10: SDET capstone', about: 'Strategy, a combined suite, debugging, a report and an architecture explanation.' },
];

function ProjectsSection(props: { section: { label: string; hint: string }; lessons: LessonMeta[]; P: ProgressData; language: 'js' | 'ts' }) {
  const { section, lessons, P, language } = props;
  const groups = PROJECTS.map((p) => ({
    ...p,
    items: lessons.filter((l) => (p.prefix === 'mini' ? (l.topic ?? '').includes('mini-project') : l.id.startsWith(p.prefix)) && lessonLanguage(l, language) !== null),
  })).filter((g) => g.items.length > 0);
  return (
    <>
      <PageHeader title={section.label} subtitle={section.hint} />
      {groups.length === 0 ? (
        <Empty title="Coming later">No project lessons exist yet.</Empty>
      ) : (
        groups.map((g) => {
          const done = g.items.filter((l) => lessonStatus(l, P, language) === 'complete').length;
          return (
            <section key={g.prefix} className="card mb-5" aria-label={g.title}>
              <div className="flex flex-wrap items-baseline gap-3">
                <h2 className="text-lg font-bold">{g.title}</h2>
                <span className="text-sm text-muted ml-auto">{done} of {g.items.length} lessons complete</span>
              </div>
              <p className="text-sm text-muted mb-2">{g.about}</p>
              <ol className="space-y-2">
                {g.items.map((l, i) => (
                  <li key={l.id} className="flex items-start justify-between gap-4 border-t border-line pt-2 first:border-t-0 first:pt-0">
                    <div className="min-w-0">
                      <Link className="font-semibold hover:underline" to={`/lesson/${l.id}`}>
                        <span className="text-muted font-normal">{i + 1}.</span> {l.title}
                      </Link>
                      <p className="text-sm text-muted">
                        {l.minutes} min - {l.exerciseIds.length} exercise{l.exerciseIds.length === 1 ? '' : 's'}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <DepthBadge depth={l.depth} />
                      <StatusBadge status={lessonStatus(l, P, language)} />
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          );
        })
      )}
    </>
  );
}

function PlannedBadge({ phase }: { phase: number }) {
  return <span className="text-xs rounded-full border border-line px-2 py-0.5 text-muted">Planned: Phase {phase}, not built yet</span>;
}

function PlannedStage({ stage }: { stage: OutlineStage }) {
  return (
    <section className="mb-6" aria-label={`Planned course: ${stage.title}`}>
      <h2 className="text-lg font-bold mb-2">{stage.title}</h2>
      <ol className="space-y-2">
        {stage.chapters.map((c) => (
          <li key={c.id} className="card opacity-70 flex items-center justify-between gap-3">
            <span><span className="text-muted">Chapter {c.number}.</span> {c.title}</span>
            <PlannedBadge phase={c.phase} />
          </li>
        ))}
      </ol>
    </section>
  );
}

function CourseStage(props: {
  stage: OutlineStage;
  byId: Map<string, LessonMeta>;
  P: ProgressData;
  language: 'js' | 'ts';
  visible: (l: LessonMeta) => boolean;
  filtersActive: boolean;
}) {
  const { stage, byId, P, language, visible, filtersActive } = props;
  const built = stage.chapters.flatMap((c) => c.lessonIds).map((i) => byId.get(i)).filter((l): l is LessonMeta => !!l);
  const done = built.filter((l) => lessonStatus(l, P, language) === 'complete').length;
  if (built.length === 0 && filtersActive) return null;
  return (
    <section className="mb-8" aria-label={`Course: ${stage.title}`}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-1">
        <h2 className="text-xl font-bold">{stage.title}</h2>
        <span className="text-xs rounded-full bg-surface2 px-2 py-0.5">{TRACK_LABEL[stage.tracks]}</span>
        <span className="text-sm text-muted ml-auto">{done} of {built.length} lessons complete</span>
      </div>
      <ol className="space-y-3 mt-3">
        {stage.chapters.map((c) => (
          <Chapter key={c.id} chapter={c} byId={byId} P={P} language={language} visible={visible} filtersActive={filtersActive} />
        ))}
      </ol>
    </section>
  );
}

function Chapter(props: {
  chapter: OutlineChapter;
  byId: Map<string, LessonMeta>;
  P: ProgressData;
  language: 'js' | 'ts';
  visible: (l: LessonMeta) => boolean;
  filtersActive: boolean;
}) {
  const { chapter: c, byId, P, language, visible, filtersActive } = props;
  const all = c.lessonIds.map((i) => byId.get(i)).filter((l): l is LessonMeta => !!l);
  if (all.length === 0) {
    if (filtersActive) return null;
    return (
      <li className="card opacity-70 flex items-center justify-between gap-3">
        <span><span className="text-muted">Chapter {c.number}.</span> {c.title}</span>
        <PlannedBadge phase={c.phase} />
      </li>
    );
  }
  const rows = all.filter(visible);
  if (rows.length === 0) return null;
  const doneIds = new Set(P.completedLessons.map((x) => x.lessonId));
  const done = all.filter((l) => lessonStatus(l, P, language) === 'complete').length;
  const pct = Math.round((done / all.length) * 100);
  return (
    <li>
      <details open className="card">
        <summary className="cursor-pointer flex flex-wrap items-center gap-3">
          <span className={`chapter-badge ${done === all.length ? 'chapter-badge-done' : ''}`} aria-hidden="true">{done === all.length ? '✓' : c.number}</span>
          <span className="font-bold text-lg">
            <span className="text-muted font-semibold">Chapter {c.number}.</span> {c.title}
          </span>
          <span className="text-sm text-muted">about {all.reduce((n, l) => n + l.minutes, 0)} min</span>
          <span className="ml-auto text-sm text-muted" aria-label={`${done} of ${all.length} lessons complete in this chapter`}>
            {done}/{all.length} complete
          </span>
          <span className="w-24 h-2 rounded-full bg-surface2 overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Chapter progress">
            <span className="block h-full bg-accent" style={{ width: `${pct}%` }} />
          </span>
        </summary>
        <ol className="mt-3 space-y-3">
          {rows.map((l) => {
            const n = all.indexOf(l) + 1;
            const st = lessonStatus(l, P, language);
            return (
              <li key={l.id} className="flex items-start justify-between gap-4 border-t border-line pt-3 first:border-t-0 first:pt-0">
                <div className="min-w-0">
                  <Link className="font-semibold hover:underline" to={`/lesson/${l.id}`}>
                    <span className="text-muted font-normal">{c.number}.{n}</span> {l.title}
                  </Link>
                  <p className="text-sm text-muted mt-0.5">
                    {l.minutes} min - {l.exerciseIds.length} exercise{l.exerciseIds.length === 1 ? '' : 's'}
                    {l.shared ? ' - same on both paths' : ` - ${l.languages.map((x) => x.toUpperCase()).join(' / ')}`}
                  </p>
                  {l.prerequisites.length > 0 && (
                    <p className="text-sm mt-1">
                      <span className="text-muted">Do first: </span>
                      {l.prerequisites.map((p, i) => (
                        <span key={p}>
                          {i > 0 && ', '}
                          <Link className={`hover:underline ${doneIds.has(p) ? 'text-good' : 'text-warn'}`} to={`/lesson/${p}`}>
                            {byId.get(p)?.title ?? p}{doneIds.has(p) ? ' (done)' : ''}
                          </Link>
                        </span>
                      ))}
                    </p>
                  )}
                  {l.depth === 'outline' && <p className="text-sm text-muted mt-1">Outline only: full content is not written yet.</p>}
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <DepthBadge depth={l.depth} />
                  <StatusBadge status={st} />
                </div>
              </li>
            );
          })}
        </ol>
      </details>
    </li>
  );
}
