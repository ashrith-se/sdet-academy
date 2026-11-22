import type { ExerciseDef, RunResult } from '../shared/schemas.js';
import { celebrationXp } from './playful.js';
import type { RunProblem } from './api.js';

/**
 * Encouraging feedback derived ONLY from a real RunResult. It is a coaching layer shown above the real output; it never
 * replaces or hides tests, stdout, stderr, type errors or screenshots, and it never claims more than the result proves.
 */
export type FeedbackTone = 'success' | 'teach' | 'error' | 'info';
export interface Feedback {
  tone: FeedbackTone;
  headline: string;
  lines: string[]; // 1-3 short sentences
  nextStep: string;
  /** XP earned by this run (first validated run of an exercise only), for the celebration. */
  xpGain?: number;
}

type ResultLike = Pick<RunResult, 'status' | 'validated' | 'tests' | 'typeErrors' | 'mutantsCaught' | 'stderr'>;
export interface FeedbackInput {
  result: ResultLike;
  kind: ExerciseDef['kind'];
  hintsUsed: number;
  hintsAvailable: number;
  /** earlier attempts at this exercise and language, NOT including this run */
  prior: { validated: boolean }[];
}

/** First useful line of an error blob, trimmed. */
export function firstLine(text: string | undefined, max = 220): string {
  const line = (text ?? '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l && !/^at\s/.test(l));
  if (!line) return '';
  return line.length > max ? `${line.slice(0, max - 3)}...` : line;
}

/** For load/compile failures, prefer the line that names the error. */
export function errorHeadline(stderr: string): string {
  const lines = stderr.split(/\r?\n/).map((l) => l.trim());
  const named = lines.find((l) => /(SyntaxError|ReferenceError|TypeError|RangeError|Cannot find module|ERR_MODULE_NOT_FOUND|Unexpected token|is not defined)/.test(l));
  return firstLine(named ?? stderr);
}

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

export function feedbackForRun(input: FeedbackInput): Feedback {
  const { result, kind, hintsUsed, hintsAvailable, prior } = input;
  const failedBefore = prior.filter((p) => !p.validated).length;
  const hadValidated = prior.some((p) => p.validated);
  const hintsLeft = hintsAvailable - hintsUsed;

  // A gentle nudge toward a hint after every third unvalidated attempt, never on every run.
  const failedSoFar = failedBefore + 1;
  const hintNudge = (lines: string[]): string[] =>
    hintsLeft > 0 && failedSoFar >= 3 && failedSoFar % 3 === 0
      ? [...lines, 'You have tried this a few times. The next hint is there if you want it; using one is fine and is recorded honestly.']
      : lines;

  if (result.status === 'timeout') {
    return {
      tone: 'error',
      headline: 'Your code ran too long, so it was stopped.',
      lines: hintNudge(['That usually means a loop that never ends, or something waiting for a result that never arrives.']),
      nextStep: 'Look for a loop whose condition never changes, or a missing await/return, then run again.',
    };
  }

  if (result.status === 'error') {
    const what = errorHeadline(result.stderr);
    return {
      tone: 'error',
      headline: 'Your code could not run yet. That is a clue, not a failure.',
      lines: hintNudge([
        what ? `The first thing it reported: ${what}` : 'The runner stopped before any test could run; the details are in the output below.',
        'Errors like this tell us exactly where to look, usually a typo, a missing bracket or a wrong name.',
      ]),
      nextStep: 'Read the error text below, fix the first problem it names, and run again.',
    };
  }

  if (result.validated) {
    const caught = result.mutantsCaught.filter((m) => m.caught).length;
    const bounce = failedBefore > 0 && !hadValidated;
    const proved: Record<ExerciseDef['kind'], string> = {
      guided: 'You just proved your code does what the exercise asked, on real behaviour.',
      debug: 'You found the bug and fixed it, and the hidden checks agree.',
      challenge: 'You solved it on your own, and it passes checks you could not see.',
    };
    const lines = [proved[kind]];
    if (caught > 0) lines.push(`Your test also caught ${plural(caught, 'planted bug')} in the broken versions of the app, which is what makes it trustworthy.`);
    if (hintsUsed === 0 && !hadValidated) lines.push('No hints used: that is the hint-free bonus.');
    const xpGain = celebrationXp(kind, hintsUsed, hadValidated);
    return {
      tone: 'success',
      ...(xpGain > 0 ? { xpGain } : {}),
      headline: bounce ? 'You fixed it. That is exactly how debugging works.' : 'Validated! Nicely done.',
      lines: lines.slice(0, 3),
      nextStep: bounce
        ? 'Remember what changed between your failing run and this one: that skill is what you just earned.'
        : 'Move on to the next exercise, or take the quiz to lock in the ideas.',
    };
  }

  if (result.typeErrors.length > 0) {
    return {
      tone: 'teach',
      headline: result.status === 'passed' ? 'It runs, but TypeScript spotted a problem.' : 'TypeScript spotted a problem.',
      lines: hintNudge([
        `First type error: ${firstLine(result.typeErrors[0])}`,
        'Type errors are the compiler catching a bug before your code ever runs, which is exactly what it is for.',
      ]),
      nextStep: 'Fix the type errors listed below (the file and line are shown), then run again. A run with type errors is never validated.',
    };
  }

  if (result.status === 'passed') {
    const missed = result.mutantsCaught.filter((m) => !m.caught);
    if (missed.length > 0) {
      return {
        tone: 'teach',
        headline: 'This is a great teaching moment: passing is not the same as proving.',
        lines: hintNudge([
          'Your check passes on the healthy app, but it would also pass on a broken one. Missed: ' + missed.map((m) => m.mutant).join(', ') + '.',
          'A good test fails when the behaviour breaks. Make it stricter.',
        ]),
        nextStep: 'Add an assertion that would fail if that behaviour were wrong (an exact message, a count, a status), then run again.',
      };
    }
    return {
      tone: 'teach',
      headline: 'Your tests pass, but the exercise is not validated yet.',
      lines: hintNudge(['Validation also runs hidden checks against your code, and at least one of them did not pass.']),
      nextStep: 'Re-read the instructions for what "done" looks like, then check edge cases such as empty input or unusual values.',
    };
  }

  // failed
  const firstFail = result.tests.find((t) => t.status === 'failed' || t.status === 'timedOut' || t.status === 'interrupted');
  if (firstFail) {
    const msg = firstLine(firstFail.error);
    return {
      tone: 'teach',
      headline: 'Not quite yet, and this error tells us exactly where to look.',
      lines: hintNudge([
        `First failing test: "${firstFail.title}".`,
        ...(msg ? [`It says: ${msg}`] : []),
      ]),
      nextStep: 'Read that message below, change one thing, and run again. Small steps beat big rewrites.',
    };
  }
  return {
    tone: 'teach',
    headline: 'Not quite yet.',
    lines: hintNudge(['The run did not pass, but no individual test result was reported. The raw output below has the details.']),
    nextStep: 'Check the output below for the first problem and fix just that.',
  };
}

/** Feedback for a run that never produced a result (network, busy, unavailable). Honest, not cheerful about what failed. */
export function feedbackForProblem(p: RunProblem): Feedback {
  switch (p.kind) {
    case 'busy':
      return { tone: 'info', headline: 'The runner is busy with another run.', lines: ['Nothing is wrong with your code; it was not run.'], nextStep: 'Wait a few seconds and press Run again.' };
    case 'unavailable':
      return { tone: 'error', headline: 'Code execution is unavailable right now.', lines: ['Your code was not run, so there is no result to learn from yet.'], nextStep: 'Check the reason shown, fix the environment, then try again. Your draft is saved.' };
    case 'network':
      return { tone: 'error', headline: 'The academy server is not reachable.', lines: ['Your code was not run.'], nextStep: 'Start the API with npm run dev, then press Run again. Your draft is saved.' };
    case 'invalid':
      return { tone: 'error', headline: 'The server rejected the request.', lines: ['Your code was not run.'], nextStep: 'If your file is very large, trim it and try again.' };
    default:
      return { tone: 'error', headline: 'The run could not be completed.', lines: ['Your code was not run, or no result came back.'], nextStep: 'Try again; if it keeps happening, check the server console.' };
  }
}
