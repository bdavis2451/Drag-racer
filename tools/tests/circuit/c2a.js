// circuit C2: spec references, the spec check, rentals and damage, licenses and the school, the section rule
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const G = DR.Game, T = DR.Team, CL = DR.CL, o = {}, bad = [];
    localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true };
    DR.SCHED_OFF = true; G.state.money = 500000;
    // the reference builds
    o.refs = DR.CSTAGES.map((cs, si) => {
      const ref = CL.refInst(si), S = DR.buildSpec(ref);
      const iss = CL.specIssue(ref, si); if (iss) bad.push('ref ' + si + ' ' + iss);
      if (S.noRun || S.noRunFit) bad.push('ref run ' + si + ' ' + DR.noRunText(S));
      return cs.cls.name + ': ' + CL.specOf(si).series + ' ' + ref.carId + ' ' + S.peakHp.toFixed(0) + ' hp ' + (S.m * 2.2046).toFixed(0) + ' lb ' + S.tireId + ' ideal ' + CL.refIdeal(si).toFixed(2) + ' rent ' + (sp => sp.length ? CL.rentPrice(sp[0]) + '-' + CL.rentPrice(sp[sp.length - 1]) : 'no spec events (Club)')(cs.events.filter(e => e.theme === 'spec')) + ' ' + JSON.stringify(ref.parts);
    });
    // a stock Miata and a half-built one
    const s = T.state(), d = s.drivers[0], mira = G.car();
    o.stockCheck = CL.specCheck(mira, 0);
    const m2 = G.newInst('mira'); Object.assign(m2.parts, { springs: 'sp2', rtires: 'tr_205', ftires: 'tr_205', wheels: 'forged17x8', chassis: 'cg3', exhaust: 'e2' });
    o.halfCheck = CL.specCheck(m2, 0);
    const m3 = G.newInst('mira'); Object.assign(m3.parts, CL.SPECS[0].ref, { weight: 'w1', ballast: undefined }); delete m3.parts.ballast; G.state.cars.push(m3);
    o.lightCheck = CL.specCheck(m3, 0);
    const mOk = G.newInst('mira'); Object.assign(mOk.parts, CL.SPECS[0].ref); G.state.cars.push(mOk);
    o.okCheck = CL.specCheck(mOk, 0);
    o.wrongCar = CL.specIssue(G.newInst('hachi'), 0);
    // licenses
    o.danny = [CL.lic(d), CL.licOk(d, 0), CL.licOk(d, 1), CL.licWhy(d, 1)];
    o.board = s.board.map(x => x.name + ' avg ' + T.avg(x).toFixed(0) + ' -> ' + CL.licFor(x));
    // hire a rookie: needs the school
    const ri = s.board.findIndex(x => CL.licFor(x) === 'none'); T.hire(ri); const rook = s.drivers[s.drivers.length - 1];
    o.rookie = [rook.name, CL.lic(rook), CL.licWhy(rook, 0)];
    // (Build 2: spec events from Touring; Club's first section is Hot Lap, Sprint, Night, Feature)
    const ev0 = DR.CSTAGES[0].events, sprint0 = ev0.find(e => e.theme === 'sprint'), spec0 = CL.ev('C1.0P');
    if (ev0.some(e => e.theme === 'spec')) bad.push('spec events in Club');
    o.rookieEnter = T.enter(sprint0.cls, mira.uid, rook.id, sprint0.track, { ev: sprint0 }).msg;
    o.school = [CL.bookSchool(rook.id), CL.lic(rook), CL.bookSchool(rook.id)];
    // rent a Spec E46 (Touring open; a licensed driver)
    CL.state().cls = 1;
    const li = s.board.findIndex(x => CL.licFor(x) === 'full'); if (li >= 0) T.hire(li); else { T.hire(0); }
    const lic = s.drivers[s.drivers.length - 1]; lic.lic = 'full';
    o.permitInTouring = T.enter(spec0.cls, null, d.id, spec0.track, { ev: spec0, rent: true }).msg;
    const m0 = G.state.money;
    const res = T.enter(spec0.cls, null, lic.id, spec0.track, { ev: spec0, rent: true });
    o.rentEnter = res.msg || ('ok ' + res.race.field.length + ' cars, cost ' + (m0 - G.state.money) + ' (entry ' + spec0.fee + ' wage ' + T.wageFor(lic, T.classById(spec0.cls), spec0.track, spec0) + ' rent ' + CL.rentPrice(spec0) + '), rent ' + JSON.stringify(res.race.rent) + ' car ' + res.race.car + ' you err ' + res.race.field.filter(e => e.you)[0].err + ' field cars ' + res.race.field.map(e => e.car).join(','));
    o.field = res.race && res.race.field.map(e => (e.you ? '*' : '') + e.name + ' ' + e.cum[e.cum.length - 1].toFixed(1));
    // force damage and finish
    if (res.race) { res.race.rent.dmg = 2; res.race.anc = { c: res.race.end + 1, t: Date.now() }; const m1 = G.state.money; const msgs = T.tick(); o.rentFinish = msgs.map(m => m.text); o.rentMoney = G.state.money - m1; o.licW = JSON.stringify(d.licW) + ' ' + d.lic; }
    // own legal M3 in the spec race (Touring: capped as it races)
    const m3own = G.newInst('m3'); Object.assign(m3own.parts, CL.SPECS[1].ref); G.state.cars.push(m3own);
    const res2 = T.enter(spec0.cls, m3own.uid, lic.id, spec0.track, { ev: spec0 });
    o.ownEnter = res2.msg || 'ok car ' + res2.race.car;
    if (res2.race) { s.races = s.races.filter(x => x !== res2.race); }
    o.ownBad = T.enter(spec0.cls, mira.uid, lic.id, spec0.track, { ev: spec0 }).msg;
    o.m3 = [DR.buildSpec(m3own).peakHp.toFixed(0), DR.buildSpec(CL.specRaceCar(m3own, 1)).peakHp.toFixed(0), CL.specIssue(m3own, 1) || 'legal', m3own.tune.capHp === undefined];
    // the license credit: three weekends on the permit
    G.cupFinish(sprint0.id, 3, { drv: d.id }); G.cupFinish(sprint0.id, 4, { drv: d.id });
    o.lic3 = [d.lic, JSON.stringify(d.licW)];
    // the section rule: 3 of 4
    const cl = G.careerState().cl; cl.won = {}; cl.open = {};
    o.need = CL.need(); G.cupFinish(ev0[0].id, 1); G.cupFinish(ev0[1].id, 1); o.sec1 = G.csec(0); G.cupFinish(ev0[2].id, 1); o.sec2 = [G.csec(0), G.cladderLine(0)];
    o.lockNext = G.cupLock(ev0[5]) || 'open';
    // the calendar on: booking the school, busy on the weekend, the permit after
    // (the licensed driver hired for Touring leaves: three circuit drivers at most)
    T.release(lic.id);
    DR.SCHED_OFF = false;
    const rook2i = s.board.findIndex(x => CL.licFor(x) === 'none'); if (rook2i >= 0) { T.hire(rook2i); const r2 = s.drivers[s.drivers.length - 1];
      o.book = CL.bookSchool(r2.id); o.schoolWin = JSON.stringify(r2.school) + ' now ' + G.now().toFixed(1) + ' text ' + CL.schoolText(r2);
      o.busyBefore = T.driverBusy(r2.id);
      G.now = (function (t) { return function () { return t; }; })(r2.school.start + 1); o.busyDuring = T.driverBusy(r2.id);
      G.now = (function (t) { return function () { return t; }; })(r2.school.end + 1); const ms = T.tick(); o.after = [T.driverBusy(r2.id), r2.lic, !!r2.school, ms.map(m => m.text)];
    }
    o.bad = bad;
    return o;
  });
  console.log(JSON.stringify(r, null, 1));
  console.log(errs.length ? errs.join('\n') : 'no errors');
  await b.close();
})();
