// build 2a: a Heads-Up day by the clock, through the pit, driven by a hired driver
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 860, height: 420 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.waitForTimeout(1500);
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  await p.evaluate(() => {
    const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('hachi'); G.state.tips = { done: true }; G.careerState().stage = 2; // (career rework Build 3: class 3's Heads-Up; class 1 has none)
    G.state.money = 50000;
    const T = DR.Team; T.state(); const s = G.state.team; s.dboard[3].rt = 90; s.dboard[3].lau = 90; s.dboard[3].con = 90; T.hireFrom('drag', 3);
    const inst = G.car(); inst.parts.intake = 'i1'; inst.parts.exhaust = 'e1'; inst.parts.headers = 'h1'; inst.parts.pulleys = 'pu2'; inst.parts.cooling = 'co1';
    // to Saturday 8 AM
    const w = G.slotWindow('sat'); G.advanceTo(w.start);
    const ev = DR.STAGES[2].events[0], e = DR.Ladder.enter(ev); if (e) console.error('ENTER ' + e);
    DR.UI.show(DR.UI.Pit, ev);
  });
  await p.waitForTimeout(800); await p.screenshot({ path: '../shots/pit_0.png' });
  const drvId = await p.evaluate(() => DR.Team.dragDrivers()[0].id);
  async function raceNext(k) {
    // wait for the call and go to the lanes from the pit
    await p.evaluate(() => { const ev = DR.STAGES[2].events[0], run = DR.Ladder.runFor(ev), nc = DR.Ladder.nextCall(ev, run); if (DR.Game.now() < nc.t) DR.Game.advanceTo(nc.t); });
    await p.evaluate((d) => { const ev = DR.STAGES[2].events[0], run = DR.Ladder.runFor(ev), cfg = DR.Ladder.cfg(ev, run); cfg.driver = d; DR.Race.raceDay(cfg); }, drvId);
    await p.waitForTimeout(400);
    await p.evaluate((d) => { const sel = document.querySelector('.modal select'); if (sel) { sel.value = d; sel.dispatchEvent(new Event('change')); } const b = [...document.querySelectorAll('.modal button')].filter(x => /To the lanes/.test(x.textContent))[0]; if (b) b.click(); else console.error('NO LANES BUTTON ' + document.querySelector('.modal') ); }, drvId);
    await p.waitForTimeout(600);
    await p.evaluate(() => { const b = [...document.querySelectorAll('.modal button')].filter(x => /Keep what/.test(x.textContent))[0]; if (b) b.click(); });
    for (let t = 0; t < 120; t++) { const has = await p.evaluate(() => !!document.querySelector('.slip')); if (has) break; await p.waitForTimeout(500); }
    await p.waitForTimeout(500);
    const info = await p.evaluate(() => { const ev = DR.STAGES[2].events[0], run = DR.Ladder.runFor(ev), s = document.querySelector('.slip'); return { now: DR.Cal.fmt(DR.Game.now()), T: run ? Math.round(DR.Ladder.engTemp(ev, DR.Game.car())) : null, phase: run && run.phase, slip: s ? s.innerText.replace(/\n+/g, ' | ').slice(0, 260) : 'NO SLIP', btns: s ? [...s.querySelectorAll('button')].map(x => x.textContent).join(' / ') : '' }; });
    console.log('RACE', k, JSON.stringify(info));
  }
  await raceNext(0);
  // to the pit from the slip
  await p.evaluate(() => { const b = [...document.querySelectorAll('.slip button')].filter(x => /To the pit/.test(x.textContent))[0]; if (b) b.click(); });
  await p.waitForTimeout(700); await p.screenshot({ path: '../shots/pit_1.png' });
  const pitTxt = await p.evaluate(() => document.querySelector('.pit') ? document.querySelector('.pit').innerText.replace(/\n+/g, ' | ').slice(0, 500) : 'NO PIT');
  console.log('PIT', pitTxt);
  await raceNext(1);
  // engine temperature over the gap to round 1
  const cool = await p.evaluate(() => { const ev = DR.STAGES[2].events[0], G = DR.Game, run = DR.Ladder.runFor(ev), out = []; const t0 = G.now(); for (let m = 0; m <= 60; m += 15) { out.push(m + 'm ' + Math.round(DR.Ladder.engTemp(ev, G.car()))); G.advance(0.25); } return out.join(', '); });
  console.log('COOL (fans+pump)', cool);
  // miss the round 1 call
  const miss = await p.evaluate(() => { const ev = DR.STAGES[2].events[0], G = DR.Game, run = DR.Ladder.runFor(ev), nc = DR.Ladder.nextCall(ev, run); G.advanceTo(nc.close + 0.1); const m = DR.Ladder.checkCall(ev); return { m: m, run: !!DR.Ladder.runFor(ev), last: G.careerState().lastRun && { myWins: G.careerState().lastRun.myWins, pts: G.careerState().lastRun.pts } }; });
  console.log('MISS', JSON.stringify(miss));
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
