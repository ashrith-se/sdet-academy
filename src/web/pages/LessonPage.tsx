import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { Language } from '../../shared/schemas.js';
import { api } from '../api.js';
import { useApp, useAsync } from '../state.js';
import { DepthBadge, ErrorBox, Loading, PageHeader, StatusBadge } from '../components/ui.js';
import { Markdown } from '../components/Markdown.js';
import { PracticePanel } from '../components/PracticePanel.js';
import { QuizPanel } from '../components/Quiz.js';
import { LessonMarkersProvider, type LessonMarkerContext } from '../components/LessonMarkers.js';
import { canCompleteLesson, lessonLanguage, lessonStatus } from '../progress.js';
import { LanguageTabs } from '../components/LanguagePaths.js';
import { QuestStrip } from '../components/Quest.js';
import { KIND_ICON, KIND_LABEL } from '../playful.js';
import { navIdForLesson, sectionLabel } from '../sections.js';

export function LessonPage() {
  const { id = '' } = useParams();
  const { language, setLanguage, health, progress, refreshEngagement } = useApp();
  const lesson = useAsync(() => api.lesson(id), [id]);
  const effLang: Language | null = lesson.data ? lessonLanguage(lesson.data.meta, language) : language;
  const supported = effLang !== null;
  const exercises = useAsync(
    async () => {
      if (!lesson.data || !supported) return [];
      return Promise.all(lesson.data.meta.exerciseIds.map((eid) => api.exercise(eid, effLang ?? language)));
    },
    [lesson.data?.meta.id, language, supported, effLang],
  );
  const [tab, setTab] = useState(0);
  const [completeErr, setCompleteErr] = useState<string | null>(null);
  const viewedFor = useRef<string>('');

  useEffect(() => setTab(0), [id, language]);

  // A lesson written for one language opens in that language: no dead end, no manual switch
  useEffect(() => {
    if (lesson.data && !supported && lesson.data.meta.languages.length > 0) setLanguage(lesson.data.meta.languages[0]!);
  }, [lesson.data, supported, setLanguage]);

  // record that the lesson was opened (once per lesson+language)
  useEffect(() => {
    if (!lesson.data) return;
    const key = `${lesson.data.meta.id}:${language}`;
    if (viewedFor.current === key) return;
    viewedFor.current = key;
    api
      .event({ type: 'lesson-viewed', lessonId: lesson.data.meta.id, language: lesson.data.meta.shared ? 'shared' : language })
      .then(() => progress.reload())
      .catch(() => undefined);
  }, [lesson.data, language]);

  if (lesson.error) return <ErrorBox error={lesson.error} onRetry={lesson.reload} />;
  if (!lesson.data) return <Loading label="Loading lesson" />;
  const { meta, markdown } = lesson.data;
  const P = progress.data;
  const status = P ? lessonStatus(meta, P, language) : 'not-started';
  const exs = exercises.data ?? [];
  const canComplete = P ? canCompleteLesson(meta, P.attempts, (effLang ?? language) as Language) : false;

  async function complete() {
    setCompleteErr(null);
    try {
      await api.event({ type: 'lesson-complete', lessonId: meta.id, language: meta.shared ? 'shared' : language });
      progress.reload();
      void refreshEngagement();
    } catch (e) {
      setCompleteErr(e instanceof Error ? e.message : 'Could not record completion');
    }
  }

  function goTo(exerciseId: string) {
    const i = exs.findIndex((e) => e.def.id === exerciseId);
    if (i < 0) return;
    setTab(i);
    setTimeout(() => {
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('practice-h')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      document.getElementById(`tab-${i}`)?.focus({ preventScroll: true });
    }, 0);
  }
  const markers: LessonMarkerContext = {
    exercises: exercises.loading && !exercises.data ? null : exs.map((e) => ({ id: e.def.id, title: e.def.title, kind: e.def.kind })),
    available: supported,
    attempts: P?.attempts ?? [],
    language: effLang ?? language,
    goTo,
  };

  function onTabKey(e: KeyboardEvent) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const n = exs.length;
    const next = (tab + (e.key === 'ArrowRight' ? 1 : n - 1)) % n;
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  return (
    <LessonMarkersProvider value={markers}>
    <article>
      <p className="text-sm mb-2">
        <Link className="text-info hover:underline" to={`/section/${navIdForLesson(meta.section, meta.languages)}`}>{sectionLabel(navIdForLesson(meta.section, meta.languages))}</Link>
      </p>
      <PageHeader
        title={meta.title}
        subtitle={`${meta.minutes} min - ${meta.languages.map((l) => l.toUpperCase()).join(' / ')}`}
        right={
          <div className="flex gap-2">
            <DepthBadge depth={meta.depth} />
            <StatusBadge status={status} />
          </div>
        }
      />
      {supported && exs.length > 0 && (
        <QuestStrip
          lesson={meta}
          exercises={exs.map((e) => ({ id: e.def.id, kind: e.def.kind }))}
          attempts={P?.attempts ?? []}
          lang={(effLang ?? language) as Language}
          complete={status === 'complete'}
        />
      )}
      {!supported && (
        <div role="status" className="card mb-4 text-sm flex flex-wrap items-center gap-3">
          <span>This lesson belongs to the {meta.languages.map((l) => (l === 'js' ? 'JavaScript' : 'TypeScript')).join(' / ')} path, and you are on the {language === 'js' ? 'JavaScript' : 'TypeScript'} path.</span>
          <button className="btn btn-primary" onClick={() => setLanguage(meta.languages[0]!)}>
            Switch to {meta.languages[0] === 'js' ? 'JavaScript' : 'TypeScript'}
          </button>
        </div>
      )}
      {supported && meta.languages.length > 1 && (
        <div className="mb-2">
          <p className="text-sm text-muted mb-1">This lesson has separate JavaScript and TypeScript exercises. Practise in:</p>
          <LanguageTabs language={language} onChange={setLanguage} label="Practise in" />
        </div>
      )}
      {meta.depth === 'outline' && (
        <p role="status" className="card mb-4 text-sm">Outline only: full content for this lesson is not written yet.</p>
      )}
      <div className="card mb-6">
        <Markdown source={markdown} />
      </div>

      {meta.exerciseIds.length > 0 && supported && (
        <section aria-labelledby="practice-h">
          <h2 id="practice-h" className="text-xl font-bold mb-3">Practice</h2>
          {exercises.error ? (
            <ErrorBox error={exercises.error} onRetry={exercises.reload} />
          ) : exercises.loading || exs.length === 0 ? (
            <Loading label="Loading exercises" />
          ) : (
            <>
              <div role="tablist" aria-label="Exercises" className="flex gap-1 border-b border-line mb-4" onKeyDown={onTabKey}>
                {exs.map((e, i) => (
                  <button
                    key={e.def.id}
                    id={`tab-${i}`}
                    role="tab"
                    aria-selected={tab === i}
                    aria-controls={`panel-${i}`}
                    tabIndex={tab === i ? 0 : -1}
                    onClick={() => setTab(i)}
                    className={`px-4 py-2 text-sm font-semibold -mb-px border-b-2 ${
                      tab === i ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-fg'
                    }`}
                  >
                    {KIND_ICON[e.def.kind]} {KIND_LABEL[e.def.kind]}: {e.def.title}
                  </button>
                ))}
              </div>
              {exs.map((e, i) =>
                i === tab ? (
                  <div key={`${e.def.id}-${language}`} id={`panel-${i}`} role="tabpanel" aria-labelledby={`tab-${i}`}>
                    <PracticePanel
                      def={e.def}
                      starter={e.starter}
                      language={effLang ?? language}
                      health={health.data}
                      attempts={P?.attempts ?? []}
                      onAttempt={() => {
                        progress.reload();
                        void refreshEngagement();
                      }}
                    />
                  </div>
                ) : null,
              )}
            </>
          )}
        </section>
      )}

      {meta.quizId && (
        <section aria-labelledby="quiz-h" className="mt-6">
          <h2 id="quiz-h" className="text-xl font-bold mb-3">Check yourself</h2>
          <QuizPanel key={meta.quizId} quizId={meta.quizId} />
        </section>
      )}

      <div className="card mt-6 flex items-center gap-4">
        {status === 'complete' ? (
          <p className="text-good font-semibold">Lesson complete on the {language.toUpperCase()} path.</p>
        ) : meta.exerciseIds.length === 0 ? (
          <>
            <button className="btn btn-primary" onClick={complete} disabled={!supported || meta.depth === 'outline'}>Mark lesson complete</button>
            <span className="text-sm text-muted">This lesson has no exercises, so completion is self-reported.</span>
          </>
        ) : (
          <>
            <button className="btn btn-primary" onClick={complete} disabled={!canComplete}>Complete lesson</button>
            <span className="text-sm text-muted">
              {canComplete ? 'All exercises validated.' : 'Available once every exercise is validated (passing alone is not enough).'}
            </span>
          </>
        )}
        {completeErr && <span role="alert" className="text-sm text-bad">{completeErr}</span>}
      </div>
    </article>
    </LessonMarkersProvider>
  );
}
