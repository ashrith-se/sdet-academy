import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Language, MasteryState, Skill, SkillStatus } from '../../shared/schemas.js';
import { api } from '../api.js';
import { useApp, useAsync } from '../state.js';
import { Empty, ErrorBox, Loading, MasteryBadge, PageHeader } from '../components/ui.js';

type Entry = { skill: Skill; js?: SkillStatus; ts?: SkillStatus; shared?: SkillStatus };
type Lesson = { id: string; title: string };

const STATES: MasteryState[] = ['not-started', 'learning', 'practising', 'competent', 'advanced', 'mastered'];

const TABS = [
  { id: 'readiness', label: 'Readiness', hint: 'How many skills are in each state, and by area.' },
  { id: 'jsts', label: 'JS vs TS', hint: 'The same skill in JavaScript and in TypeScript. They are tracked apart.' },
  { id: 'ui', label: 'UI matrix', hint: 'One row for each kind of page element.', categories: ['Interactive Elements'] },
  { id: 'apinet', label: 'API and network', hint: 'API testing and network mocking skills.', categories: ['API', 'Network'] },
  { id: 'framework', label: 'Framework, debug, projects', hint: 'Framework, reliability, CI and project skills.', categories: ['Framework', 'Reliability', 'CI/CD & Reporting', 'Projects', 'SDET'] },
  { id: 'interview', label: 'Interview', hint: 'Interview skills.', categories: ['Interview'] },
  { id: 'revision', label: 'Revision queue', hint: 'Skills you flagged, or have not practised for a long time.' },
] as const;
type TabId = (typeof TABS)[number]['id'];

