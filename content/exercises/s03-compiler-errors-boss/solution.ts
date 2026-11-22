export interface Diagnostic {
  file: string;
  line: number;
  column: number;
  code: string;
  message: string;
}

const PATTERN = /^(.*)\((\d+),(\d+)\): error (TS\d+): (.*)$/;

export function parseDiagnostic(text: string): Diagnostic | undefined {
  const m = PATTERN.exec(text);
  if (m === null) return undefined;
  const [, file, line, column, code, message] = m;
  if (file === undefined || line === undefined || column === undefined || code === undefined || message === undefined) return undefined;
  return { file, line: Number(line), column: Number(column), code, message };
}

export function countByCode(lines: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const l of lines) {
    const d = parseDiagnostic(l);
    if (d !== undefined) counts[d.code] = (counts[d.code] ?? 0) + 1;
  }
  return counts;
}

export function mostCommon(lines: string[]): string | undefined {
  let best: string | undefined;
  let bestCount = 0;
  for (const [code, count] of Object.entries(countByCode(lines))) {
    if (count > bestCount) {
      best = code;
      bestCount = count;
    }
  }
  return best;
}
