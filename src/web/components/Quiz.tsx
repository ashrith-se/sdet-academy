import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import type { QuizCheckResult, QuizPublic } from '../../shared/schemas.js';
import { api, ApiError } from '../api.js';
import { questionFeedback, quizResultCard, togglePick, type PublicQuestion, type QuestionResult } from '../quiz.js';
import { useApp, useAsync } from '../state.js';
import { Markdown } from './Markdown.js';
import { Badge, ErrorBox, Loading, ProgressBar } from './ui.js';

const LETTERS = 'ABCDEFGH';

/** One question: pick, press Check, get instant feedback with the explanation. Used by the quiz and by inline checkpoints. */
export function QuestionCard({
  question,
  onCheck,
  footer,
}: {
  question: PublicQuestion;
  onCheck: (picks: number[]) => Promise<QuestionResult>;
  /** rendered after feedback appears (e.g. a Next button) */
  footer?: (state: { correct: boolean }) => ReactNode;
}) {
  const uid = useId();
  const [picks, setPicks] = useState<number[]>([]);
  const [result, setResult] = useState<QuestionResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (result) feedbackRef.current?.focus();
  }, [result]);

  async function check() {
    if (busy || picks.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      setResult(await onCheck(picks));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not check your answer');
    } finally {
      setBusy(false);
    }
  }

  const fb = result ? questionFeedback(question, picks, result) : null;
  const inputType = question.type === 'single' ? 'radio' : 'checkbox';

  return (
    <div>
      <div id={`${uid}-prompt`}>
        <Markdown source={question.prompt} />
      </div>
      <div role={question.type === 'single' ? 'radiogroup' : 'group'} aria-labelledby={`${uid}-prompt`} className="space-y-2 mt-3">
        <p className="text-xs text-muted">{question.type === 'single' ? 'Choose one answer.' : 'Select all that apply.'}</p>
        {question.options.map((opt, i) => {
          const chosen = picks.includes(i);
          const isRight = !!result && result.correctAnswer.includes(i);
          const isWrongPick = !!result && chosen && !isRight;
          return (
            <label
              key={i}
              className={`quiz-option ${chosen ? 'is-chosen' : ''} ${isRight ? 'is-right' : ''} ${isWrongPick ? 'is-wrong' : ''}`}
            >
              <input
                type={inputType}
                name={`${uid}-q`}
                checked={chosen}
                disabled={!!result || busy}
                onChange={() => setPicks((p) => togglePick(question.type, p, i))}
              />
              <span className="font-semibold mr-1">{LETTERS[i]}.</span>
              <span className="flex-1">{opt}</span>
              {isRight && <Badge tone="good">{chosen ? 'correct' : 'correct answer'}</Badge>}
              {isWrongPick && <Badge tone="bad">your choice</Badge>}
            </label>
          );
        })}
      </div>

      {!result && (
        <div className="mt-3 flex items-center gap-3">
          <button className="btn btn-primary" onClick={check} disabled={picks.length === 0 || busy}>
            {busy ? 'Checking...' : 'Check'}
          </button>
          {error && <span role="alert" className="text-sm text-bad">{error}</span>}
        </div>
      )}

      {fb && (
        <div
          ref={feedbackRef}
          tabIndex={-1}
          role="status"
          className={`coach ${fb.correct ? 'coach-success quiz-pop' : 'coach-teach'} mt-3`}
          aria-label="Answer feedback"
        >
          <p className="coach-headline">{fb.headline}</p>
          {!fb.correct && (
            <p className="text-sm">
              Correct answer: <b>{fb.correctAnswer.map((i) => `${LETTERS[i]}. ${question.options[i] ?? ''}`).join('  |  ')}</b>
              {fb.missed.length > 0 && fb.extra.length === 0 && question.type === 'multi' ? ' (you were missing part of it)' : ''}
            </p>
          )}
          <div className="text-sm">
            <Markdown source={fb.explanation} />
          </div>
          {fb.notes.map((n) => (
            <p key={n.index} className="text-sm">
              <b>About your choice ({LETTERS[n.index]}):</b> {n.text}
            </p>
          ))}
          {footer && <div className="mt-2">{footer({ correct: fb.correct })}</div>}
        </div>
      )}
    </div>
  );
}

