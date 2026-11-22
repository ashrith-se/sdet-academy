export function diagnoseJson(text) {
  try {
    JSON.parse(text);
    return { valid: true };
  } catch {
    // fall through to the diagnosis
  }
  if (text.trim() === '') return { valid: false, reason: 'empty' };
  const stripped = text.replace(/"(?:[^"\\]|\\.)*"/g, '""');
  const rules = [
    ['comment', /\/\/|\/\*/],
    ['single-quotes', /'/],
    ['unquoted-key', /[{,]\s*[A-Za-z_$][\w$]*\s*:/],
    ['invalid-value', /\b(?:undefined|NaN|Infinity)\b/],
    ['trailing-comma', /,\s*[}\]]/],
  ];
  for (const [reason, re] of rules) {
    if (re.test(stripped)) return { valid: false, reason };
  }
  return { valid: false, reason: 'other' };
}
