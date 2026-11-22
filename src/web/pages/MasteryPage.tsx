import { useMemo, useState } from 'react';
import type { Language, Skill, SkillStatus } from '../../shared/schemas.js';
import { api } from '../api.js';
import { useApp, useAsync } from '../state.js';
import { Empty, ErrorBox, Loading, MasteryBadge, PageHeader } from '../components/ui.js';

export function MasteryPage() {
  const { language } = useApp();
  const mastery = useAsync(api.mastery, []);
  const skills = useAsync(api.skills, []);
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const rows = useMemo(() => {
    const byId = new Map<string, { skill?: Skill; js?: SkillStatus; ts?: SkillStatus; shared?: SkillStatus }>();
    for (const m of mastery.data ?? []) {
      const e = byId.get(m.skillId) ?? {};
      e[m.language] = m;
      byId.set(m.skillId, e);
    }
    for (const s of skills.data ?? []) {
      const e = byId.get(s.id);
      if (e) e.skill = s;
    }
    return [...byId.entries()];
  }, [mastery.data, skills.data]);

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

  const cell = (m?: SkillStatus) =>
    m ? (
      <div>
        <div className="flex items-center gap-2 flex-wrap">
          <MasteryBadge state={m.state} />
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
        <p className="text-xs text-muted mt-1">{m.reason}</p>
        {m.lastPracticedAt && <p className="text-xs text-muted">Last practised {new Date(m.lastPracticedAt).toLocaleDateString()}</p>}
      </div>
    ) : (
      <span className="text-muted">-</span>
    );

  return (
    <>
      <PageHeader
        title="Skill Mastery"
        subtitle="States come from recorded evidence, never from self-assessment."
        right={
          <label className="text-sm flex items-center gap-1">
            <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> Show both languages
          </label>
        }
      />
      <details className="card mb-5">
        <summary className="cursor-pointer font-semibold">How mastery states are determined</summary>
        <div className="text-sm mt-2 space-y-2">
          <p>Each skill moves through six states: not-started, learning, practising, competent, advanced and mastered. The state is computed by the server from your evidence events, and the reason column explains the exact evidence used.</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><b>Viewing</b> a lesson is not evidence of skill. It can at most move a skill to learning.</li>
            <li><b>Passing</b> a run is weaker than <b>validated</b>: validation means your test also failed against every broken app version and passed hidden checks.</li>
            <li>Using hints or revealing the solution lowers the weight of an attempt.</li>
            <li>JavaScript and TypeScript are tracked separately; shared skills are tracked once.</li>
            <li>A revision flag is your own marker that a skill needs another look. It does not change the state.</li>
          </ul>
        </div>
      </details>
      {err && <p role="alert" className="text-bad text-sm mb-2">{err}</p>}
      {mastery.error ? (
        <ErrorBox error={mastery.error} onRetry={mastery.reload} />
      ) : !mastery.data ? (
        <Loading />
      ) : rows.length === 0 ? (
        <Empty title="No skills tracked yet">Skills appear here once the curriculum defines them.</Empty>
      ) : (
        <div className="card p-0! overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Skill mastery by language</caption>
            <thead>
              <tr className="text-left bg-surface2">
                <th scope="col" className="p-3">Skill</th>
                {(showAll || language === 'js') && <th scope="col" className="p-3">JavaScript</th>}
                {(showAll || language === 'ts') && <th scope="col" className="p-3">TypeScript</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map(([id, e]) => (
                <tr key={id} className="border-t border-line align-top">
                  <th scope="row" className="p-3 text-left font-semibold">
                    {e.skill?.name ?? id}
                    <div className="font-normal text-xs text-muted">{e.skill?.category ?? id}</div>
                  </th>
                  {(['js', 'ts'] as Language[]).map((l) =>
                    showAll || language === l ? (
                      <td key={l} className="p-3">
                        {cell(e[l] ?? e.shared)}
                        {!e[l] && e.shared && <p className="text-xs text-muted">(shared skill)</p>}
                      </td>
                    ) : null,
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
