import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, type MockComplete, type MockListItem, type MockRun, type SelfRating } from '../api.js';
import { useApp, useAsync } from '../state.js';
import { Badge, Empty, ErrorBox, Loading, PageHeader } from '../components/ui.js';
import { ChoiceQuestion, OpenQuestion, QuestionHeader, Section } from '../components/InterviewParts.js';
import { bandLabel, canShowKeyPoints, formatClock, roundGate, secondsLeft } from '../interview.js';

export function MockPage() {
  const { id = '' } = useParams();
  const mocks = useAsync(api.mocks, []);
  const [run, setRun] = useState<MockRun | null>(null);
  const [result, setResult] = useState<MockComplete | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [busy, setBusy] = useState(false);

  if (mocks.error) return <ErrorBox error={mocks.error} onRetry={mocks.reload} />;
  if (!mocks.data) return <Loading />;
  const mock = mocks.data.mocks.find((m) => m.id === id);
  if (!mock) {
    return (
      <>
        <PageHeader title="Mock interview" />
        <Empty title="Mock interview not found"><Link className="underline" to="/interview?tab=mocks">Back to mock interviews</Link></Empty>
      </>
    );
  }
  if (result) return <Summary mock={mock} result={result} />;
  if (run) return <Running run={run} onDone={setResult} />;
  return (
    <>
      <PageHeader title={mock.title} subtitle={`${bandLabel(mock.band)} - ${mock.minutes} minutes`} />
      <Section title="Before you start">
        <ul className="list-disc pl-5 space-y-1">
          <li>You get {mock.questionCount} questions, one coding or debug round and one spoken explanation.</li>
          <li>A timer counts down from {mock.minutes} minutes. When it ends, the mock finishes.</li>
          <li>Pick-an-answer questions are marked when you finish. Open questions and the spoken part are marked by you.</li>
          <li>Do not look up answers. This is practice to find your gaps.</li>
        </ul>
        {error && <div className="mt-3"><ErrorBox error={error} /></div>}
        <button
          className="btn btn-primary mt-4"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            api.startMock(mock.id).then(setRun, (e: unknown) => setError(e instanceof Error ? e : new Error(String(e)))).finally(() => setBusy(false));
          }}
        >
          Start the timer
        </button>
        <Link className="btn ml-2" to="/interview?tab=mocks">Back</Link>
      </Section>
    </>
  );
}

