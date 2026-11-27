(function () {
  var $ = function (id) { return document.getElementById(id); };
  var q = window.labQ;
  window.labReady.then(function (flags) {
    // Native selects
    $('fruit').addEventListener('change', function () {
      var sel = $('fruit');
      var opt = sel.options[sel.selectedIndex];
      var value = opt.value;
      if (flags.has('lab-select-wrong-value')) {
        var next = sel.options[sel.selectedIndex + 1];
        if (next) value = next.value;
      }
      q('fruit-result').textContent = 'You picked: ' + opt.text + ' (value: ' + value + ')';
    });
    $('size').addEventListener('change', function () { q('size-result').textContent = 'Size value: ' + $('size').value; });
    $('toppings').addEventListener('change', function () {
      var v = Array.prototype.filter.call($('toppings').options, function (o) { return o.selected; }).map(function (o) { return o.value; });
      q('toppings-result').textContent = 'Toppings: ' + (v.length ? v.join(', ') : 'none');
    });
    $('hometown').addEventListener('change', function () {
      q('hometown-result').textContent = 'Home town value: ' + ($('hometown').value || 'none');
    });
    $('add-flavour').addEventListener('click', function () {
      var sel = $('flavour');
      var n = sel.options.length + 1;
      var o = document.createElement('option');
      o.value = 'flavour-' + n;
      o.textContent = 'New flavour ' + n;
      sel.appendChild(o);
      q('flavour-result').textContent = 'Flavours: ' + sel.options.length;
    });

    // Custom dropdown
    var btn = $('colour-btn');
    var list = $('colour-list');
    function setOpen(open) { list.hidden = !open; btn.setAttribute('aria-expanded', String(open)); }
    btn.addEventListener('click', function () { setOpen(list.hidden); });
    btn.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    Array.prototype.forEach.call(list.querySelectorAll('[role=option]'), function (li) {
      li.addEventListener('click', function () {
        Array.prototype.forEach.call(list.children, function (c) { c.setAttribute('aria-selected', String(c === li)); });
        btn.textContent = li.textContent;
        q('colour-result').textContent = 'Colour: ' + li.textContent + ' (value: ' + li.getAttribute('data-value') + ')';
        setOpen(false);
      });
    });

    // Autocomplete
    var input = $('city-q');
    var cl = $('city-list');
    var seq = 0;
    function showList(items) {
      cl.innerHTML = '';
      items.forEach(function (name) {
        var li = document.createElement('li');
        li.setAttribute('role', 'option');
        li.textContent = name;
        li.addEventListener('click', function () {
          input.value = name;
          cl.hidden = true;
          input.setAttribute('aria-expanded', 'false');
          q('city-result').textContent = 'Selected city: ' + name;
        });
        cl.appendChild(li);
      });
      cl.hidden = items.length === 0;
      input.setAttribute('aria-expanded', String(items.length > 0));
      q('city-count').textContent = items.length + ' suggestions';
    }
    input.addEventListener('input', function () {
      var text = input.value.trim();
      var mine = ++seq;
      if (!text) { showList([]); q('city-count').textContent = ''; return; }
      fetch('/api/lab/cities?q=' + encodeURIComponent(text)).then(function (r) { return r.json(); }).then(function (d) {
        if (mine === seq) showList(d.cities);
      });
    });

    // Linked dropdowns
    $('country').addEventListener('change', function () {
      var dest = $('destination');
      var country = $('country').value;
      q('cascade-result').textContent = 'No destination chosen';
      dest.disabled = true;
      dest.innerHTML = '<option value="">Loading</option>';
      if (!country) { dest.innerHTML = '<option value="">Choose a country first</option>'; return; }
      fetch('/api/lab/cities-by-country?country=' + encodeURIComponent(country)).then(function (r) { return r.json(); }).then(function (d) {
        if ($('country').value !== country) return;
        dest.innerHTML = '<option value="">Choose a destination</option>' + d.cities.map(function (c) {
          return '<option value="' + c.toLowerCase() + '">' + c + '</option>';
        }).join('');
        dest.disabled = false;
      });
    });
    $('destination').addEventListener('change', function () {
      var d = $('destination');
      q('cascade-result').textContent = d.value ? 'Trip to: ' + d.options[d.selectedIndex].text + ', ' + $('country').options[$('country').selectedIndex].text : 'No destination chosen';
    });
    window.labDone();
  });
})();
