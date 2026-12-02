// REAL-RACE SWEEP: edge cars through the actual race screen in every ladder event type (Heads-Up,
// Bracket, No-Prep, Street), a hired drag driver at the wheel, the drag tuner and mechanic in the pit
// (the setup job, the pass read), slips checked. argv[2]: comma list of cars.
const { chromium } = require('playwright');
const CARS = (process.argv[2] || 'diesel,rx7,chevelle,fox,evo,kaze').split(',');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 860, height: 420 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n'))); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const report = [];
  for (const carId of CARS) {
    const setup = await p.evaluate((carId) => {
      const G = DR.Game, T = DR.Team; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tips = { done: true };
      DR.SCHED_OFF = true; G.state.money = 500000;
      // the car: bought, made current; some parts for the odd ones
      const inst = G.newInst(carId); G.state.cars.push(inst); G.state.active = inst.uid;
      if (carId === 'fox') { inst.parts.nitrous = 'n75'; }
      if (carId === 'chevelle') { const o = DR.partOptions('carb', inst).filter(x => x.price)[0]; if (o) inst.parts.carb = o.id; }
      // a good drag driver, the drag tuner, a mechanic, tools and spares
      const s = T.state(); s.dboard[0].rt = 85; s.dboard[0].lau = 85; s.dboard[0].con = 85; T.hireFrom('drag', 0);
      const ti = s.tboard.findIndex(x => x.role === 'drag'); if (ti >= 0) { s.tboard[ti].chs = 80; T.hireFrom('tuner', ti); }
      T.hireFrom('mech', 0);
      if (DR.Pit) { DR.Pit.buy('tools', 1); DR.Pit.buy('tools', 2); DR.Pit.buy('gear', 'chiller'); }
      G.save();
      return { car: G.car().carId, drv: DR.Team.dragDrivers()[0].id, tuner: !!DR.Team.tuner('drag'), mech: !!DR.Team.mechanic(), est: G.estimate ? G.estimate(G.car(), DR.QUARTER).et.toFixed(2) : '' };
    }, carId);
    const line = { car: carId, setup, events: [] };
    for (let k = 0; k < 4; k++) {
      const st = await p.evaluate((k) => { const ev = DR.STAGES[0].events[k]; DR.Game.careerState().entered = {}; const w = DR.Ladder.enter(ev); return { id: ev.id, type: ev.type, lock: w }; }, k);
      const evLog = { ev: st.id, type: st.type, lock: st.lock, passes: [] };
      if (st.lock) { line.events.push(evLog); continue; }
      for (let pass = 0; pass < 4; pass++) {
        const run = await p.evaluate((k) => { const r = DR.Ladder.runFor(DR.STAGES[0].events[k]); return r ? r.phase : null; }, k);
        if (!run) break;
        if (run === 'broke') { await p.evaluate((k) => { const ev = DR.STAGES[0].events[k]; DR.Ladder.brokeChoices(ev)[0].go(); }, k); evLog.passes.push({ phase: 'broke', slip: 'took the track credit', read: null }); break; }
        // the pit: the setup job (the tuner) before the first pass
        if (pass === 0) await p.evaluate((k) => { const ev = DR.STAGES[0].events[k], run = DR.Ladder.runFor(ev), jobs = DR.Pit.jobs(ev, run, DR.Game.car()), j = jobs.filter(x => x.id === 'setup')[0]; if (j && !j.why) { j.go(); } }, k);
        await p.evaluate((a) => { const ev = DR.STAGES[0].events[a.k], run = DR.Ladder.runFor(ev), cfg = DR.Ladder.cfg(ev, run); cfg.driver = a.d; DR.Race.raceDay(cfg); }, { k, d: setup.drv });
        await p.waitForTimeout(500);
        await p.evaluate((d) => { const sel = document.querySelector('.modal select'); if (sel) { sel.value = d; sel.dispatchEvent(new Event('change')); } const b = [...document.querySelectorAll('.modal button')].filter(x => /To the lanes|Race/.test(x.textContent))[0]; if (b) b.click(); }, setup.drv);
        await p.waitForTimeout(600);
        await p.evaluate(() => { const b = [...document.querySelectorAll('.modal button')].filter(x => /Keep what/.test(x.textContent))[0]; if (b) b.click(); });
        let got = false;
        for (let t = 0; t < 120; t++) { got = await p.evaluate(() => !!document.querySelector('.slip')); if (got) break; await p.waitForTimeout(500); }
        await p.waitForTimeout(600);
        const slip = await p.evaluate(() => { const s = document.querySelector('.slip'); return s ? s.innerText.replace(/\n+/g, ' | ') : 'NO SLIP'; });
        const read = await p.evaluate((k) => { const r = DR.Ladder.runFor(DR.STAGES[0].events[k]) || DR.Game.careerState().lastRun; const ps = r && r.passes; return ps && ps.length ? ps[ps.length - 1].read : null; }, k);
        evLog.passes.push({ phase: run, slip: slip.replace(/.*?(YOU WIN!|YOU LOSE|QUALIFYING PASS|TIME TRIAL DONE|RUN COMPLETE|NO TIME|DNF)/, '$1').slice(0, 220), read: read ? JSON.stringify(read).slice(0, 160) : null });
        if (!got) break;
      }
      // leave whatever's left
      await p.evaluate((k) => { const ev = DR.STAGES[0].events[k]; if (DR.Ladder.runFor(ev)) DR.Ladder.withdraw(ev); const inst = DR.Game.car(); inst.damage = null; }, k);
      line.events.push(evLog);
    }
    report.push(line);
  }
  console.log(JSON.stringify(report, null, 1));
  console.log(errs.length ? errs.slice(0, 20).join('\n') : 'no errors');
  await b.close();
})();
