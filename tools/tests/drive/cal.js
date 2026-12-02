// Build 1 calibration: 2-lap career sprints from the handicap slot, a driver K (car scale+pace; 1.011 ~ 5% off ideal)
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131, CAR = process.env.CAR || 's2k', K = +(process.env.K || 1.011), N = +(process.env.N || 6);
const DIFFS = (process.env.DIFFS || 'easy,normal,hard').split(','), SECS = (process.env.SECS || '0,2,4').split(',').map(Number), THEME = process.env.THEME || 'sprint', STAGE = +(process.env.STAGE || 0);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(1500);
  await p.evaluate(c => { const G = DR.Game; localStorage.clear(); G.newGame(c); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.state.money = 9999999; G.save(); }, CAR);
  await p.reload(); await p.waitForTimeout(1500);
  const sum = {};
  for (const d of DIFFS) for (const sec of SECS) for (let n = 0; n < N; n++) {
    const info = await p.evaluate(([d, sec, theme, stage]) => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(x => x.remove());
      const G = DR.Game, T = DR.Team; G.state.settings.difficulty = d; T.state().races = []; DR.Drive.liveRace = null;
      G.cevWon(DR.CSTAGES[0].events[0]); const cl = G.careerState().cl; cl.cls = Math.max(cl.cls || 0, stage); DR.CSTAGES.forEach((st, si) => st.events.forEach(e => { if (si < stage || e.sec < sec) cl.won[e.id] = true; })); if (stage) DR.CSTAGES.slice(0, stage).forEach(st => cl.won[st.champ.id] = true);
      const ev = DR.CSTAGES[stage].events.find(e => e.sec === sec && e.theme === theme);
      const r = T.enter(ev.cls, G.car().uid, 'you', ev.track, { ev: ev, self: true }); if (!r.race) return { err: r.msg };
      r.race.selfLaps = ev.laps; DR.Drive.race(r.race); const me = r.race.field.find(e => e.drv === 'you'); return { grid: me.grid, n: r.race.field.length, laps: ev.laps, track: ev.track };
    }, [d, sec, THEME, STAGE]);
    if (info.err) { console.log('enter failed', info.err); continue; }
    await p.waitForTimeout(3500);
    await p.evaluate(k => { const r = DR.Drive.debug.run(); r.P = DR.Drive.scaleCar(r.P, k); DR.Drive.debugPace = k; DR.Drive.debugAuto = true; DR.Drive.debugSpeed = 8; }, K);
    let res = null;
    for (let k = 0; k < 1600; k++) { await p.waitForTimeout(250); const ph = await p.evaluate(() => DR.Drive.debug.phase()); if (ph === 'done') { res = await p.evaluate(() => DR.Drive.debug.results().map(r => ({ you: !!r.you, name: r.name, fin: r.fin }))); break; } }
    const pos = res ? res.findIndex(r => r.you) + 1 : 0;
    const key = d + ' sec' + sec; (sum[key] = sum[key] || []).push(info.grid + '>' + pos);
    console.log(key, 'grid P' + info.grid + '/' + info.n, '-> P' + pos, info.track, info.laps + 'L');
    await p.evaluate(() => { DR.Drive.debugAuto = false; DR.Drive.debugSpeed = 1; const c = [...document.querySelectorAll('.drvres button')].find(x => x.textContent === 'Continue'); if (c) c.click(); else document.querySelectorAll('.drv').forEach(n => n.remove()); });
    await p.waitForTimeout(1500);
  }
  console.log('SUMMARY K=' + K + ' ' + CAR + ' stage ' + STAGE + ' ' + THEME);
  Object.keys(sum).forEach(k => { const fins = sum[k].map(x => +x.split('>')[1]); console.log(k, sum[k].join(' '), '| wins', fins.filter(x => x === 1).length + '/' + fins.length, '| avg finish', (fins.reduce((a, c) => a + c, 0) / fins.length).toFixed(1)); });
  console.log('errors:', errs.slice(0, 3).join(' | ') || 'none'); await b.close();
})();
