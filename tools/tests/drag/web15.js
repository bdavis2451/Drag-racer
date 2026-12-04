// career rework Build 3: an old save's drag class 1 and 2 mapped (wins by kind, sections kept, a contract,
// a day still running), a rerun with the calendar on (lose a Shootout, run it again at once), and the
// screens: class 1's and class 2's roads and cards, the pit for a Test & Tune and a Shootout, This Week
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  // ---- an old save
  const mig = await p.evaluate(() => {
    const G = DR.Game, o = {};
    localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true }; DR.SCHED_OFF = true;
    const c = G.careerState();
    c.ladderV = 1; delete c.ladderV2; c.stage = 1;
    c.won = { '0.E0H': true, '0.E0B': true, '0.E0S': true, '0.E1N': true, '0.E3H': true, '0.boss': true, '1.E0H': true, '1.E1H': true, '1.E0B': true };
    c.sponsor = { 1: { id: 'nitro', contract: { v: 2, hu: 2, bk: 1 }, ids: { '1.E0H': 1 }, paid: false, spon: 0, street: 0 } };
    c.run = { id: '0.E2N', paid: 40, earned: 0, rounds: 0, log: [], phase: 'elim' };
    G.syncUnlocks();
    o.won = Object.keys(c.won).filter(k => c.won[k]).sort().join(' ');
    o.dopen = JSON.stringify(c.dopen); o.cur0 = G.curSec(0); o.line0 = G.ladderLine(0); o.line1 = G.ladderLine(1);
    o.contract = JSON.stringify(c.sponsor[1].contract) + ' ids ' + JSON.stringify(c.sponsor[1].ids);
    o.progress = G.contractProgress(1).lines.map(l => l.join(' ')).join(' ; ');
    o.run = c.run; o.credit = c.credit; o.v2 = c.ladderV2;
    // the offers now: what each class's contracts ask for
    o.offers = [0, 1, 2].map(si => si + ': ' + G.sponsorOffers(si).map(x => DR.Sponsor.contractText(x.contract)).join(' | ')).join(' || ');
    return o;
  });
  console.log('MIGRATION', JSON.stringify(mig, null, 1));
  ['0.E0O', '0.E0T', '0.E1G', '1.E0O', '1.E1G'].forEach(id => { if (mig.won.split(' ').indexOf(id) < 0) bad.push('mig ' + id); });
  if (mig.cur0 !== 3) bad.push('class 1 sections kept (' + mig.cur0 + ')');
  if (!/"so":2/.test(mig.contract) || /"hu"/.test(mig.contract) || !/1\.E0O/.test(mig.contract)) bad.push('contract ' + mig.contract);
  if (mig.run !== null || mig.credit !== 40) bad.push('old run ' + JSON.stringify(mig.run) + ' credit ' + mig.credit);
  if (/Heads-Up/.test(mig.offers.split('||')[0]) || /No-Prep|Bracket/.test(mig.offers.split('||')[0])) bad.push('class 1 offers ' + mig.offers);
  // ---- a rerun with the calendar on: Saturday's Shootout lost, run again at once
  const rr = await p.evaluate(() => {
    const G = DR.Game, o = {}; localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true }; DR.SCHED_OFF = false; G.state.money = 5000; G.syncUnlocks();
    const so = DR.STAGES[0].events[2], w = G.slotWindow('sat');
    G.advanceTo(w.start + 1.5);
    o.at = DR.Cal.fmt(G.now()); o.lock0 = G.eventLock(so) || 'open';
    const m0 = G.state.money; o.enter = DR.Ladder.enter(so) || 'ok'; o.paid = m0 - G.state.money;
    let run = DR.Ladder.run(); o.call1 = DR.Ladder.nextCall(so, run);
    // the time trial, then lose 0-2
    DR.Ladder.after(DR.Ladder.cfg(so, run), { win: false, et: 16.9 });
    run = DR.Ladder.run(); o.call2 = DR.Ladder.nextCall(so, run);
    let out; [false, false].forEach(wn => { const r = DR.Ladder.run(); if (r) out = DR.Ladder.after(DR.Ladder.cfg(so, r), { win: wn, et: 16.9 }); });
    o.end = out.news.join(' '); o.rerunOk = G.rerunOk(so); o.lock1 = G.eventLock(so) || 'open';
    G.advance(2);   // later in the day
    const m1 = G.state.money; o.enter2 = DR.Ladder.enter(so) || 'ok'; o.paid2 = m1 - G.state.money;
    run = DR.Ladder.run(); o.rerun = run && run.rerun; o.call3 = DR.Ladder.nextCall(so, run); o.now = G.now();
    o.missed = DR.Ladder.checkCall(so) || 'none';
    DR.Ladder.withdraw(so);
    o.afterLeave = G.rerunOk(so);
    // a won event: weekly
    const tt = DR.STAGES[0].events[0], tw = G.slotWindow('grudge'); G.advanceTo(tw.start + 0.2);
    o.ttEnter = DR.Ladder.enter(tt) || 'ok'; const tr = DR.Ladder.run(); o.ttCall = DR.Ladder.nextCall(tt, tr);
    DR.Ladder.after(DR.Ladder.cfg(tt, tr), { win: false, et: tr.target - 0.1 });
    o.ttWon = G.eventWon(tt); o.ttLock = G.eventLock(tt) || 'open';
    DR.SCHED_OFF = true;
    return o;
  });
  console.log('RERUN', JSON.stringify(rr, null, 1));
  if (rr.lock0 !== 'open' || rr.enter !== 'ok') bad.push('enter ' + rr.lock0 + ' ' + rr.enter);
  if (!rr.rerunOk || rr.lock1 !== 'open' || rr.enter2 !== 'ok' || !rr.rerun || rr.paid2 !== rr.paid) bad.push('rerun ' + JSON.stringify([rr.rerunOk, rr.lock1, rr.enter2, rr.rerun, rr.paid, rr.paid2]));
  if (!(rr.call3 && rr.call3.t > rr.now && rr.call3.t - rr.now < 0.25)) bad.push('rerun first call now ' + JSON.stringify(rr.call3) + ' now ' + rr.now);
  if (rr.missed !== 'none') bad.push('rerun missed ' + rr.missed);
  if (!rr.afterLeave) bad.push('left: rerun again');
  if (!rr.ttWon || !/this week/.test(rr.ttLock)) bad.push('won: weekly ' + rr.ttLock);
  // ---- the screens
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true }; G.state.tutorial = { done: true }; DR.SCHED_OFF = true; G.state.money = 50000; G.syncUnlocks(); G.save(); DR.UI.careerSub = 'days'; DR.UI.show(DR.UI.RaceMenu, 'career'); });
  await p.waitForTimeout(900);
  // (the cards go soonest first, Dec 4: tap one by its kind)
  const tap = async (g) => { await p.evaluate((g) => { const c = [...document.querySelectorAll('.lcard.ev')].find(x => x.querySelector('.rglyph').textContent === g); if (c) c.click(); }, g); await p.waitForTimeout(400); };
  // the card with its Details open (the refinement pass, Dec 3: the rules and the field went behind Details)
  const card = () => p.evaluate(() => { const c = document.querySelector('.rdetail .ecard'); if (!c) return ''; const m = c.querySelector('.pmore'); if (m && !c.classList.contains('open')) m.click(); return c.innerText; });
  const shots = {};
  shots.nodes1 = await p.evaluate(() => [...document.querySelectorAll('.lcard.ev .rglyph')].map(x => x.textContent).join(' '));
  for (const [i, n] of [['TT', 'tt'], ['GR', 'gr'], ['SO', 'so']]) { await tap(i); shots[n] = (await card()).replace(/\n+/g, ' | '); await p.screenshot({ path: SH + 'b3_card_' + n + '.png', fullPage: true }); }
  if (!/target: \d+\.\d{3}/.test(shots.tt)) bad.push('tt card target');
  if (!/The card:/.test(shots.gr)) bad.push('grudge card');
  if (!/nearest yours/.test(shots.so)) bad.push('shootout card');
  // the pit for a Test & Tune
  await p.evaluate(() => { const ev = DR.STAGES[0].events[0]; DR.Ladder.enter(ev); DR.UI.show(DR.UI.Pit, ev); });
  await p.waitForTimeout(500);
  shots.pitTT = await p.evaluate(() => (document.querySelector('.content.pit') || {}).innerText.replace(/\n+/g, ' | ').slice(0, 400));
  await p.screenshot({ path: SH + 'b3_pit_tt.png' });
  await p.evaluate(() => DR.Ladder.withdraw(DR.STAGES[0].events[0]));
  // the pit for a Shootout after its time trial
  await p.evaluate(() => { const ev = DR.STAGES[0].events[2]; DR.Ladder.enter(ev); DR.Ladder.after(DR.Ladder.cfg(ev, DR.Ladder.run()), { win: false, et: 16.4 }); DR.UI.show(DR.UI.Pit, ev); });
  await p.waitForTimeout(500);
  shots.pitSO = await p.evaluate(() => (document.querySelector('.content.pit') || {}).innerText.replace(/\n+/g, ' | ').slice(0, 400));
  await p.screenshot({ path: SH + 'b3_pit_so.png' });
  if (!/RACE 1 OF 3/.test(shots.pitSO)) bad.push('shootout pit');
  await p.evaluate(() => DR.Ladder.withdraw(DR.STAGES[0].events[2]));
  // class 2's road and its first bracket
  await p.evaluate(() => { DR.Game.careerState().stage = 1; DR.UI.careerSub = 'days'; DR.UI.show(DR.UI.RaceMenu, 'career'); });
  await p.waitForTimeout(700);
  const chip = await p.$$('button, .chip'); for (const c of chip) { const t = await c.textContent(); if (/Rookie Nights|Class 2/.test(t)) { await c.click(); break; } }
  await p.waitForTimeout(600);
  shots.nodes2 = await p.evaluate(() => [...document.querySelectorAll('.lcard.ev .rglyph')].map(x => x.textContent).join(' '));
  await tap('BKT'); shots.bk = (await card()).replace(/\n+/g, ' | ');
  await p.screenshot({ path: SH + 'b3_card_bk2.png', fullPage: true });
  if (!/8 cars/.test(shots.bk) || !/dial-in/.test(shots.bk) || /16-car/.test(shots.bk)) bad.push('class 2 bracket card');
  // This Week: Wednesday night at the strip
  await p.evaluate(() => { DR.SCHED_OFF = false; DR.UI.show(DR.UI.RaceMenu, 'week'); });
  await p.waitForTimeout(800);
  shots.week = await p.evaluate(() => (document.querySelector('.content') || document.body).innerText.replace(/\n+/g, ' | ').slice(0, 600));
  await p.screenshot({ path: SH + 'b3_week.png', fullPage: true });
  console.log('SCREENS', JSON.stringify(shots, null, 1));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
