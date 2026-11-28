import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAsync } from '../state.js';
import { Badge, Empty, ErrorBox, Loading, PageHeader } from '../components/ui.js';
import { Markdown } from '../components/Markdown.js';
import { filterLibrary } from '../interview.js';

export function LibraryPage() {
  const { id } = useParams();
  return id ? <LibraryEntry id={id} /> : <LibraryIndex />;
}

function LibraryIndex() {
  // The text is fetched once so the search box can look inside entries.
  const lib = useAsync(() => api.library(true), []);
  const [q, setQ] = useState('');
  const [collection, setCollection] = useState('all');
  const shown = useMemo(() => (lib.data ? filterLibrary(lib.data.collections, q, collection) : []), [lib.data, q, collection]);
  if (lib.error) return <ErrorBox error={lib.error} onRetry={lib.reload} />;
  if (!lib.data) return <Loading />;
  const count = shown.reduce((n, c) => n + c.entries.length, 0);
  return (
    <>
      <PageHeader title="Knowledge Library" subtitle="Short reference pages: quick references, guides, common errors and interview notes." />
      {lib.data.total === 0 ? (
        <Empty title="No library entries yet">Reference pages appear here when they are added.</Empty>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3 mb-4" role="search">
            <input className="input w-72" type="search" placeholder="Search titles, tags and text" aria-label="Search the library" value={q} onChange={(e) => setQ(e.target.value)} />
            <label className="text-sm flex items-center gap-1">
              Collection
              <select className="input" value={collection} onChange={(e) => setCollection(e.target.value)}>
                <option value="all">All collections</option>
                {lib.data.collections.map((c) => (
                  <option key={c.id} value={c.id}>{c.label} ({c.entries.length})</option>
                ))}
              </select>
            </label>
            <span className="text-sm text-muted ml-auto" aria-live="polite">{count} of {lib.data.total} entries</span>
          </div>
          {count === 0 ? (
            <Empty title="No entries match">Try fewer or different words.</Empty>
          ) : (
            shown.map((c) => (
              <section key={c.id} className="mb-6" aria-label={c.label}>
                <h2 className="text-lg font-bold mb-2">{c.label}</h2>
                {c.entries.length === 0 ? (
                  <p className="text-sm text-muted">No entries yet in this collection.</p>
                ) : (
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {c.entries.map((e) => (
                      <li key={e.id} className="card">
                        <Link className="font-semibold hover:underline" to={`/library/${e.id}`}>{e.title}</Link>
                        <p className="mt-1 flex flex-wrap gap-1">{e.tags.map((t) => <Badge key={t}>{t}</Badge>)}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))
          )}
        </>
      )}
    </>
  );
}

function LibraryEntry({ id }: { id: string }) {
  const entry = useAsync(() => api.libraryEntry(id), [id]);
  if (entry.error) {
    return (
      <>
        <PageHeader title="Knowledge Library" />
        <ErrorBox error={entry.error} onRetry={entry.reload} />
        <p className="mt-3"><Link className="underline" to="/library">Back to the library</Link></p>
      </>
    );
  }
  if (!entry.data) return <Loading />;
  const { meta, markdown } = entry.data;
  return (
    <>
      <PageHeader title={meta.title} subtitle={meta.collection.replace(/-/g, ' ')} right={<Link className="btn" to="/library">Back to the library</Link>} />
      <p className="mb-3 flex flex-wrap gap-1">{meta.tags.map((t) => <Badge key={t}>{t}</Badge>)}</p>
      <article className="card">
        <Markdown source={markdown} />
      </article>
    </>
  );
}
