// circuit C2 screens: the Spec stop and card, the rules, renting, the result, the team's licenses, the school on This Week
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const SH = '/tmp/claude-0/-home-user-Drag-racer/240f0e68-130e-5e94-b06a-b0c900779aba/scratchpad/shotsc/';
(async () => {
  const b = await chromium.launch();
  for (const vp of [{ w: 844, h: 390, n: 'c3phone' }, { w: 1280, h: 800, n: 'c3wide' }]) {
    const p = await b.newPage({ viewport: { width: vp.w, height: vp.h } });
    const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
    await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
    await p.evaluate(() => {
      const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true }; G.state.tutorial = { done: true };
      DR.SCHED_OFF = true; G.state.money = 50000;
      G.cupFinish('C0.0S', 1);
      const T = DR.Team, s = T.state(), i2 = s.board.findIndex(x => DR.CL.licFor(x) === 'full'); T.hire(i2); T.hireFrom('mech', 0);
      // (Build 2: the first endurance race is Touring's section 5: the class and its sections open, Danny licensed)
      const cl = DR.CL.state(); cl.cls = 1; cl.open[1] = 4; s.drivers[0].lic = 'full';
      DR.UI.careerSub = 'circuit'; DR.UI.show(DR.UI.RaceMenu, 'career');
    });
    await p.waitForTimeout(800);
    const tap = async (i) => { const ns = await p.$$('.lcard.ev'); if (ns[i]) { await ns[i].click(); await p.waitForTimeout(400); } };
    // Touring section 5: Sprint, Spec, Night, Endurance (the 20th stop)
    await tap(19);
    await p.screenshot({ path: SH + vp.n + '_endcard.png', fullPage: true });
    const clickText = async (sel, re) => { const bs = await p.$$(sel); for (const bt of bs) { const t = await bt.textContent(); if (re.test(t)) { await bt.click(); return true; } } return false; };
    await tap(19);
    await clickText('.rdetail .efoot button, .rdetail .efoot .btn', /Enter|Race again/); await p.waitForTimeout(1500);
    await p.screenshot({ path: SH + vp.n + '_entry.png' });
    await clickText('.modal button, .modal .btn', /Send to the track/); await p.waitForTimeout(2500);
    await p.evaluate(() => { const T = DR.Team; T.active().forEach(r => { const y = r.field.filter(e => e.you)[0]; r.anc = { c: y.cum[y.stop - 1] - 10, t: Date.now() }; }); });
    await p.waitForTimeout(1200);
    await p.screenshot({ path: SH + vp.n + '_watch.png' });
    await p.evaluate(() => { const T = DR.Team; T.active().forEach(r => { r.anc = { c: r.end + 1, t: Date.now() }; }); T.report(); });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: SH + vp.n + '_result.png' });
    // the team: hire a rookie, book the school with the calendar on
    await p.evaluate(() => { DR.UI.careerSub = 'kings'; DR.UI.show(DR.UI.RaceMenu, 'career'); });
    await p.waitForTimeout(800);
    await p.screenshot({ path: SH + vp.n + '_kings0.png', fullPage: true });
    const info = await p.evaluate(() => { const cl = DR.Game.careerState().cl; cl.cls = 5; cl.won[DR.CSTAGES[4].champ.id] = true; DR.UI.careerSub = 'kings'; DR.UI.show(DR.UI.RaceMenu, 'career'); return DR.Game.cupLock(DR.CL.KING_EV) || 'open'; });
    await p.waitForTimeout(800);
    await p.screenshot({ path: SH + vp.n + '_kings1.png', fullPage: true });
    await clickText('button, .btn', /Race the Circuit King/); await p.waitForTimeout(1500);
    await p.screenshot({ path: SH + vp.n + '_kingentry.png' });
    await p.evaluate(() => { DR.UI.show(DR.UI.RaceMenu, 'week'); });
    await p.waitForTimeout(800);
    await p.screenshot({ path: SH + vp.n + '_week.png' });
    console.log(vp.n, JSON.stringify(info));
    console.log(errs.length ? errs.join('\n') : 'no errors');
    await p.close();
  }
  await b.close();
})();
