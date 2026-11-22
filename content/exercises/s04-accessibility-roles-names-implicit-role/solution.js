export function roleOf(tag, attrs = {}) {
  if (attrs.role) return attrs.role;
  if (/^h[1-6]$/.test(tag)) return 'heading';
  switch (tag) {
    case 'a': return 'href' in attrs ? 'link' : 'generic';
    case 'button': return 'button';
    case 'select': return 'combobox';
    case 'img': return attrs.alt === '' ? 'presentation' : 'img';
    case 'ul': case 'ol': return 'list';
    case 'li': return 'listitem';
    case 'nav': return 'navigation';
    case 'main': return 'main';
    case 'table': return 'table';
    case 'input': {
      const type = attrs.type ?? 'text';
      if (type === 'checkbox') return 'checkbox';
      if (type === 'radio') return 'radio';
      if (type === 'submit' || type === 'button') return 'button';
      return 'textbox';
    }
    default: return 'generic';
  }
}
