// The draw-through kit (owner, Dec 6: docs/features/draw-through.md): on a carbureted engine whose carb can't
// take boost, with a turbo or a centrifugal blower, a $400 Sport-level Draw-Through Kit (Fuel & Spark) lets the
// carb you have run up to 10 psi; the intercooler does nothing on it (and the parts list says so); its carb's flow
// caps the power without the boost scaling; it doesn't show for a blow-through carb, a Roots blower, EFI or no
// power adder; without it the messages name the kit; rivals unchanged (their builds don't use it).
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const r = await p.evaluate(() => {
    const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('monte'); const inst = G.car(), o = {};
    o.na = DR.partApplies('drawthru', inst);
    inst.parts.fi = 't_budget'; inst.parts.wastegate = 'wg1';
    o.turbo = DR.partApplies('drawthru', inst);
    const kit = DR.getOption('drawthru', inst, 'dt1'); o.kit = { price: kit.price, lvl: kit.lvl, cat: DR.PART_GROUPS.find(g => g.cats.indexOf('drawthru') >= 0).id };
    let S = G.spec(inst); o.without = { max: S.maxBoost, hp: Math.round(S.peakHp), why: DR.boostWhy(S).join(' '), needs: DR.carbNeeds('turbo') };
    inst.parts.drawthru = 'dt1'; S = G.spec(inst); o.with = { max: S.maxBoost, min: S.boostMin, dt: S.drawThru, hp: Math.round(S.peakHp), icE: S.icE, knock: S.knock };
    // the carb's flow: a small carb caps the power at its unboosted flow
    const cw = S.carbW / DR.HP; o.carbCap = { carbHp: Math.round(cw), peak: Math.round(S.peakHp) };
    const ic = DR.partOptions('ic', inst).filter(x => x.price)[0]; inst.parts.ic = ic.id; S = G.spec(inst);
    o.ic = { icE: S.icE, wasted: S.icWasted, mark: DR.bottlenecks(S).ic || '' }; delete inst.parts.ic;
    inst.parts.carb = 'cbt'; o.blow = { applies: DR.partApplies('drawthru', inst), dt: G.spec(inst).drawThru }; delete inst.parts.carb;
    const cent = DR.partOptions('fi', inst).find(x => DR.FI[x.id] && DR.FI[x.id].type === 'cent' && x.price);
    inst.parts.fi = cent.id; S = G.spec(inst); o.cent = { applies: DR.partApplies('drawthru', inst), dt: S.drawThru, max: S.maxBoost };
    const roots = DR.partOptions('fi', inst).find(x => DR.FI[x.id] && DR.FI[x.id].type === 'roots' && x.price);
    inst.parts.fi = roots.id; o.roots = DR.partApplies('drawthru', inst);
    o.efi = DR.partApplies('drawthru', { uid: 7, carId: 'fox', engine: DR.CARS.fox.engine, parts: { fi: 't_budget' }, tune: {} });
    return o;
  });
  console.log(JSON.stringify(r, null, 1));
  if (r.na || !r.turbo) bad.push('where it shows ' + JSON.stringify([r.na, r.turbo]));
  if (r.kit.price !== 400 || r.kit.lvl !== 2 || r.kit.cat !== 'fuel') bad.push('the kit ' + JSON.stringify(r.kit));
  if (r.without.max !== 0 || !/Draw-Through Kit/.test(r.without.why) || !/Draw-Through Kit/.test(r.without.needs)) bad.push('without the kit ' + JSON.stringify(r.without));
  if (r.with.max !== 10 || !r.with.dt || r.with.icE !== 0 || !(r.with.hp > r.without.hp + 20)) bad.push('with the kit ' + JSON.stringify(r.with));
  if (r.carbCap.peak > r.carbCap.carbHp + 1) bad.push('carb flow ' + JSON.stringify(r.carbCap));
  // the fuel cools the charge (owner, Dec 6): the owner's 305 (10 psi spring, no intercooler) is good to 10 psi on pump gas
  if (!(r.with.knock >= 10)) bad.push('knock at 10 psi ' + r.with.knock);
  if (r.ic.icE !== 0 || !r.ic.wasted || !/draw-through/.test(r.ic.mark)) bad.push('intercooler ' + JSON.stringify(r.ic));
  if (r.blow.applies || r.blow.dt) bad.push('blow-through carb ' + JSON.stringify(r.blow));
  if (!r.cent.applies || !r.cent.dt || r.cent.max > 10) bad.push('centrifugal ' + JSON.stringify(r.cent));
  if (r.roots || r.efi) bad.push('roots / efi ' + JSON.stringify([r.roots, r.efi]));
  // the hot-charge advice on a draw-through: not an intercooler (owner, Dec 6)
  const hot = await p.evaluate(() => { const G = DR.Game, inst = G.car(); inst.parts.fi = 't_budget'; inst.parts.wastegate = 'wg1'; inst.parts.drawthru = 'dt1'; delete inst.parts.carb; return DR.riskOf(G.spec(inst)).notes.filter(n => /Hot intake/.test(n))[0] || ''; });
  console.log('HOT', hot);
  if (hot && (/an intercooler,/.test(hot) || !/can't help on a draw-through/.test(hot))) bad.push('hot charge advice ' + hot);
  // the screens: the kit in Fuel & Spark, the Setup's boost line
  await p.evaluate(() => { const G = DR.Game, inst = G.car(); inst.parts.fi = 't_budget'; delete inst.parts.drawthru; G.state.tips = { done: true }; G.state.tutorial = 'done'; DR.SCHED_OFF = true; G.save(); document.querySelectorAll('.modal, .phonenote').forEach(x => x.remove()); DR.UI.show(DR.UI.Parts); });
  await p.waitForTimeout(400);
  const row = await p.evaluate(() => { const nm = DR.catName('drawthru', DR.Game.car()); const it = [...document.querySelectorAll('.item')].find(x => x.innerText.split('\n')[0] === nm); return it ? it.innerText.replace(/\s+/g, ' ') : null; });
  await p.evaluate(() => { const G = DR.Game; G.car().parts.drawthru = 'dt1'; G.save(); DR.UI.show(DR.UI.Tune); }); await p.waitForTimeout(400);
  const boost = await p.evaluate(() => { const r = [...document.querySelectorAll('.tune-row')].find(x => /Boost Pressure/.test(x.innerText)); return r ? r.innerText.replace(/\s+/g, ' ') : null; });
  console.log('ROW', row, '| BOOST', boost);
  if (!row || !/Draw-Through/.test(row)) bad.push('the parts list row ' + row);
  if (!boost || /No boost/.test(boost) || !/Range \d+-10 psi/.test(boost)) bad.push('the boost row ' + boost);
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
