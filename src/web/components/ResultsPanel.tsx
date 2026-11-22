import type { RunResult } from '../../shared/schemas.js';
import { Badge, OutcomeBadge } from './ui.js';
import { outcomeOf } from '../progress.js';
import type { Feedback } from '../feedback.js';
import { FeedbackCard } from './FeedbackCard.js';

export function ResultsPanel({ result, feedback }: { result: RunResult; feedback?: Feedback }) {
  const outcome = outcomeOf(result);
  const missed = result.mutantsCaught.filter((m) => !m.caught);
  return (
    <section className="card space-y-4" aria-label="Run results" aria-live="polite">
      <div className="flex items-center gap-3 flex-wrap">
        <h3 className="font-bold">Result</h3>
        <OutcomeBadge outcome={outcome} />
        <span className="text-sm text-muted">
          run status: <b>{result.status}</b> - exit code {result.exitCode ?? 'none'} - {result.durationMs} ms
        </span>
      </div>
      {feedback && <FeedbackCard feedback={feedback} />}
      {outcome === 'passed' && (
        <p className="text-sm bg-warnsoft text-warn rounded-md p-3">
          Your tests ran and passed, but this is not yet <b>validated</b>. Validation also requires that your test fails against
          every broken version of the app and passes the hidden checks.
        </p>
      )}
      {outcome === 'validated' && (
        <p className="text-sm bg-goodsoft text-good rounded-md p-3">
          Validated: passed, caught every broken version of the app, and passed hidden validation.
        </p>
      )}

      {result.typeErrors.length > 0 && (
        <div>
          <h4 className="font-semibold text-sm mb-1">TypeScript errors ({result.typeErrors.length})</h4>
          <pre className="text-xs bg-badsoft text-bad rounded-md p-3 overflow-x-auto whitespace-pre-wrap">{result.typeErrors.join('\n')}</pre>
        </div>
      )}

      <div>
        <h4 className="font-semibold text-sm mb-1">Tests ({result.tests.length})</h4>
        {result.tests.length === 0 ? (
          <p className="text-sm text-muted">No individual test outcomes were reported.</p>
        ) : (
          <ul className="space-y-1.5">
            {result.tests.map((t, i) => (
              <li key={i} className="text-sm">
                <div className="flex items-center gap-2">
                  <Badge tone={t.status === 'passed' ? 'good' : t.status === 'skipped' ? 'neutral' : 'bad'}>{t.status}</Badge>
                  <span>{t.title}</span>
                  <span className="text-muted ml-auto">{Math.round(t.durationMs)} ms</span>
                </div>
                {t.error && <pre className="text-xs bg-surface2 rounded-md p-2 mt-1 overflow-x-auto whitespace-pre-wrap">{t.error}</pre>}
              </li>
            ))}
          </ul>
        )}
      </div>

      {result.mutantsCaught.length > 0 && (
        <div>
          <h4 className="font-semibold text-sm mb-1">Broken-app checks (mutants)</h4>
          <ul className="space-y-1">
            {result.mutantsCaught.map((m) => (
              <li key={m.mutant} className="text-sm flex items-center gap-2">
                <Badge tone={m.caught ? 'good' : 'bad'}>{m.caught ? 'caught' : 'missed'}</Badge>
                <code>{m.mutant}</code>
              </li>
            ))}
          </ul>
          {missed.length > 0 && (
            <p className="text-sm mt-2 bg-badsoft text-bad rounded-md p-3">
              Your test still passes against a broken app, so it is not checking enough. Missed: {missed.map((m) => m.mutant).join(', ')}.
              Add an assertion that would fail when that behaviour breaks.
            </p>
          )}
        </div>
      )}

      {result.screenshotBase64 && (
        <div>
          <h4 className="font-semibold text-sm mb-1">Screenshot</h4>
          <img
            alt="Screenshot captured during the run"
            className="border border-line rounded-md max-w-full"
            src={`data:image/png;base64,${result.screenshotBase64}`}
          />
        </div>
      )}

      {(result.stdout || result.stderr) && (
        <div className="space-y-2">
          {result.stdout && (
            <details>
              <summary className="cursor-pointer text-sm font-semibold">stdout</summary>
              <pre className="text-xs bg-surface2 rounded-md p-3 overflow-x-auto whitespace-pre-wrap">{result.stdout}</pre>
            </details>
          )}
          {result.stderr && (
            <details open={result.status === 'error'}>
              <summary className="cursor-pointer text-sm font-semibold">stderr</summary>
              <pre className="text-xs bg-surface2 rounded-md p-3 overflow-x-auto whitespace-pre-wrap">{result.stderr}</pre>
            </details>
          )}
          {result.truncated && <p className="text-xs text-muted">Output was truncated.</p>}
        </div>
      )}
    </section>
  );
}
