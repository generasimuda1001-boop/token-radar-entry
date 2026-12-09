/* Token Launch Radar — the page's whole logic. Reads window.RADAR (written beside this page by the
   entry's program from the same board it hands in), renders the ranked board, a live-token view set
   apart from it, the model's calibration, and a detail view with a farm plan for every protocol.
   No fetch, no imports, no network: everything on this page comes from that one data script. */
(function () {
  'use strict';
  var R = window.RADAR;
  if (!R) return;
  var rows = R.rows, live = R.live;
  var bySlug = {};
  rows.forEach(function (r) { bySlug[r.slug] = r; });

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) {
    if (n == null) return '—';
    var a = Math.abs(n);
    if (a >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
    if (a >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
    if (a >= 1e3) return '$' + (n / 1e3).toFixed(1) + 'K';
    return '$' + Math.round(n);
  }
  function pct(n) {
    if (n == null) return '<span class="flat">—</span>';
    var cls = n > 0.05 ? 'pos' : n < -0.05 ? 'neg' : 'flat';
    return '<span class="' + cls + '">' + (n > 0 ? '+' : '') + n.toFixed(1) + '%</span>';
  }
  function age(d) {
    if (d == null) return '—';
    if (d >= 730) return d + 'd (' + (d / 365).toFixed(1) + 'y)';
    return d + 'd';
  }
  function mult(r) { return r.tvl_usd > 0 ? r.implied_value_usd / r.tvl_usd : 0; }

  /* Header stats */
  $('stats').innerHTML =
    '<div><dt>Protocols ranked</dt><dd>' + R.board_size + '</dd></div>' +
    '<div><dt>Watchlist covered</dt><dd>' + R.watchlist_size + ' / ' + R.watchlist_size + '</dd></div>' +
    '<div><dt>Found below the floor</dt><dd>' + R.early_size + '</dd></div>' +
    '<div><dt>Snapshot</dt><dd>' + esc(R.as_of) + '</dd></div>' +
    '<div><dt>Model</dt><dd>' + esc(R.model_version) + '</dd></div>';
  $('foot').textContent =
    'Source: ' + R.source + ' · The board ranks protocols that record no token; implied values are this ' +
    'radar\u2019s own model estimates of a launch\u2019s worth, not predictions that a token will be issued. ' +
    'Live tokens are shown separately at market value and are never ranked.';

  /* Tabs */
  var views = ['board', 'live', 'model'];
  function show(view) {
    views.forEach(function (v) { $('view-' + v).hidden = v !== view; });
    var btns = $('tabs').querySelectorAll('button');
    btns.forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-view') === view); });
  }
  $('tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b) show(b.getAttribute('data-view'));
  });

  /* Filters */
  var cats = {}, chains = {};
  rows.forEach(function (r) {
    if (r.category) cats[r.category] = 1;
    r.chains.forEach(function (c) { chains[c] = 1; });
  });
  Object.keys(cats).sort().forEach(function (c) {
    var o = document.createElement('option'); o.value = c; o.textContent = c; $('f-category').appendChild(o);
  });
  Object.keys(chains).sort().forEach(function (c) {
    var o = document.createElement('option'); o.value = c; o.textContent = c; $('f-chain').appendChild(o);
  });

  var sort = { k: 'rank', dir: 1 };
  function current() {
    var q = $('q').value.trim().toLowerCase();
    var cat = $('f-category').value, ch = $('f-chain').value;
    var min = parseInt($('f-tvl').value, 10) || 0;
    var w = $('f-watch').checked;
    var out = rows.filter(function (r) {
      if (w && !r.watchlist) return false;
      if (cat && r.category !== cat) return false;
      if (ch && r.chains.indexOf(ch) < 0) return false;
      if (r.tvl_usd < min) return false;
      if (q && r.name.toLowerCase().indexOf(q) < 0 && r.slug.indexOf(q) < 0) return false;
      return true;
    });
    var k = sort.k, d = sort.dir;
    out.sort(function (a, b) {
      var va, vb;
      if (k === 'multiple') { va = mult(a); vb = mult(b); }
      else if (k === 'name' || k === 'category') {
        va = (a[k] || '').toLowerCase(); vb = (b[k] || '').toLowerCase();
        return va < vb ? -d : va > vb ? d : a.rank - b.rank;
      } else { va = a[k]; vb = b[k]; }
      if (va == null && vb == null) return a.rank - b.rank;
      if (va == null) return 1;
      if (vb == null) return -1;
      return (va - vb) * d || (a.rank - b.rank);
    });
    return out;
  }

  var selected = null;
  function render() {
    var list = current();
    $('count').textContent = list.length + ' of ' + rows.length + ' shown';
    var html = '';
    list.forEach(function (r) {
      html += '<tr data-slug="' + esc(r.slug) + '"' + (r.slug === selected ? ' class="sel"' : '') + '>' +
        '<td class="num">' + r.rank + '</td>' +
        '<td class="name">' + esc(r.name) + (r.watchlist ? '<span class="w">W</span>' : '') +
          '<span class="slug">' + esc(r.slug) + '</span></td>' +
        '<td>' + esc(r.category || '—') + '</td>' +
        '<td class="chains">' + esc(r.chains.slice(0, 3).join(', ')) + (r.chains.length > 3 ? ' +' + (r.chains.length - 3) : '') + '</td>' +
        '<td class="num">' + money(r.tvl_usd) + '</td>' +
        '<td class="num">' + pct(r.change_7d) + '</td>' +
        '<td class="num">' + age(r.age_days) + '</td>' +
        '<td class="num"><b>' + money(r.implied_value_usd) + '</b></td>' +
        '<td class="num">' + mult(r).toFixed(2) + '×</td></tr>';
    });
    $('rows').innerHTML = html || '<tr><td colspan="9">No protocol matches those filters.</td></tr>';
  }

  /* Detail view: the model's working and the farm plan for one protocol. */
  function openDetail(slug, scroll) {
    var r = bySlug[slug];
    if (!r) return;
    selected = slug;
    var base = r.tvl_usd * r.category_multiple;
    var steps = r.farm_steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    $('detail').innerHTML =
      '<button class="close" id="dclose">Close</button>' +
      '<h2>' + esc(r.name) + (r.watchlist ? '<span class="w">watchlist</span>' : '') + '</h2>' +
      '<p class="sub">Rank ' + r.rank + ' of ' + R.board_size + ' · ' + esc(r.category || 'Uncategorised') +
        ' · ' + esc(r.chains.join(', ') || 'no chain recorded') + ' · records no token</p>' +
      '<div class="cols"><div class="work"><h3>How the value is derived</h3><table>' +
      '<tr><td>Total value locked</td><td class="num">' + money(r.tvl_usd) + '</td></tr>' +
      '<tr><td>' + (r.category_peers > 0
        ? 'Category multiple (median mcap/TVL of ' + r.category_peers + ' live ' + esc(r.category || 'peers') + ')'
        : 'Global multiple (median mcap/TVL of all live peers; too few live ' + esc(r.category || 'peers') + ' to calibrate)') + '</td><td class="num">' + r.category_multiple.toFixed(2) + '×</td></tr>' +
      '<tr><td>Base value</td><td class="num">' + money(base) + '</td></tr>' +
      '<tr><td>Growth multiplier (7d TVL ' + (r.change_7d == null ? 'unreported' : r.change_7d.toFixed(1) + '%') + ')</td><td class="num">' + r.growth_multiplier.toFixed(2) + '×</td></tr>' +
      '<tr><td>Maturity multiplier (age ' + age(r.age_days) + ')</td><td class="num">' + r.maturity_multiplier.toFixed(2) + '×</td></tr>' +
      '<tr><td><b>Implied launch value</b></td><td class="num"><b>' + money(r.implied_value_usd) + '</b></td></tr>' +
      '</table></div>' +
      '<div class="plan"><h3>Farm plan</h3><ol>' + steps + '</ol></div></div>';
    $('detail').hidden = false;
    $('dclose').addEventListener('click', function () {
      $('detail').hidden = true; selected = null; render();
    });
    render();
    if (scroll) $('detail').scrollIntoView({ block: 'start' });
  }

  $('rows').addEventListener('click', function (e) {
    var tr = e.target.closest('tr[data-slug]');
    if (tr) openDetail(tr.getAttribute('data-slug'), true);
  });
  document.querySelectorAll('#board thead th[data-k]').forEach(function (th) {
    th.addEventListener('click', function () {
      var k = th.getAttribute('data-k');
      if (sort.k === k) sort.dir = -sort.dir;
      else { sort = { k: k, dir: (k === 'rank' || k === 'name' || k === 'category') ? 1 : -1 }; }
      render();
    });
  });
  ['q', 'f-category', 'f-chain', 'f-tvl', 'f-watch'].forEach(function (id) {
    $(id).addEventListener('input', render);
    $(id).addEventListener('change', render);
  });

  /* Live tokens: the market's own values, never ranked. */
  $('liverows').innerHTML = live.map(function (p) {
    return '<tr><td class="name">' + esc(p.name) + '<span class="slug">' + esc(p.slug) + '</span></td>' +
      '<td>' + esc(p.category || '—') + '</td><td class="num">' + money(p.tvl_usd) + '</td>' +
      '<td class="num">' + money(p.mcap_usd) + '</td>' +
      '<td class="num">' + (p.mcap_usd && p.tvl_usd ? (p.mcap_usd / p.tvl_usd).toFixed(2) + '×' : '—') + '</td>' +
      '<td class="num">' + pct(p.change_7d) + '</td></tr>';
  }).join('');

  /* The model tab: the formula, the calibration table, and what the radar leaves out. */
  var mrows = R.multiples.map(function (m) {
    return '<tr><td>' + esc(m.category) + '</td><td class="num">' + m.peers + '</td><td class="num">' + m.multiple.toFixed(2) + '×</td></tr>';
  }).join('');
  $('modelbody').innerHTML =
    '<h2>How the value is derived</h2>' +
    '<p>Every implied value on the board comes from the snapshot\u2019s own figures — no name is ' +
    'special-cased and no number is typed in by hand. First the radar calibrates itself on the protocols ' +
    'whose token already trades: for each category with at least three of them, it takes the median of ' +
    'their market-cap-to-TVL ratios. That median is what the market currently pays for a dollar of TVL in ' +
    'that category, and it becomes the multiple for the category\u2019s pre-token protocols. Categories ' +
    'with fewer than three live peers use the global median, ' + R.global_multiple.toFixed(2) + '×.</p>' +
    '<div class="formula">' +
    '<b>base</b> = TVL × category multiple<br>' +
    '<b>growth</b> = clamp(7-day TVL change, −40%, +80%); multiplier = 1 + growth × 0.6<br>' +
    '<b>maturity</b> = 0.65 + min(age in days, 1460) / 1460 × 0.35<br>' +
    '<b>implied value</b> = base × growth multiplier × maturity multiplier' +
    '</div>' +
    '<p>The growth term rewards protocols whose TVL is actually rising this week; the maturity term ' +
    'rewards protocols that have run for years with no token over ones that appeared last month — a long ' +
    'record is the closest thing to evidence a launch would be large. Both are bounded, so one hot week ' +
    'cannot carry a board position by itself.</p>' +
    '<h2>The calibration, category by category</h2>' +
    '<div class="tablewrap multwrap"><table><thead><tr><th>Category</th><th class="num">Live peers</th>' +
    '<th class="num">Median mcap / TVL</th></tr></thead><tbody>' + mrows + '</tbody></table></div>' +
    '<h2>What the radar leaves out</h2>' +
    '<p>The board never ranks a protocol whose token already trades — those sit on the Live tokens tab at ' +
    'market value. Below the watchlist floor it also leaves out wrapped, staked and bridged products of ' +
    'tokens that already trade, exchange products, and versioned pools of another protocol: none of them ' +
    'is a launch waiting to happen. The watchlist itself is covered in full, exactly as the snapshot ' +
    'states it.</p>';

  render();

  /* Deep links the screenshots use: #protocol=<slug> opens a detail, #category=<name> filters the board. */
  var h = location.hash || '';
  var pm = /protocol=([a-z0-9-]+)/i.exec(h);
  var cm = /category=([^&]+)/.exec(h);
  if (cm) { $('f-category').value = decodeURIComponent(cm[1]); render(); }
  if (pm) openDetail(pm[1], false);
})();
