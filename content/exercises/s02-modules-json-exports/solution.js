const INTERNAL_KEY = 'do-not-share';

export function slugify(text) {
  return text.trim().toLowerCase().replaceAll(' ', '-');
}

export function add(a, b) {
  return a + b;
}

export default function formatTitle(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
