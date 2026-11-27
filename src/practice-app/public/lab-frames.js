(function () {
  var q = window.labQ;
  window.labReady.then(function () {
    document.getElementById('main-btn').addEventListener('click', function () {
      q('main-result').textContent = 'Main button clicked';
    });
    window.addEventListener('message', function (e) {
      if (e.origin === window.location.origin && e.data && e.data.type === 'lab-send') {
        q('message-log').textContent = 'Last message: sent from frame ' + e.data.from;
      }
    });
    // The late frame is added after about 800 ms.
    setTimeout(function () {
      var f = document.createElement('iframe');
      f.title = 'Late frame';
      f.src = '/lab-frame-child.html?who=late';
      f.style.height = '7rem';
      document.getElementById('late-slot').appendChild(f);
      q('late-note').textContent = 'The late frame has arrived.';
    }, 800);
    window.labDone();
  });
})();
