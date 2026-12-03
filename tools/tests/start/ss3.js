// career rework Build 4: the street start, raced for real. Street night 1 through its race days (a hired drag
// driver at the wheel of a stock car: the callouts, the stakes paid, the engine parts opened), then night sprint 1
// driven yourself in 3D (the autopilot, K: its pace; 1.011 ~ a good drive, 1 ~ a slow one): the handicap start
// with five street racers, the result, the purse, the tires opened. CAR: the starter (default hachi).
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131, K = +(process.env.K || 1.011), CAR = process.env.CAR || 'hachi', SPD = +(process.env.SPD || 4);
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  await p.evaluate((car) => {
    const G = DR.Game, T = DR.Team; localStorage.clear(); G.state = G.defaults(); G.newGame(car); DR.StreetStart.begin();
    G.state.tips = { done: true }; G.state.tutorial = 'done'; DR.SCHED_OFF = true;
    T.state(); const s = G.state.team; const dd = s.dboard[s.dboard.length - 1]; dd.rt = 90; dd.lau = 90; dd.con = 90; const m = G.state.money; G.state.money += 1e6; const w = T.hireFrom('drag', s.dboard.length - 1); G.state.money = m; if (w) console.error('HIRE ' + w);
    G.save();
  }, CAR);
  const drvId = await p.evaluate(() => DR.Team.dragDrivers()[0].id);
  const pre = await p.evaluate(() => ({ money: DR.Game.state.money, card: DR.StreetStart.card(DR.StreetStart.ev('SS.D1')).map(o => o.name + ' ' + DR.CARS[o.carId].name).join(', ') }));
  console.log('NIGHT 1', JSON.stringify(pre));
  // ---- street night 1, race by race
  await p.evaluate(() => { const e = DR.Ladder.enter(DR.StreetStart.ev('SS.D1')); if (e) console.error('ENTER ' + e); });
  for (let k = 0; k < 4; k++) {
    const st = await p.evaluate(() => { const r = DR.Ladder.runFor(DR.StreetStart.ev('SS.D1')); return r ? { phase: r.phase, i: r.i, wins: r.wins, losses: r.losses } : null; });
    if (!st) break;
    await p.evaluate((d) => { const ev = DR.StreetStart.ev('SS.D1'), run = DR.Ladder.runFor(ev), cfg = DR.Ladder.cfg(ev, run); cfg.driver = d; DR.Race.raceDay(cfg); }, drvId);
    await p.waitForTimeout(400);
    if (k === 0) await p.screenshot({ path: SH + 'b4_raceday.png' });
    await p.evaluate((d) => { const sel = document.querySelector('.modal select'); if (sel) { sel.value = d; sel.dispatchEvent(new Event('change')); } const b = [...document.querySelectorAll('.modal button')].filter(x => /To the lanes/.test(x.textContent))[0]; if (b) b.click(); }, drvId);
    await p.waitForTimeout(600);
    await p.evaluate(() => { const b = [...document.querySelectorAll('.modal button')].filter(x => /Keep what/.test(x.textContent))[0]; if (b) b.click(); });
    for (let t = 0; t < 120; t++) { const has = await p.evaluate(() => !!document.querySelector('.slip')); if (has) break; await p.waitForTimeout(500); }
    await p.waitForTimeout(600);
    const slip = await p.evaluate(() => { const s = document.querySelector('.slip'); return s ? s.innerText.replace(/\n+/g, ' | ').slice(0, 500) : 'NO SLIP'; });
    console.log('SLIP', k, JSON.stringify(st), slip);
    if (k === 0) await p.screenshot({ path: SH + 'b4_slip.png' });
  }
  const n1 = await p.evaluate((m0) => { const G = DR.Game, SS = DR.StreetStart, c = G.careerState(); return { won: SS.won('SS.D1'), last: c.lastRun && { won: c.lastRun.won, wins: c.lastRun.wins, losses: c.lastRun.losses, earned: c.lastRun.earned, pts: c.lastRun.pts }, money: G.state.money - m0, intake: G.partUnlocked('intake', 1), pts: JSON.stringify(c.pts || {}) }; }, pre.money);
  console.log('NIGHT 1 END', JSON.stringify(n1));
  if (!n1.last) bad.push('night 1 never ended');
  else {
    if (n1.last.earned !== 50 * n1.last.wins) bad.push('stakes ' + JSON.stringify(n1.last));
    if (n1.won !== (n1.last.wins >= 2) || n1.intake !== n1.won) bad.push('night 1 win/unlock ' + JSON.stringify(n1));
    if (n1.last.pts || /"0"/.test(n1.pts)) bad.push('standings points on the street ' + n1.pts);
  }
  // ---- night sprint 1, driven
  const info = await p.evaluate(() => {
    document.querySelectorAll('.phonenote').forEach(x => x.remove());
    const G = DR.Game, T = DR.Team, ev = DR.StreetStart.ev('SS.C1'); G.car().wear = {};
    const m0 = G.state.money, r = T.enter(ev.cls, G.car().uid, 'you', ev.track, { ev: ev, self: true }); if (!r.race) return { err: r.msg };
    DR.Drive.debugAuto = true; DR.Drive.debugSpeed = 1;
    DR.Drive.race(r.race); window._ss = { m0: m0, cost: m0 - G.state.money };
    return { n: r.race.field.length, laps: r.race.laps, hcap: r.race.hcap, grid: r.race.field.slice().sort((a, b) => a.grid - b.grid).map(e => (e.you ? '*' : '') + e.name.split(' ')[0] + ' ' + (e.car || '')).join(', ') };
  });
  console.log('SPRINT', JSON.stringify(info));
  if (info.err) bad.push('sprint enter ' + info.err);
  else {
    if (info.n !== 6 || info.laps !== 2 || !info.hcap) bad.push('sprint race ' + JSON.stringify(info));
    for (let i = 0; i < 200; i++) { const ok = await p.evaluate(k => { try { const r = DR.Drive.debug && DR.Drive.debug.run(); if (!r || r._scaled) return !!(r && r._scaled); r.P = DR.Drive.scaleCar(r.P, k); r._scaled = 1; return true; } catch (e) { return false; } }, K); if (ok) break; await p.waitForTimeout(30); }
    await p.waitForTimeout(1500); await p.screenshot({ path: SH + 'b4_sprint.png' });
    await p.evaluate(s => { DR.Drive.debugSpeed = s; }, SPD);
    let res = null;
    for (let k = 0; k < 2400; k++) {
      await p.waitForTimeout(250);
      const ph = await p.evaluate(() => DR.Drive.debug.phase());
      if (ph === 'done') { res = await p.evaluate(() => ({ rows: DR.Drive.debug.results().map(r => (r.you ? '*' : '') + r.name.split(' ')[0] + ' ' + (r.fin ? r.fin.toFixed(1) : '')), head: document.querySelector('.drvres .drvmhead').textContent, line: (document.querySelector('.drvres .gsmall') || {}).textContent })); break; }
    }
    await p.screenshot({ path: SH + 'b4_sprint_res.png' });
    const pay = await p.evaluate(() => { DR.Drive.debugAuto = false; DR.Drive.debugSpeed = 1; const c = [...document.querySelectorAll('.drvres button')].find(x => x.textContent === 'Continue'); if (c) c.click(); else document.querySelectorAll('.drv').forEach(n => n.remove());
      const G = DR.Game, h = DR.Team.state().history[0]; return { hist: h ? h.ev + ' P' + h.pos + ' $' + h.prize + ' ' + (h.note || '') : 'none', money: G.state.money - window._ss.m0 + window._ss.cost, won: DR.StreetStart.won('SS.C1'), tires: G.partUnlocked('rtires', 1) }; });
    console.log('SPRINT END', JSON.stringify(res), JSON.stringify(pay));
    if (!res) bad.push('no sprint result');
    else {
      const pos = res.rows.findIndex(r => r[0] === '*') + 1;
      if (!new RegExp('^SS\\.C1 P' + pos + ' ').test(pay.hist)) bad.push('sprint payout ' + pay.hist + ' pos ' + pos);
      if ((pos === 1) !== pay.won || pay.won !== pay.tires) bad.push('sprint win/unlock ' + JSON.stringify(pay));
    }
  }
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
