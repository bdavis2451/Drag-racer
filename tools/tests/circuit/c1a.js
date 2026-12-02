// circuit ladder C1: data, locks, entering, finishing, sections, the Championship, old saves
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const G = DR.Game, T = DR.Team, CL = DR.CL, o = {}, bad = [];
    localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true };
    DR.SCHED_OFF = true; G.state.money = 100000;
    // data
    o.classes = T.CCLASSES.map(k => k.name + ' ' + k.series + ' floor ' + k.floor);
    DR.CSTAGES.forEach((cs, si) => {
      if (cs.events.length !== CL.secCount(si) * 4) bad.push('events ' + si);
      cs.all.forEach(ev => { if (CL.ev(ev.id) !== ev) bad.push('byid ' + ev.id); if (!DR.TRACKS[ev.track]) bad.push('track ' + ev.id); if (!(ev.cash > 0 && ev.fee > 0 && ev.laps >= (ev.theme === 'hot' || T.RACE_LAPS[ev.track] === 1 ? 1 : 2))) bad.push('money ' + ev.id); });
      const names = {};
      CL.ROSTER[si].forEach((R, r) => { if (!DR.CARS[R.car]) bad.push('car ' + R.car); for (let s = 0; s <= 5; s++) { const e = CL.regEntry(si, r, s); if (T.CCLASSES[si].floor && e.pace < T.CCLASSES[si].floor) bad.push('pace ' + si + r); } names[R.name] = 1; });
      if (Object.keys(names).length !== 12) bad.push('names ' + si);
    });
    o.c0 = DR.CSTAGES[0].all.filter(e => e.sec < 1 || e.champ).map(e => [e.id, e.name, e.track, e.laps, e.cash, e.fee, CL.slotFor(e)].join(' | '));
    o.money = DR.CSTAGES.map(cs => cs.cls.name + ': win ' + cs.events[0].cash + '-' + cs.events[cs.events.length - 1].cash + ' champ ' + cs.champ.cash + ' entry ' + cs.events[0].fee + '-' + cs.champ.fee + ' P2-5 ' + [2, 3, 4, 5].map(p => CL.purse(cs.events[0], p)).join('/'));
    o.packs = DR.CSTAGES.map((cs, si) => cs.packs.map(pk => pk.join(',')).join(' ; ') + ' || champ ' + cs.champ.unlocks.join(','));
    o.where = { m3: G.carUnlockWhere('m3'), s2k: G.carUnlockWhere('s2k'), p911: G.carUnlockWhere('p911'), gtr: G.carUnlockWhere('gtr'), z06: G.carUnlockWhere('z06'), rx7: G.carUnlockWhere('rx7'), brakes: G.cupUnlockWhere('susp', 2), all3: G.cupUnlockWhere('aero', 3) };
    o.regs0 = CL.ROSTER[0].map((R, r) => R.name + ' (' + R.team + ', ' + R.car + ') q' + R.q + ' off ' + R.off);
    o.field0 = CL.field(DR.CSTAGES[0].events[0]).map(e => e.name + ' ' + e.pace.toFixed(2));
    // locks
    const e0 = DR.CSTAGES[0].events;
    o.locks = e0.slice(0, 8).map(ev => ev.id + ': ' + (G.cupLock(ev) || 'open')).concat([DR.CSTAGES[0].champ.id + ': ' + G.cupLock(DR.CSTAGES[0].champ), DR.CSTAGES[1].events[0].id + ': ' + G.cupLock(DR.CSTAGES[1].events[0])]);
    // enter a sprint with Danny in the car
    const s = T.state(), d = s.drivers[0], inst = G.car();
    o.ideal = T.idealLap(inst);
    o.elig = T.eligible(inst, T.classById('club'), e0[0]);
    const m0 = G.state.money;
    const res = T.enter('club', inst.uid, d.id, 'pixel', { ev: e0[0] });
    o.enter = res.msg || ('race ' + res.race.id + ' field ' + res.race.field.length + ' laps ' + res.race.laps + ' cost ' + (m0 - G.state.money) + ' (fee ' + e0[0].fee + ' + wage ' + d.wage + ')');
    o.lockWhile = G.cupLock(e0[0]);
    o.away = T.awayText(inst.uid);
    const rr = res.race;
    o.order = rr.field.map(e => (e.you ? '*' : '') + e.name + ' g' + e.grid + ' ' + e.cum[e.cum.length - 1].toFixed(1));
    // finish it now
    rr.anc = { c: rr.end + 1, t: Date.now() };
    const msgs = T.tick();
    o.msg = msgs.map(m => m.text + ' prize ' + m.prize);
    o.hist = s.history[0];
    // wins by hand: section 1's Hot Lap and Feature, then its Night race (3 of 4)
    o.cf1 = G.cupFinish(e0[0].id, 1); o.cf1b = G.cupFinish(e0[0].id, 1); o.cf3 = G.cupFinish(e0[3].id, 3);
    o.sec = [G.csec(0), G.csecOpen(0, 1), G.cladderLine(0)];
    o.cf4 = G.cupFinish(e0[3].id, 1);
    o.sec2a = [G.csec(0), G.csecOpen(0, 1)];
    o.cf5 = G.cupFinish(e0[2].id, 1);
    o.sec2 = [G.csec(0), G.csecOpen(0, 1), G.cladderLine(0), JSON.stringify(G.careerState().cl.open)];
    o.cperf = JSON.stringify(G.careerState().cperf);
    // the rest of the sections (3 of 4 each)
    for (let k = 1; k < CL.secCount(0); k++) { G.cupFinish(e0[k * 4].id, 1); G.cupFinish(e0[k * 4 + 1].id, 1); G.cupFinish(e0[k * 4 + 3].id, 1); }
    o.secEnd = [G.csec(0), G.cupLock(DR.CSTAGES[0].champ) || 'open', G.cladderLine(0)];
    o.champ = G.cupFinish(DR.CSTAGES[0].champ.id, 1);
    o.after = [G.cstage(), G.cupWon(0), G.cupLock(DR.CSTAGES[1].events[0]) || 'open', JSON.stringify(G.careerState().cperf), G.careerState().cars.s2k];
    o.cars = ['m3', 's2k'].map(id => id + ' ' + G.carUnlocked(id));
    // a quick car in Club: too quick
    const gtr = G.newInst ? G.newInst('gtr') : null;
    if (gtr) { G.raceReady && G.raceReady(gtr); o.gtrClub = T.eligible(gtr, T.classById('club'), e0[0]); o.gtrUnl = T.eligible(gtr, T.classById('unl'), DR.CSTAGES[5].events[0]); }
    // once a week (calendar on)
    DR.SCHED_OFF = false;
    const ev2 = DR.CSTAGES[1].events[0];
    o.slot = [CL.slotFor(ev2), CL.slotFor(DR.CSTAGES[1].events[3]), CL.slotFor(DR.CSTAGES[1].champ)];
    o.week0 = G.centeredThisWeek(ev2);
    CL.markEntered(ev2);
    o.week1 = [G.centeredThisWeek(ev2), G.cupLock(ev2), G.cupLock(ev2, { anyWeek: true }) || 'open'];
    DR.SCHED_OFF = true;
    // old save: the old career's wins, no ladder state
    const c = G.careerState();
    delete c.cl; c.cwon = { 'c0.0': true, 'c0.1': true, 'c1.1': true, 'c1.4': true }; c.cstage = 2; c.cperf = { engine: 1, power: 1, drive: 1, susp: 1, tires: 1, body: 1 }; c.cars = { hachi: 1 };
    G.syncUnlocks();
    o.old = [G.cstage(), G.cbest(), JSON.stringify(c.cperf), JSON.stringify(c.cars), JSON.stringify(c.cl), G.couchRent ? G.couchRent() : '-'];
    // an old race day still running: finishes as an open race
    G.state.money = 100000;
    const r2 = T.enter('D', inst.uid, d.id, 'pixel', {});
    if (r2.race) { r2.race.ev = 'c0.1'; r2.race.anc = { c: r2.race.end + 1, t: Date.now() }; const m2 = T.tick(); o.oldRace = m2.map(m => m.text + ' prize ' + m.prize); }
    else o.oldRace = r2.msg;
    o.bad = bad;
    return o;
  });
  console.log(JSON.stringify(r, null, 1));
  console.log(errs.length ? errs.join('\n') : 'no errors');
  await b.close();
})();