function Running({ run, onDone }: { run: MockRun; onDone: (r: MockComplete) => void }) {
  const { lessons, progress } = useApp();
  const [now, setNow] = useState(Date.now());
  const [picks, setPicks] = useState<Record<string, number[]>>({});
  const [ratings, setRatings] = useState<Record<string, SelfRating>>({});
  const [opened, setOpened] = useState(false);
  const [marked, setMarked] = useState(false);
  const [talk, setTalk] = useState('');
  const [ticks, setTicks] = useState<boolean[]>(run.verbal.keyPoints.map(() => false));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const finished = useRef(false);

  const left = secondsLeft(run.startedAt, run.deadlineSec, now);
  const round = lessons.data?.find((l) => l.id === run.roundLessonId);
  const gate = roundGate({ opened, exerciseIds: round?.exerciseIds ?? [], attempts: progress.data?.attempts ?? [], startedAt: run.startedAt });

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  // Re-read attempts while the learner works in the round lesson (other tab).
  useEffect(() => {
    const t = setInterval(() => progress.reload(), 5000);
    const onFocus = () => progress.reload();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(t);
      window.removeEventListener('focus', onFocus);
    };
  }, [progress.reload]);

  const finish = useCallback(
    async (timedOut: boolean) => {
      if (finished.current) return;
      finished.current = true;
      setSubmitting(true);
      try {
        const answers = [
          ...Object.entries(picks).filter(([, p]) => p.length > 0).map(([questionId, answer]) => ({ questionId, answer })),
          ...Object.entries(ratings).map(([questionId, rating]) => ({ questionId, rating })),
        ];
        const durationSec = Math.min(run.deadlineSec, Math.max(0, Math.round((Date.now() - Date.parse(run.startedAt)) / 1000)));
        onDone(
          await api.completeMock(run.mockId, {
            durationSec,
            timedOut,
            answers,
            roundAttempted: marked,
            verbalChecked: canShowKeyPoints(talk) ? ticks.filter(Boolean).length : 0,
          }),
        );
      } catch (e) {
        finished.current = false;
        setError(e instanceof Error ? e : new Error(String(e)));
      } finally {
        setSubmitting(false);
      }
    },
    [picks, ratings, marked, talk, ticks, run, onDone],
  );
  useEffect(() => {
    if (left === 0) void finish(true);
  }, [left, finish]);

  const low = left <= 60;
  return (
    <>
      <PageHeader
        title={run.title}
        subtitle={`${bandLabel(run.band)}`}
        right={
          <div role="timer" aria-label="Time left" className={`card text-center ${low ? 'border-bad!' : ''}`}>
            <p className="text-xs text-muted">Time left</p>
            <p className={`text-3xl font-bold tabular-nums ${low ? 'text-bad' : ''}`}>{formatClock(left)}</p>
          </div>
        }
      />
      <Section title="Part 1: Questions" hint="Pick-an-answer questions are marked when you finish. For open questions, type first, then reveal and rate yourself.">
        {run.questions.length === 0 ? (
          <Empty title="No questions yet">There are no questions for this mock yet.</Empty>
        ) : (
          <ol className="space-y-6">
            {run.questions.map((q, i) => (
              <li key={q.id} className="border-t border-line pt-4 first:border-t-0 first:pt-0">
                <QuestionHeader q={q} index={i} total={run.questions.length} />
                {q.kind === 'choice' ? (
                  <ChoiceQuestion q={q} deferCheck picks={picks[q.id] ?? []} onPicks={(p) => setPicks({ ...picks, [q.id]: p })} />
                ) : (
                  <OpenQuestion q={q} onRated={(r) => setRatings({ ...ratings, [q.id]: r })} />
                )}
              </li>
            ))}
          </ol>
        )}
      </Section>

      <Section title="Part 2: Coding or debug round" hint="Open the round lesson in a new tab. Run your code there. Then come back and mark it.">
        <p>
          Round: <strong>{round?.title ?? run.roundLessonId}</strong>
        </p>
        <div className="flex flex-wrap items-center gap-3 mt-2">
          <a className="btn" href={`/lesson/${run.roundLessonId}`} target="_blank" rel="noopener noreferrer" onClick={() => setOpened(true)}>
            Open the round lesson
          </a>
          <button className="btn" disabled={!gate.enabled || marked} onClick={() => setMarked(true)}>
            {marked ? 'Marked as attempted' : 'Mark attempted'}
          </button>
          <span className="text-sm text-muted" aria-live="polite">{marked ? 'Saved for this mock.' : gate.reason}</span>
        </div>
        <p className="text-sm text-muted mt-2">The server checks that you really ran code in this round after the mock started.</p>
      </Section>

      <Section title="Part 3: Explain it out loud" hint="Say your answer out loud, then write the main points here. The app cannot judge speech, so you check yourself.">
        <p className="font-semibold">{run.verbal.prompt}</p>
        <label className="block text-sm font-semibold mt-3" htmlFor="verbal">Your explanation</label>
        <textarea id="verbal" className="input w-full mt-1 min-h-28" value={talk} onChange={(e) => setTalk(e.target.value)} placeholder="Write what you would say." />
        {canShowKeyPoints(talk) ? (
          <fieldset className="mt-3">
            <legend className="font-semibold">Tick the key points your explanation had</legend>
            <ul className="space-y-1 mt-1">
              {run.verbal.keyPoints.map((k, i) => (
                <li key={i}>
                  <label className="flex items-start gap-2">
                    <input type="checkbox" checked={ticks[i] ?? false} onChange={() => setTicks(ticks.map((t, j) => (j === i ? !t : t)))} />
                    <span>{k}</span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
        ) : (
          <p className="text-sm text-muted mt-2">Write your explanation first. The key points appear after you write at least a few words.</p>
        )}
      </Section>

      {error && <ErrorBox error={error} />}
      <button className="btn btn-primary" disabled={submitting} onClick={() => void finish(false)}>
        {submitting ? 'Saving...' : 'Finish the mock'}
      </button>
    </>
  );
}

function Summary({ mock, result }: { mock: MockListItem; result: MockComplete }) {
  const mins = Math.floor(result.durationSec / 60);
  return (
    <>
      <PageHeader title={`${mock.title}: summary`} subtitle={result.timedOut ? 'Time ran out.' : 'You finished in time.'} />
      <Section title="What the evidence says">
        <ul className="space-y-1">
          <li>Time used: {mins} min {result.durationSec % 60} s</li>
          <li>Questions answered: {result.questions.answered} of {result.questions.total}. Right or self-rated "got it": {result.questions.correct}.</li>
          <li>Coding round: {result.roundAttempted ? 'attempted (checked by the app)' : 'not attempted'}</li>
          <li>Spoken part: {result.verbal.pointsChecked} of {result.verbal.pointsTotal} key points ticked (self-checked)</li>
        </ul>
        <p className="text-sm text-muted mt-2">{result.selfRatedNote} A mock is practice, not a prediction of a real interview.</p>
      </Section>
      <Section title="Answers and explanations">
        <ul className="space-y-3">
          {result.results.map((r, i) => (
            <li key={r.questionId} className="border-t border-line pt-2 first:border-t-0 first:pt-0">
              <span className="font-semibold">Question {i + 1}: </span>
              {r.kind === 'choice' ? (
                r.correct === undefined ? <Badge tone="warn">not answered</Badge> : r.correct ? <Badge tone="good">correct</Badge> : <Badge tone="bad">not correct</Badge>
              ) : r.selfRating ? (
                <Badge tone="info">self-rated: {r.selfRating}</Badge>
              ) : (
                <Badge tone="warn">not answered</Badge>
              )}
              <p className="text-sm mt-1">{r.explanation}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Link className="btn btn-primary" to="/interview?tab=mocks">Back to mock interviews</Link>{' '}
      <Link className="btn" to="/interview?tab=readiness">See readiness</Link>
    </>
  );
}
