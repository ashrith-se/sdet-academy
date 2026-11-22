export function redact(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[email]')
    .replace(/\b(bearer) [\w.-]+/gi, '$1 [redacted]')
    .replace(/(?<![\d-])(\d{4})([ -]?)(\d{4})\2(\d{4})\2(\d{4})(?![\d-])/g, '**** **** **** $5');
}
