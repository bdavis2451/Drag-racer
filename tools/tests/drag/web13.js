// build 4: the bracket points and the King of the Track; the no-prep list
const { chromium } = require('playwright');
const SH = '/tmp/claude-0/-home-user-Drag-racer/240f0e68-130e-5e94-b06a-b0c900779aba/scratchpad/shots/';
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const G = DR.Game, L = DR.Ladder, KL = DR.KingLadders; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tips = { done: true };
    DR.SCHED_OFF = true; G.state.money = 100000;
    const c = G.careerState(), o = {};
    o.npRows = KL.npRows().map(x => '#' + x.rank + ' ' + x.name + ' (' + DR.CARS[x.carId].name + ', C' + (x.si + 1) + ')');
    o.lock0 = KL.npLock(10);
    let n = 0; DR.STAGES.forEach(st => st.events.forEach(ev => { if (ev.type === 'noprep' && n < 3) { c.won[ev.id] = true; n++; } }));
    o.lock10 = KL.npLock(10); o.lock9 = KL.npLock(9);
    G.winEvent(KL.npEvent(10)); o.me1 = KL.npState().me; o.locks = [9, 8, 7].map(k => k + ':' + (KL.npLock(k) || 'open'));
    G.winEvent(KL.npEvent(8)); o.me2 = KL.npState().me; o.rows2 = KL.npRows().map(x => x.rank + (x.me ? 'ME' : x.name)).join(' ');
    [6, 4, 2, 1].forEach(k => G.winEvent(KL.npEvent(k)));
    o.me3 = KL.npState().me; o.kingSt = G.kingLock('street') || 'open';
    // bracket points from real ladder results
    function play(ev, winRounds) {
      L.enter(ev); let run = L.runFor(ev), out, i = 0;
      while (run && i++ < 20) { const cfg = L.cfg(ev, run); let win = !(run.phase === 'elim' && run.rounds >= winRounds); out = L.after(cfg, { win, red: false, et: 13.5 }); if (out.done) break; run = L.runFor(ev); }
      return out;
    }
    c.stage = Math.max(c.stage, 1); play(DR.STAGES[1].events[1], 9); play(DR.STAGES[1].events[1], 1);
    o.bk = KL.bracketList().slice(0, 6).map(x => x.name + ' ' + x.pts); o.rank = KL.bracketRank();
    o.kb0 = G.kingLock('bracket');
    let m = 0; DR.STAGES.forEach(st => st.events.forEach(ev => { if (ev.type === 'bracket' && m < 6) { c.won[ev.id] = true; m++; } }));
    o.kb1 = G.kingLock('bracket') || 'open';
    const KB = KL.kottPrepare(); o.kott = KB.opps.map(x => x.name + ' ' + DR.CARS[x.carId].name);
    o.field = KL.kottField();
    G.save();
    return o;
  });
  console.log(JSON.stringify(r, null, 1));
  await p.evaluate(() => { DR.UI.careerSub = 'kings'; DR.UI.show(DR.UI.RaceMenu, 'career'); }); await p.waitForTimeout(800);
  await p.screenshot({ path: SH + 'b4_kings.png', fullPage: true });
  const t = await p.evaluate(() => document.querySelector('.kings') ? document.querySelector('.kings').innerText.replace(/\n+/g, ' | ').slice(0, 1500) : 'NO KINGS');
  console.log('KINGS', t);
  // a real callout race (a reset list: #10) driven by a hired driver
  const drv = await p.evaluate(() => { const G = DR.Game; G.careerState().npl = null; const T = DR.Team; T.state(); const s = G.state.team; s.dboard[3].rt = 90; s.dboard[3].lau = 90; s.dboard[3].con = 90; T.hireFrom('drag', 3); return DR.Team.dragDrivers()[0].id; });
  await p.evaluate((d) => { const ev = DR.KingLadders.npEvent(10), cfg = DR.Race.eventCfg(ev, 0); cfg.driver = d; DR.Race.raceDay(cfg, 'No-Prep List: #10'); }, drv);
  await p.waitForTimeout(500);
  const rd = await p.evaluate(() => { const m = document.querySelector('.modal'); return m ? m.innerText.replace(/\n+/g, ' | ').slice(0, 300) : 'NO MODAL'; });
  console.log('RACEDAY', rd);
  await p.evaluate((d) => { const sel = document.querySelector('.modal select'); if (sel) { sel.value = d; sel.dispatchEvent(new Event('change')); } const b = [...document.querySelectorAll('.modal button')].filter(x => /To the lanes/.test(x.textContent))[0]; b.click(); }, drv);
  await p.waitForTimeout(300); console.log('AFTER CLICK', await p.evaluate(() => { const t = document.getElementById('toast'); return (t ? t.innerText : '') + ' | modal: ' + (document.querySelector('.modal') ? document.querySelector('.modal').innerText.slice(0, 200) : 'none') + ' | screen: ' + (document.querySelector('.screen') ? document.querySelector('.screen').className : ''); }));
  for (let t2 = 0; t2 < 120; t2++) { const has = await p.evaluate(() => !!document.querySelector('.slip')); if (has) break; await p.waitForTimeout(500); }
  await p.waitForTimeout(600);
  const slip = await p.evaluate(() => { const s = document.querySelector('.slip'); return s ? s.innerText.replace(/\n+/g, ' | ').slice(0, 600) : 'NO SLIP'; });
  const st2 = await p.evaluate(() => ({ me: DR.KingLadders.npState().me, night: DR.KingLadders.npState().night, rows: DR.KingLadders.npRows().map(x => x.rank + (x.me ? 'ME' : x.name)).join(' ') })); console.log('SLIP', slip, JSON.stringify(st2));
  console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close();
})();
