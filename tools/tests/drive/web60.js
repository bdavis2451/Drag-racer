// circuit nitrous (rough version): planning, entry screens, Drive a lap with ARM, open/shut races, the shop
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.state.money = 999999; G.car().parts.nitrous = 'n150'; G.save(); });
  await p.reload(); await p.waitForTimeout(2000);
  const plan = await p.evaluate(() => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(n => n.remove());
    const G = DR.Game, T = DR.Team, inst = G.car(), L = [];
    L.push('spec: nosHp ' + G.spec(inst).nosHp + ' bottle ' + G.spec(inst).nosLb + ' heater ' + G.spec(inst).nosHeater);
    L.push('open: O ' + T.nosOpen(T.classById('O')) + ', unl ' + T.nosOpen({ id: 'unl' }) + ', unl spec ' + T.nosOpen({ id: 'unl' }, { theme: 'spec' }) + ', D ' + T.nosOpen(T.classById('D')));
    const g = T.nosGain(inst, 'pixel'), r12 = T.nosRace(inst, 'pixel', 12, 1), r36 = T.nosRace(inst, 'pixel', 36, 2);
    L.push('gain/lap ' + g.dt.toFixed(2) + ' s, ' + g.lb.toFixed(1) + ' lb/lap, spray ' + g.t.toFixed(0) + ' s | 12 laps: -' + r12.dt.toFixed(2) + ' s/lap, spray share ' + r12.spray.toFixed(3) + ' | 36 laps 2 bottles: -' + r36.dt.toFixed(2));
    // a hired driver's race in each class: your planned base and heat
    if (!T.state().drivers.length && T.hireDriver) T.hireDriver(T.state().board[0].id);
    const d = T.state().drivers[0];
    if (d) { d.lic = 'full';
      ['O', 'D'].forEach(c => { T.state().races = []; const r = T.enter(c, inst.uid, d.id, 'pixel', {}); if (!r.race) return L.push(c + ': ' + r.msg); const y = r.race.field.find(e => e.you); L.push(c + ': r.nos ' + !!r.race.nos + ', your best lap ' + y.best + ', ideal ' + T.idealLap(inst, 'pixel').toFixed(2)); }); }
    else L.push('no driver to hire');
    L.push('parts: bottle applies with kit ' + DR.partApplies('nosbottle', inst) + ', without kit ' + DR.partApplies('nosbottle', Object.assign({}, inst, { parts: {} })));
    const inst15 = JSON.parse(JSON.stringify(inst)); inst15.parts.nosbottle = 'nb15'; L.push('15 lb: bottle ' + DR.buildSpec(inst15).nosLb + ' lb, mass +' + (DR.buildSpec(inst15).m - DR.buildSpec(inst).m).toFixed(1) + ' kg');
    return L.join('\n'); });
  console.log(plan);
  // entry screens: the Unlimited GP and the Club Cup (open races)
  for (const which of ['Unlimited GP', 'Club Cup']) {
    await p.evaluate(() => { T = DR.Team; T.state().races = []; DR.UI.circuitTab = 'races'; DR.UI.show(DR.UI.RaceMenu, 'circuit'); }); await p.waitForTimeout(500);
    const ok = await p.evaluate(w => { const bs = [...document.querySelectorAll('button')].filter(x => x.textContent === 'Enter'); const b2 = w === 'Unlimited GP' ? bs[bs.length - 1] : bs[0]; if (!b2) return 'no enter'; b2.click(); return 'ok (' + bs.length + ' Enter buttons)'; }, which);
    await p.waitForTimeout(900);
    console.log('-- entry ' + which + ': ' + ok);
    console.log(await p.evaluate(() => { const m = document.querySelector('.modal'); if (!m) return 'no modal'; return [...m.querySelectorAll('.entrow')].map(x => x.textContent).filter(t => /rating/.test(t)).join(' | ') + '\n' + [...m.querySelectorAll('.gsmall')].map(x => x.textContent).filter(t => /itrous/.test(t)).join('\n'); }));
    await p.evaluate(() => { document.querySelectorAll('.modalbg,.modal').forEach(n => n.remove()); });
  }
  // Drive a lap at Pixel: ARM, drive on autopilot, the bottle and the N2O best lap
  await p.evaluate(() => { DR.Drive.open(DR.Game.car(), 'pixel'); }); await p.waitForTimeout(4500);
  console.log('top buttons:', await p.evaluate(() => [...document.querySelectorAll('.drvtop button')].map(x => x.textContent).join(',')));
  await p.evaluate(() => { [...document.querySelectorAll('.drvtop button')].find(x => /ARM/.test(x.textContent)).click(); DR.Drive.debugAuto = true; DR.Drive.debugSpeed = 8; });
  for (let k = 0; k < 160; k++) { await p.waitForTimeout(300); const s = await p.evaluate(() => ({ lap: DR.Drive.debug.tm().lap, t0: DR.Drive.debug.tm().t0 != null, last: DR.Drive.debug.tm().last ? JSON.stringify({ t: DR.Drive.debug.tm().last.t, v: DR.Drive.debug.tm().last.valid, nos: DR.Drive.debug.tm().last.nos }) : null, lb: DR.Drive.debug.run().st.nosLb, nos: document.querySelector('.drvnos').textContent + '/' + document.querySelector('.drvnos').className })); if (k % 10 === 0) console.log(JSON.stringify(s)); if (s.lap >= 4) break; }
  console.log('record:', await p.evaluate(() => JSON.stringify(DR.Game.state.circuit.drive.pixel)), '| best clean:', await p.evaluate(() => JSON.stringify(DR.Drive.bestDriven(DR.Game.car(), 'pixel', true))));
  await p.evaluate(() => { DR.Drive.debugAuto = false; DR.Drive.debugSpeed = 1; }); await p.screenshot({ path: __dirname + '/shots/drive_arm.png' });
  await p.evaluate(() => { const c = DR.Drive.debug; if (c.openMenu) c.openMenu(); }); await p.waitForTimeout(300);
  await p.evaluate(() => { const q = [...document.querySelectorAll('button')].find(x => /Quit|Leave|Exit|Back to/.test(x.textContent)); if (q) q.click(); }); await p.waitForTimeout(800);
  // races: the Unlimited GP (open) and the Club Cup (shut), driven yourself
  for (const c of ['O', 'D']) {
    const r = await p.evaluate(c => { document.querySelectorAll('.drv').forEach(n => n.remove()); const T = DR.Team; T.state().races = []; DR.Drive.liveRace = null; const res = T.enter(c, DR.Game.car().uid, 'you', 'pixel', { self: true }); if (!res.race) return res.msg; DR.Drive.race(res.race); return 'ok nos=' + !!res.race.nos; }, c);
    await p.waitForTimeout(4500);
    console.log('race ' + c + ': ' + r + ' | buttons ' + await p.evaluate(() => [...document.querySelectorAll('.drvtop button')].map(x => x.textContent).join(',')) + ' | dash ' + await p.evaluate(() => (document.querySelector('.drvnos') || {}).textContent));
    await p.evaluate(() => { document.querySelectorAll('.drv').forEach(n => n.remove()); DR.Drive.liveRace = null; });
  }
  console.log('errors:', errs.slice(0, 6).join(' | ') || 'none'); await b.close();
})();
