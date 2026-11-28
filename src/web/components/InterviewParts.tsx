import { useId, useState, type ReactNode } from 'react';
import { api, type ChoiceResult, type PublicQuestion, type RevealResult, type SelfRating } from '../api.js';
import { areaLabel, bandLabel, canReveal, isChoicePickValid, RESULT_LABEL, SELF_RATING_LABEL } from '../interview.js';
import { Markdown } from './Markdown.js';
import { Badge } from './ui.js';

const LETTERS = 'ABCDEFGH';

export function QuestionHeader({ q, index, total }: { q: PublicQuestion; index?: number; total?: number }) {
  return (
    <header className="mb-3">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {index !== undefined && total !== undefined && <span className="text-muted">Question {index + 1} of {total}</span>}
        <Badge tone="info">{areaLabel(q.area)}</Badge>
        <Badge>{bandLabel(q.band)}</Badge>
        <Badge tone={q.kind === 'choice' ? 'accent' : 'warn'}>{q.kind === 'choice' ? 'Pick an answer' : 'Write your answer'}</Badge>
      </div>
      <p className="mt-2 text-sm" data-testid="competency">
        <span className="font-semibold">What this checks: </span>
        {q.competency}
      </p>
    </header>
  );
}

function toggle(picks: number[], i: number, multi: boolean): number[] {
  if (!multi) return [i];
  return picks.includes(i) ? picks.filter((p) => p !== i) : [...picks, i];
}

