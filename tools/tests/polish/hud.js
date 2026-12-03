// The polish pass (step 5), the mirror and the HUD: in a race in the cockpit view the rear-view mirror at the top
// shows the road behind (its picture isn't empty, rivals in it), drawn every other frame; the position sits under
// it; it switches off in the pause menu (Mirror), and there is no mirror in the chase view. The assists are in the
// pause menu (they have been since round 2).
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const r = await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; DR.SCHED_OFF = true; G.state.money = 1e6; G.save();
    const rr = DR.Team.enter('D', G.car().uid, 'you', 'pixel', { self: true }); if (!rr.race) return 'fail ' + rr.msg; DR.Drive.race(rr.race); return 'ok ' + rr.race.field.length; });
  console.log('RACE', r);
  await p.waitForTimeout(3500);
  const look = () => p.evaluate(() => {
    const D = DR.Drive.debug3d, m = D.mirror, hud = document.querySelector('.drvhud'), pos = document.querySelector('.drvpos');
    let colours = 0;
    if (m.rt) { const px = new Uint8Array(m.w * m.h * 4); D.renderer.readRenderTargetPixels(m.rt, 0, 0, m.w, m.h, px); const set = new Set(); for (let i = 0; i < px.length; i += 16) set.add(px[i] >> 4 << 8 | px[i + 1] >> 4 << 4 | px[i + 2] >> 4); colours = set.size; }
    return { n: m.n, w: m.w, h: m.h, colours: colours, mirrorClass: hud.classList.contains('mirror'), posTop: Math.round(pos.getBoundingClientRect().top), cam: DR.Drive.debug.cfg().cam };
  });
  await p.evaluate(() => { DR.Drive.debug.cfg().cam = 'cockpit'; });
  await p.waitForTimeout(400); const a0 = await look(); await p.waitForTimeout(1500); const a1 = await look();
  console.log('COCKPIT', JSON.stringify(a0), '->', JSON.stringify(a1));
  if (!(a1.n > a0.n + 5) || a1.colours < 6 || !a1.mirrorClass || !(a1.posTop > 50) || !(a1.w > 100 && a1.h > 20)) bad.push('mirror ' + JSON.stringify(a1));
  // switched off in the pause menu
  await p.evaluate(() => { const b = document.querySelector('.drvtop button:last-child'); b && b.click(); });
  await p.waitForTimeout(400);
  const menu = await p.evaluate(() => { const bt = [...document.querySelectorAll('.drvmenu button')]; const m = bt.find(x => /Mirror/.test(x.textContent)); const assists = ['Steering help', 'ABS', 'Traction control', 'Automatic gears'].every(t => bt.some(x => x.textContent === t)); if (m) m.click(); const d = bt.find(x => x.textContent === 'Drive'); if (d) d.click(); return { mirror: !!m, assists: assists }; });
  await p.waitForTimeout(300); const b0 = await look(); await p.waitForTimeout(1200); const b1 = await look();
  console.log('MENU', JSON.stringify(menu), 'OFF', JSON.stringify(b1), 'n', b0.n, '->', b1.n);
  if (!menu.mirror || !menu.assists || b1.n !== b0.n || b1.mirrorClass) bad.push('mirror off ' + JSON.stringify([menu, b0.n, b1.n, b1.mirrorClass]));
  // back on, then the chase view: no mirror
  await p.evaluate(() => { const s = DR.Drive.debug.cfg(); s.mirror = true; s.cam = 'chase'; });
  await p.waitForTimeout(300); const c0 = await look(); await p.waitForTimeout(1000); const c1 = await look();
  console.log('CHASE', JSON.stringify(c1));
  if (c1.n !== c0.n || c1.mirrorClass || !(c1.posTop < 50)) bad.push('chase ' + JSON.stringify(c1));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
