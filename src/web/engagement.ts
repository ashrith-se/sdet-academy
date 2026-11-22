import type { AchievementStatus, EngagementSummary } from '../shared/engagement.js';

/** Minutes EAST of UTC for the browser's current zone (the API's `tz` parameter). */
export function tzOffsetMinutes(d: Date = new Date()): number {
  const v = -d.getTimezoneOffset();
  return v === 0 ? 0 : v; // avoid -0
}

/** Achievements earned in `next` that were not earned in `prev`. */
export function newlyEarned(prev: EngagementSummary | null, next: EngagementSummary): AchievementStatus[] {
  if (!prev) return [];
  const had = new Set(prev.achievements.filter((a) => a.earned).map((a) => a.id));
  return next.achievements.filter((a) => a.earned && !had.has(a.id));
}

export const levelUp = (prev: EngagementSummary | null, next: EngagementSummary): number | null =>
  prev && next.xp.level > prev.xp.level ? next.xp.level : null;

export function progressPct(p: { current: number; target: number } | null): number {
  if (!p || p.target <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((p.current / p.target) * 100)));
}

export function formatEarnedDate(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export const TIER_ORDER = ['bronze', 'silver', 'gold', 'platinum'] as const;

export function groupAchievements(list: AchievementStatus[]): { earned: AchievementStatus[]; locked: AchievementStatus[] } {
  const earned = list.filter((a) => a.earned).sort((a, b) => (b.earnedAt ?? '').localeCompare(a.earnedAt ?? ''));
  const locked = list
    .filter((a) => !a.earned)
    .sort((a, b) => Number(a.hidden) - Number(b.hidden) || progressPct(b.progress) - progressPct(a.progress) || TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier));
  return { earned, locked };
}
