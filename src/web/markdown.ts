/**
 * Tiny, safe markdown parser. It produces a plain data tree; the React layer renders
 * it as elements, so raw HTML in the source is never interpreted (it is shown as text).
 */
export type Inline =
  | { t: 'text'; v: string }
  | { t: 'code'; v: string }
  | { t: 'strong'; c: Inline[] }
  | { t: 'em'; c: Inline[] }
  | { t: 'link'; href: string; c: Inline[] };

export type CalloutKind = 'mission' | 'analogy' | 'mistake' | 'interview' | 'try';
export const CALLOUTS: Record<string, { kind: CalloutKind; label: string }> = {
  mission: { kind: 'mission', label: 'Mission' },
  analogy: { kind: 'analogy', label: 'Analogy' },
  'common mistake': { kind: 'mistake', label: 'Common mistake' },
  'interview connection': { kind: 'interview', label: 'Interview connection' },
  'try this': { kind: 'try', label: 'Try this' },
};
const CALLOUT_RE = /^\*\*(Mission|Analogy|Common mistake|Interview connection|Try this)\s*:?\*\*\s*:?\s*/i;
const EXERCISE_MARKER = /^\s*\{\{exercise:([a-z0-9-]+)\}\}\s*$/;
const CHECK_MARKER = /^\s*\{\{check:([a-z0-9-]+):([a-z0-9-]+)\}\}\s*$/;

export type Block =
  | { t: 'heading'; level: number; c: Inline[] }
  | { t: 'para'; c: Inline[] }
  | { t: 'code'; lang: string; v: string }
  | { t: 'list'; ordered: boolean; items: Inline[][] }
  | { t: 'quote'; c: Inline[] }
  | { t: 'callout'; kind: CalloutKind; label: string; c: Inline[] }
  | { t: 'diagram'; v: string }
  | { t: 'exercise-marker'; exerciseId: string }
  | { t: 'check-marker'; quizId: string; questionId: string }
  | { t: 'table'; head: Inline[][]; rows: Inline[][][] }
  | { t: 'hr' };

