import fs from 'node:fs';
import { AchievementFile, type AchievementDef } from '../../shared/engagement.js';

const cache = new Map<string, { mtimeMs: number; defs: AchievementDef[] }>();

/** Parses and validates achievements JSON text (zod + unique ids). Throws with a readable message. */
export function parseAchievements(text: string, label = 'achievements'): AchievementDef[] {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    throw new Error(`${label}: invalid JSON (${e instanceof Error ? e.message : String(e)})`, { cause: e });
  }
  const p = AchievementFile.safeParse(raw);
  if (!p.success) throw new Error(`${label}: ${p.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  const seen = new Set<string>();
  for (const a of p.data.achievements) {
    if (seen.has(a.id)) throw new Error(`${label}: duplicate achievement id "${a.id}"`);
    seen.add(a.id);
  }
  return p.data.achievements;
}

/** Loads content/achievements.json (cached by modification time). A missing file means no achievements, not a crash. */
export function loadAchievements(file: string): AchievementDef[] {
  if (!fs.existsSync(file)) return [];
  const mtimeMs = fs.statSync(file).mtimeMs;
  const hit = cache.get(file);
  if (hit && hit.mtimeMs === mtimeMs) return hit.defs;
  const defs = parseAchievements(fs.readFileSync(file, 'utf8'), file);
  cache.set(file, { mtimeMs, defs });
  return defs;
}
