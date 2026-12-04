// career rework Build 2 screens: Club's road (three sections: Hot Lap, Sprint, Night, Feature), the Hot Lap and
// Feature cards, the Hot Lap's entry (the target, hired and you), a hired Hot Lap watched and its result, Sport's road
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || '/tmp/claude-0/-home-user-Drag-racer/240f0e68-130e-5e94-b06a-b0c900779aba/scratchpad/shotsc/';
(async () => {
  const b = await chromium.launch();
  for (const vp of [{ w: 844, h: 390, n: 'c4phone' }, { w: 1280, h: 800, n: 'c4wide' }]) {
    const p = await b.newPage({ viewport: { width: vp.w, height: vp.h } });
    const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
    await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
    await p.evaluate(() => {
      const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('s2k'); G.state.tips = { done: true }; G.state.tutorial = { done: true };
      DR.SCHED_OFF = true; G.state.money = 50000;
      DR.UI.careerSub = 'circuit'; DR.UI.show(DR.UI.RaceMenu, 'career');
    });
    await p.waitForTimeout(800);
    const out = {};
    out.nodes = await p.evaluate(() => [...document.querySelectorAll('.lcard.ev .rglyph')].map(x => x.textContent).join(' '));
    out.legend = await p.evaluate(() => (document.querySelector('.rleft') || {}).textContent.slice(-160));
    const tap = async (i) => { const ns = await p.$$('.lcard.ev'); if (ns[i]) { await ns[i].click(); await p.waitForTimeout(400); } };
    const card = async () => p.evaluate(() => (document.querySelector('.rdetail .ecard') || {}).textContent);
    const clickText = async (sel, re) => { const bs = await p.$$(sel); for (const bt of bs) { const t = await bt.textContent(); if (re.test(t)) { await bt.click(); return true; } } return false; };
    // the Hot Lap (the first stop) and the Feature (the fourth)
    await tap(0); out.hotCard = await card();
    await p.screenshot({ path: SH + vp.n + '_road_hot.png', fullPage: true });
    await tap(3); out.featCard = await card();
    await p.screenshot({ path: SH + vp.n + '_feat.png', fullPage: true });
    // the Hot Lap's entry: you (the target at your difficulty), then Danny (the target as hired)
    await tap(0);
    await clickText('.rdetail .efoot button, .rdetail .efoot .btn', /Enter|Race again/); await p.waitForTimeout(1500);
    out.entryYou = await p.evaluate(() => (document.querySelector('.modal .entsum') || {}).textContent);
    out.youRow = await p.evaluate(() => [...document.querySelectorAll('.modal .entrow')].map(x => x.textContent).filter(t => /drive it yourself/.test(t)).join(''));
    await p.screenshot({ path: SH + vp.n + '_hotentry_you.png' });
    await clickText('.modal .entrow', /Danny/); await p.waitForTimeout(500);
    out.entryHired = await p.evaluate(() => (document.querySelector('.modal .entsum') || {}).textContent);
    await p.screenshot({ path: SH + vp.n + '_hotentry_danny.png' });
    await clickText('.modal button, .modal .btn', /Send to the track/); await p.waitForTimeout(2500);
    out.watchHead = await p.evaluate(() => (document.querySelector('.plvl') ? [...document.querySelectorAll('.pix.acc')].map(x => x.textContent).join(' | ') : ''));
    await p.screenshot({ path: SH + vp.n + '_hotwatch.png' });
    await p.evaluate(() => { const T = DR.Team; T.active().forEach(r => { r.anc = { c: r.end + 1, t: Date.now() }; }); T.report(); });
    await p.waitForTimeout(1500);
    out.result = await p.evaluate(() => (document.querySelector('.resline') || {}).textContent);
    await p.screenshot({ path: SH + vp.n + '_hotresult.png' });
    // Sport's road: Sprint, Spec, Night, Feature / Endurance in sections 3 and 5
    await p.evaluate(() => { const cl = DR.CL.state(); cl.cls = 2; cl.open[2] = 2; DR.UI.careerSub = 'circuit'; DR.UI.show(DR.UI.RaceMenu, 'career'); });
    await p.waitForTimeout(800);
    await clickText('button, .btn', /C3 Sport/); await p.waitForTimeout(800);
    out.nodes3 = await p.evaluate(() => [...document.querySelectorAll('.lcard.ev .rglyph')].map(x => x.textContent).join(' '));
    await p.screenshot({ path: SH + vp.n + '_road_sport.png', fullPage: true });
    console.log(vp.n, JSON.stringify(out, null, 1));
    console.log(errs.length ? errs.join('\n') : 'no errors');
    await p.close();
  }
  await b.close();
})();
