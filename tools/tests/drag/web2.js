// a full Heads-Up event (class 3's: class 1 has none since career rework Build 3) in the browser, driven by a hired driver: enter,
// qualify twice, race the rounds through the real race screen, read slips
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 860, height: 420 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  await p.evaluate(() => {
    const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('hachi'); G.state.tips = { done: true }; G.careerState().stage = 2;
    DR.SCHED_OFF = true; G.state.money = 50000;
    // a good drag driver, hired
    const T = DR.Team; T.state(); const s = G.state.team; s.dboard[3].rt = 90; s.dboard[3].lau = 90; s.dboard[3].con = 90; T.hireFrom('drag', 3);
    // give the car a few parts so it can win class 1 section 1
    const inst = G.car(); inst.parts.intake = 'i1'; inst.parts.exhaust = 'e1'; inst.parts.headers = 'h1';
    G.save();
  });
  const drvId = await p.evaluate(() => DR.Team.dragDrivers()[0].id);
  const ev = 'DR.STAGES[2].events[0]';
  // enter and race until the run ends
  await p.evaluate(() => { DR.Ladder.enter(DR.STAGES[2].events[0]); });
  for (let k = 0; k < 8; k++) {
    const st = await p.evaluate(() => { const r = DR.Ladder.runFor(DR.STAGES[2].events[0]); return r ? { phase: r.phase, q: r.q, rounds: r.rounds, myWins: r.myWins } : null; });
    console.log('run', JSON.stringify(st));
    if (!st) break;
    await p.evaluate((d) => { const ev = DR.STAGES[2].events[0], run = DR.Ladder.runFor(ev), cfg = DR.Ladder.cfg(ev, run); cfg.driver = d; DR.Race.raceDay(cfg); }, drvId);
    await p.waitForTimeout(400);
    if (k === 0) await p.screenshot({ path: '../shots/raceday_q1.png' });
    // pick the driver and go to the lanes
    await p.evaluate((d) => { const sel = document.querySelector('.modal select'); if (sel) { sel.value = d; sel.dispatchEvent(new Event('change')); } const b = [...document.querySelectorAll('.modal button')].filter(x => /To the lanes/.test(x.textContent))[0]; b.click(); }, drvId);
    await p.waitForTimeout(600);
    // setup picker may appear
    await p.evaluate(() => { const b = [...document.querySelectorAll('.modal button')].filter(x => /Keep what/.test(x.textContent))[0]; if (b) b.click(); });
    // wait for the slip
    for (let t = 0; t < 120; t++) { const has = await p.evaluate(() => !!document.querySelector('.slip')); if (has) break; await p.waitForTimeout(500); }
    await p.waitForTimeout(800);
    const slip = await p.evaluate(() => { const s = document.querySelector('.slip'); return s ? s.innerText.replace(/\n+/g, ' | ').slice(0, 600) : 'NO SLIP'; });
    console.log('SLIP', k, slip);
    await p.screenshot({ path: '../shots/slip_' + k + '.png' });
  }
  const end = await p.evaluate(() => { const c = DR.Game.careerState(); return { won: !!c.won['0.E0H'], last: c.lastRun && { won: c.lastRun.won, myWins: c.lastRun.myWins, pts: c.lastRun.pts, earned: c.lastRun.earned }, money: DR.Game.state.money, pts: c.pts && c.pts[0] && c.pts[0].me }; });
  console.log('END', JSON.stringify(end));
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
