// Bracket (time trials, dial-ins), No-Prep (no times) and a Street list
// night in the browser, driven by a hired driver
const { chromium } = require('playwright');
// argv[2]: 'si.k', a class and its event's index (a bare k: class 1)
const arg = String(process.argv[2] || '1'), SI = arg.indexOf('.') >= 0 ? +arg.split('.')[0] : 0, which = +arg.split('.').pop();
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 860, height: 420 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  await p.evaluate(() => {
    const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('hachi'); G.state.tips = { done: true }; G.careerState().stage = 2;
    DR.SCHED_OFF = true; G.state.money = 50000;
    const T = DR.Team; T.state(); const s = G.state.team; s.dboard[3].rt = 90; s.dboard[3].lau = 90; s.dboard[3].con = 90; T.hireFrom('drag', 3);
    const inst = G.car(); inst.parts.intake = 'i1'; inst.parts.exhaust = 'e1'; inst.parts.headers = 'h1';
    G.save();
  });
  const drvId = await p.evaluate(() => DR.Team.dragDrivers()[0].id);
  await p.evaluate((w) => { const e = DR.Ladder.enter(DR.STAGES[w[0]].events[w[1]]); if (e) console.error('ENTER ' + e); }, [SI, which]);
  for (let k = 0; k < 9; k++) {
    const st = await p.evaluate((w) => { const r = DR.Ladder.runFor(DR.STAGES[w[0]].events[w[1]]); return r ? { phase: r.phase, q: r.q, rounds: r.rounds, i: r.i } : null; }, [SI, which]);
    if (!st) break;
    await p.evaluate((a) => { const ev = DR.STAGES[a[1][0]].events[a[1][1]], run = DR.Ladder.runFor(ev), cfg = DR.Ladder.cfg(ev, run); cfg.driver = a[0]; DR.Race.raceDay(cfg); }, [drvId, [SI, which]]);
    await p.waitForTimeout(400);
    if (k === 2) await p.screenshot({ path: '../shots/rd_' + arg + '_2.png' });
    await p.evaluate((d) => { const sel = document.querySelector('.modal select'); if (sel) { sel.value = d; sel.dispatchEvent(new Event('change')); } const b = [...document.querySelectorAll('.modal button')].filter(x => /To the lanes/.test(x.textContent))[0]; b.click(); }, drvId);
    await p.waitForTimeout(600);
    await p.evaluate(() => { const b = [...document.querySelectorAll('.modal button')].filter(x => /Keep what/.test(x.textContent))[0]; if (b) b.click(); });
    for (let t = 0; t < 120; t++) { const has = await p.evaluate(() => !!document.querySelector('.slip')); if (has) break; await p.waitForTimeout(500); }
    await p.waitForTimeout(600);
    const slip = await p.evaluate(() => { const s = document.querySelector('.slip'); return s ? s.innerText.replace(/\n+/g, ' | ').slice(0, 420) : 'NO SLIP'; });
    console.log('SLIP', k, JSON.stringify(st), slip);
    if (k === 2) await p.screenshot({ path: '../shots/slip_' + arg + '_2.png' });
  }
  const end = await p.evaluate((w) => { const c = DR.Game.careerState(), ev = DR.STAGES[w[0]].events[w[1]]; return { id: ev.id, won: !!c.won[ev.id], last: c.lastRun && { won: c.lastRun.won, myWins: c.lastRun.myWins, wins: c.lastRun.wins, pts: c.lastRun.pts, earned: c.lastRun.earned } }; }, [SI, which]);
  console.log('END', JSON.stringify(end));
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
