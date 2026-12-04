// The controller sweep (owner, Dec 4): every main screen walked with a pretend pad. From the highlight's start,
// the D-pad's four ways reach every button on the screen (nothing stranded); nothing that takes a tap is left out
// of the pad's buttons (a pointer cursor on something it can't press); sliders, number boxes and lists step with
// left / right and checkboxes toggle with A.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.addInitScript(() => {
    const pad = { connected: true, id: 'test pad', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    navigator.getGamepads = () => [pad];
    // (what has a tap handler, however it was added)
    const ael = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (t, f, o) { if (t === 'click' && this instanceof Element) this.__clk = true; return ael.call(this, t, f, o); };
  });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2500);
  const bad = [];
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tips = { done: true }; G.state.tutorial = 'done'; G.state.money = 50000; DR.SCHED_OFF = true; G.save(); document.querySelectorAll('.phonenote, .modal').forEach(x => x.remove()); });
  // walk a screen: BFS over the D-pad from the start; what's left over; what looks tappable but isn't a button
  const walk = () => p.evaluate(() => {
    const P = DR.Pad, name = (el) => (el.innerText || el.getAttribute('aria-label') || el.title || el.className || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 30);
    const all = P.candidates();
    P.focus = null; P.move('down'); const start = P.focus; if (!start) return { n: all.length, left: all.map(name), odd: [] };
    const seen = new Set([start]), q = [start];
    while (q.length) {
      const el = q.shift();
      ['up', 'down', 'left', 'right'].forEach(d => { P.focus = el; P.move(d); const f = P.focus; if (f && !seen.has(f)) { seen.add(f); q.push(f); } });
    }
    const left = P.candidates().filter(el => !seen.has(el));
    // something with a tap handler that the pad can't press (and isn't inside something it can); a card's
    // backdrop (tap outside to close: B does it) and the home room picture (its spots are buttons beside it) aside
    const cand = new Set(P.candidates()), odd = [];
    document.querySelectorAll(document.querySelector('.modal') ? '.modal *' : 'body *').forEach(el => {
      if (cand.has(el) || [...cand].some(c => c.contains(el)) || el.disabled || el.closest('.disabled, [disabled]')) return;
      if (!el.__clk || el.matches('.modal, .roomcv') || el.closest('.drv')) return;
      const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.right < 0 || r.left > innerWidth) return; // (off the side: sliding in, like the text banner)
      odd.push(name(el) + ' <' + el.tagName.toLowerCase() + '>');
    });
    P.focus && P.focus.classList.remove('padfocus'); P.focus = null;
    return { n: all.length, reached: seen.size, left: left.map(name).slice(0, 8), odd: odd.slice(0, 8) };
  });
  const screens = [
    ['Garage', () => DR.UI.show(DR.UI.Garage)], ['Home', () => DR.UI.show(DR.UI.Home)], ['Calendar', () => DR.UI.show(DR.UI.Calendar)],
    ['Parts', () => DR.UI.show(DR.UI.Parts)], ['Shop', () => DR.UI.show(DR.UI.Shop)], ['Inventory', () => DR.UI.show(DR.UI.Inventory)],
    ['Tune', () => DR.UI.show(DR.UI.Tune)], ['Dyno', () => DR.UI.show(DR.UI.Dyno)], ['Logbook', () => DR.UI.show(DR.UI.Logbook)],
    ['Body', () => DR.UI.show(DR.UI.Body)], ['Paint', () => DR.UI.show(DR.UI.Paint)], ['Cars', () => DR.UI.show(DR.UI.Cars)],
    ['Dealer', () => DR.UI.show(DR.UI.Dealer)], ['RaceMenu', () => DR.UI.show(DR.UI.RaceMenu)], ['TeamScreen', () => DR.UI.show(DR.UI.TeamScreen)],
    ['Settings', () => DR.UI.show(DR.UI.Settings)], ['Guide', () => DR.UI.show(DR.UI.Guide)], ['Shows', () => DR.UI.show(DR.UI.Shows)],
    ['Covers', () => DR.UI.show(DR.UI.Covers)], ['Promoter', () => DR.UI.show(DR.UI.Promoter)], ['BuildSheet', () => DR.UI.show(DR.UI.BuildSheet)],
    ['PitShop', () => DR.UI.show(DR.UI.PitShop)], ['Title', () => DR.UI.show(DR.UI.Title)]
  ];
  const out = [];
  for (const [nm] of screens) {
    const ok = await p.evaluate((nm) => { document.querySelectorAll('.modal').forEach(x => x.remove()); try { if (!DR.UI[nm]) return false; DR.UI.show(DR.UI[nm]); return true; } catch (e) { return 'ERR ' + e.message; } }, nm);
    if (ok !== true) { out.push(nm + ': ' + ok); continue; }
    await p.waitForTimeout(300); await p.evaluate(() => document.querySelectorAll('.modal').forEach(x => x.remove()));
    const r = await walk();
    out.push(nm + ' ' + r.n + '/' + r.reached + (r.left.length ? ' LEFT ' + JSON.stringify(r.left) : '') + (r.odd.length ? ' ODD ' + JSON.stringify(r.odd) : ''));
    if (r.left.length || r.odd.length) bad.push(nm);
  }
  // the race menu's tabs, the Guide's topics, the tire steps
  const tabs = await p.evaluate(() => { DR.UI.show(DR.UI.RaceMenu); return [...document.querySelectorAll('.srail-i, .stab')].map(x => x.innerText.trim()).filter(Boolean); });
  for (const t of tabs) {
    await p.evaluate((t) => { DR.UI.show(DR.UI.RaceMenu); const x = [...document.querySelectorAll('.srail-i, .stab')].find(y => y.innerText.trim() === t); if (x) x.click(); }, t);
    await p.waitForTimeout(300); await p.evaluate(() => document.querySelectorAll('.modal').forEach(x => x.remove()));
    const r = await walk(); out.push('Race/' + t + ' ' + r.n + '/' + r.reached + (r.left.length ? ' LEFT ' + JSON.stringify(r.left) : '') + (r.odd.length ? ' ODD ' + JSON.stringify(r.odd) : ''));
    if (r.left.length || r.odd.length) bad.push('Race/' + t);
  }
  await p.evaluate(() => { DR.UI.show(DR.UI.Parts); const nm = DR.catName('rtires', DR.Game.car()); const it = [...document.querySelectorAll('.item')].find(x => x.innerText.split('\n')[0] === nm); if (it) it.click(); });
  await p.waitForTimeout(300);
  let r = await walk(); out.push('Tires ' + r.n + '/' + r.reached + (r.left.length ? ' LEFT ' + JSON.stringify(r.left) : '') + (r.odd.length ? ' ODD ' + JSON.stringify(r.odd) : ''));
  if (r.left.length || r.odd.length) bad.push('Tires');
  // the phone (a card over the screen): its threads
  await p.evaluate(() => { document.querySelectorAll('.modal').forEach(x => x.remove()); DR.UI.show(DR.UI.Garage); if (DR.Phone && DR.Phone.open) DR.Phone.open(); });
  await p.waitForTimeout(300);
  r = await walk(); out.push('Phone ' + r.n + '/' + r.reached + (r.left.length ? ' LEFT ' + JSON.stringify(r.left) : '') + (r.odd.length ? ' ODD ' + JSON.stringify(r.odd) : ''));
  if (!r.n || r.left.length || r.odd.length) bad.push('Phone');
  await p.evaluate(() => document.querySelectorAll('.modal').forEach(x => x.remove()));
  // a slider, a list, a checkbox: the pad works them
  const ctl = await p.evaluate(() => {
    const P = DR.Pad, res = {};
    const box = document.createElement('div'); box.className = 'modal'; box.innerHTML = '<div class="mbox"><input type="range" min="0" max="10" step="1" value="5" id="pr"><select id="ps"><option>a</option><option>b</option><option>c</option></select><input type="checkbox" id="pc"><input type="number" id="pn" value="3" step="1"></div>';
    document.body.appendChild(box);
    const rg = box.querySelector('#pr'), sl = box.querySelector('#ps'), cb = box.querySelector('#pc'), nb = box.querySelector('#pn'); let ev = 0; rg.addEventListener('input', () => ev++); sl.addEventListener('change', () => ev++);
    P.focus = rg; P.nudge && P.nudge(1); res.range = rg.value;
    P.focus = sl; P.nudge && P.nudge(1); res.select = sl.selectedIndex;
    P.focus = nb; P.nudge && P.nudge(-1); res.number = nb.value;
    P.focus = cb; P.press(); res.check = cb.checked;
    res.events = ev; box.remove(); P.focus = null; return res;
  });
  out.push('CONTROLS ' + JSON.stringify(ctl));
  if (ctl.range !== '6' || ctl.select !== 1 || ctl.number !== '2' || !ctl.check || ctl.events < 2) bad.push('controls ' + JSON.stringify(ctl));
  console.log(out.join('\n'));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
