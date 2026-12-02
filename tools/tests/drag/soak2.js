// DRAG SOAK, CALENDAR ON: eight weeks of real race weekends. Each slot's window: enter that day's
// ladder event (the load-up path via DR.Ladder.enter), go to each call by the clock (DR.Ladder.nextCall),
// check missed calls now and then, race (DR.Ladder.after); King nights on their Saturdays; a no-prep
// callout a night. Invariants: once a week, no run outliving its day, late entries locked, money, points.
const { chromium } = require('playwright');
const SEED = +(process.argv[2] || 1);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 700 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n'))); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const r = await p.evaluate((SEED) => {
    const G = DR.Game, L = DR.Ladder, KL = DR.KingLadders, log = [], bad = [];
    let seed = SEED * 7919 + 3; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tips = { done: true };
    DR.SCHED_OFF = false; G.state.money = 50000;
    const c = () => G.careerState();
    const SLOTS = ['fri', 'sat', 'satn', 'sun'];
    let days = 0, entered = 0, races = 0, missed = 0, weekLocks = 0, lateLocks = 0, kingN = 0, npCalls = 0;
    function inv(where) {
      const x = c(), m = G.state.money;
      if (!isFinite(m)) bad.push(where + ': money ' + m);
      if (x.run && x.run.until && G.now() > x.run.until + 0.01 && L.run()) bad.push(where + ': run outlived its day ' + x.run.id);
      Object.keys(x.pts || {}).forEach(si => { if (!isFinite(x.pts[si].me)) bad.push(where + ': pts'); });
    }
    // play the day's run by the clock
    function dayRun(ev) {
      let run = L.runFor(ev), n = 0;
      while (run && n++ < 30) {
        const nc = L.nextCall(ev, run);
        if (nc) {
          // now and then show up late (a missed call), else be on time
          const late = rnd() < 0.08;
          const target = late ? nc.close + 0.1 : nc.t + 0.02;
          if (target > G.now()) G.advance(target - G.now());
          const m = L.checkCall(ev); if (m) { missed++; log.push('MISS ' + ev.id + ': ' + m.slice(0, 80)); }
          run = L.runFor(ev); if (!run || run.phase === 'done' || run.phase === 'broke') break;
        }
        const cfg = L.cfg(ev, run), u = rnd();
        const res = { win: u < 0.6, red: u > 0.97, et: 11 + rnd() * 2, pass: { et: 12, sixty: 1.8, spin: 0.1, shake: 0, heat: 0.4, red: false, margin: 0.05 } };
        if (rnd() < 0.03) { res.broke = true; res.dmg = { axle: true }; }
        const out = L.after(cfg, res); races++; G.advance(0.1); inv('after ' + ev.id);
        if (out.choice) { out.choice[0].go(); break; }
        if (out.done) break;
        run = L.runFor(ev);
      }
      const left = L.runFor(ev); if (left && left.phase === 'broke') { L.brokeChoices(ev)[1].go(); }
      if (L.runFor(ev)) L.withdraw(ev);
      if (G.car().damage) G.car().damage = null;
    }
    for (let week = 0; week < 8; week++) {
      for (const slot of SLOTS) {
        const w = G.slotWindow(slot); if (!w) { bad.push('no window ' + slot); continue; }
        if (w.start > G.now()) G.advance(w.start - G.now() + 0.05);
        days++;
        const si = c().stage, evs = DR.raceDayEvents(si, slot).filter(ev => !G.eventLock(ev));
        if (evs.length) {
          const ev = evs[Math.floor(rnd() * evs.length)];
          G.state.money += 1000;
          const why = L.enter(ev);
          if (why) bad.push('enter ' + ev.id + ': ' + why);
          else {
            entered++;
            if (!G.eventLock(ev) && !L.runFor(ev)) bad.push('no week lock after entering ' + ev.id);
            dayRun(ev);
            const again = G.eventLock(ev); if (/this week/.test(again)) weekLocks++; else bad.push('re-enter same week allowed? ' + ev.id + ': ' + again);
          }
        }
        // a late entry after the first call closes is refused
        const ev2 = DR.raceDayEvents(si, slot).filter(e => !G.eventLock(e, { anyWeek: true }) && !G.enteredThisWeek(e))[0];
        if (ev2) { const nc0 = DR.DAYPLAN[ev2.type]; const tLate = w.start - nc0.gates + (nc0.qual && nc0.qual.length ? nc0.qual[0] : nc0.rounds ? nc0.rounds[0] : nc0.first) + nc0.call + 0.2; if (tLate > G.now() && tLate < w.end) { G.advance(tLate - G.now()); const lk = G.eventLock(ev2); if (/Entries closed/.test(lk)) lateLocks++; else bad.push('late entry not locked ' + ev2.id + ': ' + lk + ' now ' + G.now() + ' tLate ' + tLate); } }
        // a no-prep list callout on no-prep nights
        if (slot === 'satn' && G.themeDone('noprep') >= KL.NP_OPEN) {
          const s = c().npl || {}, me = (s.order || []).indexOf('me') + 1 || null, target = me ? me - 1 : 10;
          const nev = target >= 1 ? KL.npEvent(target) : null;
          if (nev) {
            const lk = G.eventLock(nev);
            if (!lk) { const cfg = DR.Race.eventCfg(nev, 0), win = rnd() < 0.6; if (win) G.winEvent(nev); G.afterRun(cfg, { win: win, red: false, final: win, testDrive: false, sim: { et: 7 } }); npCalls++;
              const lk2 = G.eventLock(KL.npEvent((((c().npl.order || []).indexOf('me') + 1) || 11) - 1) || nev); if (!/One callout a night/.test(lk2)) bad.push('second callout allowed: ' + lk2); }
            else if (!/One callout|no-prep nights/.test(lk)) log.push('np lock: ' + lk);
          }
        }
        inv('slot ' + slot);
      }
      // King night (2nd and 4th Saturday): the ladder, when the class's sections are done
      const kw = G.slotWindow('king');
      if (kw && kw.start < G.now() + 24 * 7) {
        const si = c().stage;
        if (G.curSec(si) >= DR.SECTIONS) {
          if (kw.start > G.now()) G.advance(kw.start - G.now() + 0.05);
          let k = 0;
          while (k++ < 8) {
            const pos = G.ladderPos(si), ev = pos < 5 ? DR.STAGES[si].ladder[pos] : DR.STAGES[si].boss, lk = G.eventLock(ev);
            if (lk) { log.push('king night lock: ' + lk); break; }
            const win = rnd() < 0.55; kingN++;
            if (!win) { G.kingNightLost(si); const lk2 = G.eventLock(ev); if (!/lost on this King night/i.test(lk2)) bad.push('king night not locked after a loss: ' + lk2); break; }
            G.winEvent(ev);
          }
        }
      }
      // the sponsor, when one's needed
      const si = c().stage; if (!c().sponsor[si]) { const o = (G.sponsorOffers(si) || []).filter(o => !o.prod && !o.contract.stars)[0]; if (o) G.signSponsor(si, o); }
      log.push('week ' + week + ' ' + DR.Cal.fmt(G.now()) + ' stage ' + c().stage + ' sec ' + G.curSec(c().stage) + ' wins ' + G.stageWins(c().stage) + ' money ' + G.state.money);
    }
    return { days, entered, races, missed, weekLocks, lateLocks, kingN, npCalls, log: log.slice(-24), bad: bad.slice(0, 30), nbad: bad.length };
  }, SEED);
  console.log(JSON.stringify(r, null, 1));
  console.log(errs.length ? errs.slice(0, 20).join('\n') : 'no errors');
  await b.close();
})();