/** Full quiz: one question at a time, final result card. Finishing records evidence (final: true). */
export function QuizPanel({ quizId }: { quizId: string }) {
  const { refreshEngagement } = useApp();
  const quiz = useAsync(() => api.quiz(quizId), [quizId]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [final, setFinal] = useState<QuizCheckResult | null>(null);
  const [showFinal, setShowFinal] = useState(false);
  const [round, setRound] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  if (quiz.error) return <ErrorBox error={quiz.error} onRetry={quiz.reload} />;
  if (!quiz.data) return <Loading label="Loading quiz" />;
  const q: QuizPublic = quiz.data;
  const total = q.questions.length;
  const question = q.questions[idx]!;
  const last = idx === total - 1;

  async function check(picks: number[]): Promise<QuestionResult> {
    const next = { ...answers, [question.id]: picks };
    setAnswers(next);
    // Earlier questions are only re-sent on the last call so the score covers every question and evidence is recorded.
    const res = await api.checkQuiz(q.id, last ? next : { [question.id]: picks }, last);
    if (last) {
      setFinal(res);
      void refreshEngagement();
    }
    const mine = res.results.find((r) => r.questionId === question.id);
    if (!mine) throw new Error('The server did not return a result for this question');
    return mine;
  }

  function restart() {
    setIdx(0);
    setAnswers({});
    setFinal(null);
    setShowFinal(false);
    setRound((r) => r + 1);
    setTimeout(() => headingRef.current?.focus(), 0);
  }

  if (showFinal && final) {
    const correct = final.results.filter((r) => r.correct).length;
    const card = quizResultCard(final.scorePct, correct, final.total);
    return (
      <section className="card space-y-3" aria-label="Quiz result">
        <h3 ref={headingRef} tabIndex={-1} className="text-lg font-bold">{card.headline}</h3>
        <ProgressBar pct={final.scorePct} label="Quiz score" />
        <p>{card.meaning}</p>
        <p><b>Next:</b> {card.nextStep}</p>
        <p className="text-sm text-muted">{card.caveat}</p>
        <ul className="space-y-1">
          {q.questions.map((qq, n) => {
            const r = final.results.find((x) => x.questionId === qq.id);
            return (
              <li key={qq.id}>
                <details open={!r?.correct}>
                  <summary className="cursor-pointer text-sm">
                    Question {n + 1}: {r?.correct ? <Badge tone="good">correct</Badge> : <Badge tone="warn">review</Badge>}
                  </summary>
                  <div className="text-sm mt-1 pl-4 space-y-1">
                    <Markdown source={qq.prompt} />
                    <p>
                      <b>Your answer:</b>{' '}
                      {(answers[qq.id] ?? []).length ? (answers[qq.id] ?? []).map((i) => `${LETTERS[i]}. ${qq.options[i] ?? ''}`).join('  |  ') : 'not answered'}
                    </p>
                    {r && (
                      <p>
                        <b>Correct answer:</b> {r.correctAnswer.map((i) => `${LETTERS[i]}. ${qq.options[i] ?? ''}`).join('  |  ')}
                      </p>
                    )}
                    {r && <Markdown source={r.explanation} />}
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
        <button className="btn" onClick={restart}>Try the quiz again</button>
      </section>
    );
  }

  return (
    <section className="card space-y-3" aria-label={`Quiz: ${q.title}`}>
      <div className="flex items-center gap-3">
        <h3 ref={headingRef} tabIndex={-1} className="font-bold">{q.title}</h3>
        <span className="text-sm text-muted ml-auto">Question {idx + 1} of {total}</span>
      </div>
      <ProgressBar pct={Math.round((idx / total) * 100)} label="Quiz progress" />
      <QuestionCard
        key={`${round}-${question.id}`}
        question={question}
        onCheck={check}
        footer={() =>
          last ? (
            <button className="btn btn-primary" onClick={() => setShowFinal(true)} disabled={!final}>See your result</button>
          ) : (
            <button className="btn btn-primary" onClick={() => setIdx((i) => i + 1)}>Next question</button>
          )
        }
      />
    </section>
  );
}

const quizCache = new Map<string, Promise<QuizPublic>>();
function loadQuiz(id: string): Promise<QuizPublic> {
  let p = quizCache.get(id);
  if (!p) {
    p = api.quiz(id);
    quizCache.set(id, p);
    p.catch(() => quizCache.delete(id));
  }
  return p;
}

/** Inline single-question checkpoint ({{check:<quizId>:<questionId>}}). Never records quiz evidence (final: false). */
export function CheckpointCard({ quizId, questionId }: { quizId: string; questionId: string }) {
  const [state, setState] = useState<{ quiz?: QuizPublic; error?: Error }>({});
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    setState({});
    loadQuiz(quizId).then(
      (quiz) => live && setState({ quiz }),
      (error: Error) => live && setState({ error }),
    );
    return () => {
      live = false;
    };
  }, [quizId, tick]);

  const notice = (msg: string) => (
    <aside role="note" className="callout callout-mistake" aria-label="Missing checkpoint">
      <p><span className="callout-label">Missing checkpoint</span> {msg}</p>
    </aside>
  );
  if (state.error) {
    const missing = state.error instanceof ApiError && state.error.status === 404;
    if (missing) return notice(`The quiz "${quizId}" does not exist, so this checkpoint cannot be shown.`);
    return <ErrorBox error={state.error} onRetry={() => setTick((t) => t + 1)} />;
  }
  if (!state.quiz) return <Loading label="Loading checkpoint" />;
  const question = state.quiz.questions.find((x) => x.id === questionId);
  if (!question) return notice(`The question "${questionId}" does not exist in quiz "${quizId}".`);

  return (
    <section className="card my-4 space-y-2" aria-label="Checkpoint">
      <div className="flex items-center gap-2">
        <Badge tone="info">checkpoint</Badge>
        <span className="text-xs text-muted">Quick check, not scored: it does not count as quiz evidence.</span>
      </div>
      <QuestionCard
        question={question}
        onCheck={async (picks) => {
          const res = await api.checkQuiz(quizId, { [questionId]: picks }, false);
          const mine = res.results.find((r) => r.questionId === questionId);
          if (!mine) throw new Error('The server did not return a result for this question');
          return mine;
        }}
      />
    </section>
  );
}
