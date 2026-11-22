const VOID = ['img', 'input', 'br'];

export function tag(name, text, attrs = {}) {
  const attrText = Object.entries(attrs)
    .map(([k, v]) => ` ${k}="${v}"`)
    .join('');
  const opening = `<${name}${attrText}>`;
  if (VOID.includes(name)) return opening;
  return `${opening}${text}</${name}>`;
}
