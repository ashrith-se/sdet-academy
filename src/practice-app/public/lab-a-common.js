// Shared helper for the Elements A lab pages. Loads the active planted bugs (flags)
// and tells the page when it is ready. Pages set body[data-lab-ready="true"] after wiring.
window.labReady = fetch('/api/flags')
  .then(function (r) { return r.json(); })
  .then(function (d) { return new Set(d.mutants || []); })
  .catch(function () { return new Set(); })
  .then(function (flags) { window.labFlags = flags; return flags; });
window.labDone = function () { document.body.setAttribute('data-lab-ready', 'true'); };
window.labQ = function (id) { return document.querySelector('[data-testid="' + id + '"]'); };
