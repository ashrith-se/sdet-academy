// Shared helper for the lab-b pages: loads the active defect list (flags) once.
window.labReady = fetch('/api/flags')
  .then((r) => r.json())
  .then((j) => new Set(j.mutants || []))
  .catch(() => new Set())
  .then((s) => {
    window.labFlags = s;
    return s;
  });
window.labDone = function () {
  document.body.setAttribute('data-ready', 'true');
};
