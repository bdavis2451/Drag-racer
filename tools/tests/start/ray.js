// Ray's builds (owner, Dec 12: docs/features/big-build-taste.md): a new game opens with a pass in Ray's Nova and two
// laps in his C5, then the car pick. Nothing is saved while it runs; a save already loaded (start over) is held and
// comes back at the title. The car pick makes his two cars your goals: the garage chip, the goals card, his texts
// when your own car runs a 9 and rates Sport (B). Older saves get nothing. The Nova, driven like a newcomer (full gas
// from the tree to the stripe), runs a 9.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8200;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const click = async (re) => { const ok = await p.evaluate((src) => { const r = new RegExp(src, 'i'); const bt = [...document.querySelectorAll('button')].filter(x => r.test(x.innerText) && x.offsetParent)[0]; if (bt) bt.click(); return !!bt; }, re.source); await p.waitForTimeout(600); return ok; };
  const screenText = () => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  // ---- the cars: tuned, safe, the numbers they're sold on
  const cars = await p.evaluate(() => ['drag', 'circ'].map(k => { const i = DR.RayBuilds.inst(k), S = DR.buildSpec(i), rc = DR.Rating.circuit(i);
    return { k, hp: Math.round(S.peakHp), tuned: S.tuned, untuned: S.untuned.length, risk: +(S.risk.engine + S.risk.trans + S.risk.axle + (S.risk.chassis || 0)).toFixed(3), noRun: S.noRun || S.noRunFit || '', et: +DR.Game.estimate(i, DR.QUARTER, 1).et.toFixed(3), circ: rc.l + ' ' + rc.n }; }));
  cars.forEach(c => console.log('  car: ' + JSON.stringify(c)));
  const nova = cars[0], c5 = cars[1];
  if (!nova.tuned || nova.untuned || nova.risk || nova.noRun || nova.hp < 780 || nova.hp > 820 || nova.et > 9.6 || nova.et < 9.2) bad.push('nova');
  if (!c5.tuned || c5.untuned || c5.risk || c5.noRun || !/^B 59\d$/.test(c5.circ)) bad.push('c5');
  // ---- a fresh player: Start Career opens Ray's builds; the pass, driven like a newcomer
  await p.evaluate(() => { localStorage.clear(); DR.Game.state = DR.Game.defaults(); DR.UI.show(DR.UI.Title); });
  await p.waitForTimeout(400);
  await click(/Start Career/);
  const intro = await screenText();
  if (!/RAY'S BUILDS/.test(intro) || !/Drive them/i.test(intro) || !/Skip to your car/i.test(intro)) bad.push('intro ' + intro.slice(0, 120));
  await click(/Drive them/); await click(/Make a pass/); await p.waitForTimeout(1000);
  // the burnout as the screen coaches it: gas until "in the window", then let off and STAGE
  await p.keyboard.down('ArrowUp');
  for (let i = 0; i < 80; i++) { const w = await p.evaluate(() => /in the window|Too hot/.test(document.body.innerText)); if (w) break; await p.waitForTimeout(100); }
  await p.keyboard.up('ArrowUp'); await p.waitForTimeout(400);
  let tip = '';
  for (let i = 0; i < 60 && !tip; i++) { tip = await p.evaluate(() => { const m = document.querySelector('.modal'); return m ? m.innerText.replace(/\s+/g, ' ') : ''; }); if (!tip) { await p.keyboard.press(' '); await p.waitForTimeout(200); } }
  console.log('  tip: ' + tip.slice(0, 120)); if (!/transbrake/.test(tip)) bad.push('tip');
  // Got it, then straight onto the gas (as Ray says; slow to it, the tree can go green first: a bog, about 10.5)
  await p.evaluate(() => { const bt = [...document.querySelectorAll('.modal button')][0]; if (bt) bt.click(); }); await p.waitForTimeout(200);
  await p.keyboard.down('ArrowUp');
  for (let i = 0; i < 120; i++) { const g = await p.evaluate(() => DR.Race._dbg && DR.Race._dbg().green); if (g) break; await p.waitForTimeout(40); }
  await p.keyboard.press(' ');
  for (let i = 0; i < 120; i++) { const d = await p.evaluate(() => !!document.querySelector('.slip')); if (d) break; await p.waitForTimeout(250); }
  await p.keyboard.up('ArrowUp'); await p.waitForTimeout(2500);
  const slip = await p.evaluate(() => { const t = (document.querySelector('.slip') || document.body).innerText.replace(/\s+/g, ' '); return { et: +(t.match(/1\/4 ET ([\d.]+)/) || [])[1], ray: (t.match(/Ray: "[^"]*"/) || [''])[0], next: /Next: the Corvette/i.test(t), night: /NIGHT/.test(t) }; });
  console.log('  pass: ' + JSON.stringify(slip) + ' (a newcomer: 9.66-9.84 in six passes, Dec 12)');
  if (!(slip.et > 9 && slip.et < 10.3) || !slip.ray || !slip.next || !slip.night) bad.push('pass ' + JSON.stringify(slip));
  await p.screenshot({ path: __dirname + '/../out/ray_slip.png' });
  await click(/Next: the Corvette/);
  const c5s = await screenText();
  if (!/Ray's C5 Corvette/i.test(c5s) || !/Drive two laps/i.test(c5s) || !/Ray: "/.test(c5s)) bad.push('c5 screen');
  // ---- the two laps (the debug autopilot at 4x)
  await click(/Drive two laps/); await p.waitForTimeout(5000);
  await p.evaluate(() => { DR.Drive.debugAuto = true; DR.Drive.debugSpeed = 4; });
  let end = null;
  for (let i = 0; i < 150 && !end; i++) { end = await p.evaluate(() => { const x = document.querySelector('.drvres'); return x ? x.innerText.replace(/\s+/g, ' ') : null; }); if (!end) await p.waitForTimeout(1000); }
  console.log('  laps: ' + (end || '').slice(0, 90));
  if (!end || !/RAY'S C5/.test(end) || !/Lap 1/.test(end) || !/Lap 2/.test(end)) bad.push('laps');
  await p.evaluate(() => { DR.Drive.debugAuto = false; DR.Drive.debugSpeed = 1; const bt = [...document.querySelectorAll('.drvres button')].find(x => /Continue/.test(x.textContent)); if (bt) bt.click(); });
  await p.waitForTimeout(1000);
  const last = await screenText();
  if (!/Your best lap/.test(last) || !/Pick your car/i.test(last)) bad.push('end screen');
  const saved1 = await p.evaluate(() => Object.keys(localStorage).filter(k => /save/.test(k)).join(',') || 'none');
  console.log('  saved during the opening: ' + saved1); if (saved1 !== 'none') bad.push('saved during the opening');
  // ---- the car pick: a new game, Ray's cars as goals
  await click(/Pick your car/); await click(/^Choose$/);
  const picked = await p.evaluate(() => ({ started: DR.Game.state.started, ray: JSON.stringify(DR.Game.careerState().ray), ss: DR.StreetStart.active(), saved: !!Object.keys(localStorage).filter(k => /save/.test(k)).length }));
  console.log('  car pick: ' + JSON.stringify(picked)); if (!picked.started || picked.ray !== '{"on":true}' || !picked.ss || !picked.saved) bad.push('car pick');
  await p.evaluate(() => { document.querySelectorAll('.modal').forEach(m => m.remove()); DR.UI.show(DR.UI.Garage); }); await p.waitForTimeout(500);
  const chip = await p.evaluate(() => { const c = [...document.querySelectorAll('.gstatus')].find(x => /Ray's builds/.test(x.innerText)); if (c) c.click(); return c ? c.innerText.replace(/\s+/g, ' ') : ''; });
  await p.waitForTimeout(300);
  const goals = await p.evaluate(() => { const m = document.querySelector('.modal'); const t = m ? m.innerText.replace(/\s+/g, ' ') : ''; document.querySelectorAll('.modal').forEach(x => x.remove()); return t; });
  console.log('  chip: ' + chip + ' | goals: ' + goals.slice(0, 160));
  if (!/0 of 2/.test(chip) || !/9\.5 in the quarter/.test(goals) || !/Sport \(B\)/.test(goals)) bad.push('goals');
  await p.screenshot({ path: __dirname + '/../out/ray_garage.png' });
  // ---- the milestones: a 9 from your own car, then a Sport-rated car; one text each, then the chip goes
  const ms = await p.evaluate(() => {
    const G = DR.Game, o = {}, keys = () => (G.state.phone.queue || []).concat(G.state.phone.msgs || []).map(m => m.key);
    G.car().best.q = 10.2; DR.UI.show(DR.UI.Garage); o.at10 = keys().indexOf('ray9') >= 0;
    G.car().best.q = 9.84; DR.UI.show(DR.UI.Garage); o.nine = keys().filter(k => k === 'ray9').length;
    const c5 = DR.RayBuilds.inst('circ'); c5.uid = 999; delete c5.ray; G.state.cars.push(c5);
    DR.UI.show(DR.UI.Garage); o.sport = keys().filter(k => k === 'raySport').length;
    DR.UI.show(DR.UI.Garage); o.twice = keys().filter(k => k === 'ray9' || k === 'raySport').length;
    o.chip = [...document.querySelectorAll('.gstatus')].some(x => /Ray's builds/.test(x.innerText));
    o.state = JSON.stringify(G.careerState().ray);
    return o;
  });
  console.log('  milestones: ' + JSON.stringify(ms));
  if (ms.at10 || ms.nine !== 1 || ms.sport !== 1 || ms.twice !== 2 || ms.chip) bad.push('milestones');
  // ---- an older save: nothing (no chip, no texts)
  const old = await p.evaluate(() => {
    const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.car().best.q = 9.7;
    DR.UI.show(DR.UI.Garage);
    return { ray: !!G.careerState().ray, chip: [...document.querySelectorAll('.gstatus')].some(x => /Ray's builds/.test(x.innerText)), text: (G.state.phone.queue || []).concat(G.state.phone.msgs).some(m => m.key === 'ray9') };
  });
  console.log('  older save: ' + JSON.stringify(old)); if (old.ray || old.chip || old.text) bad.push('older save');
  // ---- start over: the loaded save is held, untouched; back at the title it comes back
  const held = await p.evaluate(async () => {
    const G = DR.Game, wait = (ms) => new Promise(r => setTimeout(r, ms)), o = {};
    G.state.money = 12345; G.save();
    DR.UI.show(DR.UI.Title); await wait(300);
    [...document.querySelectorAll('button')].find(x => /New Game/i.test(x.innerText)).click(); await wait(300);
    const yes = [...document.querySelectorAll('.modal button')].find(x => /yes|ok|start|confirm/i.test(x.innerText)) || [...document.querySelectorAll('.modal button')].slice(-1)[0]; yes.click(); await wait(500);
    o.screen = /RAY'S BUILDS/.test(document.body.innerText); o.blank = !G.state.started; o.holding = DR.RayBuilds.holding();
    // from here on nothing reaches the disk: the held save stays as it is
    const disk1 = JSON.stringify(Object.keys(localStorage).sort().map(k => localStorage.getItem(k)));
    o.kept = disk1.indexOf('12345') >= 0;
    [...document.querySelectorAll('button')].find(x => /Drive them/i.test(x.innerText)).click(); await wait(300);
    G.save(); o.diskSame = JSON.stringify(Object.keys(localStorage).sort().map(k => localStorage.getItem(k))) === disk1;
    DR.UI.show(DR.UI.Title); await wait(300);
    o.back = G.state.started && G.state.money === 12345 && /Continue/i.test(document.body.innerText);
    return o;
  });
  console.log('  start over, held: ' + JSON.stringify(held)); if (!held.screen || !held.blank || !held.holding || !held.kept || !held.diskSame || !held.back) bad.push('held save');
  // ---- a finished career (game over): New Game still opens Ray's builds (not sent back to Game Over)
  const over = await p.evaluate(async () => {
    const G = DR.Game, wait = (ms) => new Promise(r => setTimeout(r, ms));
    G.state.gameOver = { at: 0 }; G.save();
    DR.RayBuilds.start(); await wait(300);
    const o = { ray: /RAY'S BUILDS/.test(document.body.innerText) };
    [...document.querySelectorAll('button')].find(x => /Drive them/i.test(x.innerText)).click(); await wait(300);
    o.nova = /Make a pass/i.test(document.body.innerText);
    DR.UI.show(DR.UI.Title); await wait(300); o.back = !!G.state.gameOver;
    return o;
  });
  console.log('  game over: ' + JSON.stringify(over)); if (!over.ray || !over.nova || !over.back) bad.push('game over');
  // ---- skip: straight to the car pick
  await p.evaluate(() => { localStorage.clear(); DR.Game.state = DR.Game.defaults(); DR.RayBuilds.start(); });
  await p.waitForTimeout(300); await click(/Skip to your car/);
  const skip = await screenText(); if (!/PICK YOUR FIRST CAR/.test(skip)) bad.push('skip');
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? 'errors: ' + errs.slice(0, 5).join(' | ') : 'no errors');
  await b.close();
})();
