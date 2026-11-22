const clean = (s) => (s == null ? '' : String(s).replace(/\s+/g, ' ').trim());

export function accessibleName(el) {
  const attrs = el.attrs ?? {};
  const tag = el.tag;
  const fromContent = ['button', 'a', 'li'].includes(tag) || /^h[1-6]$/.test(tag) || ['button', 'link', 'heading', 'tab'].includes(attrs.role);
  const sources = [
    clean(el.labelledByText),
    clean(attrs['aria-label']),
    clean(el.labelText),
    tag === 'img' || (tag === 'input' && attrs.type === 'image') ? clean(attrs.alt) : '',
    fromContent ? clean(el.text) : '',
    clean(attrs.title),
    tag === 'input' || tag === 'textarea' ? clean(attrs.placeholder) : '',
  ];
  return sources.find((s) => s !== '') ?? '';
}
