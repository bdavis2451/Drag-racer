// build 4: the King of the Track day (the draw stays fixed, a loss locks the day), the No-Prep King lock, old saves
const { chromium } = require('playwright');
const SH = '/tmp/claude-0/-home-user-Drag-racer/240f0e68-130e-5e94-b06a-b0c900779aba/scratchpad/shots/';
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const G = DR.Game, KL = DR.KingLadders, K = DR.KINGS.bracket.ev; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tips = { done: true };
    DR.SCHED_OFF = true; G.state.money = 100000; const c = G.careerState(), o = {};
    let m = 0; DR.STAGES.forEach(st => st.events.forEach(ev => { if (ev.type === 'bracket' && m < 6) { c.won[ev.id] = true; m++; } }));
    o.lock = G.kingLock('bracket') || 'open';
    const a = DR.Race.eventCfg(K, 0).opp.name, b2 = DR.Race.eventCfg(K, 1).opp.name, c3 = DR.Race.eventCfg(K, 2).opp.name, k4 = DR.Race.eventCfg(K, 3).opp.name;
    const a2 = DR.Race.eventCfg(K, 0).opp.name;
    o.rounds = [a, b2, c3, k4]; o.sameDraw = a === a2;
    G.afterRun({ ev: K, mode: 'career' }, { win: false });
    o.afterLoss = G.kingLock('bracket');
    // a new day: a new draw, the lock lifted
    c.kott.w = 'old'; o.newDay = (DR.Race.eventCfg(K, 0), G.kingLock('bracket') || 'open');
    const w = G.winEvent(K); o.win = [w.banner, w.purse, G.kingWon('bracket')];
    // the No-Prep King: #1 on the list, a loss locks the night
    KL.npState().order = ['me'].concat(KL.npState().order.slice(0, 9));
    o.st = G.kingLock('street') || 'open';
    G.afterRun({ ev: DR.KINGS.street.ev, mode: 'career' }, { win: false }); o.stAfterLoss = G.kingLock('street');
    // an old save without the new state
    delete c.npl; delete c.bkp; delete c.kott; delete c.npk; G.save(); G.load();
    const c2 = G.careerState(); o.old = [KL.npRows().length, KL.bracketRank(), G.kingWon('bracket'), G.kingLock('street')];
    return o;
  });
  console.log(JSON.stringify(r, null, 1));
  // the race-day screen for the King of the Track (you drive: King races are yours)
  await p.evaluate(() => { const G = DR.Game, c = G.careerState(); c.kings = {}; c.won['K.bracket'] = false; c.kott = null; DR.Race.raceDay(DR.Race.eventCfg(DR.KINGS.bracket.ev, 0), 'King of the Track'); });
  await p.waitForTimeout(500);
  const rd = await p.evaluate(() => { const m = document.querySelector('.modal'); return m ? m.innerText.replace(/\n+/g, ' | ').slice(0, 400) : 'NO MODAL ' + (document.getElementById('toast') || {}).innerText; });
  console.log('RACEDAY', rd);
  await p.screenshot({ path: SH + 'b4_kott.png' });
  console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close();
})();
