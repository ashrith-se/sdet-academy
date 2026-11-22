import { memo, useMemo, type ReactNode } from 'react';
import { parseMarkdown, type Block, type Inline } from '../markdown.js';
import { TryItCard } from './LessonMarkers.js';
import { CheckpointCard } from './Quiz.js';

function inline(nodes: Inline[]): ReactNode[] {
  return nodes.map((n, i) => {
    switch (n.t) {
      case 'text':
        return n.v;
      case 'code':
        return <code key={i}>{n.v}</code>;
      case 'strong':
        return <strong key={i}>{inline(n.c)}</strong>;
      case 'em':
        return <em key={i}>{inline(n.c)}</em>;
      case 'link': {
        const external = /^https?:/i.test(n.href);
        return (
          <a key={i} href={n.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {inline(n.c)}
          </a>
        );
      }
    }
  });
}

function block(b: Block, i: number): ReactNode {
  switch (b.t) {
    case 'heading': {
      const H = `h${b.level}` as 'h1';
      return <H key={i}>{inline(b.c)}</H>;
    }
    case 'para':
      return <p key={i}>{inline(b.c)}</p>;
    case 'code':
      return (
        <pre key={i} tabIndex={0} aria-label={b.lang ? `${b.lang} code` : 'code'}>
          <code>{b.v}</code>
        </pre>
      );
    case 'list': {
      const L = b.ordered ? 'ol' : 'ul';
      return (
        <L key={i}>
          {b.items.map((it, j) => (
            <li key={j}>{inline(it)}</li>
          ))}
        </L>
      );
    }
    case 'quote':
      return <blockquote key={i}>{inline(b.c)}</blockquote>;
    case 'callout':
      return (
        <aside key={i} className={`callout callout-${b.kind}`} aria-label={b.label}>
          <p>
            <span className="callout-label">{b.label}</span> {inline(b.c)}
          </p>
        </aside>
      );
    case 'diagram':
      return (
        <figure key={i} className="diagram" aria-label="Diagram">
          <pre tabIndex={0} aria-label="Diagram, shown as text">
            <code>{b.v}</code>
          </pre>
        </figure>
      );
    case 'exercise-marker':
      return <TryItCard key={i} exerciseId={b.exerciseId} />;
    case 'check-marker':
      return <CheckpointCard key={i} quizId={b.quizId} questionId={b.questionId} />;
    case 'table':
      return (
        <div key={i} className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                {b.head.map((h, j) => (
                  <th key={j}>{inline(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, j) => (
                <tr key={j}>
                  {r.map((c, k) => (
                    <td key={k}>{inline(c)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'hr':
      return <hr key={i} />;
  }
}

export const Markdown = memo(function Markdown({ source }: { source: string }) {
  const blocks = useMemo(() => parseMarkdown(source), [source]);
  return <div className="md">{blocks.map(block)}</div>;
});
