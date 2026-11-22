import express from 'express';
import type { AchievementDef } from '../../shared/engagement.js';
import type { ExerciseDef, LessonMeta, Skill } from '../../shared/schemas.js';
import type { Store } from '../persistence/index.js';
import { computeMastery } from '../mastery/engine.js';
import { computeEngagement } from '../engagement/engine.js';

export { loadAchievements } from '../engagement/achievements.js';

export type EngagementDeps = {
  store: Store;
  getSkills(): Skill[];
  getLessons(): LessonMeta[];
  getExercises(): ExerciseDef[];
  getAchievements(): AchievementDef[];
};

export function engagementRouter(deps: EngagementDeps): express.Router {
  const r = express.Router();
  // GET /api/engagement?tz=<minutes east of UTC>  (browser: -new Date().getTimezoneOffset())
  r.get('/engagement', (req, res) => {
    const raw = req.query.tz;
    const tz = raw === undefined ? 0 : Number(raw);
    if (typeof raw === 'string' && (!/^-?\d+$/.test(raw) || Math.abs(tz) > 14 * 60)) {
      return void res.status(400).json({ error: 'tz must be an integer number of minutes east of UTC (-840..840)' });
    }
    try {
      const now = new Date();
      const events = deps.store.listEvents();
      const mastery = computeMastery({
        skills: deps.getSkills(),
        lessons: deps.getLessons(),
        exercises: deps.getExercises(),
        events,
        revisionFlags: deps.store.getRevisionFlags(),
        now,
      });
      res.json(
        computeEngagement({
          events,
          mastery,
          lessons: deps.getLessons(),
          exercises: deps.getExercises(),
          achievements: deps.getAchievements(),
          now,
          tzOffsetMinutes: tz,
          skills: deps.getSkills(),
        }),
      );
    } catch (e) {
      console.error('engagement failed', e);
      res.status(500).json({ error: e instanceof Error ? e.message : 'engagement computation failed' });
    }
  });
  return r;
}
