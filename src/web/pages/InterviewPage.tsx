import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import type { LessonMeta } from '../../shared/schemas.js';
import { api, type PublicQuestion } from '../api.js';
import { useApp, useAsync } from '../state.js';
import { Badge, DepthBadge, Empty, ErrorBox, Loading, PageHeader, StatusBadge } from '../components/ui.js';
import { ChoiceQuestion, OpenQuestion, QuestionHeader } from '../components/InterviewParts.js';
import { AREA_LABELS, areaLabel, bandLabel, BAND_LABELS } from '../interview.js';
import { lessonLanguage, lessonStatus } from '../progress.js';

const TABS = [
  { id: 'practice', label: 'Practice' },
  { id: 'weak', label: 'Weak areas' },
  { id: 'mocks', label: 'Mock interviews' },
  { id: 'rounds', label: 'Coding and debug rounds' },
  { id: 'readiness', label: 'Readiness' },
] as const;
type TabId = (typeof TABS)[number]['id'];

export function InterviewPage() {
  const [params, setParams] = useSearchParams();
  const tab = (TABS.find((t) => t.id === params.get('tab'))?.id ?? 'practice') as TabId;
  // A short list of questions chosen from the Weak areas tab (new or missed questions).
  const [queue, setQueue] = useState<{ area: string; questions: PublicQuestion[] } | null>(null);
  const go = (t: TabId) => setParams(t === 'practice' ? {} : { tab: t });

  return (
    <>
      <PageHeader title="Interview Centre" subtitle="Practise interview questions, timed mock interviews and coding rounds. Your answers are practice evidence only. They do not change your skill levels." />
      <div role="tablist" aria-label="Interview Centre" className="flex flex-wrap gap-2 mb-5">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={`btn ${tab === t.id ? 'btn-primary' : ''}`} onClick={() => go(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'practice' && <PracticeTab queue={queue} clearQueue={() => setQueue(null)} />}
      {tab === 'weak' && (
        <WeakTab
          onPractice={(area, questions) => {
            setQueue({ area, questions });
            go('practice');
          }}
        />
      )}
      {tab === 'mocks' && <MocksTab />}
      {tab === 'rounds' && <RoundsTab />}
      {tab === 'readiness' && <ReadinessTab />}
    </>
  );
}

function PracticeTab({ queue, clearQueue }: { queue: { area: string; questions: PublicQuestion[] } | null; clearQueue: () => void }) {
  const [area, setArea] = useState('');
  const [band, setBand] = useState('');
  const list = useAsync(() => api.interviewQuestions(area || undefined, band || undefined), [area, band]);
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  useEffect(() => {
    setIndex(0);
    setDone(false);
  }, [area, band, queue]);

  if (list.error) return <ErrorBox error={list.error} onRetry={list.reload} />;
  if (!list.data) return <Loading />;
  const questions = queue ? queue.questions : list.data.questions;
  const q = questions[index];

  return (
    <>
      {queue ? (
        <div className="card mb-4 flex items-center gap-3">
          <span>New and missed questions for <strong>{areaLabel(queue.area)}</strong>.</span>
          <button className="btn ml-auto" onClick={clearQueue}>Back to all questions</button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <label className="text-sm flex items-center gap-1">
            Area
            <select className="input" value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="">All areas</option>
              {Object.keys(AREA_LABELS).map((a) => (
                <option key={a} value={a}>{AREA_LABELS[a]} ({list.data!.counts[a] ?? 0})</option>
              ))}
            </select>
          </label>
          <label className="text-sm flex items-center gap-1">
            Level
            <select className="input" value={band} onChange={(e) => setBand(e.target.value)}>
              <option value="">All levels</option>
              {Object.keys(BAND_LABELS).map((b) => (
                <option key={b} value={b}>{BAND_LABELS[b]}</option>
              ))}
            </select>
          </label>
          <span className="text-sm text-muted ml-auto" aria-live="polite">{list.data.total} question{list.data.total === 1 ? '' : 's'}</span>
        </div>
      )}
      {!q ? (
        <Empty title="No questions yet">
          {list.data.bankSize === 0 ? 'The question bank is empty. Questions appear here when they are added.' : 'No questions match this area and level. Try another choice.'}
        </Empty>
      ) : done ? (
        <Empty title="You reached the end of this list">
          <button className="btn mt-2" onClick={() => { setIndex(0); setDone(false); }}>Start again</button>
        </Empty>
      ) : (
        <section className="card" aria-label="Question" key={q.id}>
          <QuestionHeader q={q} index={index} total={questions.length} />
          {q.kind === 'choice' ? <ChoiceQuestion q={q} /> : <OpenQuestion q={q} />}
          <div className="flex justify-between mt-5 border-t border-line pt-3">
            <button className="btn" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous</button>
            <button className="btn" onClick={() => (index + 1 < questions.length ? setIndex(index + 1) : setDone(true))}>
              {index + 1 < questions.length ? 'Next question' : 'Finish list'}
            </button>
          </div>
        </section>
      )}
    </>
  );
}

function WeakTab({ onPractice }: { onPractice: (area: string, q: PublicQuestion[]) => void }) {
  const sum = useAsync(api.interviewSummary, []);
  if (sum.error) return <ErrorBox error={sum.error} onRetry={sum.reload} />;
  if (!sum.data) return <Loading />;
  const s = sum.data;
  if (s.totalQuestions === 0) return <Empty title="No questions yet">There are no interview questions to track yet.</Empty>;
  if (s.overall.answered === 0) return <Empty title="No answers yet">Answer some questions in the Practice tab. Your scores and weak areas show here.</Empty>;
  return (
    <>
      <p className="mb-3">
        Overall: <strong>{s.overall.answered}</strong> answers, score <strong>{s.overall.scorePct}%</strong>. {s.overall.selfRated} of them were self-rated. {s.note}
      </p>
      <p className="text-sm text-muted mb-4">A weak area has at least 3 answers and a score below 60%. A correct or "got it" answer counts 1. "Part of it" counts half.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b border-line">
              <th className="py-2 pr-3">Area</th>
              <th className="pr-3">Answered</th>
              <th className="pr-3">Score</th>
              <th className="pr-3">By level</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {s.areas.filter((a) => a.answered > 0).map((a) => {
              const nx = s.next.find((n) => n.area === a.area);
              return (
                <tr key={a.area} className="border-b border-line align-top">
                  <td className="py-2 pr-3">
                    {areaLabel(a.area)} {a.weak && <Badge tone="warn">weak area</Badge>}
                  </td>
                  <td className="pr-3">{a.answered}{a.selfRated > 0 && <span className="text-muted"> ({a.selfRated} self-rated)</span>}</td>
                  <td className="pr-3">{a.scorePct}%</td>
                  <td className="pr-3 text-muted">
                    {Object.entries(a.bands).filter(([, b]) => b.answered > 0).map(([k, b]) => `${k}: ${b.scorePct}% (${b.answered})`).join(', ')}
                  </td>
                  <td>
                    {a.weak && (
                      <button className="btn" disabled={!nx || nx.questions.length === 0} onClick={() => nx && onPractice(a.area, nx.questions)}>
                        {nx && nx.questions.length > 0 ? `Practice ${nx.questions.length} new` : 'No new questions'}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {s.weakAreas.length === 0 && <p className="mt-3 text-muted">No weak areas yet. Keep practising in more areas to get a clear picture.</p>}
    </>
  );
}

function MocksTab() {
  const mocks = useAsync(api.mocks, []);
  const nav = useNavigate();
  if (mocks.error) return <ErrorBox error={mocks.error} onRetry={mocks.reload} />;
  if (!mocks.data) return <Loading />;
  if (mocks.data.mocks.length === 0) return <Empty title="No mock interviews yet">Mock interviews appear here when they are added.</Empty>;
  return (
    <>
      <p className="text-sm text-muted mb-3">A mock has timed questions, one coding or debug round and one spoken explanation. You mark the open and spoken parts yourself.</p>
      <ul className="space-y-3">
        {mocks.data.mocks.map((m) => (
          <li key={m.id} className="card flex flex-wrap items-center gap-3">
            <div>
              <p className="font-bold">{m.title}</p>
              <p className="text-sm text-muted">{bandLabel(m.band)} - {m.minutes} minutes - {m.questionCount} questions plus a coding round and a spoken part</p>
            </div>
            <button className="btn btn-primary ml-auto" onClick={() => nav(`/interview/mock/${m.id}`)}>Open</button>
          </li>
        ))}
      </ul>
    </>
  );
}

function RoundsTab() {
  const { lessons, progress, language } = useApp();
  if (lessons.error || progress.error) return <ErrorBox error={(lessons.error ?? progress.error)!} onRetry={() => { lessons.reload(); progress.reload(); }} />;
  if (!lessons.data || !progress.data) return <Loading />;
  const rounds = lessons.data.filter((l: LessonMeta) => l.id.startsWith('iv-') && lessonLanguage(l, language) !== null);
  if (rounds.length === 0) return <Empty title="No coding or debug rounds yet">Round lessons appear here when they are added.</Empty>;
  return (
    <ol className="space-y-3">
      {rounds.map((l, i) => (
        <li key={l.id} className="card flex items-start justify-between gap-4">
          <div>
            <Link className="font-semibold hover:underline" to={`/lesson/${l.id}`}><span className="text-muted font-normal">{i + 1}.</span> {l.title}</Link>
            <p className="text-sm text-muted">{l.minutes} min - {l.exerciseIds.length} exercise{l.exerciseIds.length === 1 ? '' : 's'}</p>
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0">
            <DepthBadge depth={l.depth} />
            <StatusBadge status={lessonStatus(l, progress.data!, language)} />
          </div>
        </li>
      ))}
    </ol>
  );
}

function ReadinessTab() {
  const r = useAsync(api.readiness, []);
  const tone = { met: 'good', partial: 'warn', 'not-met': 'neutral' } as const;
  const text = { met: 'met', partial: 'partly met', 'not-met': 'not met yet' } as const;
  const items = useMemo(() => r.data, [r.data]);
  if (r.error) return <ErrorBox error={r.error} onRetry={r.reload} />;
  if (!items) return <Loading />;
  const block = (title: string, list: typeof items.gates) => (
    <section className="mb-6" aria-label={title}>
      <h2 className="text-lg font-bold mb-2">{title}</h2>
      {list.length === 0 ? (
        <Empty title="No rules yet">The readiness rules are not loaded.</Empty>
      ) : (
        <ul className="space-y-3">
          {list.map((g) => (
            <li key={g.id} className="card">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-muted text-sm">{g.id}</span>
                <span className="font-semibold">{g.title}</span>
                <span className="ml-auto"><Badge tone={tone[g.status]}>{text[g.status]}</Badge></span>
              </div>
              {g.note && <p className="text-sm text-muted mt-1">{g.note}</p>}
              {g.evidence.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm font-semibold">Evidence found</p>
                  <ul className="list-disc pl-5 text-sm">{g.evidence.map((e, i) => <li key={i}>{e}</li>)}</ul>
                </div>
              )}
              {g.missing.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm font-semibold">Still missing</p>
                  <ul className="list-disc pl-5 text-sm">{g.missing.map((e, i) => <li key={i}>{e}</li>)}</ul>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
  return (
    <>
      <p role="note" className="card mb-5 border-warn!"><strong>{items.disclaimer}</strong> These gates only count what you have really done in this app.</p>
      <p className="text-sm text-muted mb-4">
        Gates met: {items.counts.gatesMet} of {items.counts.gatesTotal}. Graduation evidence met: {items.counts.graduationMet} of {items.counts.graduationTotal}.
      </p>
      {block('Readiness gates', items.gates)}
      {block('Graduation evidence', items.graduation)}
    </>
  );
}
