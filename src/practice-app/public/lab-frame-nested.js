(function () {
  var level = new URLSearchParams(window.location.search).get('level') || 'outer';
  var root = document.getElementById('root');
  window.labReady.then(function (flags) {
    if (level === 'outer') {
      root.innerHTML = '<h1>Outer frame page</h1><p>Another frame is inside this one.</p><iframe title="Inner frame" src="/lab-frame-nested.html?level=inner" style="height: 7rem"></iframe>';
    } else {
      root.innerHTML = '<h1>Inner frame page</h1><button type="button" class="btn">Reveal secret</button><p class="result" role="status" data-testid="secret-result"></p>';
      root.querySelector('button').addEventListener('click', function () {
        var code = flags.has('lab-frame-nested-wrong-secret') ? '0000' : '4242';
        window.labQ('secret-result').textContent = 'Secret code: ' + code;
      });
    }
    window.labDone();
  });
})();
