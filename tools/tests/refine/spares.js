// Spare tires at the pit (owner, Dec 4): a front-drive car's spare set is its front (drive) pair and swaps the
// fronts; an AWD car's spare set is all four (both axles' tires on their wheels, priced, packed and weighed as
// four) and the swap puts both axles' tires and wear on (an hour, not half); an old pair on an AWD car still swaps
// the drive pair only; a rear-drive car as before. The set's checks look at the right axle, and a set too wide
// for the wells is refused like one too tall (Dec 6).
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const run = (car, opts) => p.evaluate(([car, opts]) => {
    const G = DR.Game, P = DR.Pit, L = DR.Ladder; localStorage.clear(); G.state = G.defaults(); G.newGame(car); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.careerState().stage = 2;
    DR.SCHED_OFF = true; G.state.money = 100000;
    const inst = G.car(), o = { car, drive: DR.driveOf(inst), driveAxle: DR.axleOf(inst, 'rtires') };
    ['tools:1', 'trailer:t48e'].forEach(x => { const a = x.split(':'); const w = P.buy(a[0], a[1] ? (isNaN(+a[1]) ? a[1] : +a[1]) : undefined); if (w) throw new Error(x + ' ' + w); });
    const price = P.setPrice(inst), m0 = G.state.money;
    if (opts.oldPair) P.state().sets.push({ uid: G.state.uid++, car: inst.carId, tire: DR.partId('rtires', inst), wheel: DR.partId('wheels', inst), wear: 0, n: 0, price: 500 });
    else { const w = P.buy('set'); if (w) throw new Error('set ' + w); }
    const z = P.state().sets[0];
    o.price = price; o.paid = m0 - G.state.money; o.four = !!z.ftire; o.name = P.setName(inst, z); o.dims = P.setDims(inst, z); o.pairDims = P.setDims(inst, { tire: z.tire, wheel: z.wheel });
    inst.parts.hitch = 'hc2';
    inst.wear = { rtires: { w: 0.4, n: 30 }, ftires: { w: 0.3, n: 30 } };
    const ev = DR.STAGES[2].events[0], ways = P.ways(inst), w = ways.filter(x => x.trailer)[0];
    const pick = P.autoLoad(inst, w);
    o.packed = Object.keys(pick).filter(k => pick[k] && /^set/.test(k)).length;
    const why = L.enter(ev, { way: w, pick: pick, noMech: true });
    if (why) return { err: 'enter ' + why };
    const rn = L.runFor(ev), j = P.jobs(ev, rn, inst).filter(x => /^set/.test(x.id))[0];
    if (!j) return Object.assign(o, { err: 'no swap job' });
    o.label = j.label; o.hours = +j.hours.toFixed(2); o.why = j.why;
    o.msg = j.go();
    o.after = { r: inst.wear.rtires ? inst.wear.rtires.w : 0, f: inst.wear.ftires ? inst.wear.ftires.w : 0 };
    o.setAfter = { wear: z.wear, fwear: z.fwear == null ? null : z.fwear };
    return o;
  }, [car, opts || {}]);
  const res = {};
  for (const [k, car, opts] of [['fwd', 'kaze'], ['rwd', 'fox'], ['awd', 'sti'], ['awdOld', 'sti', { oldPair: true }]]) {
    const o = await run(car, opts); res[k] = o;
    console.log(k.toUpperCase(), JSON.stringify(o));
  }
  // front-drive: the drive pair is the front pair; it comes off fresh, the worn fronts go on the trailer
  const f = res.fwd;
  if (f.err || f.driveAxle !== 'front' || f.four || f.after.r !== 0 || Math.abs(f.after.f - 0.3) > 1e-9 || Math.abs(f.setAfter.wear - 0.4) > 1e-9) bad.push('fwd ' + JSON.stringify(f));
  // rear-drive: as before
  const r = res.rwd;
  if (r.err || r.four || r.after.r !== 0 || Math.abs(r.setAfter.wear - 0.4) > 1e-9 || r.hours !== res.fwd.hours) bad.push('rwd ' + JSON.stringify(r));
  // AWD: a set of four, both axles, priced and packed as four, an hour
  const a = res.awd;
  if (a.err || !a.four || a.after.r !== 0 || a.after.f !== 0 || Math.abs(a.setAfter.wear - 0.4) > 1e-9 || Math.abs(a.setAfter.fwear - 0.3) > 1e-9) bad.push('awd swap ' + JSON.stringify(a));
  if (!(a.dims.lb > a.pairDims.lb * 1.8) || !(a.dims.room > a.pairDims.room * 1.8) || !(a.hours > r.hours * 1.8) || a.paid !== a.price || !/four/i.test(a.name + a.label)) bad.push('awd four ' + JSON.stringify(a));
  // an old pair on an AWD car: the drive pair only, said so
  const ao = res.awdOld;
  if (ao.err || ao.four || ao.after.r !== 0 || Math.abs(ao.after.f - 0.3) > 1e-9 || !/rear|pair/i.test(ao.label)) bad.push('awd old pair ' + JSON.stringify(ao));
  // every AWD car: a fresh set of four fits it (the factory front tire and wheel, staggered or not)
  const all = await p.evaluate(() => {
    const G = DR.Game, P = DR.Pit; return Object.keys(DR.CARS).filter(c => DR.CARS[c].drive === 'AWD' && DR.CAR_WT[c]).map(c => {
      localStorage.clear(); G.state = G.defaults(); G.newGame(c); G.state.money = 1e6; const inst = G.car(); const w = P.buy('set'); const z = P.state().sets[0];
      return c + ':' + (w || (z.ftire ? 'four' : 'PAIR')) + (z && P.setFits(inst, z) ? ' NOFIT ' + P.setFits(inst, z) : '') + ' ' + (z ? P.setName(inst, z) : '');
    });
  });
  console.log('AWD CARS', JSON.stringify(all));
  if (all.some(x => /NOFIT|PAIR|^[^:]+:(?!four)/.test(x))) bad.push('awd cars ' + all.filter(x => /NOFIT|PAIR/.test(x)).join(' | '));
  // a set too wide for the wells is refused (owner, Dec 6), as one too tall is; with tubs it fits
  const wide = await p.evaluate(() => {
    const G = DR.Game, P = DR.Pit; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); const inst = G.car();
    const room = DR.wellLimit(inst, 'rear');
    const t = DR.partOptions('rtires', inst).map(o => ({ o, t: DR.tireSpec(inst, 'rtires', o.id) })).filter(x => x.o.price && x.t.sec > room + 0.1 && !DR.heightIssue(inst, 'rear', x.t))[0];
    if (!t) return { err: 'no wide tire' };
    const w = DR.partOptions('wheels', inst).filter(o => o.price && DR.tireFits(t.t, DR.wheelSpec(inst, 'wheels', o.id)) && DR.wheelSpec(inst, 'wheels', o.id).d >= DR.minWheel(inst, 'rear'))[0];
    if (!w) return { err: 'no wheel for ' + t.t.name };
    const set = { tire: t.o.id, wheel: w.id, car: inst.carId }, why = P.setFits(inst, set);
    inst.parts.tubs = 'tub2'; const withTubs = P.setFits(inst, set);
    return { tire: t.t.name, sec: t.t.sec, room, why, withTubs };
  });
  console.log('WIDE', JSON.stringify(wide));
  if (wide.err || !/too wide/.test(wide.why) || wide.withTubs) bad.push('width ' + JSON.stringify(wide));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
