// How the AI launches on the street (owner, Dec 13: docs/features/street-launch.md). On a street or no-prep surface the
// launch is tried on that surface (the revs, then easing into the throttle when the tires light up), checked over the
// race's distance against the strip's launch: no car is slower than before, an upgrade doesn't read slower, the
// prepped strip is untouched. A street race works out its AI launches while it loads; the street start's cars and a
// street event's field are warmed ahead. (DR.STREET_LAUNCH = false gives the old launch, to compare.)
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8200;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const o = await p.evaluate(() => {
    const out = {}, G = DR.Game, conds = { street: DR.conditions('street', true), noprep: DR.conditions('noprep', true) };
    const et = (inst, dist, cond, on) => { DR.STREET_LAUNCH = on; const S = DR.buildSpec(JSON.parse(JSON.stringify(inst))); const r = DR.simulate(S, { dist, grip: 1, cond }).et; DR.STREET_LAUNCH = true; return r; };
    // ---- the starters through their first upgrades, street eighth: each step no slower than the last (a hundredth or two
    // of search jitter allowed), and never slower than the old launch
    out.chains = [];
    G.starters.forEach(cid => {
      const steps = [{}, { airfilter: 'af2', exhaust: 'e1' }, { airfilter: 'af2', exhaust: 'e1', headers: 'h1' }, { airfilter: 'af2', exhaust: 'e1', headers: 'h1', ecu: 'ecu1' }];
      const nw = [], old = [];
      steps.forEach(parts => { const inst = { carId: cid, engine: DR.CARS[cid].engine, parts: Object.assign({}, parts), tune: {} }; if (!DR.partApplies('headers', inst)) delete inst.parts.headers; nw.push(et(inst, DR.EIGHTH, conds.street, true)); old.push(et(inst, DR.EIGHTH, conds.street, false)); });
      let worstStep = 0, worse = 0; for (let i = 1; i < nw.length; i++) worstStep = Math.max(worstStep, nw[i] - nw[i - 1]); nw.forEach((v, i) => { worse = Math.max(worse, v - old[i]); });
      out.chains.push({ cid, nw: nw.map(v => +v.toFixed(3)), old: old.map(v => +v.toFixed(3)), worstStep: +worstStep.toFixed(3), worse: +worse.toFixed(4) });
    });
    // ---- a sample of the roster's builds (every 6th): street and no-prep never slower; the prepped quarter identical
    let n = 0, quick = 0, slower = [], prepMoved = 0, k = 0;
    DR.ROSTER.forEach((R, ci) => R.forEach((x, ri) => (x.b || []).forEach((bb, s) => {
      if ((k++) % 6) return;
      const inst = { ai: true, carId: x.carId, engine: bb.engine, parts: DR.fitTrans({ carId: x.carId, parts: Object.assign({}, bb.parts) }).parts, tune: bb.tune || {} };
      ['street', 'noprep'].forEach(sf => { const a = et(inst, DR.EIGHTH, conds[sf], false), c = et(inst, DR.EIGHTH, conds[sf], true); n++; if (c < a - 0.0005) quick++; if (c > a + 0.0005) slower.push(ci + '.' + ri + '.' + s + ' ' + sf + ' ' + a.toFixed(3) + '->' + c.toFixed(3)); });
      if (Math.abs(et(inst, DR.QUARTER, undefined, false) - et(inst, DR.QUARTER, undefined, true)) > 0.00001) prepMoved++;
    })));
    out.sample = { n, quick, slower, prepMoved };
    // ---- the launch it picks: a big car that used to smoke the tires on the street eases into it
    const big = DR.ROSTER[5][0].b[4], bi = G.oppInst({ carId: DR.ROSTER[5][0].carId, engine: big.engine, parts: big.parts, tune: big.tune || {} }), BS = DR.buildSpec(bi);
    const run = new DR.Sim(BS, { grip: 1, cond: conds.street, dist: DR.EIGHTH, tireT: BS.tire.topt });
    out.bigL = DR.aiLaunch(BS, run); out.prepL = DR.aiLaunch(BS, new DR.Sim(BS, { grip: 1, dist: DR.QUARTER, tireT: BS.tire.topt }));
    // ---- a hired driver on the street finishes (their launch has their own error on top)
    const d = { rt: 70, con: 70, lau: 70 };
    out.hired = DR.Race.trial({ carId: 'camaro6', engine: DR.CARS.camaro6.engine, parts: { airfilter: 'af2' }, tune: {} }, 0.7, { dist: DR.EIGHTH, grip: 0.85 }, conds.street, d);
    // ---- the cost of one search (a big car, first time; informational)
    const t0 = performance.now(); const S2 = DR.buildSpec(bi); DR.aiLaunch(S2, new DR.Sim(S2, { grip: 1, cond: conds.noprep, dist: DR.EIGHTH, tireT: S2.tire.topt })); out.ms = Math.round(performance.now() - t0);
    return out;
  });
  o.chains.forEach(c => { console.log('  ' + c.cid.padEnd(8) + ' street eighth ' + c.nw.join(' / ') + ' (old ' + c.old.join(' / ') + ') worst step +' + c.worstStep + ', worst vs old +' + c.worse); if (c.worstStep > 0.03 || c.worse > 0.0005) bad.push(c.cid + ' chain'); });
  console.log('  sample: ' + o.sample.n + ' street/no-prep runs, ' + o.sample.quick + ' quicker, slower: ' + (o.sample.slower.join(' | ') || 'none') + '; prepped quarter moved: ' + o.sample.prepMoved);
  if (o.sample.slower.length || o.sample.prepMoved || o.sample.quick < o.sample.n * 0.3) bad.push('sample');
  console.log('  a class 6 car: street launch ' + JSON.stringify(o.bigL) + ', strip ' + JSON.stringify(o.prepL)); if (o.prepL.cap !== 1 || !(o.bigL && o.bigL.cap > 0)) bad.push('launch');
  console.log('  hired driver on the street: ' + o.hired); if (!(o.hired > 5 && o.hired < 20)) bad.push('hired');
  console.log('  one search (class 6 car, no-prep): ' + o.ms + ' ms');
  // ---- a street race loads with its rival's launch worked out (not at the tree); the warmers run
  const ui = await p.evaluate(async () => {
    const G = DR.Game, wait = (ms) => new Promise(r => setTimeout(r, ms)), out = {};
    localStorage.clear(); G.state = G.defaults(); G.newGame('camaro6'); G.state.tips = { done: true }; G.state.tutorial = 'done';
    const opp = { name: 'Test', carId: 'fox', engine: DR.CARS.fox.engine, parts: { airfilter: 'af2', exhaust: 'e1' }, tune: {}, skill: 0.8 };
    const t0 = performance.now();
    DR.Race.start({ mode: 'test', dist: DR.EIGHTH, theme: 'street', grip: 0.85, opp: opp });
    out.loadMs = Math.round(performance.now() - t0);
    const S = DR.buildSpec(G.oppInst(opp)); out.keys = Object.keys(S).filter(k => /^_aiL_/.test(k)).length;   // a fresh spec: nothing cached on it
    await wait(300); DR.UI.show(DR.UI.Garage);
    // the street start's warm (a car a tick) and a street event's field
    out.warm = typeof DR.StreetStart.warm === 'function'; DR.StreetStart.warm(); await wait(200);
    const ev = DR.STAGES[0].events.concat(DR.STAGES[0].side || []).find(e => e.ladder && (e.type === 'street' || e.type === 'noprep'));
    out.ev = ev ? ev.type : 'none'; if (ev) { DR.Ladder.warm(ev); await wait(200); }
    return out;
  });
  console.log('  street race load ' + ui.loadMs + ' ms; warmers: ' + JSON.stringify(ui)); if (!ui.warm) bad.push('warm');
  await p.waitForTimeout(1500);
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? 'errors: ' + errs.slice(0, 5).join(' | ') : 'no errors');
  await b.close();
})();
