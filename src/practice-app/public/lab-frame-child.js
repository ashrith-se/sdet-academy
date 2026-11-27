(function () {
  var who = new URLSearchParams(window.location.search).get('who') || 'profile';
  var root = document.getElementById('root');
  window.labReady.then(function (flags) {
    if (who === 'profile') {
      root.innerHTML = '<h1>Profile frame page</h1><form class="row"><label for="nick">Nickname</label><input id="nick" type="text"><button type="submit" class="btn">Save nickname</button></form><p class="result" role="status" data-testid="save-result"></p>';
      root.querySelector('form').addEventListener('submit', function (e) {
        e.preventDefault();
        if (flags.has('lab-frame-save-never-confirms')) return;
        window.labQ('save-result').textContent = 'Saved nickname: ' + document.getElementById('nick').value;
      });
    } else if (who === 'a' || who === 'b') {
      var name = who.toUpperCase();
      root.innerHTML = '<h1>Frame ' + name + ' page</h1><button type="button" class="btn">Send</button><p class="result" role="status" data-testid="send-result"></p>';
      root.querySelector('button').addEventListener('click', function () {
        window.labQ('send-result').textContent = 'Sent from frame ' + name;
        window.parent.postMessage({ type: 'lab-send', from: name }, window.location.origin);
      });
    } else {
      root.innerHTML = '<h1>Late frame page</h1><button type="button" class="btn">Say hello</button><p class="result" role="status" data-testid="hello-result"></p>';
      root.querySelector('button').addEventListener('click', function () {
        window.labQ('hello-result').textContent = 'Hello from the late frame';
      });
    }
    window.labDone();
  });
})();
