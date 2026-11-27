(function () {
  var $ = function (id) { return document.getElementById(id); };
  var q = window.labQ;
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MIN = '2024-01-10';
  var MAX = '2026-12-31';
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var iso = function (y, m, d) { return y + '-' + pad(m + 1) + '-' + pad(d); };
  var utc = function (y, m, d) { return new Date(Date.UTC(y, m, d)); };
  var isoOf = function (dt) { return iso(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()); };
  var daysIn = function (y, m) { return utc(y, m + 1, 0).getUTCDate(); };
  var longOf = function (s) {
    var p = s.split('-');
    var dt = utc(+p[0], +p[1] - 1, +p[2]);
    return DAYS[dt.getUTCDay()] + ', ' + dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()] + ' ' + dt.getUTCFullYear();
  };

  window.labReady.then(function (flags) {
    // Native inputs
    var native = function () {
      q('native-result').textContent = 'date=' + $('birth').value + '; month=' + $('bill-month').value + '; time=' + $('alarm').value + '; datetime=' + $('meeting').value;
    };
    ['birth', 'bill-month', 'alarm', 'meeting'].forEach(function (id) { $(id).addEventListener('change', native); });

    var singleDate = '';
    var slot = '';
    function booking() {
      if (singleDate && slot) q('booking-result').textContent = 'Booking: ' + singleDate + ' at ' + slot;
    }

    // Calendar builder. onPick gets the ISO date string of the clicked day.
    function calendar(root, cfg) {
      var year = cfg.year;
      var month = cfg.month;
      root.className = 'cal';
      root.innerHTML = '';
      var head = document.createElement('div');
      head.className = 'cal-head';
      var prev = document.createElement('button');
      prev.type = 'button'; prev.className = 'btn'; prev.textContent = 'Previous month';
      var next = document.createElement('button');
      next.type = 'button'; next.className = 'btn'; next.textContent = 'Next month';
      var ms = document.createElement('select');
      ms.setAttribute('aria-label', 'Month');
      MONTHS.forEach(function (n, i) { var o = document.createElement('option'); o.value = String(i); o.textContent = n; ms.appendChild(o); });
      var ys = document.createElement('select');
      ys.setAttribute('aria-label', 'Year');
      [2024, 2025, 2026].forEach(function (y) { var o = document.createElement('option'); o.value = String(y); o.textContent = String(y); ys.appendChild(o); });
      head.appendChild(prev); head.appendChild(ms); head.appendChild(ys); head.appendChild(next);
      var title = document.createElement('div');
      title.setAttribute('role', 'status');
      title.setAttribute('data-testid', cfg.id + '-title');
      var grid = document.createElement('table');
      grid.className = 'cal-grid';
      root.appendChild(head); root.appendChild(title); root.appendChild(grid);

      function render() {
        ms.value = String(month); ys.value = String(year);
        title.textContent = MONTHS[month] + ' ' + year;
        prev.disabled = year === 2024 && month === 0;
        next.disabled = year === 2026 && month === 11;
        var html = '<thead><tr>' + ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(function (d) { return '<th scope="col">' + d + '</th>'; }).join('') + '</tr></thead><tbody>';
        var first = utc(year, month, 1).getUTCDay();
        var total = daysIn(year, month);
        var day = 1 - first;
        for (var w = 0; w < 6 && day <= total; w++) {
          html += '<tr>';
          for (var c = 0; c < 7; c++, day++) {
            if (day < 1 || day > total) { html += '<td></td>'; continue; }
            var s = iso(year, month, day);
            var blocked = s < MIN || s > MAX || (cfg.blackouts.indexOf(s) >= 0 && !flags.has('lab-date-blackout-selectable'));
            var pressed = cfg.isSelected(s);
            var inRange = cfg.isInRange ? cfg.isInRange(s) : false;
            html += '<td><button type="button" class="btn' + (inRange ? ' in-range' : '') + '" data-date="' + s + '" aria-label="' + day + ' ' + MONTHS[month] + ' ' + year + '" aria-pressed="' + pressed + '"' + (blocked ? ' disabled' : '') + '>' + day + '</button></td>';
          }
          html += '</tr>';
        }
        grid.innerHTML = html + '</tbody>';
        cfg.onView(year, month);
      }
      grid.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-date]');
        if (b && !b.disabled) { cfg.onPick(b.getAttribute('data-date')); render(); }
      });
      prev.addEventListener('click', function () { month--; if (month < 0) { month = 11; year--; } render(); });
      next.addEventListener('click', function () { month++; if (month > 11) { month = 0; year++; } render(); });
      ms.addEventListener('change', function () { month = +ms.value; render(); });
      ys.addEventListener('change', function () { year = +ys.value; render(); });
      render();
    }

    // Single date picker
    calendar($('cal-single'), {
      id: 'cal-single', year: 2024, month: 1,
      blackouts: ['2024-02-14', '2025-12-25', '2026-01-01'],
      isSelected: function (s) { return s === singleDate; },
      onView: function (y, m) { q('days-in-month').textContent = 'Days in ' + MONTHS[m] + ' ' + y + ': ' + daysIn(y, m); },
      onPick: function (s) {
        var value = s;
        if (flags.has('lab-date-off-by-one')) {
          var p = s.split('-');
          value = isoOf(utc(+p[0], +p[1] - 1, +p[2] - 1));
        }
        singleDate = value;
        q('picked-date').textContent = 'Selected date: ' + value;
        q('picked-long').textContent = 'Long form: ' + longOf(value);
        booking();
      },
    });

    // Range picker
    var rs = '';
    var re = '';
    function rangeText() {
      if (!rs) return 'Range: none';
      if (!re) return 'Start: ' + rs + ' (choose an end day)';
      var a = rs.split('-');
      var b = re.split('-');
      var n = Math.round((utc(+b[0], +b[1] - 1, +b[2]) - utc(+a[0], +a[1] - 1, +a[2])) / 86400000) + 1;
      return 'Range: ' + rs + ' to ' + re + ' (' + n + ' days)';
    }
    var rangeCal = $('cal-range');
    calendar(rangeCal, {
      id: 'cal-range', year: 2024, month: 2,
      blackouts: [],
      isSelected: function (s) { return s === rs || s === re; },
      isInRange: function (s) { return !!(rs && re && s > rs && s < re); },
      onView: function () {},
      onPick: function (s) {
        if (!rs || re) { rs = s; re = ''; }
        else if (s < rs) { re = rs; rs = s; }
        else { re = s; }
        q('range-result').textContent = rangeText();
      },
    });
    $('range-clear').addEventListener('click', function () {
      rs = ''; re = '';
      q('range-result').textContent = rangeText();
      Array.prototype.forEach.call(rangeCal.querySelectorAll('button[data-date]'), function (b) {
        b.setAttribute('aria-pressed', 'false'); b.classList.remove('in-range');
      });
    });

    // Time slots
    Array.prototype.forEach.call(document.querySelectorAll('input[name=slot]'), function (r) {
      r.addEventListener('change', function () {
        slot = r.value;
        q('slot-result').textContent = 'Slot: ' + slot;
        booking();
      });
    });
    window.labDone();
  });
})();
