(function () {
  var $ = function (id) { return document.getElementById(id); };
  var q = window.labQ;
  window.labReady.then(function (flags) {
    $('alert-btn').addEventListener('click', function () {
      alert('Hello from the alert');
      q('dialog-result').textContent = 'Alert closed';
    });
    $('confirm-btn').addEventListener('click', function () {
      var ok = confirm('Delete report.txt?');
      if (ok || flags.has('lab-confirm-cancel-still-deletes')) {
        q('file-state').textContent = 'report.txt deleted';
        q('dialog-result').textContent = 'Deleted report.txt';
      } else {
        q('dialog-result').textContent = 'Delete cancelled';
      }
    });
    $('prompt-btn').addEventListener('click', function () {
      var name = prompt('What is your name?', 'Guest');
      q('dialog-result').textContent = name ? 'Hello, ' + name : 'No name given';
    });

    // Page modal
    var overlay = $('overlay');
    var opener = $('open-modal');
    function closeModal() { overlay.hidden = true; $('modal-error').textContent = ''; opener.focus(); }
    opener.addEventListener('click', function () { overlay.hidden = false; $('modal-email').value = ''; $('modal-email').focus(); });
    $('modal-cancel').addEventListener('click', closeModal);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !overlay.hidden) closeModal(); });
    $('modal-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = $('modal-email').value.trim();
      var valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
      if (!v && flags.has('lab-modal-empty-email-saves')) valid = true;
      if (!valid) {
        $('modal-error').textContent = v ? 'Enter a valid email address' : 'Email is required';
        return;
      }
      closeModal();
      q('modal-result').textContent = 'Settings saved for: ' + v;
    });

    // Native dialog
    $('open-native').addEventListener('click', function () { $('native-dialog').showModal(); q('native-result').textContent = 'Help dialog open'; });
    $('close-native').addEventListener('click', function () { $('native-dialog').close(); q('native-result').textContent = 'Help dialog closed'; });

    // Popup
    $('open-popup').addEventListener('click', function () {
      window.open('/lab-popup.html?from=button', 'labpopup', 'width=420,height=320');
    });
    window.labDone();
  });
})();
