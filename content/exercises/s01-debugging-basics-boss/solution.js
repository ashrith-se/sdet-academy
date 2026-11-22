export function parseStack(text) {
  const [header, ...rest] = text.split('\n');
  const h = /^([A-Za-z_$][\w$]*)(?: \[([A-Z0-9_]+)\])?(?:: (.*))?$/.exec(header.trim());
  const type = h ? h[1] : header.trim();
  const code = h?.[2] ?? null;
  const message = h?.[3] ?? '';
  const frames = [];
  for (const raw of rest) {
    const m = /^\s*at (.*)$/.exec(raw);
    if (!m) continue;
    let body = m[1].replace(/^async /, '');
    let fn = null;
    const withFn = /^(.*?) \((.*)\)$/.exec(body);
    if (withFn) {
      fn = withFn[1];
      body = withFn[2];
    }
    const loc = /^(.*):(\d+):(\d+)$/.exec(body);
    let file = loc ? loc[1] : body;
    if (file.startsWith('file://')) {
      file = decodeURI(file.slice(7));
      if (/^\/[A-Za-z]:/.test(file)) file = file.slice(1);
    }
    frames.push({ fn, file, line: loc ? Number(loc[2]) : null, column: loc ? Number(loc[3]) : null, internal: file.startsWith('node:') });
  }
  return { type, code, message, frames };
}

export function firstUserFrame(frames) {
  const f = frames.find((x) => !x.internal && !x.file.includes('node_modules') && x.line !== null);
  return f ? { file: f.file, line: f.line, column: f.column } : null;
}

export function triageError(stackText) {
  const { type, code, message, frames } = parseStack(stackText);
  const where = firstUserFrame(frames);
  const category = (() => {
    if (code === 'ERR_MODULE_NOT_FOUND' || /Cannot find (module|package)/.test(message)) return 'module-not-found';
    if (type === 'SyntaxError') return 'syntax';
    if (type === 'ReferenceError') return 'not-defined';
    if (type === 'TypeError') {
      if (/Cannot read propert(?:y|ies) of (?:undefined|null)/.test(message)) return 'undefined-access';
      if (/is not a function/.test(message)) return 'not-a-function';
      if (/Assignment to constant variable/.test(message)) return 'const-assignment';
      return 'wrong-type';
    }
    if (type === 'RangeError') return 'range';
    if (type === 'AssertionError' || code === 'ERR_ASSERTION') return 'assertion';
    if (/ENOENT/.test(message)) return 'file-not-found';
    if (/ECONNREFUSED|ENOTFOUND|ETIMEDOUT/.test(message)) return 'network';
    return 'other';
  })();
  return { category, where };
}
