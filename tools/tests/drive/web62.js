// career rework Build 2: driving a Hot Lap yourself (on the autopilot): the rolling start, the target and gap on
// screen, a lap that doesn't count (the first run voids it halfway: the next lap counts), the result, the payout.
// The regression run: one Hot Lap, the void on. Calibration: N, SECS, DIFF, K (1.011 ~ a good drive), SPD, VOID=0.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131, K = +(process.env.K || 1.011), N = +(process.env.N || 1), SECS = (process.env.SECS || '0').split(',').map(Number), DIFF = process.env.DIFF || 'normal', SHOT = process.env.SHOT;
const VOID = process.env.VOID !== '0', SPD = +(process.env.SPD || 4), bad = [];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + e.stack));
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(1500);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('s2k'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.state.money = 50000; G.save(); });
  await p.reload(); await p.waitForTimeout(1500);
  const sum = {}; let first = true;
  for (const sec of SECS) for (let n = 0; n < N; n++) {
    const info = await p.evaluate(([sec, d, k]) => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(x => x.remove());
      const G = DR.Game, T = DR.Team; G.state.settings.difficulty = d; T.state().races = []; DR.Drive.liveRace = null; G.car().wear = {};
      const cl = DR.CL.state(); DR.CSTAGES[0].events.forEach(e => { if (e.sec < sec) cl.won[e.id] = true; });
      const ev = DR.CSTAGES[0].events.find(e => e.sec === sec && e.theme === 'hot');
      const m0 = G.state.money;
      const r = T.enter(ev.cls, G.car().uid, 'you', ev.track, { ev: ev, self: true }); if (!r.race) return { err: r.msg };
      DR.Drive.debugAuto = true; DR.Drive.debugPace = k; DR.Drive.debugSpeed = 1;
      DR.Drive.race(r.race); window._hot = { id: r.race.id, m0: m0, cost: m0 - G.state.money, ev: ev.id };
      return { n: r.race.field.length, laps: r.race.laps, hot: r.race.hot, target: Math.min(...r.race.field.filter(e => e.drv !== 'you').map(e => e.cum[0])) };
    }, [sec, DIFF, K]);
    if (info.err) { console.log('enter failed', info.err); continue; }
    // scale the car the moment the run exists (the autopilot's ~6.5% off ideal brought to ~5%)
    for (let i = 0; i < 200; i++) { const ok = await p.evaluate(k => { try { const r = DR.Drive.debug && DR.Drive.debug.run(); if (!r || r._scaled) return !!(r && r._scaled); r.P = DR.Drive.scaleCar(r.P, k); r._scaled = 1; return true; } catch (e) { return false; } }, K); if (ok) break; await p.waitForTimeout(30); }
    const st0 = await p.evaluate(() => { const r = DR.Drive.debug.run(), g = r.geo; return { idx: r.st.idx, n: g.n, v: Math.hypot(r.st.vx, r.st.vy).toFixed(1), phase: DR.Drive.debug.phase(), lap: document.querySelector('.drvlap').textContent }; });
    await p.evaluate(s => { DR.Drive.debugSpeed = s; }, SPD);
    if (st0.phase !== 'race' || st0.lap !== 'TO THE LINE') bad.push('start ' + JSON.stringify(st0));
    // the first run: void the lap halfway (off the track), it must not end the Hot Lap
    let voided = false, res = null, hud = null;
    for (let k = 0; k < 2400; k++) {
      await p.waitForTimeout(250);
      const s = await p.evaluate(() => ({ ph: DR.Drive.debug.phase(), lap: DR.Drive.debug.tm().lap, t0: DR.Drive.debug.tm().t0, idx: DR.Drive.debug.run().st.idx, n: DR.Drive.debug.run().geo.n }));
      if (VOID && first && !voided && s.lap === 1 && s.idx > s.n / 2) {
        voided = true; await p.evaluate(() => { DR.Drive.debug.tm().valid = false; });
        hud = await p.evaluate(() => ({ lap: document.querySelector('.drvlap').textContent, time: document.querySelector('.drvtime').textContent, rows: document.querySelector('.drvrows').textContent, delta: document.querySelector('.drvdelta').textContent, pos: getComputedStyle(document.querySelector('.drvpos')).display }));
        if (SHOT) await p.screenshot({ path: SHOT + '_hud.png' });
      }
      if (s.ph === 'done') { res = await p.evaluate(() => ({ rows: DR.Drive.debug.results().map(r => ({ you: !!r.you, name: r.name, fin: r.fin })), head: document.querySelector('.drvres .drvmhead').textContent, line: (document.querySelector('.drvres .gsmall') || {}).textContent, laps: DR.Drive.debug.tm().laps.map(l => l.t.toFixed(2) + (l.valid ? '' : '*')) })); break; }
    }
    if (SHOT && first) await p.screenshot({ path: SHOT + '_res.png' });
    const pos = res ? res.rows.findIndex(r => r.you) + 1 : 0, you = res ? res.rows.find(r => r.you) : null;
    // Continue: the payout
    const pay = await p.evaluate(() => { DR.Drive.debugAuto = false; DR.Drive.debugSpeed = 1; const c = [...document.querySelectorAll('.drvres button')].find(x => x.textContent === 'Continue'); if (c) c.click(); else document.querySelectorAll('.drv').forEach(n => n.remove());
      const G = DR.Game, h = DR.Team.state().history[0]; return { hist: h ? h.ev + ' P' + h.pos + ' $' + h.prize + ' ' + (h.note || '') : 'none', money: G.state.money - window._hot.m0 + window._hot.cost, won: G.cevWon(DR.CL.ev(window._hot.ev)) }; });
    const key = DIFF + ' s' + (sec + 1); (sum[key] = sum[key] || []).push(pos);
    console.log(key, 'start idx ' + st0.idx + '/' + st0.n + ' v ' + st0.v + ' ' + st0.phase + ' "' + st0.lap + '"', '| target ' + info.target.toFixed(2), '| you ' + (you ? you.fin.toFixed(2) : '?'), '-> P' + pos, '| laps', res && res.laps.join(','), '|', res && res.head, '|', res && res.line, '| paid', JSON.stringify(pay));
    if (hud) console.log('  HUD mid-lap (voided):', JSON.stringify(hud));
    if (!res) bad.push('no result');
    else {
      if (voided && !(res.laps.length >= 2 && /\*$/.test(res.laps[0]) && !/\*$/.test(res.laps[res.laps.length - 1]))) bad.push('void ' + res.laps.join(','));
      if (Math.abs(you.fin - parseFloat(res.laps[res.laps.length - 1])) > 0.01) bad.push('lap time');
      if (!/^C0\.\dH P\d+ /.test(pay.hist) || +pay.hist.split(' ')[1].slice(1) !== pos) bad.push('payout ' + pay.hist);
      if (pos === 1 && !pay.won) bad.push('not won');
    }
    if (hud && !(hud.lap === 'HOT LAP' && /^TARGET/.test(hud.rows) && /^[+−]/.test(hud.delta) && hud.pos === 'none')) bad.push('hud ' + JSON.stringify(hud));
    first = false;
    await p.waitForTimeout(1200);
  }
  Object.keys(sum).forEach(k => console.log('SUMMARY', k, 'K=' + K, sum[k].join(' '), '| wins', sum[k].filter(x => x === 1).length + '/' + sum[k].length));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log('errors:', errs.slice(0, 3).join(' | ') || 'none'); await b.close();
  if (bad.length || errs.length) process.exitCode = 2;
})();
