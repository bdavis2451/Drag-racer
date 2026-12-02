// DRAG SOAK: a whole drag career through the real engine (ladder runs via DR.Ladder.after, King nights,
// the King of the Track, the no-prep list, the Kings), random results, invariants after every step,
// save/load round trips, every career view rendered now and then. Seeds: argv[2].
const { chromium } = require('playwright');
const SEED = +(process.argv[2] || 1);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 700 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n'))); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const r = await p.evaluate((SEED) => {
    const G = DR.Game, L = DR.Ladder, SP = DR.Sponsor, KL = DR.KingLadders, UI = DR.UI, log = [], bad = [];
    let seed = SEED * 9973 + 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tips = { done: true };
    DR.SCHED_OFF = true; G.state.money = 20000;
    const c = () => G.careerState();
    let steps = 0, perf0 = null, races = 0, wins = 0;
    function snapPerf() { const x = c(); return JSON.stringify([x.perf, x.cperf, x.cars]); }
    function check(where) {
      steps++;
      const x = c(), m = G.state.money;
      if (typeof m !== 'number' || !isFinite(m)) bad.push(where + ': money ' + m);
      if (x.stage < 0 || x.stage > 5) bad.push(where + ': stage ' + x.stage);
      Object.keys(x.won).forEach(id => { if (!/^K\./.test(id) && !DR.STAGES.some(st => st.all.some(e => e.id === id))) bad.push(where + ': won unknown ' + id); });
      Object.keys(x.pts || {}).forEach(si => { const P = x.pts[si]; if (!isFinite(P.me) || P.me < 0) bad.push(where + ': pts me ' + si + ' ' + P.me); Object.keys(P.r).forEach(n => { if (!isFinite(P.r[n]) || P.r[n] < 0) bad.push(where + ': pts ' + n + ' ' + P.r[n]); }); });
      const bk = x.bkp; if (bk) { if (!isFinite(bk.me)) bad.push(where + ': bkp me'); Object.keys(bk.r).forEach(k => { if (!isFinite(bk.r[k])) bad.push(where + ': bkp ' + k); }); }
      if (x.npl) { const o = x.npl.order; if (o.length !== 10) bad.push(where + ': npl length ' + o.length); if (new Set(o).size !== o.length) bad.push(where + ': npl dupes ' + o.join(',')); }
      // unlocks never taken away
      const pf = c(); ['perf', 'cperf'].forEach(k => { if (perf0) { const old = JSON.parse(perf0); const i = k === 'perf' ? 0 : 1; Object.keys(old[i]).forEach(g => { if ((pf[k][g] || 0) < old[i][g]) bad.push(where + ': ' + k + '.' + g + ' went down'); }); } });
      perf0 = snapPerf();
      if (x.run) { const ev = L.evById(x.run.id); if (!ev && !/^K\./.test(x.run.id)) bad.push(where + ': run for unknown ' + x.run.id); }
      try { for (let si = 0; si <= x.stage; si++) { G.ladderLine(si); G.contractProgress(si); L.standings(si); } G.checkContracts(); KL.bracketList(); KL.npRows(); } catch (e) { bad.push(where + ': view fn ' + e.message); }
    }
    function roundtrip(where) {
      G.save(); const before = JSON.stringify({ m: G.state.money, won: Object.keys(c().won).length, st: c().stage, pts: c().pts, bkp: c().bkp, npl: c().npl && c().npl.order });
      G.load(); const after = JSON.stringify({ m: G.state.money, won: Object.keys(c().won).length, st: c().stage, pts: c().pts, bkp: c().bkp, npl: c().npl && c().npl.order });
      if (before !== after) bad.push(where + ': save/load changed ' + before.slice(0, 200) + ' -> ' + after.slice(0, 200));
    }
    function renderAll(where) {
      try {
        ['days', 'king', 'stand', 'spons', 'kings', 'circuit'].forEach(t => { UI.careerSub = t === 'days' ? null : t; UI.show(UI.RaceMenu, 'career'); if (t === 'days') { UI.careerSub = null; } });
        UI.show(UI.RaceMenu, 'week'); UI.show(UI.Garage);
      } catch (e) { bad.push(where + ': render ' + e.message); }
    }
    // a run through DR.Ladder.after with random passes
    function playRun(ev, pWin) {
      const w = L.enter(ev); if (w) return 'lock: ' + w;
      let run = L.runFor(ev), n = 0, out = null;
      while (run && n++ < 30) {
        const cfg = L.cfg(ev, run), u = rnd();
        const res = { win: u < pWin, red: u > 0.97, et: 10 + rnd() * 3, pass: { et: 12, sixty: 1.8, spin: rnd() * 0.3, shake: 0, heat: 0.5, red: false, margin: 0.05 } };
        if (rnd() < 0.03) { res.broke = true; res.dmg = { trans: true }; if (rnd() < 0.3) res.blown = true; }
        out = L.after(cfg, res); races++;
        check('after ' + ev.id);
        if (out.choice) { out.choice[Math.floor(rnd() * 2)].go(); check('broke ' + ev.id); break; }
        if (out.done) break;
        run = L.runFor(ev);
      }
      if (L.runFor(ev)) { L.withdraw(ev); check('withdraw ' + ev.id); }
      if (c().lastRun && c().lastRun.won) wins++;
      return out ? out.news.join(' / ').slice(0, 80) : 'none';
    }
    // a King-night / multi-round race won or lost (race.js's career path)
    function raceSpecial(ev, win, round) {
      const cfg = DR.Race.eventCfg(ev, round || 0);
      if (win === false && (ev.type === 'callout' || (ev.type === 'boss' && !ev.king))) G.kingNightLost(ev.stage);
      let res = null;
      if (win && (!DR.multiRound(ev) || (round || 0) >= ev.opps.length - 1)) res = G.winEvent(ev);
      G.afterRun(cfg, { win: win, red: false, rt: 0.1, final: !!win, testDrive: false, sim: { et: 10 } });
      check('special ' + ev.id);
      return res;
    }
    const classes = [];
    for (let si = 0; si < 6; si++) {
      const st = DR.STAGES[si], x = c(); let iters = 0;
      // the sponsor: an offer without looks (stars, shows)
      const offers = G.sponsorOffers(si) || [], off = offers.filter(o => !o.prod && !(o.contract && (o.contract.stars || o.contract.show)))[0] || offers[0];
      if (off && !x.sponsor[si]) G.signSponsor(si, off);
      // associates and decals
      try { (SP.assocOffers() || []).slice(0, 2).forEach(id => SP.signAssoc(id)); } catch (e) { bad.push('assoc ' + e.message); }
      check('class ' + si + ' start');
      // the sections, then the King event
      while (G.curSec(si) < DR.SECTIONS && iters++ < 400) {
        const open = st.events.filter(ev => G.eventVisible(ev) && !G.eventLock(ev));
        if (!open.length) { bad.push('class ' + si + ' stuck at section ' + G.curSec(si) + ': ' + st.events.filter(ev => ev.sec === G.curSec(si)).map(ev => ev.id + ':' + G.eventLock(ev)).join(' ')); break; }
        const todo = open.filter(ev => !G.eventWon(ev)); const ev = (todo.length ? todo : open)[Math.floor(rnd() * (todo.length || open.length))];
        G.state.money += 2000;  // keep entries paid
        playRun(ev, 0.6);
        if (iters % 25 === 0) { roundtrip('rt ' + si + '.' + iters); }
        if (iters % 60 === 0) renderAll('render ' + si);
      }
      // the contract
      let guard = 0;
      while (!G.contractProgress(si).done && guard++ < 60) {
        const ev = st.events.filter(ev => G.eventVisible(ev) && !G.eventLock(ev))[Math.floor(rnd() * st.events.length) % Math.max(1, st.events.filter(ev => G.eventVisible(ev) && !G.eventLock(ev)).length)];
        if (!ev) break; G.state.money += 2000; playRun(ev, 0.8);
      }
      // King night: the five rungs, then the King
      let kn = 0;
      while (!G.eventWon(st.boss) && kn++ < 40) {
        const pos = G.ladderPos(si);
        const ev = pos < 5 ? st.ladder[pos] : st.boss; const lock = G.eventLock(ev);
        if (lock) { if (/lost on this King night/i.test(lock)) { c().kingNight = {}; continue; } bad.push('king night ' + si + ': ' + ev.id + ' ' + lock); break; }
        raceSpecial(ev, rnd() < 0.7);
      }
      classes.push({ si, iters, sec: G.curSec(si), won: G.stageWins(si), contract: G.contractProgress(si).done, boss: G.eventWon(st.boss), stage: c().stage, money: G.state.money, pts: c().pts && c().pts[si] && c().pts[si].me, standing: L.standings(si).findIndex(r => r.me) + 1 });
      roundtrip('class ' + si + ' end'); renderAll('class ' + si + ' end');
      if (!G.eventWon(st.boss)) break;
    }
    // the Bracket King: the King of the Track
    const kings = {};
    try {
      kings.bracketLock = G.kingLock('bracket'); kings.rank = KL.bracketRank(); kings.bkDone = G.themeDone('bracket');
      let g = 0;
      while (!G.kingWon('bracket') && !G.kingLock('bracket') && g++ < 10) {
        const K = DR.KINGS.bracket.ev; DR.Race.eventCfg(K, 0);
        let rd = 0, lost = false;
        for (rd = 0; rd < K.opps.length; rd++) { const w = rnd() < 0.75; raceSpecial(K, w, rd); if (!w) { lost = true; break; } }
        if (lost) { c().kott.lost = false; }   // (a new month)
      }
      kings.bracketWon = G.kingWon('bracket');
      // the no-prep list, then the No-Prep King
      g = 0;
      while (!G.kingWon('street') && g++ < 60) {
        const s = c().npl || {}, me = (s.order || []).indexOf('me') + 1 || null, target = me ? me - 1 : 10;
        if (G.kingLock('street') === '') { raceSpecial(DR.KINGS.street.ev, rnd() < 0.6); c().npk = null; continue; }
        if (target < 1) break;
        const ev = KL.npEvent(target); if (!ev) { bad.push('np event null ' + target); break; }
        const lk = G.eventLock(ev); if (lk) { bad.push('np lock ' + target + ': ' + lk); break; }
        raceSpecial(ev, rnd() < 0.7);
      }
      kings.npOrder = (c().npl.order || []).join(','); kings.streetWon = G.kingWon('street');
    } catch (e) { bad.push('kings ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
    roundtrip('end'); renderAll('end');
    return { classes, kings, steps, races, wins, money: G.state.money, perf: c().perf, bad: bad.slice(0, 40), nbad: bad.length };
  }, SEED);
  console.log(JSON.stringify(r, null, 1));
  console.log(errs.length ? errs.slice(0, 20).join('\n') : 'no errors');
  await b.close();
})();
