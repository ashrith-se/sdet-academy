(function () {
  var $ = function (id) { return document.getElementById(id); };
  var q = window.labQ;
  var LIMIT = 20 * 1024;
  window.labReady.then(function (flags) {
    var allowed = ['.txt', '.csv', '.png'];
    if (flags.has('lab-upload-accepts-exe')) allowed.push('.exe');

    function check(file) {
      var dot = file.name.lastIndexOf('.');
      var ext = dot >= 0 ? file.name.slice(dot).toLowerCase() : '';
      if (allowed.indexOf(ext) < 0) return file.name + ': file type not allowed. Use .txt, .csv or .png.';
      if (file.size > LIMIT) return file.name + ': file is too large. The limit is 20 KB.';
      return '';
    }
    function handle(files, listId, errorId) {
      var list = q(listId);
      var errors = [];
      list.innerHTML = '';
      Array.prototype.forEach.call(files, function (f) {
        var err = check(f);
        if (err) { errors.push(err); return; }
        var li = document.createElement('li');
        li.textContent = f.name + ' (' + f.size + ' bytes)';
        list.appendChild(li);
      });
      q(errorId).textContent = errors.join(' ');
    }
    $('single-file').addEventListener('change', function () { handle($('single-file').files, 'single-list', 'single-error'); });
    $('multi-file').addEventListener('change', function () { handle($('multi-file').files, 'multi-list', 'multi-error'); });

    if (flags.has('lab-download-empty')) $('download-link').setAttribute('href', '/api/lab/download/report.csv?variant=empty');
    $('download-link').addEventListener('click', function () { q('download-result').textContent = 'Download started: report.csv'; });
    $('make-notes').addEventListener('click', function () {
      var blob = new Blob(['Notes from the practice app\nLine two\n'], { type: 'text/plain' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'notes.txt';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      q('download-result').textContent = 'Download started: notes.txt';
    });

    var zone = $('drop-zone');
    zone.addEventListener('dragover', function (e) { e.preventDefault(); zone.classList.add('over'); });
    zone.addEventListener('dragleave', function () { zone.classList.remove('over'); });
    zone.addEventListener('drop', function (e) {
      e.preventDefault();
      zone.classList.remove('over');
      var names = Array.prototype.map.call(e.dataTransfer.files, function (f) { return f.name; });
      q('drop-result').textContent = 'Dropped: ' + (names.length ? names.join(', ') : 'nothing');
    });
    window.labDone();
  });
})();