/** Choice question. With `deferCheck` (mock interviews) the answer is only collected; the server marks it at the end. */
export function ChoiceQuestion(props: { q: PublicQuestion; deferCheck?: boolean; picks?: number[]; onPicks?: (p: number[]) => void; locked?: boolean; onChecked?: (r: ChoiceResult) => void }) {
  const { q, deferCheck } = props;
  const uid = useId();
  const [localPicks, setLocalPicks] = useState<number[]>([]);
  const picks = props.picks ?? localPicks;
  const setPicks = (p: number[]) => (props.onPicks ? props.onPicks(p) : setLocalPicks(p));
  const [result, setResult] = useState<ChoiceResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const locked = !!result || props.locked;

  async function check() {
    setBusy(true);
    setError(null);
    try {
      const r = await api.checkChoice(q.id, picks);
      setResult(r);
      props.onChecked?.(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not check your answer');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div id={`${uid}-prompt`}>
        <Markdown source={q.prompt} />
      </div>
      <div role={q.multi ? 'group' : 'radiogroup'} aria-labelledby={`${uid}-prompt`} className="space-y-2 mt-3">
        <p className="text-xs text-muted">{q.multi ? 'Select all that apply.' : 'Choose one answer.'}</p>
        {(q.options ?? []).map((opt, i) => {
          const chosen = picks.includes(i);
          const right = !!result && result.correctAnswer.includes(i);
          const wrongPick = !!result && chosen && !right;
          return (
            <div key={i}>
              <label className={`card flex items-start gap-3 cursor-pointer py-2 ${right ? 'border-good!' : wrongPick ? 'border-bad!' : chosen ? 'border-accent!' : ''}`}>
                <input type={q.multi ? 'checkbox' : 'radio'} name={uid} checked={chosen} disabled={locked} onChange={() => setPicks(toggle(picks, i, q.multi === true))} />
                <span>
                  <span className="font-semibold mr-1">{LETTERS[i]}.</span>
                  {opt}
                  {right && <span className="ml-2 text-good font-semibold">Right answer</span>}
                  {wrongPick && <span className="ml-2 text-bad font-semibold">Not right</span>}
                </span>
              </label>
              {result?.optionNotes[String(i)] && <p className="text-sm text-muted ml-9 mt-1">Why not: {result.optionNotes[String(i)]}</p>}
            </div>
          );
        })}
      </div>
      {error && <p role="alert" className="text-bad text-sm mt-2">{error}</p>}
      {!deferCheck && !result && (
        <button className="btn btn-primary mt-3" disabled={busy || !isChoicePickValid(q, picks)} onClick={() => void check()}>
          {busy ? 'Checking...' : 'Check answer'}
        </button>
      )}
      {result && (
        <div role="status" className={`card mt-3 ${result.correct ? 'border-good!' : 'border-bad!'}`}>
          <p className="font-semibold">{result.correct ? 'Correct.' : 'Not correct yet.'}</p>
          <p className="text-sm mt-1">{result.explanation}</p>
        </div>
      )}
    </div>
  );
}

/** Open question: write first, then reveal, then rate yourself. The Reveal button stays off until something is typed. */
export function OpenQuestion(props: { q: PublicQuestion; onRated?: (rating: SelfRating) => void; locked?: boolean }) {
  const { q } = props;
  const [attempt, setAttempt] = useState('');
  const [reveal, setReveal] = useState<RevealResult | null>(null);
  const [ticks, setTicks] = useState<boolean[]>([]);
  const [rated, setRated] = useState<SelfRating | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const id = useId();

  async function doReveal() {
    setBusy(true);
    setError(null);
    try {
      const r = await api.revealOpen(q.id, attempt);
      setReveal(r);
      setTicks(r.keyPoints.map(() => false));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not show the model answer');
    } finally {
      setBusy(false);
    }
  }
  async function rate(r: SelfRating) {
    setBusy(true);
    setError(null);
    try {
      await api.rateOpen(q.id, r);
      setRated(r);
      props.onRated?.(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save your rating');
    } finally {
      setBusy(false);
    }
  }
  const got = ticks.filter(Boolean).length;

  return (
    <div>
      <Markdown source={q.prompt} />
      <label className="block text-sm font-semibold mt-3" htmlFor={`${id}-a`}>Your answer</label>
      <textarea
        id={`${id}-a`}
        className="input w-full mt-1 min-h-32"
        placeholder="Write your answer here first. The model answer unlocks after you type."
        value={attempt}
        disabled={!!reveal || props.locked}
        onChange={(e) => setAttempt(e.target.value)}
      />
      {!reveal && (
        <div className="flex items-center gap-3 mt-2">
          <button className="btn btn-primary" disabled={busy || props.locked || !canReveal(attempt)} onClick={() => void doReveal()}>
            Reveal model answer
          </button>
          {!canReveal(attempt) && <span className="text-sm text-muted">Type your own answer first.</span>}
        </div>
      )}
      {error && <p role="alert" className="text-bad text-sm mt-2">{error}</p>}
      {reveal && (
        <div className="mt-4 space-y-4">
          <section className="card" aria-label="Model answer">
            <h3 className="font-bold mb-1">Model answer</h3>
            <Markdown source={reveal.modelAnswer} />
          </section>
          <section className="card" aria-label="Key points">
            <h3 className="font-bold mb-1">Key points: tick the ones your answer had</h3>
            <ul className="space-y-1">
              {reveal.keyPoints.map((k, i) => (
                <li key={i}>
                  <label className="flex items-start gap-2">
                    <input type="checkbox" checked={ticks[i] ?? false} disabled={!!rated} onChange={() => setTicks(ticks.map((t, j) => (j === i ? !t : t)))} />
                    <span>{k}</span>
                  </label>
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted mt-1">{got} of {reveal.keyPoints.length} ticked</p>
          </section>
          {reveal.commonMistakes.length > 0 && (
            <section className="card" aria-label="Common mistakes">
              <h3 className="font-bold mb-1">Common mistakes and why they fail</h3>
              <ul className="list-disc pl-5 space-y-1">{reveal.commonMistakes.map((m, i) => <li key={i}>{m}</li>)}</ul>
            </section>
          )}
          {reveal.followUps.length > 0 && (
            <section className="card" aria-label="Follow-up questions">
              <h3 className="font-bold mb-1">Follow-up questions to think about</h3>
              <ul className="list-disc pl-5 space-y-1">{reveal.followUps.map((m, i) => <li key={i}>{m}</li>)}</ul>
            </section>
          )}
          {!rated ? (
            <div role="group" aria-label="Rate yourself" className="card">
              <p className="font-semibold mb-2">How did you do? You mark this yourself. The app cannot judge your words.</p>
              <div className="flex flex-wrap gap-2">
                {(['good', 'partial', 'missed'] as const).map((r) => (
                  <button key={r} className="btn" disabled={busy} onClick={() => void rate(r)}>{SELF_RATING_LABEL[r]}</button>
                ))}
              </div>
            </div>
          ) : (
            <p role="status" className="card">
              <Badge tone="info">{RESULT_LABEL[rated === 'good' ? 'self-good' : rated === 'partial' ? 'self-partial' : 'self-missed']}</Badge>{' '}
              Saved. This is your own rating, not a check by the app.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function Section({ title, children, hint }: { title: string; children: ReactNode; hint?: string }) {
  return (
    <section className="card mb-5">
      <h2 className="text-lg font-bold">{title}</h2>
      {hint && <p className="text-sm text-muted mb-2">{hint}</p>}
      {children}
    </section>
  );
}
