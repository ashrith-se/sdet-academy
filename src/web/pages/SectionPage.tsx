import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SECTIONS } from '../sections.js';
import { useApp } from '../state.js';
import { DepthBadge, Empty, ErrorBox, Loading, PageHeader, StatusBadge } from '../components/ui.js';
import { lessonStatus, type LessonStatus } from '../progress.js';

export function SectionPage() {
  const { id = '' } = useParams();
  const { language, lessons, progress } = useApp();
  const [q, setQ] = useState('');
  const [depth, setDepth] = useState('all');
  const [status, setStatus] = useState<'all' | LessonStatus>('all');
  const [allLangs, setAllLangs] = useState(false);

  const section = SECTIONS.find((s) => s.id === id);
  const inSection = useMemo(() => (lessons.data ?? []).filter((l) => l.section === id), [lessons.data, id]);

  if (!section) return <Empty title="Unknown section" />;
  const err = lessons.error ?? progress.error;
  if (err) return <><PageHeader title={section.label} /><ErrorBox error={err} onRetry={() => { lessons.reload(); progress.reload(); }} /></>;
  if (!lessons.data || !progress.data) return <Loading />;
  const P = progress.data;

  if (inSection.length === 0) {
    return (
      <>
        <PageHeader title={section.label} subtitle={section.hint} />
        <Empty title="Coming later">
          This section has no lessons yet. Nothing is shown here until real content exists.
        </Empty>
      </>
    );
  }

  const byLang = allLangs ? inSection : inSection.filter((l) => l.languages.includes(language));
  const titleOf = (lid: string) => lessons.data!.find((l) => l.id === lid)?.title ?? lid;
  const needle = q.trim().toLowerCase();
  const rows = byLang.filter(
    (l) =>
      (!needle || l.title.toLowerCase().includes(needle) || l.id.includes(needle) || l.skills.some((s) => s.toLowerCase().includes(needle))) &&
      (depth === 'all' || l.depth === depth) &&
      (status === 'all' || lessonStatus(l, P, language) === status),
  );

  return (
    <>
      <PageHeader title={section.label} subtitle={section.hint} />
      <div className="flex flex-wrap items-center gap-3 mb-4" role="search">
        <input
          className="input w-64"
          type="search"
          placeholder="Search lessons or skills"
          aria-label="Search lessons"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <label className="text-sm flex items-center gap-1">
          Depth
          <select className="input" value={depth} onChange={(e) => setDepth(e.target.value)}>
            <option value="all">All</option>
            <option value="hands-on">hands-on</option>
            <option value="content">content</option>
            <option value="outline">outline</option>
          </select>
        </label>
        <label className="text-sm flex items-center gap-1">
          Status
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as 'all' | LessonStatus)}>
            <option value="all">All</option>
            <option value="not-started">Not started</option>
            <option value="in-progress">In progress</option>
            <option value="complete">Complete</option>
          </select>
        </label>
        <label className="text-sm flex items-center gap-1">
          <input type="checkbox" checked={allLangs} onChange={(e) => setAllLangs(e.target.checked)} />
          Show both languages
        </label>
        <span className="text-sm text-muted ml-auto" aria-live="polite">{rows.length} of {inSection.length} lessons</span>
      </div>
      {rows.length === 0 ? (
        <Empty title="No lessons match">Try clearing filters{allLangs ? '' : ' or enabling both languages'}.</Empty>
      ) : (
        <ul className="space-y-3">
          {rows.map((l) => {
            const st = lessonStatus(l, P, language);
            const done = new Set(P.completedLessons.map((c) => c.lessonId));
            return (
              <li key={l.id} className="card flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Link className="font-semibold text-lg hover:underline" to={`/lesson/${l.id}`}>{l.title}</Link>
                  <p className="text-sm text-muted mt-0.5">
                    {l.minutes} min - {l.languages.map((x) => x.toUpperCase()).join(' / ')} - {l.exerciseIds.length} exercise{l.exerciseIds.length === 1 ? '' : 's'}
                  </p>
                  {l.prerequisites.length > 0 && (
                    <p className="text-sm mt-1">
                      <span className="text-muted">Prerequisites: </span>
                      {l.prerequisites.map((p, i) => (
                        <span key={p}>
                          {i > 0 && ', '}
                          <Link className={`hover:underline ${done.has(p) ? 'text-good' : 'text-warn'}`} to={`/lesson/${p}`}>
                            {titleOf(p)}{done.has(p) ? ' (done)' : ''}
                          </Link>
                        </span>
                      ))}
                    </p>
                  )}
                  {l.depth === 'outline' && <p className="text-sm text-muted mt-1">Outline only: full content is not written yet.</p>}
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <DepthBadge depth={l.depth} />
                  <StatusBadge status={st} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