export function MasteryPage() {
  const { language } = useApp();
  const mastery = useAsync(api.mastery, []);
  const skills = useAsync(api.skills, []);
  const curriculum = useAsync(api.curriculum, []);
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>('readiness');

  const entries = useMemo(() => {
    const byId = new Map<string, Entry>();
    for (const s of skills.data ?? []) {
      const e = byId.get(s.id) ?? { skill: s };
      byId.set(s.id, e);
    }
    for (const m of mastery.data ?? []) {
      const e = byId.get(m.skillId);
      if (e) e[m.language] = m;
    }
    return [...byId.values()];
  }, [mastery.data, skills.data]);

  // lessons that teach each skill (so the page can say "no lesson yet")
  const lessonsBySkill = useMemo(() => {
    const map = new Map<string, Lesson[]>();
    for (const l of curriculum.data?.lessons ?? []) {
      for (const s of l.skills) map.set(s, [...(map.get(s) ?? []), { id: l.id, title: l.title }]);
    }
    return map;
  }, [curriculum.data]);

  const pick = (e: Entry, l: Language): SkillStatus | undefined => e[l] ?? e.shared;

  async function toggle(m: SkillStatus) {
    setErr(null);
    const k = `${m.skillId}:${m.language}`;
    setPending(k);
    try {
      await api.setRevision(m.skillId, m.language, !m.revisionFlag);
      mastery.reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not update flag');
    } finally {
      setPending(null);
    }
  }

  function Why({ m, skillId }: { m: SkillStatus; skillId: string }) {
    const ev = m.evidence;
    const lessons = lessonsBySkill.get(skillId) ?? [];
    return (
      <details className="mt-1">
        <summary className="cursor-pointer text-xs underline text-muted">Why this state?</summary>
        <div className="text-xs mt-1 space-y-1">
          <p>{m.reason}</p>
          {ev && (
            <ul className="list-disc pl-5">
              <li>Lesson viewed: {ev.viewed ? 'yes' : 'no'}</li>
              <li>Exercise runs: {ev.attempts} ({ev.validatedPasses} passed and validated)</li>
              <li>Challenge passed: {ev.challengePassed ? (ev.challengeHintFree ? 'yes, with no hints' : 'yes, with hints') : 'no'}</li>
              <li>Debug exercise passed: {ev.debugPassed ? 'yes' : 'no'}</li>
              <li>Best quiz score: {ev.quizBestPct === null ? 'no quiz taken' : `${ev.quizBestPct}%`}</li>
            </ul>
          )}
          {m.next && <p><b>{m.next}</b></p>}
          <p className="text-muted">This shows the work you did here. It is not a test of your real job skills.</p>
          {lessons.length === 0 ? (
            <p className="text-muted">No lesson teaches this skill yet. It is planned for a later phase.</p>
          ) : (
            <p>
              Practise in:{' '}
              {lessons.slice(0, 3).map((l, i) => (
                <span key={l.id}>
                  {i > 0 && ', '}
                  <Link className="underline" to={`/lesson/${l.id}`}>{l.title}</Link>
                </span>
              ))}
            </p>
          )}
        </div>
      </details>
    );
  }

  const cell = (m: SkillStatus | undefined, skillId: string, hasLessons: boolean) =>
    m ? (
      <div>
        <div className="flex items-center gap-2 flex-wrap">
          <MasteryBadge state={m.state} />
          {m.stale && <span className="text-xs text-warn">Not practised for a while</span>}
          <button
            className="text-xs underline text-muted hover:text-fg"
            aria-pressed={m.revisionFlag}
            aria-label={`Revision flag for ${m.skillId} (${m.language}): ${m.revisionFlag ? 'on' : 'off'}`}
            disabled={pending === `${m.skillId}:${m.language}`}
            onClick={() => toggle(m)}
          >
            {m.revisionFlag ? 'Flagged for revision (clear)' : 'Flag for revision'}
          </button>
        </div>
        {m.lastPracticedAt && <p className="text-xs text-muted">Last practised {new Date(m.lastPracticedAt).toLocaleDateString()}</p>}
        {!hasLessons && <p className="text-xs text-muted">No lesson yet. Planned for a later phase.</p>}
        {Why({ m, skillId })}
      </div>
    ) : (
      <span className="text-muted">-</span>
    );

  function SkillTable({ rows, both }: { rows: Entry[]; both: boolean }) {
    if (rows.length === 0) return <Empty title="No skills in this view yet">Skills appear here once the curriculum defines them.</Empty>;
    const langs: Language[] = both ? ['js', 'ts'] : [language];
    return (
      <div className="card p-0! overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">Skill mastery</caption>
          <thead>
            <tr className="text-left bg-surface2">
              <th scope="col" className="p-3">Skill</th>
              {langs.map((l) => (
                <th key={l} scope="col" className="p-3">{both ? (l === 'js' ? 'JavaScript' : 'TypeScript') : 'Your state'}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => {
              const has = (lessonsBySkill.get(e.skill.id) ?? []).length > 0;
              return (
                <tr key={e.skill.id} className="border-t border-line align-top">
                  <th scope="row" className="p-3 text-left font-semibold">
                    {e.skill.name}
                    <div className="font-normal text-xs text-muted">{e.skill.category}</div>
                  </th>
                  {langs.map((l) => (
                    <td key={l} className="p-3">
                      {cell(pick(e, l), e.skill.id, has)}
                      {!e[l] && e.shared && <p className="text-xs text-muted">(shared skill)</p>}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  function Readiness() {
    const counts = new Map<string, Record<MasteryState, number>>();
    const total = Object.fromEntries(STATES.map((s) => [s, 0])) as Record<MasteryState, number>;
    for (const e of entries) {
      const m = pick(e, language);
      const st: MasteryState = m?.state ?? 'not-started';
      const row = counts.get(e.skill.category) ?? (Object.fromEntries(STATES.map((s) => [s, 0])) as Record<MasteryState, number>);
      row[st]++;
      total[st]++;
      counts.set(e.skill.category, row);
    }
    const noLesson = entries.filter((e) => (lessonsBySkill.get(e.skill.id) ?? []).length === 0).length;
    return (
      <div className="space-y-4">
        <div className="card">
          <p className="font-semibold mb-2">All {entries.length} skills, on your {language === 'js' ? 'JavaScript' : 'TypeScript'} path</p>
          <div className="flex gap-2 flex-wrap">
            {STATES.map((s) => (
              <span key={s} className="flex items-center gap-1 text-sm">
                <MasteryBadge state={s} /> {total[s]}
              </span>
            ))}
          </div>
          {noLesson > 0 && <p className="text-xs text-muted mt-2">{noLesson} skills have no lesson yet. They stay at "not-started" until a later phase adds the lessons.</p>}
        </div>
        <div className="card p-0! overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Skills by area and state</caption>
            <thead>
              <tr className="text-left bg-surface2">
                <th scope="col" className="p-3">Area</th>
                {STATES.map((s) => (
                  <th key={s} scope="col" className="p-3">{s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...counts.entries()].map(([cat, row]) => (
                <tr key={cat} className="border-t border-line">
                  <th scope="row" className="p-3 text-left font-semibold">{cat}</th>
                  {STATES.map((s) => (
                    <td key={s} className="p-3">{row[s]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  function Revision() {
    const rows = entries.filter((e) => {
      const ms = [e.js, e.ts, e.shared].filter(Boolean) as SkillStatus[];
      return ms.some((m) => m.revisionFlag);
    });
    if (rows.length === 0) return <Empty title="Nothing to revise">Skills show here when you flag them, or when you have not practised them for 30 days. Nothing is removed for you.</Empty>;
    return SkillTable({ rows, both: true });
  }

  const active = TABS.find((t) => t.id === tab)!;
  const catRows = (cats: readonly string[]) => entries.filter((e) => cats.includes(e.skill.category));
  const jsTsRows = entries.filter((e) => e.js || e.ts);

  return (
    <>
      <PageHeader
        title="Skill Mastery"
        subtitle="States come from recorded evidence, never from self-assessment."
        right={<Link to="/settings" className="text-sm underline">Export or import progress</Link>}
      />
      <details className="card mb-5">
        <summary className="cursor-pointer font-semibold">How mastery states are determined</summary>
        <div className="text-sm mt-2 space-y-2">
          <p>Each skill moves through six states: not-started, learning, practising, competent, advanced and mastered. The server works out the state from your evidence. Each row has a "Why this state?" box that shows the exact evidence.</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><b>Viewing</b> a lesson is not evidence of skill. It can only move a skill to learning.</li>
            <li><b>Passing</b> a run is weaker than <b>validated</b>. Validated means your test also failed against every broken app version.</li>
            <li>A passed challenge makes a skill competent. A passed debug exercise and a challenge with no hints make it advanced.</li>
            <li>A quiz score of 80% or more, on top of advanced, makes it mastered. A quiz alone never gives mastery.</li>
            <li>JavaScript and TypeScript are tracked separately. Shared skills are tracked once.</li>
            <li>A revision flag is your own marker. It does not change the state. Skills not practised for 30 days are suggested for revision. Nothing is erased.</li>
            <li>These states describe the work you did in this app. They do not prove your skill at work.</li>
          </ul>
        </div>
      </details>
      <div role="tablist" aria-label="Tracker views" className="flex gap-1 flex-wrap mb-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`px-3 py-1.5 rounded text-sm border border-line ${tab === t.id ? 'bg-surface2 font-semibold' : 'text-muted hover:text-fg'}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <p className="text-sm text-muted mb-3">{active.hint}</p>
      {err && <p role="alert" className="text-bad text-sm mb-2">{err}</p>}
      {mastery.error ? (
        <ErrorBox error={mastery.error} onRetry={mastery.reload} />
      ) : !mastery.data || !skills.data ? (
        <Loading />
      ) : tab === 'readiness' ? (
        Readiness()
      ) : tab === 'jsts' ? (
        SkillTable({ rows: jsTsRows, both: true })
      ) : tab === 'revision' ? (
        Revision()
      ) : (
        SkillTable({ rows: catRows((active as { categories: readonly string[] }).categories), both: false })
      )}
    </>
  );
}
