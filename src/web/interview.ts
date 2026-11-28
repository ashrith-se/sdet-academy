import type { AttemptRecord } from '../shared/schemas.js';
import type { AnswerResult, PublicQuestion } from '../server/interview/logic.js';

/** Plain labels for the 15 interview areas and 4 bands. */
export const AREA_LABELS: Record<string, string> = {
  'computer-terminal': 'Computer and terminal basics',
  'node-npm': 'Node.js and npm',
  'js-async': 'JavaScript and async programming',
  typescript: 'TypeScript',
  'web-browser': 'HTML, CSS, DOM and the browser',
  'http-testing': 'HTTP and testing basics',
  git: 'Git',
  'playwright-ui': 'Playwright: setup, locators, actions, assertions',
  'api-auth': 'API testing and sign-in',
  'network-mocking': 'Network mocking',
  'framework-design': 'Fixtures, page objects and framework design',
  'debugging-flaky': 'Debugging and flaky tests',
  'cicd-yaml': 'CI/CD and YAML',
  'sdet-scenarios': 'Real SDET scenarios and coding rounds',
  'architecture-communication': 'Framework architecture and communication',
};
export const BAND_LABELS: Record<string, string> = {
  junior: 'Junior (0-2 years)',
  intermediate: 'Intermediate (2-5 years)',
  senior: 'Senior (5-8 years)',
  lead: 'Lead (8+ years)',
};
export const areaLabel = (a: string) => AREA_LABELS[a] ?? a;
export const bandLabel = (b: string) => BAND_LABELS[b] ?? b;

export const SELF_RATING_LABEL: Record<'good' | 'partial' | 'missed', string> = {
  good: 'I got it',
  partial: 'I got part of it',
  missed: 'I missed it',
};
export const RESULT_LABEL: Record<AnswerResult, string> = {
  correct: 'Correct',
  incorrect: 'Not correct',
  'self-good': 'Self-rated: got it',
  'self-partial': 'Self-rated: part of it',
  'self-missed': 'Self-rated: missed it',
};

/** The Reveal button stays off until the learner has typed a real attempt. */
export const canReveal = (attempt: string) => attempt.trim().length > 0;

/** The key-point tick boxes for the spoken part appear only after the learner wrote an explanation. */
export const MIN_VERBAL_CHARS = 20;
export const canShowKeyPoints = (explanation: string) => explanation.trim().length >= MIN_VERBAL_CHARS;

export type RoundGate = { enabled: boolean; reason: string };
/** "Mark attempted" needs two things: the learner opened the round, and a real attempt exists on one of its exercises after the mock started. */
export function roundGate(input: { opened: boolean; exerciseIds: string[]; attempts: Pick<AttemptRecord, 'exerciseId' | 'at'>[]; startedAt: string }): RoundGate {
  if (input.exerciseIds.length === 0) return { enabled: false, reason: 'This round has no exercises yet, so it cannot be marked.' };
  if (!input.opened) return { enabled: false, reason: 'Open the round lesson first.' };
  const start = Date.parse(input.startedAt);
  const tried = input.attempts.some((a) => input.exerciseIds.includes(a.exerciseId) && Date.parse(a.at) >= start);
  if (!tried) return { enabled: false, reason: 'Run your code at least once in the round lesson.' };
  return { enabled: true, reason: 'You can mark this round as attempted.' };
}

export function formatClock(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
export const secondsLeft = (startedAt: string, deadlineSec: number, nowMs: number) => Math.max(0, Math.ceil(deadlineSec - (nowMs - Date.parse(startedAt)) / 1000));

export type LibEntry = { id: string; title: string; tags: string[]; collection: string; text?: string };
export type LibCollection<E extends LibEntry = LibEntry> = { id: string; label: string; entries: E[] };

/** Client-side search over title, tags and body text. An empty query keeps everything. */
export function filterLibrary<E extends LibEntry>(collections: LibCollection<E>[], query: string, collection = 'all'): LibCollection<E>[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return collections
    .filter((c) => collection === 'all' || c.id === collection)
    .map((c) => ({
      ...c,
      entries: c.entries.filter((e) => {
        const hay = `${e.title} ${e.tags.join(' ')} ${e.text ?? ''}`.toLowerCase();
        return words.every((w) => hay.includes(w));
      }),
    }));
}

export const isChoicePickValid = (q: Pick<PublicQuestion, 'multi'>, picks: number[]) => (q.multi ? picks.length > 0 : picks.length === 1);
