import { useEffect, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import type { AttemptRecord, ExerciseDef, Language, RunResult } from '../../shared/schemas.js';
import { api, buildAttemptEvent, classifyRunError, type Health, type RunProblem } from '../api.js';
import { Markdown } from './Markdown.js';
import { Badge } from './ui.js';
import { ResultsPanel } from './ResultsPanel.js';
import { FeedbackCard } from './FeedbackCard.js';
import { feedbackForProblem, feedbackForRun, type Feedback } from '../feedback.js';
import { failedAttempts, isExerciseValidated, solutionUnlocked } from '../progress.js';
import { KIND_BLURB, KIND_ICON, KIND_LABEL } from '../playful.js';
import { useApp } from '../state.js';

interface Props {
  def: ExerciseDef;
  starter: string;
  language: Language;
  health: Health | null;
  attempts: AttemptRecord[];
  onAttempt: () => void;
}

const draftKey = (id: string, l: Language) => `academy.draft.${id}.${l}`;

export function PracticePanel({ def, starter, language, health, attempts, onAttempt }: Props) {
  const { theme } = useApp();
  const [code, setCode] = useState(() => {
    try {
      return localStorage.getItem(draftKey(def.id, language)) ?? starter;
    } catch {
      return starter;
    }
  });
  const [result, setResult] = useState<RunResult | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [running, setRunning] = useState(false);
  const [problem, setProblem] = useState<RunProblem | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [solution, setSolution] = useState<string | null>(null);
  const [confirmReveal, setConfirmReveal] = useState(false);
  const [solutionErr, setSolutionErr] = useState<string | null>(null);
  const runLock = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(draftKey(def.id, language), code);
    } catch {
      /* ignore */
    }
  }, [code, def.id, language]);

  const failed = failedAttempts(attempts, def.id, language);
  const validated = isExerciseValidated(attempts, def.id, language);
  const execDown = health !== null && !health.executionAvailable;
  const runDisabled = running || execDown || problem?.kind === 'unavailable';

  async function run() {
    if (runLock.current) return;
    runLock.current = true;
    setRunning(true);
    setProblem(null);
    setWarning(null);
    try {
      const r = await api.run({ exerciseId: def.id, language, code });
      // Feedback is computed from the real result and the attempts that existed BEFORE this run.
      setFeedback(
        feedbackForRun({
          result: r,
          kind: def.kind,
          hintsUsed,
          hintsAvailable: def.hints.length,
          prior: attempts.filter((a) => a.exerciseId === def.id && a.language === language),
        }),
      );
      setResult(r);
      try {
        await api.event(buildAttemptEvent(def.id, language, r, hintsUsed));
      } catch (e) {
        setWarning(`The run finished, but recording the attempt failed: ${e instanceof Error ? e.message : 'unknown error'}. It will not count toward progress.`);
      }
      onAttempt();
    } catch (e) {
      setProblem(classifyRunError(e));
    } finally {
      runLock.current = false;
      setRunning(false);
    }
  }

  async function reveal() {
    setSolutionErr(null);
    try {
      const s = await api.solution(def.id, language);
      setSolution(s.solution);
      setConfirmReveal(false);
      onAttempt();
    } catch (e) {
      setSolutionErr(e instanceof Error ? e.message : 'Could not load the solution');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <h3 className="text-lg font-bold">{def.title}</h3>
        <Badge tone="info">{KIND_ICON[def.kind]} {KIND_LABEL[def.kind]}</Badge>
        {validated ? <Badge tone="good">validated</Badge> : <Badge>not validated</Badge>}
        <span className="text-xs text-muted ml-auto">file: {def.learnerFile[language] ?? 'n/a'} - {language.toUpperCase()}</span>
        <p className="text-sm text-muted w-full">{KIND_BLURB[def.kind]} Hints are free.</p>
      </div>
      <div className="card">
        <Markdown source={def.instructions} />
      </div>

      <div className="border border-line rounded-xl overflow-hidden" aria-label={`${language === 'ts' ? 'TypeScript' : 'JavaScript'} code editor`}>
        <CodeMirror
          value={code}
          height="360px"
          theme={theme}
          extensions={[javascript({ typescript: language === 'ts' })]}
          onChange={setCode}
          basicSetup={{ foldGutter: false }}
        />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button className="btn btn-primary" onClick={run} disabled={runDisabled} aria-describedby={execDown ? 'exec-reason' : undefined}>
          {running ? 'Running...' : 'Run'}
        </button>
        <button
          className="btn"
          disabled={running}
          onClick={() => {
            setCode(starter);
            setResult(null);
            setProblem(null);
            setFeedback(null);
          }}
        >
          Reset to starter
        </button>
        <button className="btn" disabled={hintsUsed >= def.hints.length} onClick={() => setHintsUsed((h) => h + 1)}>
          {def.hints.length === 0 ? 'No hints' : `Show hint (${hintsUsed}/${def.hints.length})`}
        </button>
        <span className="text-xs text-muted" aria-live="polite">{hintsUsed} hint{hintsUsed === 1 ? '' : 's'} used - recorded with your attempt</span>
      </div>

      {execDown && (
        <p id="exec-reason" role="alert" className="text-sm bg-warnsoft text-warn rounded-md p-3">
          Run is disabled: code execution is unavailable{health?.reason ? ` - ${health.reason}` : ''}.
        </p>
      )}
      {problem && (
        <p role="alert" className="text-sm bg-badsoft text-bad rounded-md p-3">
          {problem.message}
        </p>
      )}
      {warning && <p role="alert" className="text-sm bg-warnsoft text-warn rounded-md p-3">{warning}</p>}

      {hintsUsed > 0 && (
        <ol className="card space-y-2 list-decimal pl-8" aria-label="Hints">
          {def.hints.slice(0, hintsUsed).map((h, i) => (
            <li key={i} className="text-sm"><Markdown source={h} /></li>
          ))}
        </ol>
      )}

      {problem && <FeedbackCard feedback={feedbackForProblem(problem)} />}
      {result && <ResultsPanel result={result} feedback={feedback ?? undefined} />}

      <div className="card">
        <h4 className="font-semibold mb-1">Solution</h4>
        {solution !== null ? (
          <pre className="text-sm bg-surface2 rounded-md p-3 overflow-x-auto" tabIndex={0}>{solution}</pre>
        ) : solutionUnlocked(failed) ? (
          <>
            <p className="text-sm text-muted mb-2">You have {failed} unvalidated attempts. Revealing the solution is recorded in your history.</p>
            <button className="btn" onClick={reveal}>Reveal solution</button>
          </>
        ) : confirmReveal ? (
          <div role="alertdialog" aria-label="Confirm reveal solution">
            <p className="text-sm mb-2">Revealing the solution before trying properly is recorded and may reduce what this exercise proves. Reveal anyway?</p>
            <div className="flex gap-2">
              <button className="btn btn-danger" onClick={reveal}>Yes, reveal</button>
              <button className="btn" onClick={() => setConfirmReveal(false)}>Cancel</button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted mb-2">Unlocks after 2 unvalidated attempts ({failed}/2), or reveal early with confirmation.</p>
            <button className="btn" onClick={() => setConfirmReveal(true)}>Reveal early...</button>
          </>
        )}
        {solutionErr && <p role="alert" className="text-sm text-bad mt-2">{solutionErr}</p>}
      </div>
    </div>
  );
}
