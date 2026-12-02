// 4c: the Circuit King (2 cars) driven, never pressing PIT (the forced stop), skip to the flag
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('PAGEERR', e.message, (e.stack||'').split('\n').slice(1,3).join(' ')); }); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.state.money = 999999; G.save(); });
  await p.reload(); await p.waitForTimeout(2000);
  const e = await p.evaluate(() => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(n => n.remove());
    const G = DR.Game, T = DR.Team, ev = DR.CL.KING_EV, dr = T.state().drivers[0]; dr.lic = 'full'; G.cevWon(DR.CSTAGES[0].events[0]); const cl = G.careerState().cl; cl.cls = 5; cl.won[DR.CSTAGES[4].champ.id] = true; G.save();
    const r = T.enter(ev.cls, G.car().uid, 'you', 'pixel', { ev: ev, endur: { drv2: dr.id, stop: 4, tires: true }, self: true });
    if (!r.race) return 'fail ' + r.msg; r.race.selfLaps = 6; r.race.field.forEach(x => { if (x.drv !== 'you' && x.stop) x.stop = 3; }); DR.Drive.race(r.race); return ev.name + ': ' + r.race.field.map(x => x.name + (x.d2 ? ' & ' + x.d2 : '')).join(' vs ') + ', ' + r.race.selfLaps + ' laps'; });
  console.log(e);
  await p.waitForTimeout(4500);
  await p.evaluate(() => { DR.Drive.debugAuto = true; DR.Drive.debugSpeed = 8; });
  let forced = null;
  for (let k = 0; k < 400; k++) {
    await p.waitForTimeout(250);
    const s = await p.evaluate(() => ({ idx: DR.Drive.debug.run().st.idx, v: Math.round(Math.hypot(DR.Drive.debug.run().st.vx, DR.Drive.debug.run().st.vy)), king: DR.Drive.debug.others()[0].run.st.idx + '/' + (DR.Drive.debug.others()[0].run.st.pitPh || 0), msg: document.querySelector('.drvmsg').textContent, lap: DR.Drive.debug.tm().lap, ph: DR.Drive.debug.run().st.pitPh || 0, en: DR.Drive.debug.en(), phase: DR.Drive.debug.phase() }));
    if (!forced && /Box this lap/.test(s.msg)) { forced = 'forced at lap ' + s.lap; console.log(forced); }
    if (s.en.pitted && s.en.stint === 2 && !s.ph) { await p.evaluate(() => [...document.querySelectorAll('.drvco button')].find(x => /Skip/.test(x.textContent)).click()); }
    if (s.phase === 'done') break;
    if (k % 40 === 0) console.log('t', k, 'lap', s.lap, 'idx', s.idx, 'v', s.v, 'king', s.king, 'ph', s.ph, 'stint', s.en.stint, 'pitted', s.en.pitted, s.phase);
  }
  const res = await p.evaluate(() => ({ order: DR.Drive.debug.results().map(r => r.name + ' ' + (r.fin ? r.fin.toFixed(0) : 'dnf')).join(', '), king: DR.Drive.debug.others().map(o => o.name + (o.pitted ? ' stopped' : ' no stop')).join(', '), en: DR.Drive.debug.en().pitted }));
  console.log(JSON.stringify(res));
  console.log('laps:', await p.evaluate(() => DR.Drive.debug.results().map(r => r.name + ': ' + r.cross.slice(1).map((t, i, a) => (t - (i ? a[i - 1] : r.cross[0])).toFixed(1)).join(' ')).join(' | ')));
  console.log('stop:', await p.evaluate(() => { const e = DR.Drive.debug.en(); return JSON.stringify({ stopT: e.stopT, gal: e.gal, stint: e.stint, who: e.who }); }));
  await p.evaluate(() => { DR.Drive.debugAuto = false; DR.Drive.debugSpeed = 1; [...document.querySelectorAll('.drvres button')].find(x => x.textContent === 'Continue').click(); });
  await p.waitForTimeout(2500);
  console.log('paid:', await p.evaluate(() => { const x = DR.Game.state.team.history[0]; return x.pos + ' ' + x.drv + ' $' + x.prize + ' ' + (x.note || ''); }));
  console.log('errors:', errs.slice(0, 5).join(' | ') || 'none'); await b.close();
})();
