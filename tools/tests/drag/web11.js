// the drag tuner at the pit: the read after each pass, the bracket dial, the setup job
const { chromium } = require('playwright');
const SH = '/tmp/claude-0/-home-user-Drag-racer/240f0e68-130e-5e94-b06a-b0c900779aba/scratchpad/shots/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const drvId = await p.evaluate(() => {
    const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('hachi'); G.state.tips = { done: true }; G.careerState().stage = 2;
    DR.SCHED_OFF = true; G.state.money = 50000;
    const T = DR.Team; T.state(); const s = G.state.team; s.dboard[3].rt = 90; s.dboard[3].lau = 90; s.dboard[3].con = 90; T.hireFrom('drag', 3);
    const i = s.tboard.findIndex(t => t.role === 'drag'); s.tboard[i].chs = 80; s.tboard[i].dat = 80; T.hireFrom('tuner', i);
    const inst = G.car(); inst.parts.intake = 'i1'; inst.parts.exhaust = 'e1'; inst.tune.psi = 40; G.save();
    DR.Ladder.enter(DR.STAGES[2].events[1]);
    return DR.Team.dragDrivers()[0].id;
  });
  for (let k = 0; k < 2; k++) {
    await p.evaluate((d) => { const ev = DR.STAGES[2].events[1], run = DR.Ladder.runFor(ev), cfg = DR.Ladder.cfg(ev, run); cfg.driver = d; DR.Race.raceDay(cfg); }, drvId);
    await p.waitForTimeout(400);
    if (k === 2) { const dl = await p.evaluate(() => { const i = document.querySelector('.modal input[type=number]'); return i ? i.value : 'no dial'; }); console.log('DIAL IN MODAL (driver seat)', dl); }
    await p.evaluate((d) => { const sel = document.querySelector('.modal select'); if (sel) { sel.value = d; sel.dispatchEvent(new Event('change')); } const b = [...document.querySelectorAll('.modal button')].filter(x => /To the lanes/.test(x.textContent))[0]; b.click(); }, drvId);
    await p.waitForTimeout(600);
    for (let t = 0; t < 120; t++) { const has = await p.evaluate(() => !!document.querySelector('.slip')); if (has) break; await p.waitForTimeout(500); }
    await p.waitForTimeout(500);
    const st = await p.evaluate(() => { const run = DR.Ladder.runFor(DR.STAGES[2].events[1]); return run ? { n: (run.passes || []).length, last: run.passes && run.passes.slice(-1)[0], dial: run.tunerDial } : 'done'; });
    console.log('PASS', k, JSON.stringify(st));
  }
  // the pit: the read and the setup job
  await p.evaluate(() => DR.UI.show(DR.UI.Pit, DR.STAGES[2].events[1])); await p.waitForTimeout(500);
  const pit = await p.evaluate(() => [...document.querySelectorAll('.pitwork')].map(x => x.innerText.replace(/\n+/g, ' | ')).join(' || '));
  console.log('PIT', pit);
  await p.screenshot({ path: SH + 'tu_pit.png' });
  const r = await p.evaluate(() => {
    const ev = DR.STAGES[2].events[1], run = DR.Ladder.runFor(ev), inst = DR.Game.car(), j = DR.Pit.jobs(ev, run, inst).filter(x => x.id === 'setup')[0];
    const psi0 = inst.tune.psi, t0 = DR.Game.now(), t1 = performance.now(); const msg = j.go();
    return { msg, psi0, psi1: inst.tune.psi, ms: Math.round(performance.now() - t1) };
  });
  console.log('SETUP', JSON.stringify(r));
  // the race-day modal with you in the seat: the tuner's dial
  await p.evaluate(() => { const ev = DR.STAGES[2].events[1], run = DR.Ladder.runFor(ev); if (run) DR.Race.raceDay(DR.Ladder.cfg(ev, run)); });
  await p.waitForTimeout(400);
  const dl = await p.evaluate(() => { const sel = document.querySelector('.modal select'); if (sel) { sel.value = ''; sel.dispatchEvent(new Event('change')); } const i = document.querySelector('.modal input[type=number]'); const n = [...document.querySelectorAll('.modal span')].filter(x => /call|quicker/.test(x.textContent))[0]; return (i ? i.value : 'no dial') + ' / ' + (n ? n.textContent : ''); });
  console.log('DIAL (you)', dl);
  console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close();
})();
