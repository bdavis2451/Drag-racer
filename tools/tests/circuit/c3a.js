// circuit C3: endurance events, a two-driver race with a stop, learning and licenses, 3 of 4, the Circuit King
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const G = DR.Game, T = DR.Team, CL = DR.CL, o = {}, bad = [];
    localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true };
    DR.SCHED_OFF = true; G.state.money = 1e6;
    // (Build 2: none in Club, one in Touring, two from Sport up)
    o.endEvents = DR.CSTAGES.map(cs => { const e = cs.events.filter(x => x.theme === 'endur'); if (!e.length) return cs.cls.name + ' none'; return cs.cls.name + ' ' + e.length + ' (' + e.map(x => x.id).join(',') + ') laps ' + e[0].laps + ' cash ' + e[0].cash + '-' + e[e.length - 1].cash + ' fee ' + e[0].fee + ' range ' + CL.stopRange(e[0].laps).join('-'); });
    o.need = [CL.need(), CL.secRule(), Object.keys(CL.LIVE).join(',')];
    const s = T.state(), d = s.drivers[0], inst = G.car();
    const i2 = s.board.findIndex(x => CL.licFor(x) === 'full'); T.hire(i2); const d2 = s.drivers[1];
    // a mechanic
    const mi = 0; T.hireFrom('mech', mi); const mech = T.mechanic();
    o.mech = mech ? mech.name + ' wr ' + Math.round(mech.wr) + ' save ' + CL.mechSave() + ' wage ' + T.mechWage(mech) : 'none';
    // (Touring's endurance race is in its section 5: the class and its sections open, Danny licensed)
    const ev = DR.CSTAGES[1].events.filter(x => x.theme === 'endur')[0]; CL.state().cls = 1; CL.state().open[1] = 4; d.lic = 'full';
    o.est = CL.stopEst(inst, ev, 8, false);
    const m0 = G.state.money;
    o.noSecond = T.enter(ev.cls, inst.uid, d.id, ev.track, { ev: ev }).msg;
    const res = T.enter(ev.cls, inst.uid, d.id, ev.track, { ev: ev, endur: { drv2: d2.id, stop: 8, tires: false } });
    if (!res.race) { o.enter = res.msg; return o; }
    const rr = res.race, you = rr.field.filter(e => e.you)[0];
    o.enter = 'cost ' + (m0 - G.state.money) + ' (fee ' + ev.fee + ' wages ' + (d.wage + d2.wage) + ' mech ' + (mech ? T.mechWage(mech) : 0) + ') laps ' + rr.laps + ' endur ' + rr.endur + ' drvs ' + JSON.stringify(rr.drvs);
    o.you = 'stop ' + you.stop + ' t ' + you.stopT + ' gal ' + you.gal + ' newT ' + you.newT + ' d2 ' + you.d2;
    o.lapsYou = rr.field.filter(e => e.you)[0].cum.map((c, i, a) => (c - (i ? a[i - 1] : 0)).toFixed(1)).join(' ');
    o.ai = rr.field.filter(e => !e.you).map(e => e.name.split(' ')[0] + '/' + (e.d2 || '?').split(' ')[0] + ' stop ' + e.stop + ' ' + e.stopT + 's ' + (e.newT ? 'T' : '-'));
    o.order = rr.field.map(e => (e.you ? '*' : '') + e.name.split(' ')[0] + ' ' + e.cum[e.cum.length - 1].toFixed(1));
    o.busy = [T.driverBusy(d.id), T.driverBusy(d2.id)];
    const sk0 = [d.brk, d2.brk].map(x => x.toFixed(1));
    rr.anc = { c: rr.end + 1, t: Date.now() }; const msgs = T.tick();
    o.finish = msgs.map(m => m.text); o.learned = [sk0, [d.brk, d2.brk].map(x => x.toFixed(1))]; o.licW = [JSON.stringify(d.licW), d2.lic];
    o.hist = s.history[0].drv;
    // tires on, a later stop
    const res2 = T.enter(ev.cls, inst.uid, d.id, ev.track, { ev: ev, endur: { drv2: d2.id, stop: 99, tires: true } });
    o.clampStop = res2.race ? res2.race.field.filter(e => e.you)[0].stop + ' ' + res2.race.field.filter(e => e.you)[0].stopT : res2.msg;
    if (res2.race) s.races = s.races.filter(x => x !== res2.race);
    // 3 of 4
    const cl = G.careerState().cl; cl.won = {}; cl.open = {};
    const e0 = DR.CSTAGES[0].events; G.cupFinish(e0[0].id, 1); G.cupFinish(e0[1].id, 1); o.sec2of4 = G.csec(0); G.cupFinish(e0[2].id, 1); o.sec3of4 = [G.csec(0), G.cladderLine(0)];
    // the Circuit King
    const K = CL.KING_EV;
    o.kingLock0 = [G.cupLock(K), G.kingLock('circuit'), G.kingWon('circuit')];
    cl.cls = 5; cl.won[DR.CSTAGES[4].champ.id] = true;
    o.kingLock1 = G.cupLock(K) || 'open';
    o.kingEntry = (() => { const k = CL.kingEntry(); return k.name + ' pace ' + k.pace.toFixed(2) + ' hp ' + k.hp.toFixed(0); })();
    // race the King with a quick car and good drivers
    const gtr = G.newInst('p911'); Object.assign(gtr.parts, CL.KING.car.parts); G.state.cars.push(gtr);
    d.lic = 'full'; d.brk = d.cor = d.con = 90; d2.brk = d2.cor = d2.con = 90;
    const rk = T.enter(K.cls, gtr.uid, d.id, K.track, { ev: K, endur: { drv2: d2.id, stop: 15, tires: true } });
    o.kingRace = rk.msg || ('field ' + rk.race.field.length + ' ' + rk.race.field.map(e => (e.you ? '*' : '') + e.name + ' ' + e.cum[e.cum.length - 1].toFixed(1)).join(' | '));
    if (rk.race) { const cars0 = G.state.cars.length, mk = G.state.money; G.cupFinish('CK', 1, rk.race); o.kingWin = [G.kingWon('circuit'), CL.kingBeaten(), G.state.cars.length - cars0, G.state.money - mk, G.cupLock(K)]; s.races = s.races.filter(x => x !== rk.race); }
    o.bad = bad;
    return o;
  });
  console.log(JSON.stringify(r, null, 1));
  console.log(errs.length ? errs.join('\n') : 'no errors');
  await b.close();
})();
