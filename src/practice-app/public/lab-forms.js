(function () {
  var $ = function (id) { return document.getElementById(id); };
  var q = window.labQ;
  window.labReady.then(function (flags) {
    var form = $('profile-form');
    var notify = $('notify');
    notify.addEventListener('click', function () {
      notify.setAttribute('aria-checked', String(notify.getAttribute('aria-checked') !== 'true'));
    });
    $('volume').addEventListener('input', function () { q('volume-out').textContent = $('volume').value; });

    function setError(id, text) { $(id).textContent = text; return text !== ''; }
    function clearErrors() { ['err-name', 'err-email', 'err-password', 'err-age'].forEach(function (id) { $(id).textContent = ''; }); }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();
      var bad = false;
      var name = $('full-name').value.trim();
      var email = $('email').value.trim();
      var pw = $('password').value;
      var age = $('age').value;
      if (!name && !flags.has('lab-form-required-not-enforced')) bad = setError('err-name', 'Full name is required') || bad;
      if (!email) bad = setError('err-email', 'Email is required') || bad;
      else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) bad = setError('err-email', 'Enter a valid email address') || bad;
      if (!pw) bad = setError('err-password', 'Password is required') || bad;
      else if (pw.length < 8) bad = setError('err-password', 'Password must be at least 8 characters') || bad;
      if (age !== '' && (Number(age) < 0 || Number(age) > 120)) bad = setError('err-age', 'Age must be between 0 and 120') || bad;
      if (bad) { q('form-result').textContent = 'Form has errors. Nothing was submitted.'; return; }

      var interests = Array.prototype.filter.call(form.querySelectorAll('input[name=interests]'), function (c) { return c.checked; }).map(function (c) { return c.value; });
      if (flags.has('lab-form-checkbox-last-dropped')) interests = interests.slice(0, -1);
      var lines = [
        ['Full name', name], ['Email', email], ['Age', age || 'not given'], ['Phone', $('phone').value || 'not given'],
        ['Nickname', $('nickname').value || 'not given'], ['Search', $('search').value || 'not given'], ['Message', $('message').value || 'not given'],
        ['Interests', interests.length ? interests.join(', ') : 'none'],
        ['Contact', form.querySelector('input[name=contact]:checked').value],
        ['Notifications', notify.getAttribute('aria-checked') === 'true' ? 'on' : 'off'],
        ['Volume', $('volume').value], ['Start date', $('start-date').value || 'not given'], ['Start time', $('start-time').value || 'not given'],
        ['Colour', $('fav-colour').value], ['Bio', $('bio').textContent.trim() || 'not given'],
      ];
      var ul = document.createElement('ul');
      lines.forEach(function (l) { var li = document.createElement('li'); li.textContent = l[0] + ': ' + l[1]; ul.appendChild(li); });
      var box = q('form-result');
      box.textContent = '';
      var h = document.createElement('p');
      h.textContent = 'Form submitted';
      box.appendChild(h);
      box.appendChild(ul);
    });

    form.addEventListener('reset', function () {
      clearErrors();
      notify.setAttribute('aria-checked', 'false');
      $('bio').textContent = '';
      q('volume-out').textContent = '5';
      q('form-result').textContent = 'Nothing submitted yet';
    });
    window.labDone();
  });
})();
