// difficulty: rivals' planned mistakes played in a driven race (open race, Hard)
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131, DIFF = process.env.DIFF || 'hard';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => { errs.push(e.message); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.state.money = 999999; G.save(); });
  await p.reload(); await p.waitForTimeout(2000);
  const e = await p.evaluate(d => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(n => n.remove());
    const G = DR.Game, T = DR.Team; G.state.settings.difficulty = d;
    // force a mistake for every rival: lap 1 for all, lap 2 for some
    const r = T.enter(T.CLASSES[0].id, G.car().uid, 'you', 'pixel', { self: true });
    if (!r.race) return 'fail ' + r.msg; r.race.selfLaps = 3;
    r.race.field.forEach((x, i) => { if (!x.you) x.mk = [[1, 1.5 + i * 0.4]].concat(i % 2 ? [[2, 1]] : []); });
    window.__mk = r.race.field.map(x => x.name + ':' + JSON.stringify(x.mk || null));
    DR.Drive.race(r.race); return r.race.diff + ' ' + window.__mk.join(' '); }, DIFF);
  console.log(e);
  await p.waitForTimeout(4500);
  await p.evaluate(() => { DR.Drive.debugAuto = true; DR.Drive.debugSpeed = 8; });
  const seen = {};
  for (let k = 0; k < 500; k++) {
    await p.waitForTimeout(150);
    const s = await p.evaluate(() => ({ phase: DR.Drive.debug.phase(), o: DR.Drive.debug.others().map(o => ({ n: o.name, mk: o.mk ? +o.mk.lost.toFixed(2) : null, nx: o.mkNext ? Math.round(o.mkNext.at) : null, lap: o.cross.length, a: Math.round(o.run.st.sAlong || 0), v: Math.round(Math.hypot(o.run.st.vx, o.run.st.vy)), pace: +(o.ap.pace || 0).toFixed(3) })) }));
    s.o.forEach(o => { const key = o.n + '@' + o.lap; if (o.mk != null && !seen[key]) { seen[key] = 1; console.log('mistake: ' + o.n + ' lap ' + (o.lap - 1) + ' at ' + o.a + ' m, ' + o.v + ' m/s, pace ' + o.pace + ', lost so far ' + o.mk); } });
    if (s.phase === 'done') break;
  }
  const res = await p.evaluate(() => DR.Drive.debug.results().map(r => r.name + ': ' + r.cross.slice(1).map((t, i, a) => (t - (i ? a[i - 1] : r.cross[0])).toFixed(1)).join(' ')).join(' | '));
  console.log('laps:', res);
  console.log('errors:', errs.slice(0, 5).join(' | ') || 'none'); await b.close();
})();
