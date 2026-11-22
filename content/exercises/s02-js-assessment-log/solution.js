const LINE = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) ([A-Z]+) (.*)$/;

function toMs(date, time) {
  const d = new Date(`${date}T${time}Z`);
  if (Number.isNaN(d.getTime())) return null;
  const iso = d.toISOString();
  return iso.startsWith(`${date}T${time}`) ? d.getTime() : null;
}

export function summarizeLog(text) {
  const lines = typeof text === 'string' ? text.split(/\r?\n/) : [];
  const byLevel = {};
  let invalid = 0;
  let firstError = null;
  let firstErrorMs = Infinity;
  let min = Infinity;
  let max = -Infinity;
  let validCount = 0;
  for (const raw of lines) {
    const line = raw.trim();
    if (line === '') continue;
    const m = LINE.exec(line);
    const ms = m ? toMs(m[1], m[2]) : null;
    if (!m || ms === null) {
      invalid++;
      continue;
    }
    const [, date, time, level, message] = m;
    validCount++;
    byLevel[level] = (byLevel[level] ?? 0) + 1;
    min = Math.min(min, ms);
    max = Math.max(max, ms);
    if (level === 'ERROR' && ms < firstErrorMs) {
      firstErrorMs = ms;
      firstError = { date, time, message };
    }
  }
  return { byLevel, firstError, spanMinutes: validCount < 2 ? 0 : Math.floor((max - min) / 60000), invalid };
}
