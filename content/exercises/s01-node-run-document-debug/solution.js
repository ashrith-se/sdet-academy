export function getTitle() {
  return typeof document !== 'undefined' ? document.title : 'no document';
}
