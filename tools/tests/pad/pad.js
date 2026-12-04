// A controller everywhere (owner, Dec 4), with a pretend pad (navigator.getGamepads stubbed): the D-pad moves a
// highlight between buttons, A presses, B goes back or closes the card on top, LB / RB step the tabs; a drag race
// run with the pad alone (RT the gas, A the race button) to the timeslip, where A presses its main button; the 3D
// races' pause menu opens with Start, the pad moves through it, B drives on.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.addInitScript(() => {
    const pad = { connected: true, id: 'test pad', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    window.__pad = pad;
    navigator.getGamepads = () => [pad];
    window.__press = (i, v) => { pad.buttons[i].value = v == null ? 1 : v; pad.buttons[i].pressed = pad.buttons[i].value > 0.5; };
    window.__release = (i) => { pad.buttons[i].value = 0; pad.buttons[i].pressed = false; };
  });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2500);
  const bad = [];
  const tap = async (i, ms) => { await p.evaluate((i) => window.__press(i), i); await p.waitForTimeout(ms || 120); await p.evaluate((i) => window.__release(i), i); await p.waitForTimeout(150); };
  const focus = () => p.evaluate(() => { const f = DR.Pad.focus; return f ? (f.innerText || f.className || f.tagName).replace(/\s+/g, ' ').slice(0, 40) : null; });
  const screen = () => p.evaluate(() => { const a = DR.UI.app && DR.UI.app.firstChild; return a ? (a.className + ' ' + a.innerText.replace(/\s+/g, ' ')).slice(0, 50) : ''; });
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tips = { done: true }; G.state.tutorial = 'done'; G.state.money = 50000; DR.SCHED_OFF = true; G.save(); document.querySelectorAll('.phonenote, .modal').forEach(x => x.remove()); DR.UI.show(DR.UI.Garage); });
  await p.waitForTimeout(800);
  // ---- menus: the highlight, moving, pressing, back
  await tap(13); const f0 = await focus();
  await tap(15); const f1 = await focus();
  await tap(13); await tap(13); const f2 = await focus();
  console.log('MOVE', JSON.stringify([f0, f1, f2]), 'mode', await p.evaluate(() => DR.Pad.mode));
  if (!f0 || (f0 === f1 && f1 === f2)) bad.push('move ' + JSON.stringify([f0, f1, f2]));
  await p.screenshot({ path: SH + 'pad_garage.png' });
  const s0 = await screen(); await tap(0); await p.waitForTimeout(600); const s1 = await screen();
  await tap(1); await p.waitForTimeout(600); const s2 = await screen();
  console.log('PRESS/BACK', JSON.stringify([s0, s1, s2]));
  if (s2 !== s0) bad.push('back ' + JSON.stringify([s0, s2]));
  if (s0 === s1) bad.push('press did nothing ' + JSON.stringify([s0, s1, f2]));
  // ---- tabs: LB / RB on the Upgrade screen
  await p.evaluate(() => { DR.UI.show(DR.UI.Parts); }); await p.waitForTimeout(700);
  const t0 = await p.evaluate(() => (document.querySelector('.stab.on') || {}).innerText);
  await tap(5); await p.waitForTimeout(500);
  const t1 = await p.evaluate(() => (document.querySelector('.stab.on') || {}).innerText);
  await tap(4); await p.waitForTimeout(500);
  const t2 = await p.evaluate(() => (document.querySelector('.stab.on') || {}).innerText);
  console.log('TABS', JSON.stringify([t0, t1, t2]));
  if (!t0 || t0 === t1 || t2 !== t0) bad.push('tabs ' + JSON.stringify([t0, t1, t2]));
  // ---- a card on top: the highlight stays in it, B closes it
  await p.evaluate(() => { const h = DR.UI.h; DR.UI.modal([h('p', {}, 'A test card'), DR.UI.btn('One', () => { window.__one = 1; }), DR.UI.btn('Two', () => { window.__two = 1; }, 'primary')]); });
  await p.waitForTimeout(200); await tap(13); const fm = await p.evaluate(() => !!(DR.Pad.focus && DR.Pad.focus.closest('.modal')));
  await tap(0); const pressed = await p.evaluate(() => window.__one || window.__two || 0);
  await p.evaluate(() => { if (!document.querySelector('.modal')) { const h = DR.UI.h; DR.UI.modal([h('p', {}, 'again'), DR.UI.btn('Ok', () => { })]); } });
  await p.waitForTimeout(200); await tap(1); const closed = await p.evaluate(() => !document.querySelector('.modal'));
  console.log('MODAL', JSON.stringify({ fm, pressed, closed }));
  if (!fm || !pressed || !closed) bad.push('modal ' + JSON.stringify({ fm, pressed, closed }));
  // ---- a drag race with the pad alone
  await p.evaluate(() => { document.querySelectorAll('.modal').forEach(x => x.remove()); DR.Race.start({ mode: 'test', dist: DR.QUARTER / 2, theme: 'strip', grip: 1, night: false }); });
  await p.waitForTimeout(2500);
  const r0 = await p.evaluate(() => ({ live: !!(DR.Race.padIn && DR.Race.padIn.live()), mode: DR.Pad.mode }));
  console.log('RACE', JSON.stringify(r0));
  if (!r0.live) bad.push('race hook ' + JSON.stringify(r0));
  // hold RT, press A now and then (stage, then go), until the slip comes up
  await p.evaluate(() => window.__press(7, 1));
  let slip = false, gasSeen = 0;
  for (let i = 0; i < 60 && !slip; i++) {
    await tap(0, 80);
    const st = await p.evaluate(() => ({ slip: !!document.querySelector('.slip'), gas: DR.Race.padIn ? DR.Race.padIn.input.gas : -1 }));
    slip = st.slip; gasSeen = Math.max(gasSeen, st.gas);
    await p.waitForTimeout(400);
  }
  await p.evaluate(() => window.__release(7));
  await p.screenshot({ path: SH + 'pad_slip.png' });
  console.log('RUN', JSON.stringify({ slip, gasSeen, mode: await p.evaluate(() => DR.Pad.mode) }));
  if (!slip || !(gasSeen > 0.9)) bad.push('drag run ' + JSON.stringify({ slip, gasSeen }));
  // on the slip: A presses its main button (the highlight starts there)
  if (slip) {
    await p.waitForTimeout(600);
    await tap(13); const fs = await focus();
    console.log('SLIP FOCUS', fs);
    if (!fs) bad.push('slip focus');
  }
  // ---- the 3D races' pause menu
  await p.evaluate(() => { document.querySelectorAll('.modal').forEach(x => x.remove()); const G = DR.Game; DR.UI.show(DR.UI.Garage); DR.Drive.open(G.car(), 'pixel'); });
  await p.waitForTimeout(4500);
  const d0 = await p.evaluate(() => DR.Pad.mode);
  await tap(9); await p.waitForTimeout(500);
  const d1 = await p.evaluate(() => ({ menu: !!document.querySelector('.drvmenu'), mode: DR.Pad.mode }));
  await tap(13); await tap(13); const df = await p.evaluate(() => !!(DR.Pad.focus && DR.Pad.focus.closest('.drvmenu')));
  await p.screenshot({ path: SH + 'pad_drvmenu.png' });
  await tap(1); await p.waitForTimeout(400);
  const d2 = await p.evaluate(() => ({ menu: !!document.querySelector('.drvmenu'), mode: DR.Pad.mode }));
  console.log('DRIVE', JSON.stringify({ d0, d1, df, d2 }));
  if (d0 !== 'drive' || !d1.menu || !df || d2.menu || d2.mode !== 'drive') bad.push('drive menu ' + JSON.stringify({ d0, d1, df, d2 }));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
