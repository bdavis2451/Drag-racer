// Boost creep and wastegate springs (owner, Dec 6: docs/features/boost-creep.md): an external gate's spring is a
// Setup choice (5 / 7 / 10 / 14 / 18 psi), so the boosted Monte runs a clean 7 psi; creep comes from how small the
// turbo is for the engine and grows at a low target (a ported gate halves it, an external one has none); an
// intercooler can't go on a draw-through (refused, sent to the shelf when the kit goes on, and an old save with
// both gets it on the shelf); rivals unchanged. (Dec 8) An external gate on a factory turbo takes a spring; a diesel's doesn't.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const DR_IDX10 = 2;   // 10 psi in DR.WG_SPRINGS (5, 7, 10, 14, 18)
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const r = await p.evaluate(() => {
    const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('monte'); const inst = G.car(), o = {};
    inst.parts.fi = 't_budget'; inst.parts.drawthru = 'dt1';
    const sp = () => { const S = G.spec(inst); return { min: S.boostMin, max: S.maxBoost, set: S.boostSet, creep: S.creep, ext: !!S.wgExt }; };
    // springs: only on an external gate
    o.internal = sp(); inst.parts.wastegate = 'wg1'; o.ext10 = sp();
    inst.tune.wgSpring = DR.WG_SPRINGS.indexOf(7); inst.tune.boost = 7; o.ext7 = sp();
    o.springs = DR.WG_SPRINGS.join(',');
    // (owner's bug, Dec 7) a 14 psi spring on the draw-through (it takes 10 psi): runs as the 10, the springs stop at 10
    inst.tune.wgSpring = DR.WG_SPRINGS.indexOf(14); o.dt14 = sp(); o.dtMaxI = G.spec(inst).wgMaxI; o.dtWhy = G.spec(inst).wgCapWhy; inst.tune.wgSpring = DR.WG_SPRINGS.indexOf(7);
    // creep: internal at a low and a high target, ported, external; a big turbo; a small engine
    const cr = (car, fi, gate, boost) => { G.newGame(car); const c = G.car(); c.parts.fi = fi; if (gate) c.parts.wastegate = gate; if (boost != null) c.tune.boost = boost; return G.spec(c).creep; };
    { G.newGame('fox'); const f = G.car(); f.parts.fi = 't_budget'; f.parts.wastegate = 'wg1'; o.efiMaxI = G.spec(f).wgMaxI; G.newGame('monte'); }
    o.creep = { fox5057at7: cr('fox', 't_budget', null, 7), fox5057at14: cr('fox', 't_budget', 'ws2', 14), fox5057ported10: cr('fox', 't_budget', 'ws3', 10), fox5057int10: cr('fox', 't_budget', 'ws1', 10),
      fox5057ext: cr('fox', 't_budget', 'wg1', 10), fox7685: cr('fox', 't_large', null, 7), kaze5057: cr('kaze', 't_budget', null, 7), pip: cr('pip', 't_budget', null, 7) };
    // the intercooler on a draw-through
    G.newGame('monte'); const m = G.car(); m.parts.fi = 't_budget'; m.parts.wastegate = 'wg1';
    const ic = DR.partOptions('ic', m).filter(x => x.price)[0].id; m.parts.ic = ic;
    G.state.money = 1e5; const kit = G.buyPart('drawthru', 'dt1'); const res = G.installPart(m, kit.uid);
    o.ic = { msg: res.msg, onCar: m.parts.ic || null, onShelf: G.state.inv.some(x => x.cat === 'ic' && x.id === ic) };
    const icItem = G.state.inv.find(x => x.cat === 'ic' && x.id === ic); o.ic.refit = G.partFitIssue(icItem, m);
    // an old save with both
    m.parts.ic = ic; G.state.inv = G.state.inv.filter(x => x !== icItem); delete G.state.dtIcV1; G.save(); G.load(); const m2 = G.car();
    o.old = { onCar: m2.parts.ic || null, onShelf: G.state.inv.some(x => x.cat === 'ic' && x.id === ic), flag: !!G.state.dtIcV1 };
    return o;
  });
  console.log(JSON.stringify(r, null, 1));
  if (r.internal.ext || !r.ext10.ext || r.ext10.min !== 10) bad.push('spring choice shows ' + JSON.stringify([r.internal, r.ext10]));
  if (r.ext7.min !== 7 || r.ext7.set !== 7 || r.ext7.creep !== 0 || r.ext7.max !== 10) bad.push('a clean 7 psi ' + JSON.stringify(r.ext7));
  if (r.dt14.min !== 10 || r.dt14.max !== 10 || r.dtMaxI !== DR_IDX10 || r.dtWhy !== 'the draw-through' || r.efiMaxI !== 4) bad.push('springs past the draw-through ' + JSON.stringify([r.dt14, r.dtMaxI, r.dtWhy, r.efiMaxI]));
  const c = r.creep;
  if (!(c.fox5057at7 > c.fox5057at14)) bad.push('a low target creeps more ' + JSON.stringify(c));
  if (!(c.fox5057ported10 > 0 && c.fox5057ported10 <= c.fox5057int10 / 2 + 0.5)) bad.push('ported halves ' + JSON.stringify(c));
  if (c.fox5057ext !== 0) bad.push('external: none ' + c.fox5057ext);
  if (!(c.fox7685 < c.fox5057at7 && c.kaze5057 < c.fox5057at7 && c.pip <= c.kaze5057)) bad.push('turbo size and engine ' + JSON.stringify(c));
  if (r.ic.onCar || !r.ic.onShelf || !/shelf/.test(r.ic.msg) || !/draw-through/.test(r.ic.refit || '')) bad.push('intercooler off with the kit ' + JSON.stringify(r.ic));
  if (r.old.onCar || !r.old.onShelf || !r.old.flag) bad.push('old save with both ' + JSON.stringify(r.old));
  // Setup: the spring's row on an external gate
  await p.evaluate(() => { const G = DR.Game; G.state.tips = { done: true }; G.state.tutorial = 'done'; DR.SCHED_OFF = true; const c = G.car(); c.tune.wgSpring = 1; G.save(); document.querySelectorAll('.modal, .phonenote').forEach(x => x.remove()); DR.UI.show(DR.UI.Tune); });
  await p.waitForTimeout(400);
  const row = await p.evaluate(() => { const r = [...document.querySelectorAll('.tune-row')].find(x => /Wastegate Spring/.test(x.innerText)); return r ? r.innerText.replace(/\s+/g, ' ') : null; });
  console.log('ROW', row);
  if (!row || !/7 psi/.test(row)) bad.push('the spring row ' + row);
  // (owner's bug, Dec 8) an external gate on a factory turbo (the Evo's) takes
  // a spring too; a diesel's boost ignores the spring, so it isn't offered
  const fac = await p.evaluate(() => {
    const G = DR.Game, one = (car, parts, ws) => { localStorage.clear(); G.newGame(car); const inst = G.car(); Object.assign(inst.parts, parts); inst.tune = inst.tune || {}; if (ws != null) inst.tune.wgSpring = ws; const S = G.spec(inst); return { ext: !!S.wgExt, min: S.boostMin || 0, max: S.maxBoost }; };
    return { evo: one('evo', { wastegate: 'wg1' }), evo14: one('evo', { wastegate: 'wg1' }, 3), evoStock: one('evo', {}), ram: one('diesel', { wastegate: 'wg1' }) };
  });
  console.log('FACTORY TURBO', JSON.stringify(fac));
  if (!fac.evo.ext || fac.evo.min !== 10 || fac.evo14.min !== 14 || fac.evoStock.ext || fac.ram.ext) bad.push('factory turbo gate ' + JSON.stringify(fac));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
