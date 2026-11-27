// Planted bugs for this page. /api/flags is not under /api/lab/net, so learner routes do not break it.
window.netFlags = fetch('/api/flags')
  .then((r) => r.json())
  .then((j) => new Set(j.mutants))
  .catch(() => new Set());
window.netSimulate = () => {
  const s = new URLSearchParams(location.search).get('simulate');
  return s ? '&simulate=' + encodeURIComponent(s) : '';
};
