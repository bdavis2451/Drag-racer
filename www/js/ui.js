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
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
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
  UI.info = function (title, body, cls) {
    var b = h('button', { class: 'infob' + (cls ? ' ' + cls : ''), title: 'More about ' + title, 'aria-label': 'More about ' + title }, '?');
    b.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); UI.infoCard(title, typeof body === 'function' ? body() : body); });
    return b;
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
  UI.brief = function (text, title, max) {
    max = max || 90;
    if (!text || text.length <= max) return text;
    var m = /^(.+?[.!?])(\s|$)/.exec(text);
    var first = m && m[1].length <= max + 40 ? m[1] : text.slice(0, max).replace(/\s+\S*$/, '') + '…';
    return [first + ' ', UI.info(title || 'More', text)];
  };
  // a title with its "?" beside it
  UI.titled = function (tag, cls, text, infoTitle, body) {
    return h(tag, { class: cls }, text, body ? UI.info(infoTitle || (typeof text === 'string' ? text : 'this'), body) : null);
  };
  // (QoL round 2) the codes on a ladder's event squares, spelled out
  UI.ladderLegend = function (pairs) {
    return h('div', { class: 'gsmall dim rlegend' }, pairs.map(function (x) { return h('span', {}, h('b', { class: 'rlg' }, x[0]), ' ' + x[1]); }));
  };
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
    upgrade: [['parts', 'Parts', function () { UI.openShop(); }], ['pkg', 'Packages', function () { UI.openPackages(); }],
      ['inv', 'Shelf', function () { UI.show(UI.Inventory); }],
      ['tune', 'Setup', function () { UI.show(UI.Tune); }], ['dyno', 'Dyno', function () { UI.show(UI.Dyno); }], ['log', 'Logbook', function () { UI.show(UI.Logbook); }]],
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
    if (r.trans > 0.001) out.push(h('div', { class: 'warnbox' }, 'Transmission failure risk: ' + Math.round(r.trans * 100) + '% per run'));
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
    return h('div', { class: 'acc', style: { fontSize: '16px', marginTop: '6px' } }, 'Drag career: Class ' + (c.stage + 1) + ' (' + st.name + ') • ' + G.ladderLine(c.stage) +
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
      return h('div', { class: 'wrow' }, h('span', { class: 'dim' }, x.cat === 'rtires' ? 'Drive tires' : 'Clutch'),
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
      box.appendChild(btn('Fit fresh ' + due.map(function (x) { return x.cat === 'rtires' ? 'tires' : 'clutch'; }).join(' & ') + ' ' + DR.money(cost), function () {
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
        G.state && G.state.started ? h('div', { class: 'item' }, h('div', { class: 'name' }, h('div', {}, 'Back up save'), h('div', { class: 'dim', style: { fontSize: '16px' } }, 'Copies your save as text: keep it, or send it along with a bug report.')),
          btn('Copy', function () {
            var txt = G.exportSave();
            function show() {
              var ta = h('textarea', { class: 'savebox', readonly: true }); ta.value = txt;
              var close = UI.modal([h('div', { class: 'pix acc' }, 'YOUR SAVE'), h('div', { class: 'dim gsmall' }, 'Select it all and copy it.'), ta, h('div', { class: 'row', style: { justifyContent: 'flex-end' } }, btn('Close', function () { close(); }, 'primary'))]);
              setTimeout(function () { ta.focus(); ta.select(); }, 50);
            }
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { UI.toast('Save copied (' + Math.round(txt.length / 1024) + ' KB of text)'); }, show);
            else show();
          }, 'small')) : null,
        h('div', { class: 'item' }, h('div', { class: 'name' }, h('div', {}, 'Restore save'), h('div', { class: 'dim', style: { fontSize: '16px' } }, 'Paste a backed-up save. It replaces the career on this phone.')),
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
        }, 'small red')))));
  };

  // ------------------------------------------------------------ HELP
  UI.Help = function (back) {
    function p(t) { return h('p', { style: { margin: '0 0 8px' } }, t); }
    var panel, scr = h('div', { class: 'screen' }, top('HOW TO PLAY', function () { UI.show(back || UI.Garage); }),
      h('div', { class: 'content' }, panel = h('div', { class: 'panel', style: { maxWidth: '820px' } },
        h('h2', {}, 'Drag Racing'),
        p('1. Every race starts in the burnout box with the line lock on. Hold GAS to spin the rear tires and heat them (slicks need heat to grip - watch the tire temp meter), then hit STAGE to end the burnout and roll up to the line. Hit STAGE straight away to skip it and race on cold tires.'),
        p('2. Your opponent does their own burnout and stages when they are ready; the tree comes down once both cars are staged. Hold GAS to rev the engine and keep the RPM in the green launch zone (a 2-step holds it for you).'),
        p('Automatics: the torque converter decides how high the engine revs on the line (low, medium or high stall). Without a transbrake you are on the foot brake: it can only hold so much, so the game eases off the throttle for you (BRAKES AT LIMIT) and the launch is a bit softer. A transbrake holds full throttle and boost and lets go instantly.'),
        p('3. When the light turns GREEN, tap LAUNCH. Too early = red light and you lose.'),
        p('4. Keep holding GAS. Tap SHIFT when the shift lights on the dash flash blue. If the tires go up in smoke, ease off the gas for a moment.'),
        p('5. Got nitrous? Tap NOS to spray. Big wheelies can flip the car - lift off the gas or install wheelie bars.'),
        p('6. The time slip comes up a couple of seconds after the finish. Tap WATCH to slide it away and see the cars coast down the shutdown. The back button (or Esc) always takes you back a screen.'),
        h('h2', {}, 'Time, Home & Money'),
        p('The career runs on a clock, from Friday, March 3 2006. It only moves when you do something that takes time: race (each run about half an hour, a street race an hour), wrench, sleep or wait. Go there on an event jumps the clock to its start, and tells you first what that skips (and whether you pass the 1st, when the bills come out). The clock in the top bar opens Home: your room, by where you live, with the bed (sleep till 8, nap, wait), the garage work, the bills, the bank and the calendar on the wall.'),
        p('Garage work takes time, at book time: a cold-air intake half an hour, a turbo kit 14 hours, a cage 30, an engine swap a day or more. Fit a part, a package, body work or paint and the car\'s work waits for your call (fit a few and they\'re one job): do it yourself, free, and the clock moves while you wrench (up to 10 hours a day, sleeping between; once a month you\'ll pull a 14-hour day to finish a job), or have the shop do it ($110 an hour of book time, two techs and a lift, open Monday to Saturday 8 to 6; the car\'s theirs till then, so carry on or wait for it). It tells you if doing it yourself means missing a race day. The car doesn\'t race, dyno or see a tuner till it\'s done. Repairs go to the shop.'),
        p('Bills come on the 1st: rent, your tuners\' salaries (drivers are paid by the race), storage and loan payments. Rent unpaid is owed with a 10% late fee; still owed on the next 1st and you\'re evicted back to the couch. Tuners you can\'t pay walk.'),
        p('The bank (the desk at Home): a bank loan at a rate and limit set by your credit score (2026 US rates: about 11% with excellent credit, 36% with bad), paid monthly; on-time payments raise your score, missed ones sink it, and three missed send collections for your most valuable car. Or a title loan against a car: 40% of its value now, 25% more due in 30 days (about 300% a year: the FTC\'s own example), rolled over if you can only cover the fee, and the car repossessed if you can\'t. The first time you go into the red, Uncle Ray covers it once.'),
        h('h2', {}, 'The Calendar'),
        p('Everything has its day and hour, like a real racing week. Weekdays are the garage\'s and the underground\'s: test & tune any day the strip\'s open (noon to 10 PM on weekdays, 9 to 5 at weekends), the dyno shop Monday to Saturday 8 to 6, street spots and callouts Monday, Tuesday, Thursday and Friday nights, and Wednesday night\'s Grudge Night at the strip (Street tab: street racing settled legally, for a stake and class rep). The weekend\'s sanctioned: Friday\'s street night and no-prep, Saturday at the strip (afternoon, and under the lights), Sunday brackets, class races and circuit race days, car shows Sunday night (the Friday Night Meet on Friday). Circuit open races run Thursday nights and Sundays; the circuit career\'s Night races and the Night Series run Saturday nights. The class King holds court on the 2nd and 4th Saturday night, the bracket King the last Sunday, the No-Prep King the last Friday night. Time only moves when you do something: a race, garage work, sleep, or Go there, which jumps the clock to the start (it tells you what that skips first). Races at the same place and time are one race day (Sunday at Pixel Dragway, Saturday at the strip, Friday street night): its page lists every race on, and you can enter as many as your car fits, coming back to it after each.'),
        p('Side bets: before some career races the other driver puts money on it. Take it, raise it (they don\'t always go for it), halve it or pass. It\'s settled on the timeslip.'),
        p('Licenses, the real NHRA rule: a car that runs 9.99 or quicker in the quarter (or 135 mph) needs a Competition license, and 7.49 or quicker a Pro license. Earn one at test & tune (Race > Practice > Drag strip): three clean observed passes (finished, no tire shake, nothing broken) out of five, at least one at the number. Tech checks it at the strip, with the roll bar, cage and parachute.'),
        h('h2', {}, 'Promoting'),
        p('Host your own events (Race > Promoter). Get a promoter permit from City Hall ($500 a year, and no tickets in the last 30 days). Pick a venue (the Taco Shack parking lot to start; the old airfield and a weeknight rental of Pixel Dragway at 20 promoter rep; a Sunday-night invitational at 50), a date, the format (heads-up 1/8 or 1/4, a bracket, no-prep), a class rule, the entry fee, the purse and the promotion. The projection shows the field and the crowd you can expect; the rental, insurance and promotion are paid when you book. The field fills by how good it looks (the purse against the fee, your rep, the promotion, the rules), and the crowd pays at the gate. On the night: race it through an eight-car ladder (write rules your car is built for), or run it from the tower and bet on a favorite. Outdoor venues can rain out (insurance pays half the rental). Full fields and a profit build your rep; a flop costs it.'),
        h('h2', {}, 'Wanderers, Clubs & Series'),
        p('Wanderers: lone racers who only show up at one street spot on certain nights, and only race a certain kind of car (a factory engine, something built before 1980, a turbo, under 1,300 kg, on nitrous, a truck, 40 logged passes, about as quick as theirs, all-wheel drive...). Texts from unknown numbers say where and when; the calendar lists the rumors. Beat one the first time and the crowd\'s side bets come your way.'),
        p('Car clubs: the muscle, import, truck and classic clubs each hold a monthly tournament (a three-round ladder) for cars of their kind. Win one and you\'re a member: bigger purses after that.'),
        p('Short series: each class offers two series of three Sundays (Register on the calendar). A missed round is a loss; win two of three for the title purse.'),
        h('h2', {}, 'The Season'),
        p('Each class is a ladder: five sections of four events, then the King event. The four kinds: a Heads-Up shootout on Saturdays (two qualifying passes set a 16-car ladder, quickest against slowest), a Bracket race on Sundays (two time trials, then dial-ins), a No-Prep night on Saturday nights (an unprepped strip, 1/8 mile from a dig, chips pick the pairs every round, and nobody shows times) and a Street list night on Fridays (one race against each callout, slowest first). Finish 3 of a section\'s 4 events to open the next. The eliminations have to be won outright, every round; on a list night you can lose one race. Every event runs every week at its time, one entry a week; it pays by the round you reach (winner, runner-up, semifinal, quarterfinal), and finished events can be raced again for the money and the points.'),
        p('The fields are the class\'s regulars, the same faces all season, their cars stepping up from one section to the next. Standings: 20 points for racing an event, 10 more for every round or callout won, 1 for the win; the top three when you beat the King get a bonus.'),
        p('Race days run by the clock. Entering an event takes you to your pit: the day\'s schedule (qualifying or time trials, then the rounds), the next call to the lanes and when the lanes close. Miss a call and the session goes on without you: no time from a qualifying pass, and in the rounds your opponent makes a solo run and you\'re out. Between passes the engine cools (the hood up slowest, electric fans and an electric water pump faster, an engine chiller fastest); a hot engine loses a little power and knocks sooner. Break in qualifying and can\'t fix it before round 1: take half the entry as track credit or the 20 points, and an alternate races in your place. An engine that lets go on the strip oils it down: a cleanup fine and 10 standings points. On the street, a breakage ends the night.'),
        p('What you bring (Upgrade > Pit & Trailer, picked when you enter): tools (basic, pro, or a roll cab and air tools), an engine chiller, a canopy, and spares: drive tires on their own wheels, axle shafts, full nitrous bottles, and any part on your shelf (a second clutch or transmission like the fitted one is a spare). It all has to fit: the car\'s trunk, a tow truck\'s bed, a trailer. A small trailer goes behind any car with a hitch (Parts > Weight & Safety); a car trailer behind a truck of yours with a Class IV hitch, if the trailer, the car and the load are within its tow rating. In the pit the crew swaps tires and bottles, replaces an axle (pro tools), a clutch (pro tools and someone who knows clutches) or a transmission (the roll cab and a mechanic who knows them), and fits parts you brought; engines and chassis are shop work. You do the small jobs; your drag tuner and a hired mechanic (Team, paid by the race day) do more, faster. Your drag tuner also sets the car up for the track (\'Set it up for this track\': tire pressure and the launch, and a good one the shocks) and reads every pass in the pit: what it did, the 60-foot, what the heat cost, and at a bracket race the dial for the next round (it\'s filled in for you). The class\'s biggest shows (the last section\'s Heads-Up and No-Prep) have a vendor row: parts at shop prices and nitrous refills.'),
        p('The King event: once the five sections are done, the class\'s five quickest regulars race you one at a time on King nights (the 2nd and 4th Saturday), #5 up to #1. Each win stays won; your night ends at your first loss. Beat #1 and the King races you, for their car. Any of the five can be raced for pink slips (you need a second car): win theirs or lose yours.'),
        p('Bracket racing: put your dial-in on the window (the ET you think you\'ll run). The slower dial gets the green first by the difference, so any car can win. First to the stripe wins, unless they ran quicker than their dial (a breakout). Your logbook is where your numbers are. Ahead near the end? Lift or touch the brakes and take the stripe by a little, without running under your dial; beaten, ease off so you can\'t break out (they still might). A hired driver picks their own dial from your logbook and the weather (you can change it) and drives the stripe like that; so do the rivals from class 3 on.'),
        p('Kings: one for heads-up racing (the last class\'s King), one for brackets, one for no-prep, and the Circuit King: win the GT Pro Championship (Career > Circuit), then call out the Circuit King and their co-driver in one endurance race at Pixel Raceway, two of your drivers in your car, for their Porsche 911 GT racer and $120,000 (a Night Series title won before still counts as the Circuit King\'s). Each discipline King has a ladder first. The Bracket King: every Bracket event you race puts points on the bracket points list (yours and the field\'s); with 6 Bracket events finished and a top-8 spot you\'re invited to the King of the Track on the last Sunday: three rounds on dial-ins against the list\'s best, a loss ends your day, then the Bracket King, for their car. The No-Prep King: after 3 No-Prep events you can call out #10 on the no-prep list, then anyone up to two spots above you, one race a no-prep night (1/8 from a dig, no times): win and you take their spot. Beat #1 and the No-Prep King races you on the last Friday night, for their car.'),
        h('h2', {}, 'At the Track'),
        p('Conditions: a prepped strip is sticky (drag tires love it), a no-prep surface and the street are not (slicks lose the most, street tires the least). Night: the track is colder and grips less. The air temperature doesn\'t change the engine: it makes the same power day or night. The race intro and the timeslip show the day\'s conditions.'),
        p('Wheelspin costs. A tire turning near its peak slip barely warms; one spinning hard pours heat into the surface of the tread in tenths of a second, and past what the compound takes it goes greasy and grips less (it sheds the heat again in about a second). A drag radial is the least forgiving (they want to be dead-hooked), a slick is built to live with a little slip, a street tire keeps most of its grip even sliding. That\'s what the traction tools are for: the 2-step, boost by gear, traction control, a slider clutch (its base pressure and lockup timer are in Tuning) or a converter.'),
        p('Burnouts heat the tires. Drag radials have a narrow window and go greasy when overheated; slicks take more heat. Tire shake: a radial or slick loaded right at its limit can start to shake the car early in the run. Lift (pedal it) and get back in, or ride it out and risk the driveline. Lower tire pressure makes it more likely, stiffer rear rebound damps it.'),
        p('Wheels & tires: each axle has its own wheel and tire (Upgrade > Wheels & Tires). A tire goes on a wheel of its diameter and one of its widths: the shop marks what fits. Taller sidewalls (a 15 in wheel) give on the hit; a wider wheel stretches the tire and steadies it. Bias slicks grow taller down track; radial slicks don\'t wrinkle and repeat pass after pass. Big brakes need big wheels (drag brakes clear 15s), and wider tires need room: rolled & pulled fenders give about an inch at either end (Suspension > Front / Rear Wheel Wells), tubs make room for big rear slicks on a rear-drive car, and a front-drive car\'s one-piece front end takes a big front slick. Taller tires need room too: each car\'s wells take a tire only so tall; fender work, mini-tubs (about 2 in) and full tubs (any) add to it, and so does the ride height: raising the car on coilovers clears taller tires (up to 3 in more), lowering takes room away. Big 22 and 24 in wheels go on low-profile tires on a car and tall ones on a truck; they look the part and weigh a lot. A car whose wheels and tires don\'t fit can\'t race until it\'s fixed.'),
        p('Wear: every pass wears your drive tires (the burnout and wheelspin most) and a manual\'s clutch discs. Worn tires grip less, a worn clutch holds less. Fit fresh ones from the garage or the timeslip; the worn ones go on your shelf. Through the rounds of an elimination the engine and an unheated nitrous bottle don\'t fully recover.'),
        p('Data: the Logbook (Upgrade) keeps every pass with its conditions and setup. A data logger (Fuel & Spark) records each pass: after a race the slip says the one thing to fix ("Hit the rev limiter in 2nd", "Spun the tires from 0.4 to 1.1 s"), the hired tuner reads your passes from it (a better tune in fewer passes; with a Race logger they rerun a pass the tires spun on), and the Logbook shows the graphs. Basic: rpm, speed, gear, a wideband for carb jets. Race: adds wheelspin and boost. Pro: adds air/fuel, the timing the traction control pulled, g-force and shocks. Dyno pulls cost money and read wheel horsepower, SAE corrected. A tuner (Setup) does the engine on the dyno (you watch every pull, or skip it), then works the car at the track the way drag tuners do: traction first (tire pressure, the front end, the instant center, the rear shocks, wheelie bars), then the launch (boost in 1st and 2nd, the 2-step, launch throttle, traction control), then the converter and the gear (geared to cross the stripe near peak power, never taller than the factory ratio unless the car tops out), then the nitrous timing. They tune the car to run flat out from the hit to the stripe, so the driver never has to lift (that\'s what the 2-step, boost by gear and the traction control are for), one change a pass, reading each slip for what it\'s worth: a consistent driver\'s say more. Your drag drivers pedal wheelspin and tire shake (further if the spin keeps going, less on a turbo: lifting costs it the boost), wait to shift if the next gear would bog the car, and short-shift when it has more than the tires can take. A local tuner sticks to the basics; a good chassis tuner works the shocks and the instant centre; a pro, everything. Watch a pass, skip it, or let your driver run the rest. Book a local or pro freelancer by the day, or hire a staff tuner on the Team tab who works for their wage and gets better with every session. Sim mode (Settings, off by default) leaves the reading of all of it to you.'),
        h('h2', {}, 'The Race Menu'),
        p('Race opens on This Week: what\'s on today and the next week, with a Next Up card for the next thing you can race (Go takes you there; Month view is the full calendar). Career is your class: one row of class chips, its strip and circuit progress on one line, then Strip (the sections and their events), King (the King event), Standings, Circuit (the circuit career: its sections and the Championship) and Kings. Street is the city at night: street spots, wanderers. Practice is test & tune and the license tests on the strip, and the circuit test lap. Events are the open circuit races, the Night Series and invitations, car clubs and short series, and car shows. Promoter is your own events. The red numbers on the rail say what\'s on right now. Your drivers and tuners are on the garage: Team.'),
        h('h2', {}, 'Drag Career'),
        p('Race opens on the career road: five sections, each with two events above the road and two below, and the King at the end. HU is Heads-Up, BKT Bracket, NP No-Prep, ST Street; a class name marks an event with a class rule. Tap a stop to see it: what it is, its field, the money, and whether you\'re in it now. The City Map tab shows the street spots by where they are. Drag to pan, pinch or use + and - to zoom.'),
        p('Race > Street is the city\'s street-racing scene: bet races against locals at the green spots around town (the purple ones are the circuits). Each spot has its own distance, grip and stakes, and more open up as you move up the career. Win and you take their bet; lose and they take yours.'),
        p('The career has six classes, from backroad beaters to Pro Mods. Each class is five sections of Heads-Up, Bracket, No-Prep and Street events and ends with the King event and the King of the class. Beat the King and the next class opens. The circuit is a career of its own, run by your team (Race > Career > Circuit): six classes, each with its spec series, Club (Spec Miata), Touring (Spec E46), Sport (Corvette Cup), GT (Porsche Carrera Cup), GT Pro (Lamborghini Super Trofeo) and Unlimited (the World Final). Your drivers race them in your cars (you start with a rookie). A class allows cars whose ideal lap at Pixel Raceway is no quicker than its limit (Unlimited: any car; dragsters and Pro Mods can\'t turn, so they stay home). Each class is five sections of Sprint, Spec, Endurance and Night street events, then the Championship. Sprints (Pixel Raceway, Sunday race days), Spec races (Sundays: everyone in the series car, rented for the event or your own built to the series rules: Spec rules on the event card), Endurance races (Sundays: three times a Sprint in your own car, two of your drivers sharing it with one stop for the driver change and fuel; you pick who starts, the stop lap and new tires; your mechanic speeds the stop; 1.5x the Sprint\'s purse) and Night races (the street circuits, Saturday nights), and a section opens when 3 of the 4 are won. Your drivers need a license for the circuit career: the drivers\' school ($495, a weekend at Pixel Raceway) gives a novice permit for class 1; three race weekends on it, the full license for class 2 up (open races, team races and the Night Series need none). Each event runs once a week against ten cars: you and nine of the class\'s twelve regulars, quicker section by section. Only the win finishes an event; the top five are paid. Win the Championship and the next circuit class opens. The two careers don\'t wait on each other: run either, or both.'),
        p('What each side opens: drag wins open the drag and shared parts (converters, transbrakes, 2-steps, big nitrous, drag radials and slicks, ladder bars and 4-links, drag coilovers and shocks, wheelie bars, drag gears and spools, Powerglides and Lencos) and the drag cars; circuit wins open the circuit and shared parts (anti-roll bars, aero, big brakes, track tires and road-race slicks, race coilovers and shocks, race cooling, dry sump, sequential and dual-clutch boxes) and the road-course cars (M3, S2000, RX-7, Corvette Z06, GT-R, 911 Turbo). Shared parts (engine, power adders, fuel, the rest) open with whichever gets there first. The shop\'s lock tag says where a part opens (a drag class and section: the first two events you finish in a section open its parts; a circuit class and section: the first win there).'),
        p('Some events have a class rule, like real heads-up classes: four cylinders only, all motor, street tires, 275 radials, small blocks and more. Only a car built to the rule can enter, and its field is built to it too. At most one per section, so you can always skip it.'),
        p('A quick launch pays: a career win with a reaction time of 0.05 s or better earns a 15% perfect-launch bonus, 0.15 s or better a 5% good-launch bonus.'),
        p('Home (the clock in the top bar, or Home on the garage): you live where the cars live, like Test Drive Unlimited\'s houses. You start on Uncle Ray\'s couch with one bay of his shop; rent an apartment with a 2-car garage, a house with four, a shop with six or a hillside house with eight (Move house). Moving in takes a month\'s rent as a deposit, back when you move out. A car won on a pink slip with no free bay goes into a storage unit; leave storage unpaid two months and it\'s sold at a lien sale.'),
        p('Messages (📱 in the top bar): the story comes in texts, Underground 2 style. Uncle Ray, whose couch and shop you start in, has something to say at the moments that matter: your first slip, your first win, a new class, your first hire, a King, a ticket, an eviction. Texts come one at a time, never mid-race or over a dialog: a card drops in at the top, tap it to read. Messages keeps a conversation for each sender, with the day each came in; the number shows what\'s unread. The new-career tour (the garage, then the Race menu, ending on your first test & tune pass) can be replayed in Settings.'),
        p('Getting there (Race day > Getting there): any car that can live in traffic is driven to the track or the street spot, Drag Week style. The more illegal it is, the likelier a cop pulls it over on the way (more so at night), and each violation they notice is a ticket: open or unmuffled exhaust, no catalytic converter, anti-lag, limo tint, underglow, racing slicks, a connected nitrous kit, a stripped interior, Lexan windows, wheelie bars. Fines are about what they run in the US. Tow it and nobody looks twice: a flatbed each trip, or your own truck (with a Class IV hitch) and a car trailer (Upgrade > Pit & Trailer), paying only the gas. A small trailer behind a car with a hitch carries spares and tools. Pro race cars, tube chassis and builds that would overheat in traffic always go on a trailer. No breakdowns on the way.'),
        p('In the red: the first time your bank goes below zero, Uncle Ray covers it with $4,000. Once. After that it\'s on you: a bank loan (Home > Bank), or sell a car (My Cars) or the parts on your shelf (Upgrade > Shelf).'),
        p('Sponsor races need a signed sponsor. A contract counts each sponsor or street race once, won while you\'re signed (and, for a sponsor that wants its product, with it on the car); a race you won before signing counts when you rerun it. The race card says when a win would count.'),
        p('Every sponsor contract you fulfill pays for a car: pick it at the dealer from the cars marked Take free (cars up to a price that grows each class; Pro race cars are cash only), when you have a bay for it. An unclaimed sponsor car waits for you. A sponsor car sells for its parts only.'),
        p('Sign one sponsor per class (Career > Sponsors). You get a signing bonus, a stipend every event you race and a bonus for every event you win, a discount on what they sell while you\'re signed, plus a big payout and a free car when you fulfill the contract: winning the ladder events it names (Heads-Up, Bracket, No-Prep, street list nights), and for some a star rating and a car show. Some want their product on the car (drag tires, a turbo, race fuel) for strip events to count. The class King will only race you once your contract is done. No deadlines.'),
        p('Associates: two more decal slots, for brands of your class or the ones before. Each pays every race day and a bonus when you win an event or finish runner-up (with their product on the car, if they sell parts). Win three events in a class with one on the car and they offer to be your class sponsor in the next, on better terms. Drop or sign them any time.'),
        p('Decals and contingency: parts brands pay contingency, like the real thing: put their decals on (free, one brand for each kind of part, never a rival of your class sponsor\'s parts) and win, or finish runner-up, with their product on the car. Their parts discount grows with your wins: 5%, 10% after 5, 15% after 12. At Heads-Up and Bracket events the track pays the quickest 60-foot of the day and a hard-luck award to a first-round loser.'),
        p('Style pays: every star of visual rating adds 3% to your career winnings (+30% at 10 stars), and new star levels put you on magazine covers.'),
        p('Your visual rating (up to 10 stars) comes from Body Shop parts: bumpers, skirts, spoilers, hoods, roof scoops, rims, tint, neon, paint finishes and vinyls. Stars never block career races; only the sponsor who wants a car that looks the part asks for a rating.'),
        h('h2', {}, 'Car Shows & Covers'),
        p('Each career class also has a car show side event on the road: place high enough at that show to win it. You can enter from the road or from Shows in the garage.'),
        p('Park your car at a booth at a car show. Your rating, how rare and loud the build is, and the show itself decide how many people stop by. You earn a little per visitor, and the three most-visited cars take the podium and the prize money. Show judges get bored of the same build: change something up between entries. Each new star level also puts your car on the cover of Pixel Tuner, with a small bonus.'),
        h('h2', {}, 'Building'),
        p('Spend your winnings under Upgrade > Parts: engine swaps, turbos, superchargers, nitrous, gearboxes, suspension, tires and more. Parts come in levels (Street, Sport, Pro, Race, Pro Mod, color-coded gray, green, blue, purple and orange) and higher levels unlock as you win career races.'),
        p('The garage is home: Upgrade (parts, packages, shelf, setup, dyno, logbook), Style (body kits, paint), Dealer, Shows and Race sit along the bottom. Use the arrows to switch cars; tap the car name for My Cars.'),
        p('Bought parts go on your shelf. Fit them under Upgrade > Parts: the old part comes off and goes back on your shelf, so you can swap it back, move it to another car or sell it for half price. Engine parts are built for one engine; swapping engines takes its parts off with it. Upgrade > Shelf lists every spare part: filter by the car it fits, the kind of part and its value, sell one or everything shown, and buy back anything you sold until your next race. In My Cars you can strip a car of its parts, or strip it before you sell it.'),
        p('Watch the risk warnings: too much power for your weakest bottom-end part (pistons, rods, crank or block), boost far past what your engine takes on its fuel (knock), or more torque than the gearbox or axles can hold can break parts mid-race. Repairs cost money!'),
        p('Engine swaps pay the shop to fit the engine, on top of the engine. An engine that sits the same way as the old one (sideways in a front-drive car, lengthways in a rear-drive car) and fits the engine bay is a bolt-in job. A sideways (transverse) engine in a rear-drive car needs an adapter kit; a lengthways engine in a front-drive car needs a RWD or lengthways AWD conversion first. A front-driver can also go AWD the way a Golf R or an Evo does, keeping its sideways engine and transaxle: the Transverse AWD Conversion adds a transfer unit, propshaft and rear diff. It is a bolt-in kit where the car had a factory AWD sibling (Civic, Integra, Golf, Metro) and fabricated where it never did. Gearboxes follow the driveline: a front-drive car (and an AWD car built from one) takes a transaxle, everything else a rear-drive gearbox, and a conversion comes with a rear-drive box. Every size bigger than the bay was built for means cutting and fabricating, up to a tube front half for a big-block in a small car.'),
        p('Boost heats the air: the harder a compressor works, and the cheaper or smaller it is for the boost you ask, the hotter the charge. Hot air is thin (less power per psi) and knocks sooner. How much boost an engine takes depends on the engine as much as the fuel: on pump gas a low-compression (8.5:1) turbo engine takes about 20 psi with a cool intercooled charge, a 10.5:1 V8 about 12, every point of compression about 3 psi less, a hot charge less again. Past that point the tune pulls timing: each psi adds less, power stops climbing about 30% further on, and past that it detonates. Just past the knock point is safe; the closer to where power stops, the hotter the exhaust and the bigger the engine risk (about 3% a pass right where power stops). A hired tuner on Safe stops at the knock point; Balanced and On the edge run past it and say what risk they leave. Knock is worst at peak torque and eases as the revs rise. Low-compression pistons, E85, race gas, methanol and water-meth all let it take more. An intercooler takes most of the heat back out (an ice-tank air-to-water core even cools below the air outside), and E85 and methanol cool the charge as they evaporate, which is why blown alcohol cars skip the intercooler. Factory turbo engines come with their own intercooler and are built for their factory boost. The garage shows your intake temperature, knock point and where power stops; the dyno marks where timing gets pulled.'),
        p('Every body has a limit: past the power the stock shell takes, it twists on the launch and can crack. Subframe connectors, a roll bar or a cage let it take more; a tube chassis takes anything.'),
        p('Tech inspection at the strip works like the NHRA\'s: a car that runs quicker than 11.50 in the quarter needs a roll bar, quicker than 10.00 a roll cage, and open cars need the roll bar from 13.50. Street races have no tech.'),
        p('Racing costs a little: after every race against someone you pay for the fuel and any nitrous you sprayed (the tires wear instead). More power and race fuel cost more per pass. It comes out automatically, never more than you have, and test passes are free.'),
        p('Drag the garage, dealer, body shop or paint shop view to look around the car up close (pinch or scroll to zoom, double-tap to reset).'),
        p('In a hurry? Upgrade > Packages sells Budget, Street, Pro and Extreme kits for each group (or the whole car) at 10% off. They fit a matched set of parts sized to your car and skip anything you already have that is as good.'),
        p('Builds are only as strong as their weakest part. The shop marks the parts holding you back with a red "!": maxed-out injectors or pump, an ignition that misfires under boost, valve springs that float, axles that will snap.'),
        p('Factory fuel systems are sized for the factory engine, with about 25% to spare (less on a factory turbo engine). Add power past that and the injectors or pump can\'t keep up: the engine runs lean, and lean engines burn pistons. The dyno\'s FUEL row shows what the injectors or pump feed against what the build needs.'),
        p('Older engines come carbureted (Fuel & Spark > Carburetor & Induction): the carb\'s airflow caps the power (about 0.82 hp per cfm), and its jets set the mixture. Bigger heads, cams and headers lean it out, so jet up after them. The Tune screen\'s plug reading shows where you are (a pro data logger adds the wideband ratio), or the tuner jets it. Vacuum secondaries open softly off the line, a double pumper hits hard, a carb far too big stumbles. Boost needs a blow-through carb (turbo, centrifugal) or blower carbs (Roots, screw); E85 and methanol need an alcohol carb; a 2-step works through a CDI ignition box. Or convert: a throttle-body EFI kit tunes itself (no jets), and a port EFI conversion opens up the injector, pump and ECU upgrades. A factory carb you take off is worth something to a restorer.'),
        p('Some parts need an ECU tune (a Street Tune Flash or a standalone ECU), just like a real car. Bigger injectors run pig-rich without one; E85 and methanol run lean; a turbo or supercharger kit only runs about 5 psi on the stock ECU; stage 2 and bigger cams surge and lose power. A stage 1 cam runs on the stock ECU, but makes only about half its gain until it\'s tuned. A performance chip is not a tune. Parts that need one say NEEDS TUNE in the shop, and packages bring the tune and the fuel parts their power needs.'),
        p('Parts you take off go to your shelf, factory parts included. A factory part is worth a little as a used part and fits the car (or engine) it came off. Taking an aftermarket part off puts your factory one back in; if you sold it, a used one is bought for you.'),
        p('Boost: a turbo\'s wastegate spring is the least boost it runs (the gate opens at spring pressure). With no boost controller it stays at the spring; a manual controller takes it to about twice the spring, an electronic one up to what the turbo\'s compressor can make. A small internal gate on a big engine can\'t dump enough exhaust, so boost creeps past the target near redline; a ported gate halves it and an external gate stops it. Factory turbos run what the ECU asks for, about 40% more with a flash. Blowers are set by the pulley. The Tune screen shows your range; the "?" by Boost Pressure says exactly what sets it.'),
        p('Big-power gearboxes are the ones real drag cars run. Turbo and blown Pro Mod and Radial vs Tire cars mostly use converter automatics: a billet Pro Mod Powerglide (2 speeds, light, the quickest-shifting automatic) or a billet 3-speed TH400 (an extra gear for heavy cars and big tires). Pro Stock and many nitrous cars shift a clutchless 5-speed in a few hundredths of a second; a clutched dog box is the tough sportsman choice; a heavy-duty sequential is what the 2000 hp import builds run; and the Lenco air-shift holds the most of all.'),
        p('Torque converters slip: a tight street converter about 3% at the top end, a loose race converter 5-7% (more with more power). A lockup race converter has a clutch inside that locks the engine to the gearbox once you\'re moving: a few more mph and a little ET, from the gear you pick in Tuning. Like a real lockup controller it never locks at the hit: in 1st it waits until the gearbox is turning near the converter\'s stall speed. Locking earlier gains mph but drops the revs, which can pull a big turbo off boost. It needs an automatic with a lockup circuit: the Pro Mod Powerglide and TH400, or a factory electronic automatic.'),
        p('Match the converter to the turbo. On the transbrake the engine can only rev to about the converter\'s stall speed, whatever the 2-step is set to, and when the car leaves the converter holds it near there. A big turbo that only makes boost at 6500 rpm behind a 5000 stall converter leaves with little boost and falls on its face. Turbo Pro Mods run converters that flash to 6000-7000 rpm; the shop marks a converter that\'s too tight for your turbo.'),
        p('Traction control (Race ECU) works like modern drag traction management: the ECU compares the drive wheels\' speed with the car\'s and, when they spin past your target slip, pulls ignition timing to take torque away. It comes in and out smoothly and leaves the throttle wide open, so the turbos stay lit. Spin that keeps going gets a soft cut (dropping cylinders) on top. A short spin at the hit that the tires recover from gets only a little retard. Set the target slip (radials 8-12%, slicks 10-15%) and the response: too soft lets the tires spin, too hard and it hunts and shakes. Traction control can\'t make up for too much power for the tire: a car that needs it all the way down the track needs more tire, less power at the hit, or a softer launch.'),
        p('Boost by gear: with an electronic boost controller (or a tuned factory turbo ECU) you can cap the boost in each gear in Tuning, the way racers do: less in 1st and 2nd where the tires can\'t take it, the full target from where they can. On a car that spins, a lower 1st-gear boost is often quicker than full boost and traction control.'),
        p('The small stuff real builds have: underdrive pulleys and an electric water pump free up 1-3% of the power the accessories take. Head studs: factory head bolts stretch past about 22 psi and the head lifts off the gasket (a factory turbo engine holds a little more than its own boost); studs and an MLS gasket hold about 40 psi, an O-ringed block about 75. Water-methanol injection cools the charge and acts like more octane, worth a few psi more boost on pump gas. Solid engine and trans mounts put more of the hit into the tires.'),
        p('Cooling: the radiator is sized for the car\'s factory engine. Make far more power and the car runs hot over a long circuit race and loses pace as the ECU pulls timing; a bigger radiator and oil cooler fix it. Drag passes are too short to notice. Safety: tech wants a parachute on any car that traps over 150 mph (Weight & Safety).'),
        p('Nitrous on a boosted engine: the shot burns fast and adds cylinder pressure, so the tune pulls timing for it (about 2 degrees per 50 hp on a V8, more on a small engine). On boost that means it knocks sooner while it sprays: the Setup screen says by how much. A big shot on a lot of boost needs less boost, better fuel or lower compression.'),
        p('Nitrous needs fuel too. A dry kit adds its fuel through your injectors, so the injectors and pump must feed the engine plus the shot; a wet kit sprays its own fuel but draws it from your pump; the big foggers bring their own. Short on fuel, the spray runs lean and can burn a piston: the dyno shows SPRAY FUEL.'),
        h('h2', {}, 'Tuning'),
        p('Grip comes from tire compound, tire pressure (each tire has an ideal psi), tire temperature and weight transfer. Ladder bars / 4-links, springs and shocks change how hard the car hits the tires. Gearing, launch RPM, boost, and throttle management decide whether you hook or go up in smoke.'),
        p('Use the Dyno to see your power curve. There are no predicted times: make a Test & Tune pass (free) to see whether a change helped.'),
        p('Suspension: with coilovers and adjustable shocks you can set ride height, spring rates, bump and rebound at each end, a front travel limiter, anti-squat and wheelie bar height. A soft, loose front lets the nose rise and pushes weight onto the rear tires; too loose and it wheelies and bounces. Too low and the rear bottoms out on the bump stops.'),
        p('Front-drive drag cars work the other way: every bit of weight that moves back comes off the drive tires. Keep weight up front (the race battery stays in the engine bay, front ballast, weight reduction strips the back half), fit the biggest front slick the wells take (fender work makes room), set wheelie bars low (they hold the nose down so the weight stays on the front tires), stiffen or lock out the rear so it doesn\'t squat, and fit a front traction bar against wheel hop. Their axles are the front halfshafts (Drivetrain > Axles).'),
        h('h2', {}, 'Circuit & the Team'),
        p('Race > Practice > Circuit takes your car to the test track: the team\'s test driver runs one flying lap of Pixel Raceway on the ideal line, braking as late as the tires allow. Watch it at 1x or 4x, or skip to the result. It\'s free, and each car keeps its best lap.'),
        p('Circuit racing is run by your team (Team, on the garage): hire up to three circuit drivers from the hiring board (a signing fee, then a wage each race). Each has three skills: Braking (how close to the car\'s braking limit they brake), Cornering (how much of its grip they use in the turns) and Consistency (how steady their laps are and how often they make a mistake). Skills grow every race up to the driver\'s potential (stars): young drivers have the most room to grow. The board gets new faces every three races, or scout now for a fee. Licenses: the circuit career wants one (the board says who comes licensed: drivers averaging 50 or more); a rookie goes to the drivers\' school ($495, the next weekend at Pixel Raceway) for a novice permit (Club races), and three race weekends on it earn the full license.'),
        p('Open circuit races (Race > Events > Circuit) are by class: a car may enter if its ideal lap (the test lap) is no quicker than the class allows, so a quick car moves up. Pick a car and a free driver, pay the entry and wage, and the race runs in real time at 4x against five AI teams: qualifying sets the grid, then every lap, overtake and mistake plays out on the map. Watch it live or go do something else; ⏩ 4× time speeds a race up four times more. Races run at Pixel Raceway or at four night street circuits, Underground style: Bayview Airfield (runway, cone hairpin, hangars), the Route 99 Loop (flat-out freeway and two city blocks), Canyon Run (a narrow back road with switchbacks) and the Downtown Grand Prix (square corners between the towers). Each favours different cars: power on the highway, a light, nimble car in the canyon. They\'re all on the City Map (purple markers) too. Night races pay 25% more prize money. The Night Series is a championship across the four street circuits (Airfield, Route 99, Canyon, Downtown): one car and driver all season against the same five rivals, points 25-18-15-12-10-8 each round, and a title prize for the top three. Run each round when you\'re ready: you can work on the car in between, as long as it stays in its class. While a car is at the track it can\'t be drag raced, worked on, shown or sold. Prize money goes to the same bank as drag racing, and the circuit career (Career > Circuit) opens circuit parts and the road-course cars, so you can play either side of the game on its own.'),
        p('Team races come by invitation: now and then another team invites yours to a 2v2v2 (a card on the Races tab and a text), at your class, and the invitation stands for four races. They never come with fewer than two circuit drivers on the team, and come more often with three. Two of your cars and drivers against two AI teams of two. Every car scores 25-18-15-12-10-8 by where it finishes, and the team with the most points wins (a tie goes to the better best finish). It costs two entries and two wages; the winning team takes 1.6x the class win prize, second 0.8x, third 0.3x.'),
        p('Circuit setups: a test day at Pixel Raceway (Test day on the Team screen or Race > Practice > Circuit) with your circuit tuner, or a freelancer, and one of your circuit drivers. In stints of three laps the tuner works through what the car\'s parts allow in the order a test day goes: tire pressure, ride heights, roll-bar balance, then the final drive last, and keeps what the clock says is quicker. A tuner who reads data well isn\'t fooled by a driver\'s scrappy lap; a weaker one can keep a change that only looked quicker. The setup they leave is used for circuit races only, so the drag tune stays as it is; the Test Lap runs your own Tune settings.'),
        p('A lap is worked out like the lap simulators race teams use: the fastest speed the car can hold through every corner, braking into each one and driving out with the real engine, gearing, shift times, turbo lag and drag. The same parts and tune run the quarter mile and the lap.'),
        p('Corners are about grip. Drag radials and slicks hook off the line but slide in corners; street, R-compound track tires and road race slicks corner far harder. New rear tires on a rear-drive car leave the factory fronts on: Matching Tires All Round puts the same tires on all four, and skinny front runners let go early. Springs, shocks and anti-roll bars keep the car flat, downforce presses it into the track at speed, and a big brake kit stops shorter. The shop shows what each of these parts does to cornering grip (g) and the 70-0 mph stop.'),
        p('Balance: when the front tires give up first the car understeers (pushes wide); when the rears do, it oversteers. Front-heavy cars understeer. Adjustable race anti-roll bars let you move the balance in Tuning: toward the front (+) for more understeer, the rear (-) for more oversteer. Close to neutral is fastest. The Circuit screen shows the balance, the skidpad g, the 70-0 stop, and a speed trace of the lap with every corner, against the car\'s best.'),
        h('h2', {}, 'Engine sounds'),
        p('Every engine is voiced by recordings of real cars, played the way Need for Speed Underground 2 and most racing games do it: a ladder of seamless loops, one every 10% of rpm, each holding the engine steady at one rpm, with separate pulling and coasting sounds. The two loops either side of your rpm play together, tuned to the exact rpm. Your exhaust parts change its tone; turbos, blowers, the rev limiter and backfires are added on top. Recordings from Wikimedia Commons (CC BY 3.0) and the Internet Archive (CC BY 4.0):'),
        h('div', { class: 'gsmall dim credits' }, Object.keys(DR.ENG_BANKS || {}).reduce(function (a, k) { return a.concat(DR.ENG_BANKS[k].credit.split('; ')); }, []).concat(DR.ENG_POPS ? DR.ENG_POPS.credit.split('; ') : []).map(function (c) { return h('div', {}, c); })))));
    // jump straight to a topic
    var heads = [].slice.call(panel.querySelectorAll('h2'));
    panel.insertBefore(h('div', { class: 'schips helpjump' }, heads.map(function (hd) { return btn(hd.textContent, function () { hd.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 'chip'); })), panel.firstChild);
    return scr;
  };
})();
