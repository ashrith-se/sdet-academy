// Mission: turn a name, some text and some attributes into one HTML element (a string).
// Example: tag('a', 'Docs', { href: '/docs' })  ->  <a href="/docs">Docs</a>

const VOID = ['img', 'input', 'br']; // elements that have no closing tag and no text

export function tag(name, text, attrs = {}) {
  // TODO 1: turn attrs into a string like ` href="/docs" class="big"` (note the leading space on each piece)
  // TODO 2: if name is a void element, return only the opening tag
  // TODO 3: otherwise return opening tag + text + closing tag
  return '';
}
