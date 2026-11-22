// Mission: share the right things.
const INTERNAL_KEY = 'do-not-share';

function slugify(text) {
  return text.trim().toLowerCase().replaceAll(' ', '-');
}

function add(a, b) {
  return a + b;
}

function formatTitle(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
