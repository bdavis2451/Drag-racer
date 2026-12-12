// A game controller everywhere (owner, Dec 4): menus, the drag races and
// the 3D races' pause menu. The 3D races read the pad themselves while you
// drive (drive3d.js); this file does the rest.
//
// Menus: the D-pad or the left stick moves a highlight to the nearest
// button in that direction, A presses it, B goes back (or closes the card
// on top), LB / RB step through the tabs, the right stick scrolls.
// The drag race: RT the gas (as far as you press it), A / X / RB the race
// button (stage, burnout, shift), Y the nitrous. On the timeslip, menus.
// The 3D races' pause menu: menus, and Start or B closes it.
(function () {
  'use strict';
  var DR = globalThis.DR, UI = DR.UI;
  var P = DR.Pad = { focus: null, mode: '' };
  var prev = [], held = { dir: null, t: 0, next: 0 }, raf = 0, last = 0;

  function pad() {
    var g = navigator.getGamepads ? navigator.getGamepads() : [];
    for (var i = 0; i < g.length; i++) if (g[i] && g[i].connected) return g[i];
    return null;
  }
  function bv(gp, i) { var b = gp.buttons[i]; return b ? (b.value || (b.pressed ? 1 : 0)) : 0; }

  // ---- what can be pressed
  function pressable(el) {
    var t = el.tagName;
    if (t === 'BUTTON' || t === 'A' || t === 'SELECT' || (t === 'INPUT' && el.type !== 'hidden')) return true;
    // (a tap handler from UI.h marks its element)
    return !!el._tap || typeof el.onclick === 'function' || el.getAttribute('role') === 'button' || t === 'SUMMARY';
  }
  // (a card scrolled off the side of a row that scrolls sideways, like the
  // ladder's cards, can still be reached: moving to it scrolls it in)
  function inScroller(el) {
    for (var q = el.parentElement; q && q !== document.body; q = q.parentElement) { var ox = getComputedStyle(q).overflowX; if (ox === 'auto' || ox === 'scroll') return true; }
    return false;
  }
  function shown(el) {
    if (el.disabled || el.classList.contains('disabled')) return false;
    var r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    if ((r.right < 0 || r.left > innerWidth) && !inScroller(el)) return false;
    var cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.pointerEvents !== 'none';
  }
  // the layer on top: a card over the screen, the 3D races' pause menu, or
  // the screen itself
  function scope() {
    var ms = document.querySelectorAll('.modal');
    if (ms.length) return ms[ms.length - 1];
    var dm = document.querySelector('.drvmenu');
    if (dm) return dm;
    return document.body;
  }
  function candidates() {
    var sc = scope(), out = [], all = sc.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (!pressable(el)) continue;
      if (sc === document.body && el.closest('.drv, .modal')) continue;
      if (shown(el)) out.push(el);
    }
    return out;
  }
  function center(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r }; }
  function onScreen(el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
  function setFocus(el) {
    if (P.focus && P.focus !== el) P.focus.classList.remove('padfocus');
    P.focus = el;
    if (!el) return;
    el.classList.add('padfocus');
    try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* old browser */ }
  }
  // where the highlight starts: the screen's main button, else the first one
  // on screen (top left)
  function pickDefault(list) {
    var vis = list.filter(onScreen), notBack = vis.filter(function (el) { return !el.matches('.back, .top .back'); });
    if (notBack.length) vis = notBack;
    var main = vis.filter(function (el) { return el.matches('.btn.primary, .btn.go, .primary'); })[0];
    if (main) return main;
    vis.sort(function (a, b) { var A = center(a), B = center(b); return (A.y - B.y) * 4 + (A.x - B.x); });
    return vis[0] || list[0] || null;
  }
  // the nearest button in that direction (straight ahead counts most)
  function move(dir) {
    var list = candidates();
    if (!list.length) return setFocus(null);
    if (!P.focus || list.indexOf(P.focus) < 0) return setFocus(pickDefault(list));
    var a = center(P.focus), best = null, bs = Infinity;
    list.forEach(function (el) {
      if (el === P.focus || el.contains(P.focus) || P.focus.contains(el)) return;
      var c = center(el), dx = c.x - a.x, dy = c.y - a.y, along, side;
      if (dir === 'up') { along = -dy; side = dx; } else if (dir === 'down') { along = dy; side = dx; }
      else if (dir === 'left') { along = -dx; side = dy; } else { along = dx; side = dy; }
      if (along < 4) return;
      var s = along + Math.abs(side) * 2.2;
      if (s < bs) { bs = s; best = el; }
    });
    if (best) setFocus(best);
  }
  function press() {
    var list = candidates();
    if (!P.focus || list.indexOf(P.focus) < 0) { setFocus(pickDefault(list)); return; }
    var el = P.focus;
    // (a checkbox toggles; a text box takes the typing; sliders, number
    // boxes and lists step with left / right, P.nudge)
    if (el.tagName === 'INPUT' && (el.type === 'checkbox' || el.type === 'radio')) { el.click(); return; }
    if (el.tagName === 'SELECT' || el.tagName === 'INPUT') { if (!stepper(el)) el.focus(); return; }
    el.click();
  }
  function stepper(el) { return el && (el.tagName === 'SELECT' || (el.tagName === 'INPUT' && (el.type === 'range' || el.type === 'number'))); }
  // left / right on a slider, a number box or a list: one step
  function nudge(step) {
    var el = P.focus; if (!stepper(el)) return false;
    if (el.tagName === 'SELECT') {
      var n = el.options.length, i = el.selectedIndex + step;
      if (i < 0 || i >= n) return true;
      el.selectedIndex = i;
    } else {
      var v0 = el.value;
      try { if (step > 0) el.stepUp(); else el.stepDown(); } catch (e) { /* no step */ }
      if (el.value === v0) return true;
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }
  // B: close the card on top, or go back; in the 3D races' pause menu, drive on
  function back() {
    var dm = document.querySelector('.drvmenu');
    if (dm && !document.querySelector('.modal')) { driveOn(dm); return; }
    if (UI.goBack) UI.goBack();
  }
  function driveOn(dm) {
    var d = [].slice.call(dm.querySelectorAll('button')).filter(function (b) { return b.textContent === 'Drive' || b.textContent === 'Keep racing'; })[0];
    if (d) d.click();
  }
  // LB / RB: the tab bar on top of the screen (a row of buttons, one lit)
  function tab(step) {
    var list = candidates(), groups = [];
    list.forEach(function (el) {
      if (!el.classList.contains('on') && !el.classList.contains('active')) return;
      var sibs = [].slice.call(el.parentNode.children).filter(function (x) { return list.indexOf(x) >= 0; });
      if (sibs.length >= 2) groups.push({ on: el, sibs: sibs, top: el.getBoundingClientRect().top });
    });
    if (!groups.length) return;
    groups.sort(function (a, b) { return a.top - b.top; });
    var g = groups[0], i = g.sibs.indexOf(g.on), j = (i + step + g.sibs.length) % g.sibs.length;
    g.sibs[j].click();
    setFocus(null);
  }
  function scrollBy(dy) {
    var el = P.focus || document.querySelector('.content') || document.scrollingElement;
    while (el && el !== document.body) {
      var cs = getComputedStyle(el);
      if (el.scrollHeight > el.clientHeight + 4 && /(auto|scroll)/.test(cs.overflowY)) { el.scrollTop += dy; return; }
      el = el.parentElement;
    }
    window.scrollBy(0, dy);
  }

  // ---- the drag race: its buttons, from the pad
  function dragRace(gp, edge) {
    var r = DR.Race && DR.Race.padIn;
    if (!r || !r.live() || document.querySelector('.modal')) return false;
    // (the trigger only takes over while it's pressed: touch still works)
    var inp = r.input, rt = bv(gp, 7);
    if (rt > 0.05) { inp.gasHeld = true; inp.gas = Math.max(0.15, rt); P.gasOn = true; }
    else if (P.gasOn) { inp.gasHeld = false; inp.gas = 0; P.gasOn = false; }
    if (edge(0) || edge(2) || edge(5)) inp.act = true;
    if (edge(3)) r.toggleNos();
    return true;
  }

  function frame(now) {
    raf = 0;
    var gp = pad();
    if (!gp) { setFocus(null); prev = []; return; }
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
    var btns = gp.buttons.map(function (b, i) { return bv(gp, i) > 0.5; });
    function edge(i) { return btns[i] && !prev[i]; }
    // the 3D races while you drive read the pad themselves
    if (document.querySelector('.drv') && !document.querySelector('.drvmenu')) { P.mode = 'drive'; setFocus(null); prev = btns; return; }
    if (dragRace(gp, edge)) { P.mode = 'race'; setFocus(null); prev = btns; return; }
    P.mode = 'menu';
    if (P.focus && !P.focus.isConnected) P.focus = null;
    // the D-pad or the left stick: move, repeating while held
    var ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    var dir = btns[12] || ay < -0.6 ? 'up' : btns[13] || ay > 0.6 ? 'down' : btns[14] || ax < -0.6 ? 'left' : btns[15] || ax > 0.6 ? 'right' : null;
    // (left / right on a slider, number box or list steps it instead)
    function go(d) { if ((d === 'left' || d === 'right') && nudge(d === 'right' ? 1 : -1)) return; move(d); }
    if (dir !== held.dir) { held.dir = dir; held.t = 0; if (dir) go(dir); }
    else if (dir) { held.t += dt; if (held.t > 0.35) { held.t -= 0.12; go(dir); } }
    if (edge(0)) press();
    if (edge(1)) back();
    // Start closes the 3D races' pause menu (not in the moment it opened)
    var dm = document.querySelector('.drvmenu');
    if (dm && !P.menuSince) P.menuSince = now; else if (!dm) P.menuSince = 0;
    if (edge(9) && dm && now - P.menuSince > 300) driveOn(dm);
    if (edge(4)) tab(-1);
    if (edge(5)) tab(1);
    var sy = gp.axes[3] || 0;
    if (Math.abs(sy) > 0.2) scrollBy(sy * 700 * dt);
    prev = btns;
  }
  function start() { if (!raf && pad()) { last = 0; raf = requestAnimationFrame(frame); } }
  window.addEventListener('gamepadconnected', start);
  // (some browsers only list a pad after a button press: look now and then)
  setInterval(start, 1500);
  // a touch or a click: the highlight goes away
  document.addEventListener('pointerdown', function () { setFocus(null); }, { passive: true, capture: true });
  P.move = move; P.press = press; P.nudge = nudge; P.back = back; P.tab = tab; P.candidates = candidates;
})();
