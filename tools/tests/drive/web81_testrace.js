// the test race (docs/features/test-race.md): the title screen's button and
// the pick box (track, cars, laps), a race on the field picked, finished on
// the autopilot; the save unchanged after (money, tires, races, history,
// the clock); Again; the circuit screen's button; a dragster refused
const { chromium } = require('playwright');
const SH = __dirname + '/shots/', URL = 'http://localhost:' + (process.env.PORT || 8150) + '/index.html?noframe=1';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(URL); await p.waitForTimeout(2000);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.state.money = 50000; G.save(); });
  await p.reload(); await p.waitForTimeout(2000);
  await p.evaluate(() => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(n => n.remove()); });
  // what the save holds before
  const snap = () => p.evaluate(() => { const s = DR.Game.state, t = s.team || {}; return JSON.stringify({ money: s.money, races: (t.races || []).length, hist: (t.history || []).length, nid: t.nid, done: t.done, wear: s.cars.map(c => c.wear), clock: DR.Game.now ? DR.Game.now() : 0, saved: localStorage.length ? Object.keys(localStorage).map(k => localStorage.getItem(k).length).join(',') : '' }); });
  const before = await snap();
  // the title screen's button
  const titleBtn = await p.evaluate(() => [...document.querySelectorAll('.tpanel button')].map(x => x.textContent).join(' | '));
  console.log('title buttons:', titleBtn);
  await p.click('.tpanel button:has-text("Test race")'); await p.waitForTimeout(500);
  console.log('box:', await p.evaluate(() => (document.querySelector('.modal .panel') || {}).innerText.replace(/\n+/g, ' / ')));
  await p.screenshot({ path: SH + 'tr_box.png' });
  // pick the airfield, 10 cars, 1 lap
  await p.click('.modal button:has-text("Bayview")'); await p.click('.modal button:has-text("10")'); await p.click('.modal .row button:text-is("1")');
  console.log('picked:', await p.evaluate(() => [...document.querySelectorAll('.modal .chip.on')].map(x => x.textContent).join(', ')));
  await p.click('.modal button.go');
  // (owner, Dec 16) revving on the grid: the gas revs it, letting go drops it
  for (let k = 0; k < 40; k++) { await p.waitForTimeout(150); if (await p.evaluate(() => DR.Drive.debug && DR.Drive.debug.phase && DR.Drive.debug.phase() === 'grid')) break; }
  const rev = await p.evaluate(async () => { const d = DR.Drive.debug, st = () => d.run().st, idle = st().rpm; d.held.gas = 1; await new Promise(r => setTimeout(r, 900)); const up = st().rpm; d.held.gas = 0; await new Promise(r => setTimeout(r, 1300)); return { phase: d.phase(), idle: Math.round(idle), revved: Math.round(up), back: Math.round(st().rpm), moved: Math.round(Math.hypot(st().x - 0, 0) > 0 ? st().vx : 0) }; });
  console.log('grid rev:', JSON.stringify(rev));
  await p.waitForTimeout(5000);
  const r = await p.evaluate(() => { const o = DR.Drive.debug.others(); return { live: DR.Drive.liveRace, cars: o.length + 1, phase: DR.Drive.debug.phase(), head: '' }; });
  console.log('race:', JSON.stringify(r));
  await p.evaluate(() => { DR.Drive.debugAuto = true; DR.Drive.debugSpeed = 8; });
  for (let i = 0; i < 60; i++) { await p.waitForTimeout(2000); if (await p.evaluate(() => !!document.querySelector('.drvres'))) break; }
  console.log('results:', await p.evaluate(() => (document.querySelector('.drvres .drvmhead') || {}).textContent + ' / ' + [...document.querySelectorAll('.drvres .gsmall')].map(x => x.textContent).join(' / ') + ' / ' + [...document.querySelectorAll('.drvres button')].map(x => x.textContent).join(',')));
  await p.screenshot({ path: SH + 'tr_results.png' });
  // Again: a new field on the same track
  await p.click('.drvres button:has-text("Again")'); await p.waitForTimeout(8000);
  console.log('again:', await p.evaluate(() => JSON.stringify({ live: DR.Drive.liveRace, cars: DR.Drive.debug.others().length + 1, track: DR.Drive.debug3d && document.querySelector('.drv') ? 'on' : 'off' })));
  // leave from the menu: Exit, no retire question
  await p.evaluate(() => DR.Drive.debug.openMenu()); await p.waitForTimeout(300);
  console.log('menu:', await p.evaluate(() => [...document.querySelectorAll('.drvmenu .drvmtop > *')].map(x => x.textContent).join(' | ')));
  await p.click('.drvmenu button:has-text("Exit")'); await p.waitForTimeout(1500);
  console.log('closed:', await p.evaluate(() => !document.querySelector('.drv') && DR.Drive.liveRace == null));
  const after = await snap();
  console.log('save unchanged:', before === after ? 'identical' : 'DIFFERENT ' + before + ' -> ' + after);
  // the circuit screen's Test lap view: the button by Drive a lap opens the box on that track
  await p.evaluate(() => { DR.UI.circuitTestTrack = 'canyon'; const v = DR.UI.circuitTestView(DR.Game.car()); v.id = 'ctv'; document.body.appendChild(v); });
  await p.waitForTimeout(300);
  console.log('circuit screen:', await p.evaluate(() => [...document.querySelectorAll('#ctv .trkctl button')].map(x => x.textContent).join(' | ')));
  await p.click('#ctv button:has-text("Test race")'); await p.waitForTimeout(300);
  console.log('circuit box track:', await p.evaluate(() => [...document.querySelectorAll('.modal .chip.on')].map(x => x.textContent).join(', ')));
  await p.click('.modal button:has-text("Cancel")'); await p.evaluate(() => document.getElementById('ctv').remove());
  // a dragster is refused
  console.log('dragster:', await p.evaluate(() => { const r = DR.Team.testRace({ carId: 'rail', uid: 'x' }, 'pixel', 6, 2); return r.msg || 'started?'; }));
  // T.testRace: field sizes and laps
  console.log('sizes:', await p.evaluate(() => [6, 10, 12].map(n => { const r = DR.Team.testRace(DR.Game.car(), 'highway', n, 3).race; return r.field.length + 'cars/' + r.laps + 'laps/' + r.cls + '/' + (r.test ? 'test' : 'REAL') + '/inRaces:' + DR.Game.state.team.races.indexOf(r); }).join(' ')));
  console.log('save still unchanged:', before === await snap() ? 'identical' : 'DIFFERENT');
  console.log('errors:', errs.length ? JSON.stringify(errs.slice(0, 5)) : 'none');
  await b.close();
})();
