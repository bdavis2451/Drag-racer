// step 4b: a Spec race in a rental (by taps): a hard hit, rewound away; another hit kept; the bill. Then your own spec car.
// (career rework Build 2: Spec races from Touring, so Touring's first one: the Spec E46, its power cap)
const { chromium } = require('playwright');
const SH = __dirname + '/shots/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.state.money = 99999; G.save(); });
  await p.reload(); await p.waitForTimeout(2000);
  await p.evaluate(() => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(n => n.remove()); DR.CL.state().cls = 1; });
  // the Spec event's card and entry, by taps
  const m = await p.evaluate(() => new Promise(res => { DR.UI.careerSub = 'circuit'; DR.UI.show(DR.UI.RaceMenu, 'career');
    setTimeout(() => { document.querySelector('.lcard.ev.t-cspec').click(); setTimeout(() => { const card = document.querySelector('.clcard.t-cspec'); const drvLine = [...card.querySelectorAll('.gst')].map(x => x.textContent).find(t => /^DRIVER/.test(t));
      [...card.querySelectorAll('button')].find(x => /Enter|Race again/.test(x.textContent)).click();
      setTimeout(() => res({ drvLine, rows: [...document.querySelectorAll('.entrow')].map(x => (x.classList.contains('on') ? '*' : '') + x.textContent.slice(0, 70)).join(' || '), go: [...document.querySelectorAll('.modal button')].map(x => x.textContent).filter(t => /Drive|Send/.test(t)).join('') }), 900); }, 400); }, 500); }));
  console.log('spec entry:', JSON.stringify(m, null, 1));
  const m0 = await p.evaluate(() => DR.Game.state.money);
  await p.evaluate(() => [...document.querySelectorAll('.modal button')].find(x => x.textContent === 'Drive the race ▶').click());
  await p.waitForTimeout(5000);
  const r0 = await p.evaluate(() => { const r = DR.Game.state.team.races.slice(-1)[0]; return { rent: r.rent, car: DR.Drive.debug.run().P.S && DR.CARS[DR.Game.state.team.races.slice(-1)[0].rent.carId].name, paid: 0 }; });
  console.log('race:', JSON.stringify(r0), 'paid at entry', m0 - await p.evaluate(() => DR.Game.state.money));
  await p.evaluate(() => { DR.Drive.debugAuto = true; DR.Drive.debugSpeed = 1; });
  await p.waitForTimeout(6000);
  // a hard hit (a big thud), then rewind past it
  await p.evaluate(() => { DR.Drive.debug.run().st.bump = 1; }); await p.waitForTimeout(400);
  await p.screenshot({ path: SH + 's4b_hit.png' });
  const h1 = await p.evaluate(() => document.querySelector('.drvmsg').textContent);
  await p.evaluate(() => { DR.Drive.debug.keys.r = true; }); await p.waitForTimeout(1500); await p.evaluate(() => { DR.Drive.debug.keys.r = false; }); await p.waitForTimeout(400);
  const h2 = await p.evaluate(() => document.querySelector('.drvmsg').textContent);
  console.log('after the hit:', h1, '| after rewinding:', h2, '| hits now', await p.evaluate(() => DR.Drive.debug.rent().hits));
  // another hit, kept
  await p.waitForTimeout(3000); await p.evaluate(() => { DR.Drive.debug.run().st.bump = 1; }); await p.waitForTimeout(400);
  console.log('second hit:', await p.evaluate(() => document.querySelector('.drvmsg').textContent), '| hits now', await p.evaluate(() => DR.Drive.debug.rent().hits));
  let lastHits = 1; p.on('console', () => {});
  await p.evaluate(() => { DR.Drive.debugSpeed = 8; });
  for (let k = 0; k < 200; k++) { await p.waitForTimeout(1000); const hh = await p.evaluate(() => [DR.Drive.debug.rent().hits, DR.Drive.debug.run().st.idx]); if (hh[0] !== lastHits) { console.log('  a real hit during the race at idx', hh[1], '-> hits', hh[0]); lastHits = hh[0]; } if (await p.evaluate(() => DR.Drive.debug.phase()) === 'done') break; }
  await p.waitForTimeout(500); await p.screenshot({ path: SH + 's4b_results.png' });
  const resLine = await p.evaluate(() => [...document.querySelectorAll('.drvres .gsmall')].map(x => x.textContent).join(' / '));
  const m1 = await p.evaluate(() => DR.Game.state.money);
  await p.evaluate(() => { DR.Drive.debugAuto = false; DR.Drive.debugSpeed = 1; [...document.querySelectorAll('.drvres button')].find(x => x.textContent === 'Continue').click(); });
  await p.waitForTimeout(2500);
  const after = await p.evaluate(() => { const x = DR.Game.state.team.history[0], r = DR.Game.state.team.races.slice(-1)[0]; return { pos: x.pos, prize: x.prize, note: x.note, rent: r.rent }; });
  console.log('results line:', resLine, '\n after:', JSON.stringify(after), 'money change at the finish', (await p.evaluate(() => DR.Game.state.money)) - m1);
  // your own car built to the spec: give the series car, enter with it
  const own = await p.evaluate(() => { const G = DR.Game, CL = DR.CL, sp = CL.specOf(1), T = DR.Team; const c = JSON.parse(JSON.stringify(G.car())); c.uid = 'u_spec'; c.carId = sp.car; c.engine = DR.CARS[sp.car].engine; const ev0 = DR.CSTAGES[1].events.find(e => e.theme === 'spec'), ri = CL.rentInst(ev0); c.parts = JSON.parse(JSON.stringify(ri.parts || {})); c.tune = JSON.parse(JSON.stringify(ri.tune || {})); G.state.cars.push(c); G.save();
    const ev = DR.CSTAGES[1].events.find(e => e.theme === 'spec'); const r = T.enter(ev.cls, 'u_spec', 'you', ev.track, { ev: ev, self: true }); if (!r.race) return 'fail ' + r.msg; DR.Drive.race(r.race);
    return sp.series + ': ' + DR.CARS[sp.car].name + ' capHp ' + sp.capHp; });
  await p.waitForTimeout(4000);
  const ownP = await p.evaluate(() => { const run = DR.Drive.debug.run(); return { hp: Math.round(run.P.S.peakHp), cap: run.P.S.capHp || (run.P.S.tune && run.P.S.tune.capHp), car: DR.CARS[run.P.S.carId || 'fox'] ? 1 : 0, rent: !!DR.Game.state.team.races.slice(-1)[0].rent }; });
  console.log('own spec car:', own, JSON.stringify(ownP));
  console.log('errors:', errs.slice(0, 5).join(' | ') || 'none');
  await b.close();
})();