/** Only http(s), mailto and relative/anchor links survive. */
export function sanitizeHref(href: string): string | null {
  const h = href.trim();
  // strip control chars/whitespace that browsers ignore inside schemes
  // eslint-disable-next-line no-control-regex
  const compact = h.replace(/[\u0000- \u007f-\u009f]/g, '');
  if (/^(https?:|mailto:)/i.test(compact)) return h;
  if (/^\/[\\/]/.test(compact)) return null; // '//host' and '/\host' are protocol-relative links in browsers
  if (/^(#|\/|\.\.?\/)/.test(compact)) return h;
  if (/^[a-z][a-z0-9+.-]*:/i.test(compact)) return null; // javascript:, data:, vbscript:, ...
  if (compact.startsWith('//')) return null;
  return h;
}

export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  let buf = '';
  const flush = () => {
    if (buf) out.push({ t: 'text', v: buf });
    buf = '';
  };
  let i = 0;
  while (i < src.length) {
    const ch = src[i]!;
    if (ch === '\\' && i + 1 < src.length && /[\\`*_[\]()#<>]/.test(src[i + 1]!)) {
      buf += src[i + 1];
      i += 2;
      continue;
    }
    if (ch === '`') {
      const end = src.indexOf('`', i + 1);
      if (end > i) {
        flush();
        out.push({ t: 'code', v: src.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }
    if ((ch === '*' && src[i + 1] === '*') || (ch === '_' && src[i + 1] === '_')) {
      const mark = ch + ch;
      const end = src.indexOf(mark, i + 2);
      if (end > i + 2) {
        flush();
        out.push({ t: 'strong', c: parseInline(src.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }
    // _emphasis_ : only at a word edge, so snake_case_names and file_names stay untouched
    if (ch === '_' && src[i + 1] !== '_' && src[i + 1] !== ' ' && (i === 0 || /[\s([{"'>]/.test(src[i - 1]!))) {
      let end = src.indexOf('_', i + 1);
      while (end > i + 1 && end + 1 < src.length && /[A-Za-z0-9]/.test(src[end + 1]!)) end = src.indexOf('_', end + 1);
      if (end > i + 1 && src[end - 1] !== ' ') {
        flush();
        out.push({ t: 'em', c: parseInline(src.slice(i + 1, end)) });
        i = end + 1;
        continue;
      }
    }
    if (ch === '*' && src[i + 1] !== ' ' && src[i + 1] !== '*') {
      const end = src.indexOf('*', i + 1);
      if (end > i + 1) {
        flush();
        out.push({ t: 'em', c: parseInline(src.slice(i + 1, end)) });
        i = end + 1;
        continue;
      }
    }
    if (ch === '[') {
      const m = /^\[([^\]]*)\]\(((?:[^()\s]|\([^()\s]*\))*)\)/.exec(src.slice(i));
      if (m) {
        flush();
        const href = sanitizeHref(m[2]!);
        const c = parseInline(m[1]!);
        if (href === null) out.push(...c);
        else out.push({ t: 'link', href, c });
        i += m[0].length;
        continue;
      }
    }
    buf += ch;
    i++;
  }
  flush();
  return out;
}

function splitRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  return s.split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
}

const isTableSep = (l: string) =>
  /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l) && l.includes('-');
const LIST_RE = /^\s*([-*+]|\d+[.)])\s+(.*)$/;

export function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n?/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.trim()) {
      i++;
      continue;
    }
    const fence = /^\s*(```+|~~~+)\s*([\w-]*)/.exec(line);
    if (fence) {
      const marker = fence[1]!;
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i]!.trim().startsWith(marker)) body.push(lines[i++]!);
      i++; // closing fence (or EOF)
      const lang = fence[2] ?? '';
      blocks.push(lang === 'diagram' ? { t: 'diagram', v: body.join('\n') } : { t: 'code', lang, v: body.join('\n') });
      continue;
    }
    const ex = EXERCISE_MARKER.exec(line);
    if (ex) {
      blocks.push({ t: 'exercise-marker', exerciseId: ex[1]! });
      i++;
      continue;
    }
    const ck = CHECK_MARKER.exec(line);
    if (ck) {
      blocks.push({ t: 'check-marker', quizId: ck[1]!, questionId: ck[2]! });
      i++;
      continue;
    }
    const h = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (h) {
      blocks.push({ t: 'heading', level: h[1]!.length, c: parseInline(h[2]!) });
      i++;
      continue;
    }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      blocks.push({ t: 'hr' });
      i++;
      continue;
    }
    if (line.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1]!)) {
      const head = splitRow(line).map(parseInline);
      i += 2;
      const rows: Inline[][][] = [];
      while (i < lines.length && lines[i]!.trim() && lines[i]!.includes('|')) {
        rows.push(splitRow(lines[i++]!).map(parseInline));
      }
      blocks.push({ t: 'table', head, rows });
      continue;
    }
    const li = LIST_RE.exec(line);
    if (li) {
      const ordered = /\d/.test(li[1]!);
      const items: Inline[][] = [];
      while (i < lines.length) {
        const m = LIST_RE.exec(lines[i]!);
        if (m && /\d/.test(m[1]!) === ordered) {
          let text = m[2]!;
          i++;
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]!) && !LIST_RE.test(lines[i]!)) {
            text += ' ' + lines[i++]!.trim();
          }
          items.push(parseInline(text));
        } else break;
      }
      blocks.push({ t: 'list', ordered, items });
      continue;
    }
    if (/^\s*>/.test(line)) {
      const q: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i]!)) q.push(lines[i++]!.replace(/^\s*>\s?/, ''));
      const text = q.join(' ');
      const co = CALLOUT_RE.exec(text);
      if (co) {
        const meta = CALLOUTS[co[1]!.toLowerCase()]!;
        blocks.push({ t: 'callout', kind: meta.kind, label: meta.label, c: parseInline(text.slice(co[0].length)) });
      } else blocks.push({ t: 'quote', c: parseInline(text) });
      continue;
    }
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i]!.trim() &&
      !/^\s*(```|~~~|#{1,6}\s|>)/.test(lines[i]!) &&
      !EXERCISE_MARKER.test(lines[i]!) &&
      !CHECK_MARKER.test(lines[i]!) &&
      !LIST_RE.test(lines[i]!)
    ) {
      para.push(lines[i++]!.trim());
    }
    if (para.length === 0) {
      para.push(line.trim());
      i++;
    }
    blocks.push({ t: 'para', c: parseInline(para.join(' ')) });
  }
  return blocks;
}
