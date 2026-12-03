// The fixes batch (Dec 3): Style > Wheels' "Go to Wheels & Tires" lands on the wheels (it landed on the last part
// used); AWD tire wear (the front tires wear by the weight on them, both axles show and get fresh tires, the grip
// counts them, the tuner's "tires first" too; RWD unchanged); the two big turbos for 3.0-3.9 L sixes (listed
// for them, near 3,000 hp built; shop only, the power packages keep their picks).
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  // ---- Style > Wheels after the parts list was opened on another part
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true }; G.state.tutorial = 'done'; G.state.money = 50000; DR.SCHED_OFF = true; G.save(); DR.UI.show(DR.UI.Parts, 'intake'); });
  await p.waitForTimeout(400);
  await p.evaluate(() => DR.UI.show(DR.UI.Body)); await p.waitForTimeout(400);
  await p.evaluate(() => { const it = [...document.querySelectorAll('.srail-i')].filter(x => /Wheels|Rims/i.test(x.textContent))[0]; if (it) it.click(); }); await p.waitForTimeout(400);
  await p.evaluate(() => { const b = [...document.querySelectorAll('.btn')].filter(x => /Go to Wheels/i.test(x.textContent))[0]; if (b) b.click(); else document.title = 'NO BUTTON'; });
  await p.waitForTimeout(500);
  const slot = await p.evaluate(() => ({ slot: DR.UI.partsSlot(), title: (document.querySelector('.screen h2') || {}).innerText, nob: document.title === 'NO BUTTON' }));
  console.log('WHEELS', JSON.stringify(slot));
  if (slot.nob || !/wheels/.test(slot.slot)) bad.push('style > wheels ' + JSON.stringify(slot));
  // ---- AWD tire wear: a GT-R's passes wear both axles; a RWD car's fronts stay new
  const awd = await p.evaluate(() => {
    const G = DR.Game, out = {};
    function pass(carId) {
      const inst = { uid: 777, carId: carId, engine: DR.CARS[carId].engine, parts: {}, tune: {}, wear: {} };
      const S = G.spec(inst), sim = { tireE: 2.0e6, clutchE: 0 };
      G.addWear(inst, S, sim); G.addWear(inst, S, sim);
      const S2 = G.spec(inst);
      return { drive: S.drive, f: S.f.toFixed(2), rear: inst.wear.rtires ? inst.wear.rtires.w.toFixed(3) : '-', front: inst.wear.ftires ? inst.wear.ftires.w.toFixed(3) : '-', list: G.wearList(inst).map(x => G.wearName(x.cat, inst) + ' ' + x.price).join(', '), wearK: S2.wearK.toFixed(3) };
    }
    const awdCar = Object.keys(DR.CARS).filter(id => DR.CARS[id].drive === 'AWD' || /AWD/.test(DR.CARS[id].layout || ''))[0] || 'gtr';
    out.awd = pass(awdCar); out.awdCar = awdCar; out.rwd = pass('mira');
    // the tuner's "tires first" counts both axles on AWD
    const ti = { uid: 779, carId: awdCar, engine: DR.CARS[awdCar].engine, parts: {}, tune: {}, wear: { rtires: { w: 0.1, n: 5 }, ftires: { w: 0.4, n: 5 } } };
    out.tuner = { w: DR.Tuner ? DR.Tuner.tireWear(ti) : 'no tuner', cats: DR.Tuner ? DR.Tuner.tireCats(ti).join(',') : '', rwdCats: DR.Tuner ? DR.Tuner.tireCats({ uid: 780, carId: 'mira', engine: DR.CARS.mira.engine, parts: {}, tune: {} }).join(',') : '' };
    // fresh tires on both axles of the AWD car
    const inst = { uid: 778, carId: awdCar, engine: DR.CARS[awdCar].engine, parts: {}, tune: {}, wear: { rtires: { w: 0.6, n: 20 }, ftires: { w: 0.55, n: 20 } } };
    G.state.cars.push(inst); const m0 = G.state.money;
    out.serviced = G.service(inst, ['rtires', 'ftires']); out.cost = m0 - G.state.money; out.after = JSON.stringify(inst.wear);
    return out;
  });
  console.log('AWD', JSON.stringify(awd, null, 1));
  if (awd.awd.drive !== 'AWD' || awd.awd.front === '-' || !(+awd.awd.front > 0) || !/Front tires/.test(awd.awd.list) || !/Rear tires/.test(awd.awd.list)) bad.push('awd wear ' + JSON.stringify(awd.awd));
  if (awd.rwd.front !== '-' || /Front tires/.test(awd.rwd.list) || !/Drive tires/.test(awd.rwd.list)) bad.push('rwd unchanged ' + JSON.stringify(awd.rwd));
  if (!awd.serviced || awd.after !== '{}' || !(awd.cost > 0)) bad.push('awd service ' + JSON.stringify({ s: awd.serviced, a: awd.after, c: awd.cost }));
  if (awd.tuner.w !== 0.4 || awd.tuner.cats !== 'rtires,ftires' || awd.tuner.rwdCats !== 'rtires') bad.push('tuner tires ' + JSON.stringify(awd.tuner));
  // ---- the big turbos: listed for a 2JZ and a VR38, not a small four; close to the records built
  const tb = await p.evaluate(() => {
    const G = DR.Game, out = {};
    const has = (car, eng) => { const inst = { uid: 1, carId: car, engine: eng, parts: {}, tune: {} }; const ids = DR.partOptions('fi', inst).map(o => o.id); return ['t_102', 't_twin88'].map(id => ids.indexOf(id) >= 0 ? 'y' : 'n').join(''); };
    out.list = { jz: has('supra', 'i6_30tt'), vr: has('gtr', 'v6_38tt'), four: has('mira', DR.CARS.mira.engine) };
    const SKIP = ['fi', 'nitrous', 'nosctrl', 'nosheat', 'nosbottle', 'weight', 'ballast', 'safety', 'hitch', 'layout', 'aero', 'wheeliebar', 'tubs', 'fwells', 'carb', 'launch', 'battery'];
    function built(car, eng, fi, bst) {
      const inst = { uid: 9999, carId: car, engine: eng, parts: {}, tune: {} };
      for (let k = 0; k < 2; k++) Object.keys(DR.PART_CATS).forEach(cat => { if (SKIP.indexOf(cat) >= 0 || !DR.partApplies(cat, inst)) return; const o = DR.partOptions(cat, inst).filter(x => x.price); if (!o.length) return; o.sort((a, c) => (c.lvl || 0) - (a.lvl || 0) || c.price - a.price); inst.parts[cat] = o[0].id; });
      const m = DR.partOptions('fueltype', inst).filter(o => /meth/i.test(o.name))[0]; if (m) inst.parts.fueltype = m.id;
      inst.parts.fi = fi; inst.tune = { boost: bst };
      return Math.round(DR.buildSpec(inst).peakHp);
    }
    // shop only: the power packages keep their picks (the 9498 on a big V engine)
    out.pkg = ['promod|v8_86b', 'camaro|v12_65', 'camaro|v10_84'].map(k => { const [c, e] = k.split('|'); const pl = DR.packagePlan({ uid: 5, carId: c, engine: e, parts: {}, tune: {} }, ['power'], 3, true); return (pl.steps || pl).filter(s => s.cat === 'fi').map(s => s.id).join(','); });
    out.hp = { jz102: built('supra', 'i6_30tt', 't_102', 80), jzTwin76: built('supra', 'i6_30tt', 't_twin76', 60), vrTwin88: built('gtr', 'v6_38tt', 't_twin88', 70), vrTwin76: built('gtr', 'v6_38tt', 't_twin76', 60) };
    return out;
  });
  console.log('TURBOS', JSON.stringify(tb));
  if (tb.pkg.some(x => x !== 't_9498')) bad.push('packages ' + JSON.stringify(tb.pkg));
  if (tb.list.jz !== 'yy' || tb.list.vr !== 'yy' || tb.list.four !== 'nn') bad.push('turbo listing ' + JSON.stringify(tb.list));
  if (!(tb.hp.jz102 >= 2900 && tb.hp.jz102 > tb.hp.jzTwin76 + 400) || !(tb.hp.vrTwin88 >= 2750 && tb.hp.vrTwin88 > tb.hp.vrTwin76 + 250)) bad.push('turbo power ' + JSON.stringify(tb.hp));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
