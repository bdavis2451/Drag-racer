// contact in the browser: you (autopilot, ignoring traffic) run into the field; thud calls, shake, screenshots, errors
const { chromium } = require('playwright');
const SH = __dirname + '/shots/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  await p.evaluate(() => {
    const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; DR.SCHED_OFF = true; G.state.money = 50000; G.state.settings.sound = true; G.save();
    document.querySelectorAll('.phonenote').forEach(n => n.remove());
    // count the thuds
    window.__thuds = []; const A = DR.Audio, ob = A.burst; A.burst = function (dur, f, q, g, type) { if (type === 'lowpass' && dur > 0.15 && dur < 0.2) window.__thuds.push(+g.toFixed(2)); return ob.apply(this, arguments); };
    // you start from the back with a quick car: you'll catch the field
    const ev = DR.CSTAGES[0].events.find(e => e.theme === 'sprint');
    const res = DR.Team.enter(ev.cls, G.car().uid, 'you', 'pixel', { ev: ev, self: true });
    res.race.field.forEach(e => { if (e.you) e.grid = 10; else if (e.grid === 10) e.grid = 1; });
    DR.Drive.race(res.race); window.__race = res.race;
  });
  await p.waitForTimeout(5500);
  await p.evaluate(() => { DR.Drive.debugAuto = true; DR.Drive.debugSpeed = 1; });
  let shots = 0, maxShake = 0;
  for (let k = 0; k < 120 && shots < 3; k++) {
    await p.waitForTimeout(250);
    const s = await p.evaluate(() => { const o = DR.Drive.debug.others(), me = DR.Drive.debug.run(); let near = 99; o.forEach(x => { const d = DR.Drive.carsOverlap(me, x.run); if (d) near = 0; }); return { near, th: window.__thuds.length, pos: document.querySelector('.drvpos').textContent }; });
    if (s.near === 0) { await p.screenshot({ path: SH + 'contact_' + shots + '.png' }); shots++; await p.waitForTimeout(400); }
  }
  const out = await p.evaluate(() => ({ thuds: window.__thuds.slice(0, 12), pos: document.querySelector('.drvpos').textContent, phase: DR.Drive.debug.phase() }));
  console.log('contact shots', shots, 'thuds', JSON.stringify(out));
  // to the finish quickly
  await p.evaluate(() => { DR.Drive.debugSpeed = 6; });
  for (let k = 0; k < 200; k++) { await p.waitForTimeout(1000); if (await p.evaluate(() => DR.Drive.debug.phase()) === 'done') break; }
  const res = await p.evaluate(() => (DR.Drive.debug.results() || []).map(r => r.name + ' ' + (r.fin ? r.fin.toFixed(1) : 'dnf')).join(' | '));
  console.log('results:', res);
  await p.evaluate(() => { DR.Drive.debugAuto = false; DR.Drive.debugSpeed = 1; [...document.querySelectorAll('.drvres button')].find(x => x.textContent === 'Continue').click(); });
  await p.waitForTimeout(2000);
  console.log('paid:', await p.evaluate(() => JSON.stringify({ done: window.__race.done, pos: DR.Game.state.team.history[0].pos })));
  console.log('errors:', errs.join(' | ') || 'none');
  await b.close();
})();
