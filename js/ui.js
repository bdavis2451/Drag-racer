// ===========================================================================
// UI — all menu screens (DOM based). Each screen is a function returning an
// element; UI.show() swaps it into #app.
// ===========================================================================
(function () {
  var DR = globalThis.DR, G = DR.Game, A = DR.Audio;
  var UI = DR.UI = {};

  // ------------------------------------------------------------ helpers
  function h(tag, props) {
    var el = document.createElement(tag), i, k;
    props = props || {};
    for (k in props) {
      var v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.slice(0, 2) === 'on') { el.addEventListener(k.slice(2), v); if (k === 'onclick') el._tap = true; }
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v);
    }
    for (i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(el, x); }); return; }
    el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }
  UI.h = h;
  function btn(label, onclick, cls, attrs) {
    var b = h('button', Object.assign({ class: 'btn ' + (cls || '') }, attrs || {}), label);
    b.addEventListener('click', function (e) { A.init(); A.resume(); A.click(); onclick && onclick(e); if (DR.Music) DR.Music.update(); });
    return b;
  }
  UI.btn = btn;
  function fmtHp(x) { return Math.round(x) + ' hp'; }
  function kgLb(kg) { return Math.round(kg * 2.2046) + ' lb'; }
  UI.speed = function (mph) { return G.state.settings.units === 'kmh' ? (mph * 1.609).toFixed(1) + ' km/h' : mph.toFixed(1) + ' mph'; };
  function et(x) { return x >= 90 ? '--.--' : x.toFixed(3) + 's'; }
  UI.et = et;

  UI.app = null;
  // Work spread over frames (~8 ms a frame) so screens appear at once:
  // UI.later for the current screen (dropped when the screen changes),
  // UI.warm for background cache warming (runs when nothing else is queued).
  var jobs = [], warmJobs = [], pumping = false;
  function pump() {
    var t0 = performance.now();
    while ((jobs.length || warmJobs.length) && performance.now() - t0 < 8) {
      var f = jobs.length ? jobs.shift() : warmJobs.shift();
      try { f(); } catch (e) { /* a stale job */ }
    }
    if (jobs.length || warmJobs.length) requestAnimationFrame(pump); else pumping = false;
  }
  function kick() { if (!pumping) { pumping = true; requestAnimationFrame(pump); } }
  // Draggable camera on a car view (garage, dealer, body shop, paint):
  // dragging zooms in a little and pans so the nose or tail can be seen up
  // close on small screens; pinch / mouse wheel zoom, double-tap resets.
  // The view never pans past its own edges.
  UI.dragCam = function (el) {
    var z = 1, tx = 0, ty = 0, pts = {}, last = null, pinch = null, lastTap = 0, moved = false;
    el.classList.add('dragcam');
    function apply(anim) {
      var w = el.clientWidth, hh = el.clientHeight, mx = (z - 1) / 2 * w, my = (z - 1) / 2 * hh;
      tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty));
      el.style.transition = anim ? 'transform .2s ease-out' : 'none';
      el.style.transform = z === 1 ? '' : 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + z.toFixed(3) + ')';
    }
    function zoomTo(nz, anim) { var k = nz / z; tx *= k; ty *= k; z = Math.max(1, Math.min(2.6, nz)); apply(anim); }
    function ids() { return Object.keys(pts); }
    el.addEventListener('pointerdown', function (e) {
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      moved = false; last = { x: e.clientX, y: e.clientY };
      if (ids().length === 2) { var a = pts[ids()[0]], b = pts[ids()[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: z }; }
    });
    el.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (pinch && ids().length >= 2) { var a = pts[ids()[0]], b = pts[ids()[1]]; zoomTo(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, pinch.d)); moved = true; return; }
      var dx = e.clientX - last.x, dy = e.clientY - last.y;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 4) return;
      if (!moved && z === 1) zoomTo(1.6, true);
      moved = true; last = { x: e.clientX, y: e.clientY };
      var sc = UI.scale(); tx += dx / sc; ty += dy / sc; apply(false);
    });
    function up(e) {
      delete pts[e.pointerId];
      if (ids().length < 2) pinch = null;
      if (!moved && e.type === 'pointerup') {
        var now = Date.now();
        if (now - lastTap < 320) { z = 1; tx = 0; ty = 0; apply(true); lastTap = 0; } else lastTap = now;
      }
    }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', function (e) { e.preventDefault(); zoomTo(z * (e.deltaY < 0 ? 1.12 : 1 / 1.12), true); }, { passive: false });
    return el;
  };
  UI.later = function (fn) { jobs.push(fn); kick(); };
  UI.warm = function (fn) { warmJobs.push(fn); kick(); };
  // A car preview canvas that draws itself a frame or two later.
  UI.lazyPreview = function (cls, inst, opts) {
    var c = h('canvas', { class: cls });
    UI.later(function () { DR.drawPreview(c, inst, opts); });
    return c;
  };

  UI.show = function (fn, arg) {
    if (UI.cleanup) { try { UI.cleanup(); } catch (e) { /* ignore */ } }
    UI.cleanup = null;
    jobs.length = 0;
    // a dialog belongs to the screen it was opened on: leaving closes it
    if (!UI.refreshing) document.querySelectorAll('.modal').forEach(function (m) { m.parentNode.removeChild(m); });
    // redrawn in place: every scrolled row and list keeps its place
    var scrolls = UI.refreshing && UI.cur && UI.cur.fn === fn ? scrollSnap() : null;
    UI.app.innerHTML = '';
    UI.app.appendChild(fn(arg));
    UI.cur = { fn: fn, arg: arg };
    if (DR.Music) DR.Music.screen(fn);
    UI.app.querySelectorAll('input[type=range]').forEach(rangeFill);
    if (scrolls) { scrollRestore(scrolls); requestAnimationFrame(function () { scrollRestore(scrolls); showSelected(true); }); }
    else requestAnimationFrame(function () { showSelected(false); });
  };
  // Which tab, category or slot each screen was last on, kept in the save so
  // the game reopens where you left it. UI.memory(owner) is true once per
  // loaded game (time to read G.state.ui); UI.remember stores and saves.
  var memLoaded = {}, memTimer = null;
  UI.memory = function (owner) {
    if (memLoaded[owner] === G.state) return null;
    memLoaded[owner] = G.state;
    return G.state.ui || {};
  };
  UI.remember = function (o) {
    var m = G.state.ui || (G.state.ui = {}), changed = false;
    for (var k in o) if (m[k] !== o[k]) { m[k] = o[k]; changed = true; }
    if (changed) { clearTimeout(memTimer); memTimer = setTimeout(function () { G.save(); }, 400); }
  };
  // scroll positions by element class and position among its look-alikes
  function scrollKeys() {
    var seen = {}, out = [];
    UI.app.querySelectorAll('*').forEach(function (el) {
      if (el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1) return;
      var k = el.tagName + '.' + el.className, n = seen[k] = (seen[k] || 0) + 1;
      out.push([k + '#' + n, el]);
    });
    return out;
  }
  function scrollSnap() { var m = {}; scrollKeys().forEach(function (e) { if (e[1].scrollLeft || e[1].scrollTop) m[e[0]] = [e[1].scrollLeft, e[1].scrollTop]; }); return m; }
  function scrollRestore(m) { scrollKeys().forEach(function (e) { var v = m[e[0]]; if (v) { e[1].scrollLeft = v[0]; e[1].scrollTop = v[1]; } }); }
  // a selected chip or tab that sits off the edge of its row slides into the middle
  function showSelected(smooth) {
    UI.app.querySelectorAll('.schips').forEach(function (row) {
      var on = row.querySelector('.on');
      if (!on || row.scrollWidth <= row.clientWidth + 1) return;
      var l = on.offsetLeft, r = l + on.offsetWidth;
      if (l >= row.scrollLeft && r <= row.scrollLeft + row.clientWidth) return;
      var to = Math.max(0, l - (row.clientWidth - on.offsetWidth) / 2);
      if (smooth && row.scrollTo) row.scrollTo({ left: to, behavior: 'smooth' }); else row.scrollLeft = to;
    });
  }
  // sliders fill their track up to the value (CSS --p)
  function rangeFill(el) {
    var lo = +el.min || 0, hi = el.max === '' ? 100 : +el.max;
    el.style.setProperty('--p', (hi > lo ? (el.value - lo) / (hi - lo) * 100 : 0) + '%');
  }
  document.addEventListener('input', function (e) { if (e.target && e.target.type === 'range') rangeFill(e.target); }, true);
  // UI.refreshing: the screen is being redrawn in place, not opened
  UI.refresh = function () { if (UI.cur) { UI.refreshing = true; try { UI.show(UI.cur.fn, UI.cur.arg); } finally { UI.refreshing = false; } } };
  // Back (Android back button, browser back, Escape): close the top dialog,
  // otherwise press the screen's own back / quit button.
  UI.goBack = function () {
    var ms = document.querySelectorAll('.modal');
    if (ms.length) { var m = ms[ms.length - 1]; m.parentNode.removeChild(m); return true; }
    var root = UI.app && UI.app.firstChild;
    if (root && root._back) { root._back(); return true; }
    var b = UI.app && (UI.app.querySelector('.top .back') || UI.app.querySelector('.controls .quit'));
    if (b && b.offsetParent !== null) { b.click(); return true; }
    return false;
  };

  var toastT = 0;
  UI.toast = function (msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.className = 'show';
    clearTimeout(toastT); toastT = setTimeout(function () { t.className = ''; }, 2200);
  };
  UI.modal = function (content) {
    var m = h('div', { class: 'modal' }, h('div', { class: 'panel' }, content));
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    function close() { if (m.parentNode) m.parentNode.removeChild(m); }
    document.body.appendChild(m);
    return close;
  };
  // "?" info (QoL, Nov 28): a small button beside a label; a tap shows a
  // short card over the screen (tap anywhere to close it). body: a string,
  // an array of strings / nodes (one paragraph each), or a function that
  // returns them (worked out when the card opens).
  UI.info = function (title, body, cls, topic) {
    var b = h('button', { class: 'infob' + (cls ? ' ' + cls : ''), title: 'More about ' + title, 'aria-label': 'More about ' + title }, '?');
    b.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); UI.infoCard(title, typeof body === 'function' ? body() : body, topic); });
    return b;
  };
  // ---------------------------------------------------------------- posters
  // An event as a poster (the refinement pass, Dec 3: fewer words): its
  // picture and tag, its name, when, a row of chips (distance, field, pay),
  // an open lock when winning it opens something, one status line, a short lock or
  // warning, the button. Everything else is in Details (a tap).
  // o: { cls, art, tag, badges[], title, when, chips[], gift, status,
  //      lock, warn, note, details[], foot[], way (a chip element, first) }
  UI.poster = function (o) {
    var det = (o.details || []).filter(function (x) { return x != null && x !== ''; });
    var card = h('div', { class: 'ecard poster ' + (o.cls || '') });
    var body = h('div', { class: 'pdet' }, det.map(function (x) { return typeof x === 'string' ? h('div', { class: 'gsmall' }, x) : x; }));
    var more = det.length ? h('button', { class: 'pmore', onclick: function (e) { e.stopPropagation(); card.classList.toggle('open'); more.textContent = card.classList.contains('open') ? 'Less ▴' : 'Details ▾'; } }, 'Details ▾') : null;
    if (o.art) card.appendChild(h('div', { class: 'ecvwrap' }, o.art, o.tag ? h('span', { class: 'etype' }, o.tag) : null, o.badges || null));
    else if (o.tag) card.appendChild(h('div', { class: 'drow' }, h('span', { class: 'clbadge sm' }, o.tag), h('div', { class: 'grow' }, h('div', { class: 'acc ename' }, o.title)), o.badges || null));
    if (o.art) card.appendChild(h('div', { class: 'pix small' }, o.title));
    if (o.when) card.appendChild(h('div', { class: 'dim gsmall' }, o.when));
    var chips = (o.chips || []).filter(Boolean);
    // (owner, Dec 8) o.way: how the car gets there, a chip that opens the load-up
    if (chips.length || o.gift || o.way) card.appendChild(h('div', { class: 'pchips' }, o.way || null, chips.map(function (c) { return h('span', { class: 'pchip' }, c); }), o.gift ? h('span', { class: 'pchip gift', title: 'Winning it opens something new' }, '🔓') : null));
    if (o.status) card.appendChild(typeof o.status === 'string' ? h('div', { class: 'acc gsmall' }, o.status) : o.status);
    if (o.note) card.appendChild(h('div', { class: 'acc gsmall' }, o.note));
    if (o.warn) card.appendChild(h('div', { class: 'warn gsmall' }, '⚠ ' + o.warn));
    if (o.lock) card.appendChild(h('div', { class: 'warn gsmall' }, '🔒 ' + DR.shortLock(o.lock)));
    card.appendChild(body);
    card.appendChild(h('div', { class: 'efoot' }, more || h('span', {}), o.foot || null));
    return card;
  };
  // a lock, shortened for a card (the full reason stays in the toast)
  // where a part opens, short for the shop's cards (the idea sweep, Dec 3:
  // "Street night 1", "Class 1 · S2", "Circuit 2 · S3"; the full line on a tap)
  DR.shortWhere = function (t) {
    t = String(t || '');
    var m = /^The street: (.+)$/.exec(t); if (m) return m[1];
    m = /^(Class|Circuit) (\d+), section (\d+)$/.exec(t); if (m) return m[1] + ' ' + m[2] + ' · S' + m[3];
    m = /^Circuit (\d+) Championship$/.exec(t); if (m) return 'Circuit ' + m[1] + ' Champ';
    return t;
  };
  DR.shortLock = function (t) {
    t = String(t || '');
    var m;
    if ((m = /^Beat the King of .* first$/.exec(t))) return 'Beat the class King first';
    if ((m = /^Clear (\d+) events in section (\d+) first$/.exec(t))) return 'Clear ' + m[1] + ' in section ' + m[2];
    if ((m = /^Clear (\d+) of the \d+ events in section (\d+) first$/.exec(t))) return 'Clear ' + m[1] + ' in section ' + m[2];
    if ((m = /^Clear the \w+ sections first$/.exec(t))) return 'Clear the sections first';
    if ((m = /^(You raced it|Your team raced it|Raced) this week: it runs again (next .*)$/.exec(t))) return 'Again ' + m[2];
    if ((m = /^Win the two street nights first/.exec(t))) return 'Win both street nights';
    if ((m = /^Win the two night sprints first/.exec(t))) return 'Win both night sprints';
    if ((m = /^Win (.*) first$/.exec(t))) return 'Win ' + m[1];
    var s = t.split(/[:(]/)[0].trim(), w = s.split(/\s+/);
    return w.length > 7 ? w.slice(0, 7).join(' ') + '…' : s;
  };
  UI.infoCard = function (title, body) {
    var paras = (Array.isArray(body) ? body : [body]).filter(function (x) { return x != null && x !== ''; })
      .map(function (x) { return typeof x === 'string' ? h('p', {}, x) : x; });
    var m = h('div', { class: 'modal infomodal' }, h('div', { class: 'panel infocard' }, h('div', { class: 'infot' }, title), paras, h('div', { class: 'infox' }, 'Tap anywhere to close')));
    m.addEventListener('click', function (e) { e.stopPropagation(); if (m.parentNode) m.parentNode.removeChild(m); });
    document.body.appendChild(m);
  };
  // a long text kept to its first sentence on screen, the whole of it behind
  // "?" (short texts stay as they are)
  UI.brief = function (text, title, max, topic) {
    max = max || 90;
    if (!text || text.length <= max) return text;
    var m = /^(.+?[.!?])(\s|$)/.exec(text);
    var first = m && m[1].length <= max + 40 ? m[1] : text.slice(0, max).replace(/\s+\S*$/, '') + '…';
    return [first + ' ', UI.info(title || 'More', text, null, topic)];
  };
  // a title with its "?" beside it
  UI.titled = function (tag, cls, text, infoTitle, body) {
    return h(tag, { class: cls }, text, body ? UI.info(infoTitle || (typeof text === 'string' ? text : 'this'), body) : null);
  };
  // ---------------------------------------------------------------- the ladder board
  // (owner, Dec 4: docs/features/ladder-presentation.md) the career's road
  // as picture cards like the street spots: what you can race now, soonest
  // first; a section done folds to one card; the next section lies face
  // down; the King's (the Champion's) car is the last card. Above it the
  // class as a badge (only the classes you've reached) and one progress line.
  // A card: { cls, art, dist, title, when, line, lineCls, glyph, sel, next, isNew, flip, onclick }
  UI.lcard = function (o) {
    return h('div', { class: 'lcard ev ' + (o.cls || '') + (o.sel ? ' sel' : '') + (o.next ? ' next' : '') + (o.flip ? ' flip' : ''), onclick: o.onclick },
      h('div', { class: 'lpic' }, o.art || null, o.dist ? h('span', { class: 'pix spotdist' }, o.dist) : null, o.isNew ? h('span', { class: 'pix lnew' }, 'NEW') : o.tag ? h('span', { class: 'pix lnew' }, o.tag) : null,
        o.fit ? h('span', { class: 'pix lfit ' + (o.fit.ok ? 'ok' : 'no') }, o.fit.text) : null),
      h('div', { class: 'acc ename' }, o.title),
      o.when ? h('div', { class: 'gsmall dim' }, o.when) : null,
      o.line ? h('div', { class: 'gsmall' + (o.lineCls ? ' ' + o.lineCls : '') }, o.line) : null,
      h('span', { class: 'rglyph' }, o.glyph || ''));
  };
  // a section folded (done) or face down (not open yet): a title and a line or two
  UI.lcover = function (cls, title, lines, onclick) {
    return h('div', { class: 'lcard ' + cls, onclick: onclick }, h('div', { class: 'lcover' }, h('div', { class: 'pix small' }, title), lines.map(function (l) { return l ? h('div', { class: 'gsmall dim' }, l) : null; })));
  };
  // the progress line: S1 ✓ ─ S2 ●●○ ─ S3 ─ KING. secs: [{ label, state: done | cur | future, w, need }]
  UI.lprogress = function (secs, end, info) {
    var out = [];
    secs.forEach(function (x, i) {
      if (i) out.push(h('span', { class: 'lsep' }, '─'));
      var pips = '', k;
      if (x.state === 'cur') for (k = 0; k < x.need; k++) pips += k < x.w ? '●' : '○';
      out.push(h('span', { class: 'ls ' + x.state }, x.label + (x.state === 'done' ? ' ✓' : pips ? ' ' + pips : '')));
    });
    out.push(h('span', { class: 'lsep' }, '─'), h('span', { class: 'ls ' + end.state + ' lend' }, end.label));
    return h('div', { class: 'lprog' }, out, info || null);
  };
  // the class you're looking at; ◀ ▶ step between the classes you've reached
  UI.lbadge = function (title, prev, next, extra) {
    return h('div', { class: 'lbadge' }, prev ? btn('◀', prev, 'small') : null, h('span', { class: 'pix acc lbtitle' }, title), next ? btn('▶', next, 'small') : null, h('span', { class: 'grow' }), extra || null);
  };
  // a new class: its name in big letters, the first time you see it
  // (it stays up for 6 s, through a redraw; it grows in only the first time)
  var banners = {};
  UI.lbanner = function (key, sub, title) {
    if (sub) banners[key] = { sub: sub, title: title, until: Date.now() + 6000, first: true };
    var b = banners[key]; if (!b || Date.now() > b.until) return null;
    var el = h('div', { class: 'lbanner' + (b.first ? ' anim' : '') }, h('div', { class: 'gsmall acc' }, b.sub), h('div', { class: 'pix' }, b.title)); b.first = false; return el;
  };
  // when an event's next race is (now if it's on): the cards' order
  UI.lsoon = function (slot) { var w = slot && G.slotWindow ? G.slotWindow(slot) : null; return !w ? Infinity : w.open ? G.now() : w.start; };
  // the card's date: "On now", or "Wed Mar 8 • 6 PM"
  UI.lwhen = function (slot) { var w = slot && G.slotWindow ? G.slotWindow(slot) : null; return !w ? '' : w.open ? 'On now' : DR.Cal.fmt(w.start); };
  // cards not looked at yet: NEW, and they flip over the first time they
  // show (key: 'd' + a drag event's id, 'c' + a circuit event's). The first
  // look at a board counts everything open then as seen (old saves, a new game)
  var flipped = {};
  UI.lseen = function (map, key) { var c = G.careerState(); return !c[map] || !!c[map][key]; };
  UI.lsee = function (map, key) { var c = G.careerState(); if (!c[map] || c[map][key]) return; c[map][key] = 1; G.save(); };
  UI.lseenInit = function (map, keys) { var c = G.careerState(); if (c[map]) return; c[map] = {}; keys.forEach(function (k) { c[map][k] = 1; }); G.save(); };
  // (the screen can draw twice as it opens: the flip plays through its first 0.65 s)
  UI.lflip = function (key) { var t = flipped[key]; if (t == null) { flipped[key] = Date.now(); return true; } return Date.now() - t < 650; };
  UI.confirm = function (text, yes, yesLabel) {
    var close = UI.modal([h('p', { class: 'pix' }, text), h('div', { class: 'row', style: { justifyContent: 'flex-end', marginTop: '10px' } },
      btn('Cancel', function () { close(); }), btn(yesLabel || 'Yes', function () { close(); yes(); }, 'primary'))]);
  };

  UI.top = function (t, b, x) { return top(t, b, x); };
  // ♪ in every header: menu music on/off in one tap
  function musicBtn() {
    if (!DR.Music) return null;
    var b = h('button', { class: 'musbtn', title: 'Menu music on/off', 'aria-label': 'Menu music on/off' });
    // a pixel eighth note
    b.innerHTML = '<svg viewBox="0 0 12 14" width="15" height="17" shape-rendering="crispEdges" fill="currentColor"><rect x="5" y="1" width="2" height="9"/><rect x="7" y="1" width="2" height="1"/><rect x="8" y="2" width="2" height="1"/><rect x="9" y="3" width="2" height="2"/><rect x="2" y="9" width="4" height="4"/><rect x="1" y="10" width="1" height="2"/><rect x="6" y="10" width="1" height="2"/></svg>';
    function show() { var on = DR.Music.on(); b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    b.addEventListener('click', function (e) { e.stopPropagation(); DR.Music.toggle(); show(); UI.toast(DR.Music.on() ? 'Menu music on' : 'Menu music off'); });
    show();
    return b;
  }
  UI.musicBtn = musicBtn;
  // the clock (opens Home: the bed, the bench, the bills)
  function clockBtn() {
    if (!DR.Cal || !G.state || !G.state.started) return null;
    var b = btn('', function () { UI.show(UI.Home); }, 'small clockchip', { title: 'Home: sleep, work, bills' });
    clockText(b);
    return b;
  }
  // the date and time, with a short form (weekday and time) for narrow screens
  function clockText(b) {
    var t = G.now(), full = DR.Cal.fmt(t), d = DR.Cal.date(t);
    b.innerHTML = '';
    b.appendChild(h('span', { class: 'ck-full' }, full));
    b.appendChild(h('span', { class: 'ck-short' }, DR.Cal.WD[d.wd] + ' ' + full.split('•').pop().trim()));
  }
  UI.clockRefresh = function () { Array.prototype.forEach.call(document.querySelectorAll('.clockchip'), clockText); };
  function top(title, back, extra) {
    return h('div', { class: 'top' },
      back ? btn('◀', back, 'back') : null,
      h('h1', {}, title),
      clockBtn(), DR.Phone ? DR.Phone.button() : null, musicBtn(), h('div', { class: 'money', id: 'money' }, DR.money(G.state.money)), extra || null);
  }
  // The garage's two work areas share one header: back to the garage, a row
  // of tabs, the money. Upgrade = everything that makes the car quicker,
  // Style = everything that makes it look good.
  UI.SECTIONS = {
    upgrade: [['parts', 'Parts', function () { UI.openShop(); }], ['pkg', 'Packs', function () { UI.openPackages(); }],
      ['inv', 'Shelf', function () { UI.show(UI.Inventory); }],
      ['tune', 'Setup', function () { UI.show(UI.Tune); }], ['dyno', 'Dyno', function () { UI.show(UI.Dyno); }], ['log', 'Log', function () { UI.show(UI.Logbook); }]],
    style: [['body', 'Body Kits', function () { UI.show(UI.Body); }], ['paint', 'Paint', function () { UI.show(UI.Paint); }]]
  };
  UI.sectionTop = function (section, active, onLeave) {
    var inst = G.car();
    function badge(id) {
      if (id === 'parts' && G.newPartsCount && G.newPartsCount()) return 'NEW';
      if (id === 'body' && G.newVisCount && G.newVisCount()) return 'NEW';
      if (id === 'parts' && inst) { var n = G.state.inv.filter(function (it) { return !it.stock && !G.partFitIssue(it, inst); }).length; return n ? String(n) : ''; }
      if (id === 'inv') return G.state.inv.length ? String(G.state.inv.length) : '';
      return '';
    }
    var tabs = h('div', { class: 'schips stabs' }, UI.SECTIONS[section].map(function (t) {
      var b = badge(t[0]);
      return btn([h('span', {}, t[1]), b ? h('span', { class: b === 'NEW' ? 'newdot' : 'tcount' }, b) : null], function () { if (t[0] === active) return; if (onLeave) onLeave(); t[2](); }, 'chip stab' + (t[0] === active ? ' on' : ''));
    }));
    var rem = {}; rem['sec_' + section] = active; UI.remember(rem);
    // (the tab you're on scrolled into view)
    setTimeout(function () { var on = tabs.querySelector('.stab.on'); if (on && tabs.scrollWidth > tabs.clientWidth) tabs.scrollLeft = Math.max(0, on.offsetLeft - tabs.clientWidth / 2 + on.offsetWidth / 2); }, 0);
    return h('div', { class: 'top sectop' },
      btn('◀', function () { if (onLeave) onLeave(); if (UI.pitReturn && UI.pitReturn()) return; UI.show(UI.Garage); }, 'back'),
      h('h1', { class: 'sectitle' }, section === 'upgrade' ? 'UPGRADE' : 'STYLE'), tabs,
      clockBtn(), DR.Phone ? DR.Phone.button() : null, musicBtn(), h('div', { class: 'money', id: 'money' }, DR.money(G.state.money)));
  };
  // open a section on the tab it was last left on
  UI.openSection = function (section) {
    var last = (G.state.ui || {})['sec_' + section], tabs = UI.SECTIONS[section];
    (tabs.filter(function (t) { return t[0] === last; })[0] || tabs[0])[2]();
  };
  function updMoney() { var m = document.getElementById('money'); if (m) m.textContent = DR.money(G.state.money); }
  UI.updMoney = updMoney;

  function previewCanvas(inst, w, hgt, opts) {
    var c = h('canvas', { class: 'preview', width: w || 300, height: hgt || 130 });
    DR.drawPreview(c, inst, opts);
    return c;
  }
  UI.previewCanvas = previewCanvas;

  function statsGrid(pairs) {
    var g = h('div', { class: 'stats' });
    pairs.forEach(function (p) { if (p) { g.appendChild(h('div', { class: 'k' }, p[0])); g.appendChild(h('div', { class: 'v ' + (p[2] || '') }, p[1])); } });
    return g;
  }

  // sim mode: no failure odds, no advice: what each part is rated for
  // against what the build asks of it
  function ratingsBox(S) {
    var r = S.risk, hp = S.peakHp + S.nosHp, lbft = S.peakTq + (S.nosW ? S.nosW / (4000 * 2 * Math.PI / 60) * 0.7376 : 0), L = 0.7376;
    var rows = [['Engine internals', S.safeHp, hp, ' hp'], ['Fuel system', S.fuelW / DR.HP, S.fuelDemand, ' hp'],
      S.fiType !== 'none' && !S.diesel ? ['Knock point' + (S.nosKnock ? ' on the spray' : '') + ' (power stops at ' + (S.knockTop - (S.nosKnock || 0)) + ')', DR.knockSafe(S), S.boostSet, ' psi'] : null,
      ['Rev limit (valvetrain/bottom end)', S.mech, S.red, ' rpm'],
      ['Transmission', S.trMaxTq * L, lbft, ' lb-ft'],
      S.clCap ? ['Clutch', S.clCap * L, lbft, ' lb-ft'] : null,
      ['Axles (launch hit)', S.axleTq * L, (r.hit || 0) * L, ' lb-ft'],
      S.shell < Infinity ? ['Body', S.shell, hp, ' hp'] : null];
    return [h('div', { class: 'ratings' }, rows.filter(Boolean).map(function (x) {
      var k = x[2] / Math.max(1, x[1]), cls = k > 1 ? 'bad' : k > 0.9 ? 'warn' : '';
      return h('div', { class: 'rrow' }, h('span', { class: 'dim' }, x[0]), h('span', { class: cls }, Math.round(x[2]) + ' / ' + Math.round(x[1]) + x[3]));
    }))];
  }
  function riskBox(S) {
    if (G.simMode()) return ratingsBox(S);
    var r = S.risk, out = [];
    if (r.engine > 0.001) out.push(h('div', { class: 'warnbox' }, 'Engine failure risk: ' + Math.round(r.engine * 100) + '% per run'));
    if (r.trans > 0.001) { var tw = DR.transWeak && DR.transWeak(S.transId); out.push(h('div', { class: 'warnbox' }, 'Transmission failure risk: ' + Math.round(r.trans * 100) + '% per run' + (tw ? ' (the ' + tw.name.toLowerCase() + ' go first)' : ''))); }
    if (r.axle > 0.001) out.push(h('div', { class: 'warnbox' }, 'Broken axle risk: ' + Math.round(r.axle * 100) + '% per run'));
    if (r.chassis > 0.001) out.push(h('div', { class: 'warnbox' }, 'Cracked chassis risk: ' + Math.round(r.chassis * 100) + '% per run',
      S.caged && UI.Parts ? btn('Tube chassis', function () { Array.prototype.forEach.call(document.querySelectorAll('.modal'), function (m) { m.remove(); }); UI.show(UI.Parts, 'chassis'); }, 'small go') : null));
    // (QoL, Nov 28) the notes behind the numbers (what limits the build and
    // what fixes it) open from one button, with how many there are
    if (r.notes.length) out.push(h('div', { class: 'whyrow' }, btn('Why? (' + r.notes.length + ' note' + (r.notes.length > 1 ? 's' : '') + ')', function (e) {
      if (e) e.stopPropagation();
      UI.infoCard('What limits this build', r.notes.map(function (n) { return '• ' + n; }));
    }, 'small whybtn')));
    return out;
  }
  UI.riskBox = riskBox;

  function carStats(inst, S) {
    var tr = DR.TRANS[S.transId];
    return statsGrid([
      ['Engine', S.eng.name + (S.diesel ? '' : ' • ' + S.cr + ':1' + (S.eng.di ? ', direct injection' : ''))],
      ['Power', fmtHp(S.peakHp) + (S.nosHp ? ' +' + S.nosHp + ' N2O' : ''), 'acc'],
      ['Torque', Math.round(S.peakTq) + ' lb-ft'],
      S.fiType !== 'none' ? ['Boost', S.boostSet.toFixed(1) + ' psi ' + (S.tbs && S.tbs.name ? S.tbs.name : DR.FI[S.fiId].name.replace('Factory ', ''))] : null,
      S.fiType !== 'none' ? ['Intake air', Math.round(S.iat) + ' C / ' + Math.round(S.iat * 1.8 + 32) + ' F at full boost' + (S.diesel ? '' : ' • knocks past ' + S.knock + ' psi, power stops at ' + S.knockTop + (S.nosKnock ? ' (' + S.nosKnock + ' psi sooner on the spray)' : '')), S.iat > 75 || S.boostSet > S.knockTop - (S.nosKnock || 0) + 0.5 ? 'bad' : ''] : null,
      ['Weight', kgLb(S.m) + ' (' + Math.round(S.f * 100) + '% front)'],
      ['Drive', S.drive + ', ' + S.ratios.length + '-spd ' + { manual: 'manual', auto: 'auto', seq: 'sequential', dct: 'DCT' }[tr.type]],
      ['Gearbox', tr.name.replace(' · ', ', ') + ' • holds ' + Math.round(tr.holds || tr.maxTq * 0.7376) + ' lb-ft' + (tr.est ? ' (est.)' : ''), DR.transLoad(S) > (tr.holds || tr.maxTq * 0.7376) * 1.05 ? 'bad' : ''],
      tr.type === 'auto' ? ['Converter', S.stall + ' stall' + (S.tbrake ? ' + transbrake' : ', foot brake')] : null,
      ['Tires', S.tire.name],
      ['Chassis', (S.shell === Infinity ? 'takes any power' : 'takes ' + Math.round(S.shell) + ' hp') + ' • ' + ['no roll bar', 'roll bar', 'roll cage'][S.tech || 0], S.peakHp + S.nosHp > S.shell ? 'bad' : ''],
      ['Visual rating', DR.starText(DR.starRating(inst)), 'acc'],
      inst.best && inst.best.q ? ['Best 1/4', inst.best.q.toFixed(3) + 's', 'acc'] : null,
      inst.best && inst.best.e ? ['Best 1/8', inst.best.e.toFixed(3) + 's', 'acc'] : null
    ]);
  }

  // The turbo spec sheet: the hardware, and what it does on this engine at
  // the boost you'd run (the car's boost, or 15 psi for a new turbo): where
  // boost starts and where it's full on a full-throttle pull, the most it
  // can hold at each rpm, and a boost chart.
  function turboSheet(inst, fiId, S0, S1) {
    var u = DR.FI[fiId], e = S1.eng, t = DR.turboSpec(fiId, e);
    if (!t || !S1.tb) return null;
    var psi = S1.dsl && S0.fiId !== fiId ? S1.boostSet : S0.fiId === fiId || (DR.FI[S0.fiId].type === 'turbo' && S0.boostSet > 0) ? S0.boostSet : 15;
    psi = Math.min(psi, u.maxBoost || psi);
    var pull = DR.turboPull(S1, 500, 1500, psi), steady = DR.spoolAt(S1, psi);
    var type = t.compound ? 'Compound turbos (a big low-pressure turbo feeding a small high-pressure one)' : t.seq ? 'Sequential twins (one small turbo, the second joins at ~' + Math.round(t.seq / 100) * 100 + ' rpm)' : t.twin ? 'Twin turbos (a pair)' : 'Single turbo';
    var r100 = function (x) { return Math.round(x / 100) * 100; };
    var rows = [
      ['Type', type + (t.vgt ? ', variable vanes' : '')],
      ['Compressor', (t.compound ? 'small: ' : '') + 'inducer ' + t.comp + ' mm, exducer ' + (t.cex || Math.round(t.comp * 1.33)) + ' mm' + (t.twin ? ' (each)' : '') + (t.compound ? '; big: inducer ' + t.comp2 + ' mm, exducer ' + t.cex2 + ' mm' : '')],
      ['Turbine', (t.compound ? 'small: ' : '') + t.turb + ' mm wheel, ' + t.ar.toFixed(2) + ' A/R housing' + (t.ts || (S1.tbx && S1.tbx.ts) ? ' (twin-scroll)' : '') + (t.compound ? '; big: ' + t.turb2 + ' mm, ' + t.ar2.toFixed(2) + ' A/R' : '')],
      ['Bearing', (t.bb ? 'ball bearing' : 'journal bearing') + (t.ceramic ? ', ceramic turbine' : '')],
      ['Max boost', u.maxBoost + ' psi'],
      ['Supports', '~' + Math.round((S1.flowW || u.flow * DR.HP) / DR.HP / 10) * 10 + ' hp' + (S1.dsl ? ' (diesel, clean)' : '')],
      ['On your engine', 'at ' + psi + ' psi', 'acc'],
      ['Boost starts', pull && pull.start ? '~' + r100(pull.start) + ' rpm' : 'past the limiter'],
      ['Full boost', pull && pull.full ? '~' + r100(pull.full) + ' rpm on a pull (holds it from ~' + r100(steady) + ')' : 'not before your ' + S1.red + ' rpm limiter', pull && pull.full ? 'good' : 'bad']
    ];
    var warn = [];
    // (a turbo listed for the engine built: say what it takes)
    var forBuilt = !S1.dsl && DR.turboFitsBuilt && !DR.turboFits(fiId, e.id) && DR.turboFitsBuilt(fiId, e.id);
    if (!pull || !pull.full) warn.push('Too big for this engine as it is at ' + psi + ' psi: it won\'t reach full boost before the limiter.' + (forBuilt ? ' It comes alive on this engine built: race heads, cams and intake, and a valvetrain and bottom end to rev on.' : ' A smaller turbo, more revs or more engine.'));
    else if (forBuilt && pull.full > S1.red - 1500) warn.push('A big turbo for this engine: it\'s at its best built to rev (race heads, cams, valvetrain and bottom end).');
    else if (pull.full > S1.red - 800) warn.push('Comes in late: full boost only ' + (S1.red - r100(pull.full)) + ' rpm before the limiter. ' + (S1.dsl ? 'More fuel lights it sooner; a looser converter and a transbrake help it leave.' : 'Plan on a 2-step and a loose converter.'));
    if (S1.dsl && S1.egtPk > 1450) warn.push('Short of air for your fuel: black smoke and ' + Math.round(S1.egtPk / 10) * 10 + ' F exhaust at full power. A bigger turbo (or compounds) burns it clean' + (S1.dsl.tune >= 1 ? ', or turn the fuel down (Setup: Fuel)' : '') + '.');
    else if (S1.flowW && S1.peakHp >= S1.flowW / DR.HP * 0.98) warn.push('Runs out of air: the compressor chokes at about ' + Math.round(S1.flowW / DR.HP) + ' hp, so power flattens up top.');
    // the chart: boost on a full-throttle pull (solid), the most it can
    // hold at each rpm (dashed), the target (line)
    var W = 300, Hh = 120, x0 = 1000, x1 = S1.red, top = Math.max(psi * 1.25, 10);
    var X = function (r) { return 28 + (r - x0) / (x1 - x0) * (W - 34); }, Y = function (b) { return Hh - 16 - Math.min(b, top) / top * (Hh - 26); };
    var hold = [], made = [];
    for (var r = x0; r <= x1; r += 100) hold.push(X(r).toFixed(1) + ',' + Y(Math.min(DR.turboHold(S1, r), u.maxBoost || 99)).toFixed(1));
    (pull ? pull.curve : []).forEach(function (c) { made.push(X(c[0]).toFixed(1) + ',' + Y(c[1]).toFixed(1)); });
    var ticks = '';
    for (var k = Math.ceil(x0 / 1000) * 1000; k <= x1; k += 1000) ticks += '<text x="' + X(k) + '" y="' + (Hh - 3) + '" font-size="9" text-anchor="middle" fill="currentColor" opacity=".6">' + k / 1000 + 'k</text>';
    var svg = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" width="100%" style="max-width:420px;display:block">' +
      '<line x1="28" y1="' + Y(0) + '" x2="' + (W - 6) + '" y2="' + Y(0) + '" stroke="currentColor" opacity=".3"/>' +
      '<line x1="28" y1="' + Y(psi) + '" x2="' + (W - 6) + '" y2="' + Y(psi) + '" stroke="currentColor" opacity=".35" stroke-dasharray="2 3"/>' +
      '<text x="2" y="' + (Y(psi) + 3) + '" font-size="9" fill="currentColor" opacity=".7">' + psi + '</text>' +
      '<polyline fill="none" stroke="currentColor" opacity=".45" stroke-dasharray="5 4" stroke-width="1.5" points="' + hold.join(' ') + '"/>' +
      '<polyline fill="none" stroke="var(--accent)" stroke-width="2.5" points="' + made.join(' ') + '"/>' + ticks + '</svg>';
    var chart = h('div', { class: 'tbchart' }); chart.innerHTML = svg;
    return h('div', { class: 'tbsheet' }, h('h3', { class: 'pgroup' }, 'Spec sheet'), statsGrid(rows), chart,
      h('div', { class: 'dim', style: { fontSize: '14px' } }, 'Solid: boost on a full-throttle pull from 1,500 rpm. Dashed: the most it can hold at each rpm.'),
      warn.map(function (w) { return h('div', { class: 'warnbox' }, w); }));
  }
  UI.turboSheet = turboSheet;

  UI.statsGrid = statsGrid; UI.carStats = carStats; UI.fmtHp = fmtHp; UI.kgLb = kgLb;
  UI.careerLine = function () { return careerLine(); };

  function careerLine() {
    var c = G.careerState(), st = DR.STAGES[c.stage], sp = c.sponsor[c.stage];
    return h('div', { class: 'acc', style: { fontSize: '16px', marginTop: '6px' } }, 'Drag career: Class ' + (c.stage + 1) + ' · ' + st.name + ' • ' + G.ladderLine(c.stage) +
      (sp ? ' • ' + DR.sponsorById(sp.id).name : ' • no sponsor'));
  }

  // ------------------------------------------------------------ WEAR
  // The car's consumables: how worn the drive tires and clutch are, and one
  // button to fit fresh ones of the same parts (the worn ones go on the
  // shelf). onDone: called after a service.
  UI.wearBox = function (inst, onDone) {
    var list = G.wearList(inst);
    var due = list.filter(function (x) { return x.w >= 0.5; });
    var box = h('div', { class: 'wearbox' }, list.map(function (x) {
      var pct = Math.round(x.w * 100);
      return h('div', { class: 'wrow' }, h('span', { class: 'dim' }, G.wearName(x.cat, inst)),
        h('span', { class: 'wbar' }, h('span', { class: x.w >= 0.75 ? 'bad' : x.w >= 0.5 ? 'warn' : '', style: { width: Math.max(2, pct) + '%' } })),
        h('span', { class: x.w >= 0.75 ? 'bad' : '' }, pct + '% • ' + x.n + ' pass' + (x.n === 1 ? '' : 'es')));
    }));
    // a hired tuner says when worn slicks are costing time
    var th = DR.Tuner && DR.Tuner.tireHint ? DR.Tuner.tireHint(inst) : '';
    if (th) {
      box.appendChild(h('div', { class: 'wnote warn' }, th));
      if (!due.some(function (x) { return x.cat === 'rtires'; })) due = due.concat(list.filter(function (x) { return x.cat === 'rtires'; }));
    }
    if (due.length) {
      var cost = due.reduce(function (a, x) { return a + x.price; }, 0);
      box.appendChild(btn('Fit fresh ' + due.map(function (x) { return G.wearName(x.cat, inst, true); }).join(' & ') + ' ' + DR.money(cost), function () {
        if (!G.service(inst, due.map(function (x) { return x.cat; }))) return UI.toast('Not enough money');
        A.cash(); UI.toast('Fresh parts fitted. The worn ones are on your shelf.');
        if (onDone) onDone(); else UI.refresh();
      }, 'small'));
    }
    return box;
  };

  // ------------------------------------------------------------ SETTINGS
  // (QoL round 2) text size: Normal or Large (the whole screen about 15%
  // bigger), kept on this device rather than in the save
  // how much the page is scaled on screen (1, or 1.15 with Large text):
  // screen positions divided by it are page positions
  UI.scale = function () { var b = document.body; return b && b.offsetWidth ? b.getBoundingClientRect().width / b.offsetWidth || 1 : 1; };
  UI.textSize = function () { try { return localStorage.getItem('drTextSize') === 'large' ? 'large' : 'normal'; } catch (e) { return 'normal'; } };
  UI.setTextSize = function (v) {
    try { localStorage.setItem('drTextSize', v); } catch (e) { /* private mode: this session only */ }
    document.documentElement.classList.toggle('big', v === 'large');
  };
  try { if (UI.textSize() === 'large') document.documentElement.classList.add('big'); } catch (e) { /* ignore */ }
  // ------------------------------------------------------------ the build, bug reports
  // the build this is (js/build.js, stamped when it's published): its date
  // in the phone's own time and its code: "Dec 2, 6:41 PM (d7f8891)"
  UI.buildText = function () {
    var b = DR.BUILD || {};
    if (!b.sha) return 'a local copy (not a published build)';
    var d = b.date ? new Date(b.date) : null, when = '';
    if (d && !isNaN(d.getTime())) { try { when = d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { when = b.date.slice(0, 16).replace('T', ' '); } }
    return (b.num ? 'Build ' + b.num + ' • ' : '') + (when ? when + ' ' : '') + '(' + b.sha + ')';
  };
  // (owner, Dec 16) the build's number for the title screen: "BUILD 612"
  // (a preview with changes not yet committed: "BUILD 612+")
  UI.buildNum = function () {
    var b = DR.BUILD || {};
    if (!b.sha) return 'LOCAL COPY';
    return 'BUILD ' + (b.num ? b.num + (b.sha.slice(-1) === '+' ? '+' : '') : b.sha);
  };
  // a bug report: the build, the time, the device and the save, as one
  // text to paste in a message (Restore save takes it whole)
  UI.bugReport = function () {
    var w = window, sc = w.screen || {}, now = new Date(), app = false, frame = false;
    try { app = !!(w.Capacitor && w.Capacitor.isNativePlatform && w.Capacitor.isNativePlatform()); frame = w.top !== w; } catch (e) { frame = true; }
    return ['BUILD SEASON BUG REPORT',
      'Build: ' + UI.buildText(),
      'When: ' + now.toString(),
      'Device: ' + navigator.userAgent,
      'Screen: ' + sc.width + 'x' + sc.height + ' at ' + (w.devicePixelRatio || 1) + 'x; the game ' + w.innerWidth + 'x' + w.innerHeight + (app ? ' (the app)' : frame ? ' (in the phone frame)' : ' (in the browser)') + '; text size ' + UI.textSize(),
      DR.Voxcar ? DR.Voxcar.report() : 'Voxel cars: none',
      'Save (Settings > Restore save takes this whole text):',
      G.exportSave()].join('\n');
  };
  // copy a text; if the phone won't, show it to select and copy by hand
  UI.copyText = function (text, title, done) {
    function show() {
      var ta = h('textarea', { class: 'savebox', readonly: true }); ta.value = text;
      var close = UI.modal([h('div', { class: 'pix acc' }, title), h('div', { class: 'dim gsmall' }, 'Select it all and copy it.'), ta, h('div', { class: 'row', style: { justifyContent: 'flex-end' } }, btn('Close', function () { close(); }, 'primary'))]);
      setTimeout(function () { ta.focus(); ta.select(); }, 50);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { UI.toast(done); }, show);
    else show();
  };

  UI.Settings = function (back) {
    var s = G.state.settings;
    if (s.vibrate === undefined) s.vibrate = true;
    function toggle(label, key, a, b, la, lb, help) {
      return h('div', { class: 'item' }, h('div', { class: 'name' }, h('div', {}, label), help ? h('div', { class: 'dim', style: { fontSize: '16px' } }, help) : null),
        btn(la, function () { s[key] = a; G.save(); if (key === 'sound') A.setOn(a); if (DR.Music) DR.Music.update(); UI.refresh(); }, 'small ' + (s[key] === a ? 'primary' : '')),
        btn(lb, function () { s[key] = b; G.save(); if (key === 'sound') A.setOn(b); if (DR.Music) DR.Music.update(); UI.refresh(); }, 'small ' + (s[key] === b ? 'primary' : '')));
    }
    return h('div', { class: 'screen' }, top('SETTINGS', function () { UI.show(back || UI.Garage); }),
      h('div', { class: 'content' }, h('div', { class: 'list' },
        h('div', { class: 'item' }, h('div', { class: 'name' }, h('div', {}, 'Text size'), h('div', { class: 'dim', style: { fontSize: '16px' } }, 'Large draws everything about 15% bigger. Kept on this device.')),
          btn('Normal', function () { UI.setTextSize('normal'); UI.refresh(); }, 'small ' + (UI.textSize() === 'normal' ? 'primary' : '')),
          btn('Large', function () { UI.setTextSize('large'); UI.refresh(); }, 'small ' + (UI.textSize() === 'large' ? 'primary' : ''))),
        // the rivals' pace and the prizes in the circuit races you drive
        // yourself (team.js T.DIFF); set at entry, so a race already on
        // keeps its own
        (function () {
          var T = DR.Team, cur = T.diffId();
          return h('div', { class: 'item' }, h('div', { class: 'name' }, h('div', {}, 'Difficulty'), h('div', { class: 'dim', style: { fontSize: '16px' } }, 'Circuit races you drive yourself or watch in 3D: ' + T.diff(cur).name + ', ' + T.diff(cur).txt + '. The rivals get tougher as you move up the classes. Your hired drivers\' races in the background don\'t change.')),
            ['easy', 'normal', 'hard'].map(function (id) { return btn(T.DIFF[id].name, function () { s.difficulty = id; G.save(); UI.refresh(); }, 'small ' + (cur === id ? 'primary' : '')); }));
        })(),
        toggle('Sound', 'sound', true, false, 'On', 'Off'),
        toggle('Menu music', 'music', true, false, 'On', 'Off', 'Chiptune music on the menus; it stops for races. The ♪ at the top of every screen turns it on and off too.'),
        (function () {
          var val = h('span', { class: 'acc' }, Math.round(s.volume * 100) + '%');
          var r = h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: s.volume, style: { width: '180px' } });
          r.addEventListener('input', function () { s.volume = parseFloat(r.value); A.setVolume(s.volume); if (DR.Music) DR.Music.setVolume(); val.textContent = Math.round(s.volume * 100) + '%'; });
          r.addEventListener('change', function () { G.save(); A.init(); A.resume(); A.beep(660, 0.08); });
          return h('div', { class: 'item' }, h('div', { class: 'name' }, h('div', {}, 'Volume')), val, r);
        })(),
        toggle('Shifting', 'autoShift', false, true, 'Manual', 'Auto', 'Auto-shift uses the shift RPM from your tune. Automatic transmissions shift themselves, unless they have a manual valve body.'),
        toggle('Christmas tree', 'proTree', false, true, 'Sportsman', 'Pro', 'Pro tree: all ambers flash at once, green 0.4s later.'),
        toggle('Speed units', 'units', 'mph', 'kmh', 'MPH', 'KM/H'),
        toggle('Gas pedal', 'pedal', 'hold', 'slide', 'Hold', 'Slide', 'Slide: how high you touch the pedal sets the throttle - feather it to stop wheelspin.'),
        toggle('Sim mode', 'sim', true, false, 'On', 'Off', 'On: no coaching or plain-English diagnosis. The game gives you gauges, timeslips and numbers and leaves the reading of them to you. Off: hints in the shop, the tune screen and on the line.'),
        DR.Audio.setQuality ? h('div', { class: 'item' }, h('div', { class: 'name' }, h('div', {}, 'Engine sound'), h('div', { class: 'dim', style: { fontSize: '16px' } }, 'Full: the modelled engine and recorded sounds. Simple: lighter, for phones where the race goes silent.')),
          btn('Full', function () { DR.Audio.setQuality('full'); UI.refresh(); }, 'small ' + (DR.Audio.quality() === 'full' ? 'primary' : '')),
          btn('Simple', function () { DR.Audio.setQuality('simple'); UI.refresh(); }, 'small ' + (DR.Audio.quality() === 'simple' ? 'primary' : ''))) : null,
        UI.AudioCheck ? h('div', { class: 'item' }, h('div', { class: 'name' }, h('div', {}, 'Audio check'), h('div', { class: 'dim', style: { fontSize: '16px' } }, 'For testers: short sound tests and a report to send if the race goes quiet.')),
          btn('Open', function () { UI.show(UI.AudioCheck, back); }, 'small')) : null,
        navigator.vibrate ? toggle('Vibration', 'vibrate', true, false, 'On', 'Off', 'The phone buzzes with the tire shake, so you feel it to lift.') : null,
        toggle('Auto-repair', 'autoRepair', false, true, 'Off', 'On', 'On: anything you break is fixed and paid for right after the race, when you have the cash.'),
        G.state && G.state.started && DR.Tutorial ? h('div', { class: 'item' }, h('div', { class: 'name' }, h('div', {}, 'Tutorial'), h('div', { class: 'dim', style: { fontSize: '16px' } }, 'The tour of the garage and the Race menu, again.')),
          btn('Replay', function () { DR.Tutorial.start(); }, 'small')) : null,
        G.state && G.state.started ? h('div', { class: 'item' }, h('div', { class: 'name' }, h('div', {}, 'Tester cash'), h('div', { class: 'dim', style: { fontSize: '16px' } }, 'For beta testers: $1,000 on the house.')),
          btn('+$1,000', function () { G.state.money += 1000; G.save(); if (A.cash) A.cash(); UI.toast('+$1,000'); UI.refresh(); }, 'small go')) : null,
        G.state && G.state.started && G.undoInfo && G.undoInfo() ? h('div', { class: 'item' }, h('div', { class: 'name' }, h('div', {}, 'Undo last race'), h('div', { class: 'dim', style: { fontSize: '16px' } }, 'For beta testers: puts everything back as it was just before your last race' + (G.undoInfo().car ? ' (in the ' + G.undoInfo().car + ')' : '') + ': money, cars, pink slips, damage. Once.')),
          btn('Undo', function () {
            var close = UI.modal([h('div', { class: 'pix acc' }, 'UNDO LAST RACE?'), h('p', {}, 'Everything goes back to just before your last race. Anything you did since is undone too.'),
              h('div', { class: 'row', style: { justifyContent: 'flex-end', gap: '8px' } }, btn('Cancel', function () { close(); }),
                btn('Undo it', function () { close(); if (G.undoRace()) { UI.toast('Back to before your last race'); UI.show(UI.Garage); } else UI.toast('Nothing to undo'); }, 'primary'))]);
          }, 'small')) : null,
        h('div', { class: 'item' }, h('div', { class: 'name' }, h('div', {}, 'Bug report'), h('div', { class: 'dim', style: { fontSize: '16px' } }, 'Copies the build, your phone\'s details and your save as one text: paste it in a message with what happened.')),
          btn('Copy', function () { UI.copyText(UI.bugReport(), 'BUG REPORT', 'Bug report copied: paste it in a message'); }, 'small')),
        G.state && G.state.started ? h('div', { class: 'item' }, h('div', { class: 'name' }, h('div', {}, 'Back up save'), h('div', { class: 'dim', style: { fontSize: '16px' } }, 'Copies your save as text, to keep or to move to another phone.')),
          btn('Copy', function () { var txt = G.exportSave(); UI.copyText(txt, 'YOUR SAVE', 'Save copied (' + Math.round(txt.length / 1024) + ' KB of text)'); }, 'small')) : null,
        h('div', { class: 'item' }, h('div', { class: 'name' }, h('div', {}, 'Restore save'), h('div', { class: 'dim', style: { fontSize: '16px' } }, 'Paste a backed-up save (or a whole bug report). It replaces the career on this phone.')),
          btn('Paste', function () {
            var ta = h('textarea', { class: 'savebox', placeholder: 'Paste the save here' }), close;
            close = UI.modal([h('div', { class: 'pix acc' }, 'RESTORE A SAVE'), ta,
              h('div', { class: 'row', style: { justifyContent: 'flex-end', gap: '8px' } }, btn('Cancel', function () { close(); }),
                btn('Restore', function () { var w = G.importSave(ta.value); if (w) return UI.toast(w); close(); UI.toast('Save restored'); UI.show(UI.Title); }, 'primary'))]);
            setTimeout(function () { ta.focus(); }, 50);
          }, 'small')),
        h('div', { class: 'item' }, h('div', { class: 'name' }, h('div', {}, 'Unlock everything'), h('div', { class: 'dim', style: { fontSize: '16px' } }, 'For testing: every class, car, part level and body-kit tier, plus $5,000,000.')),
          btn('Unlock', function () {
            UI.confirm('Unlock everything on this save? This cannot be undone (except by erasing the save).', function () { G.unlockAll(); A.cash(); UI.toast('Everything unlocked'); UI.refresh(); }, 'Unlock');
          }, 'small')),
        h('div', { class: 'item' }, h('div', { class: 'name' }, 'Erase save data'), btn('Reset', function () {
          UI.confirm('Erase everything and start over?', function () { G.reset(); UI.show(UI.Title); }, 'Erase');
        }, 'small red')),
        h('div', { class: 'item buildline' }, h('div', { class: 'name' }, h('div', { class: 'dim', style: { fontSize: '16px' } }, 'Build: ' + UI.buildText()))))));
  };

  // ------------------------------------------------------------ HELP
  // UI.Help: the Guide (guide.js) took over the one-page Help (QoL round 2b)
})();
