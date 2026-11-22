export function extractIds(text) {
  return [...text.matchAll(/#(\d+)/g)].map((m) => Number(m[1]));
}

export function parseLogLine(line) {
  const m = /^(?<date>\d{4}-\d{2}-\d{2}) (?<time>\d{2}:\d{2}:\d{2}) (?<level>[A-Z]+) (?<message>.*)$/.exec(line);
  return m ? { date: m.groups.date, time: m.groups.time, level: m.groups.level, message: m.groups.message } : null;
}
