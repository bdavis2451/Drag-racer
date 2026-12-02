// SCREEN SWEEP (drag side), phone: a mid-career save (class 3, sponsor, associates, decals, bracket
// points, the no-prep list), every drag screen, a run in progress with the pit, the load-up.
const { chromium } = require('playwright');
const SH = '/tmp/claude-0/-home-user-Drag-racer/240f0e68-130e-5e94-b06a-b0c900779aba/scratchpad/shotsd/';
require('fs').mkdirSync(SH, { recursive: true });
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n'))); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const info = await p.evaluate(() => {
    const G = DR.Game, L = DR.Ladder, SP = DR.Sponsor; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tips = { done: true };
    DR.SCHED_OFF = true; G.state.money = 400000;
    let sd = 5; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    function play(ev, p) { if (L.enter(ev)) return; let run = L.runFor(ev), n = 0; while (run && n++ < 30) { const o = L.after(L.cfg(ev, run), { win: rnd() < p, red: false, et: 11, pass: { et: 11, sixty: 1.7, spin: 0.1, shake: 0, heat: 0.4, red: false, margin: 0.05 } }); if (o.choice) { o.choice[0].go(); break; } if (o.done) break; run = L.runFor(ev); } if (L.runFor(ev)) L.withdraw(ev); }
    // classes 1 and 2 done; class 3 half way
    for (let si = 0; si < 3; si++) {
      const st = DR.STAGES[si], offs = G.sponsorOffers(si).filter(o => !o.prod && !o.contract.stars); if (offs[0]) G.signSponsor(si, offs[0]);
      (SP.assocOffers() || []).slice(0, 2).forEach(id => SP.signAssoc(id));
      let it = 0; const target = si < 2 ? DR.SECTIONS : 2;
      while (G.curSec(si) < target && it++ < 300) { const open = st.events.filter(ev => G.eventVisible(ev) && !G.eventLock(ev) && !G.eventWon(ev)); const ev = open[Math.floor(rnd() * open.length)] || st.events.filter(ev => G.eventVisible(ev) && !G.eventLock(ev))[0]; if (!ev) break; play(ev, 0.75); }
      if (si < 2) { let g = 0; while (!G.contractProgress(si).done && g++ < 40) { const ev = st.events.filter(ev => G.eventVisible(ev) && !G.eventLock(ev))[g % 5]; if (ev) play(ev, 0.9); } let k = 0; while (!G.eventWon(st.boss) && k++ < 30) { const pos = G.ladderPos(si), ev = pos < 5 ? st.ladder[pos] : st.boss; if (G.eventLock(ev)) { G.careerState().kingNight = {}; if (G.eventLock(ev)) break; } G.winEvent(ev); } }
    }
    // decals: post what's offered
    try { (SP.decalOffers ? SP.decalOffers() : []).slice(0, 3).forEach(id => SP.postDecal(id)); } catch (e) { }
    // the pit: tools, chiller, canopy, a spare set and an axle; a trailer
    const P = DR.Pit; P.buy('tools', 1); P.buy('tools', 2); P.buy('gear', 'chiller'); P.buy('gear', 'canopy'); P.buy('set'); P.buy('axle'); P.buy('bottle');
    const T = DR.Team, s = T.state(); s.dboard[0].rt = 80; T.hireFrom('drag', 0); const ti = s.tboard.findIndex(x => x.role === 'drag'); if (ti >= 0) T.hireFrom('tuner', ti); T.hireFrom('mech', 0);
    G.save();
    return { stage: G.careerState().stage, sec: G.curSec(2), money: G.state.money, sp: Object.keys(G.careerState().sponsor), npl: (G.careerState().npl || {}).order };
  });
  console.log('STATE', JSON.stringify(info));
  const shots = [
    ['strip', () => { DR.UI.careerSub = null; DR.UI.show(DR.UI.RaceMenu, 'career'); }],
    ['king', () => { DR.UI.careerSub = 'king'; DR.UI.show(DR.UI.RaceMenu, 'career'); }],
    ['standings', () => { DR.UI.careerSub = 'stand'; DR.UI.show(DR.UI.RaceMenu, 'career'); }],
    ['sponsors', () => { DR.UI.careerSub = 'spons'; DR.UI.show(DR.UI.RaceMenu, 'career'); }],
    ['kings', () => { DR.UI.careerSub = 'kings'; DR.UI.show(DR.UI.RaceMenu, 'career'); }],
    ['week', () => { DR.UI.show(DR.UI.RaceMenu, 'week'); }],
    ['garage', () => { DR.UI.show(DR.UI.Garage); }],
    ['team', () => { DR.UI.show(DR.UI.TeamScreen); }],
    ['pitshop', () => { DR.UI.show(DR.UI.Shop || DR.UI.Garage); }],
  ];
  for (const [n, f] of shots) { await p.evaluate(f); await p.waitForTimeout(700); await p.screenshot({ path: SH + 'd_' + n + '.png', fullPage: true }); }
  // the Pit & Trailer tab
  await p.evaluate(() => { const UI = DR.UI; if (UI.PitShop) { const el = UI.PitShop(); const host = document.querySelector('.content') || document.body; host.innerHTML = ''; host.appendChild(el); } });
  await p.waitForTimeout(500); await p.screenshot({ path: SH + 'd_pittab.png', fullPage: true });
  // the load-up modal at an entry, then a run in progress and its pit
  const ev = await p.evaluate(() => { const st = DR.STAGES[2], ev = st.events.filter(e => DR.Game.eventVisible(e) && !DR.Game.eventLock(e))[0]; DR.UI.show(DR.UI.RaceMenu, 'career'); if (DR.UI.loadUp) DR.UI.loadUp(ev, function () { DR.Ladder.enter(ev); }); return ev.id; });
  await p.waitForTimeout(800); await p.screenshot({ path: SH + 'd_loadup.png', fullPage: true });
  await p.evaluate(() => { const b = [...document.querySelectorAll('.modal button')].filter(x => /Go|Enter|Load|Race/.test(x.textContent)).pop(); if (b) b.click(); });
  await p.waitForTimeout(800);
  const run = await p.evaluate((id) => { const ev = DR.Ladder.evById(id); if (!DR.Ladder.runFor(ev)) DR.Ladder.enter(ev); const r = DR.Ladder.runFor(ev); return r ? { phase: r.phase, load: r.load && DR.Pit.loadLine ? DR.Pit.loadLine(r.load) : null, jobs: DR.Pit.jobs(ev, r, DR.Game.car()).map(j => j.label + (j.why ? ' [' + j.why + ']' : '')) } : null; }, ev);
  console.log('RUN', JSON.stringify(run));
  await p.evaluate((id) => { const ev = DR.Ladder.evById(id), run = DR.Ladder.runFor(ev); if (DR.UI.Pit) DR.UI.show(DR.UI.Pit, ev); else DR.Race.raceDay(DR.Ladder.cfg(ev, run)); }, ev);
  await p.waitForTimeout(900); await p.screenshot({ path: SH + 'd_pit.png', fullPage: true });
  console.log(errs.length ? errs.slice(0, 20).join('\n') : 'no errors');
  await b.close();
})();
