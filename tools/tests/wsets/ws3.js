// A part on both wheel sets (owner, Dec 6: docs/features/shop-drag-circuit.md, "Sharing a part between the
// sets"). The owner's case: 18 in front wheels and tires on the drag set, used on the circuit set too ("Use on
// both sets", no part to buy, the job, the old ones to the shelf, the tires come along when the circuit set's
// wouldn't go on them); a new second set starts shared (no free copies); fitting over a shared part: both sets,
// or only this one (the other set keeps it, off the shelf); taking it off the same way; a part moved to another
// car leaves both sets; a shared wheel with different tires: the swap remounts them (+1 h a pair, the shop's
// price); old saves: the same part on both sets becomes one; the shop's question, block and line.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const o = await p.evaluate(() => {
    const G = DR.Game, WS = DR.WSet, o = {};
    localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tips = { done: true }; G.state.tutorial = 'done'; DR.SCHED_OFF = true; G.state.money = 1e6;
    const inst = G.car(), shelf = (cat) => G.state.inv.filter(x => x.cat === cat).map(x => x.id).join(',');
    const fit = (cat, id) => { const it = G.buyPart(cat, id); const r = G.installPart(inst, it.uid); G.state.cal.jobs = []; return r; };
    // a front tire for 18x8 wheels, a circuit tire and a drag radial for the factory rears
    const c18 = JSON.parse(JSON.stringify(inst)); c18.parts.fwheels = 'street18x8';
    const ft18 = DR.partOptions('ftires', c18).filter(t => t.price && DR.tireFits(DR.tireSpec(c18, 'ftires', t.id), DR.wheelSpec(c18, 'fwheels')))[0];
    const fitsR = (t) => { const c = JSON.parse(JSON.stringify(inst)); c.parts.rtires = t.id; const x = DR.wheelsTires(c); return x && !x.issues.length; };
    const rOpts = DR.partOptions('rtires', inst).filter(t => t.price && fitsR(t));
    const trk = rOpts.filter(t => DR.partDisc('rtires', t.id) === 'circuit')[0], drg = rOpts.filter(t => /^(dr_|ets_)/.test(t.id))[0];
    o.picked = [ft18 && ft18.id, trk && trk.id, drg && drg.id].join(' / ');
    if (!ft18 || !trk || !drg) return o;
    // ---- a new second set starts shared: the circuit set gets a track tire (only that set): the factory
    // tire stays on the drag set, not a copy on the shelf
    DR.UI.show(DR.UI.Parts, 'wheels'); WS.edit = 'circuit';
    o.fitC = fit('rtires', trk.id).msg;
    WS.edit = null; DR.UI.show(DR.UI.Garage);
    o.after1 = { on: inst.parts.rtires || 'factory', off: inst.wset.off.rtires, share: JSON.stringify(inst.wset.share), shelfR: shelf('rtires') };
    // ---- the owner's case: 18 in front wheels and tires on the drag set only
    fit('fwheels', 'street18x8'); fit('ftires', ft18.id);
    o.after2 = { on: inst.parts.fwheels + ' ' + inst.parts.ftires, off: inst.wset.off.fwheels + ' ' + inst.wset.off.ftires, shelfW: shelf('fwheels'), shelfT: shelf('ftires') };
    // the circuit set's view: the drag set's wheels (and their tires: the factory tires don't go on them)
    o.from = WS.shareFrom(inst, 'fwheels', 'circuit').map(x => x.cat + ':' + x.id).join(' ');
    const spent0 = inst.spent, m0 = G.state.money;
    DR.UI.show(DR.UI.Parts, 'fwheels'); WS.edit = 'circuit';
    o.fromT = WS.shareFrom(inst, 'ftires', 'circuit').map(x => x.cat).join(' ');
    const r = WS.useOnBoth(inst, 'ftires', 'circuit');
    o.use = { msg: r.msg, share: JSON.stringify(inst.wset.share), on: inst.parts.fwheels + ' ' + inst.parts.ftires, cc: DR.Team.circuitCar(inst).parts.fwheels + ' ' + DR.Team.circuitCar(inst).parts.ftires,
      shelfW: shelf('fwheels'), shelfT: shelf('ftires'), paid: m0 - G.state.money, spent: inst.spent - spent0, jobs: G.carJobs(inst.uid).map(j => j.h).join(','), differ: WS.differ(inst) };
    G.state.cal.jobs = []; WS.edit = null; DR.UI.show(DR.UI.Garage);
    // ---- a shared wheel with a different tire on each set: the rears (factory wheels on both, the drag set
    // gets drag radials): the swap remounts them
    fit('rtires', drg.id);
    o.rem = { remounts: WS.remounts(inst).map(x => x.t + (x.wheelShared ? ' (wheels shared)' : '')).join(','), hours: WS.swapHours(inst), line: WS.remountLine(inst), quote: WS.shopQuote(inst).cost };
    const t0 = G.now(); WS.swapMyself(inst);
    o.swap = { min: Math.round((G.now() - t0) * 60), on: WS.on(inst), rt: inst.parts.rtires, fw: inst.parts.fwheels + ' ' + inst.parts.ftires };
    WS.swapMyself(inst);
    // ---- fitting over a shared part: both sets
    const ft2 = DR.partOptions('ftires', inst).filter(t => t.price && t.id !== ft18.id && DR.tireFits(DR.tireSpec(inst, 'ftires', t.id), DR.wheelSpec(inst, 'fwheels')))[0];
    o.ft2 = ft2 && ft2.id;
    if (ft2) {
      WS.fitTo = 'both'; fit('ftires', ft2.id); WS.fitTo = null;
      o.both = { on: inst.parts.ftires, cc: DR.Team.circuitCar(inst).parts.ftires, shared: WS.shared(inst, 'ftires'), shelfT: shelf('ftires') };
      // only this set: the circuit set keeps ft2 (off the shelf)
      const sp = inst.spent; WS.fitTo = 'one'; fit('ftires', ft18.id); WS.fitTo = null;
      o.one = { on: inst.parts.ftires, cc: DR.Team.circuitCar(inst).parts.ftires, shared: WS.shared(inst, 'ftires'), shelfT: shelf('ftires'), spentUp: inst.spent - sp };
    }
    // ---- taking a shared part off, only this set: the wheels (the 18s) stay on the circuit set
    WS.fitTo = 'one'; const rem = G.removePart(inst, 'fwheels'); WS.fitTo = null; G.state.cal.jobs = [];
    o.remove = { ok: rem, on: inst.parts.fwheels || 'factory', cc: DR.Team.circuitCar(inst).parts.fwheels, shelfW: shelf('fwheels') };
    // ---- a part moved to another car leaves both sets: a second car, the 18s shared on it, moved here
    G.state.cars.push(JSON.parse(JSON.stringify(inst))); const d = G.state.cars[G.state.cars.length - 1]; d.uid = G.state.uid++;
    d.parts.fwheels = 'street18x8'; d.wset.share.fwheels = true; WS.sync(d);
    const mv = G.moveOver(d, 'fwheels', inst); G.state.cal.jobs = [];
    o.move = { msg: mv.msg, donor: (d.parts.fwheels || 'factory') + ' / ' + (DR.Team.circuitCar(d).parts.fwheels || 'factory'), here: inst.parts.fwheels };
    G.state.cars.pop();
    // ---- old saves: the same part on both sets becomes one part (the wear of the one on the car)
    const old = JSON.parse(JSON.stringify(G.car())); old.uid = 999; old.parts.wheels = 'street17x9'; old.parts.rtires = drg.id; delete old.parts.fwheels; delete old.parts.ftires;
    old.wset = { on: 'drag', off: { wheels: 'street17x9', fwheels: null, rtires: trk.id, ftires: null }, wear: { wheels: { w: 0.2, n: 3 }, rtires: { w: 0.1, n: 2 } }, psi: null };
    const st = JSON.parse(JSON.stringify(G.state)); st.cars = [old]; delete st.wsShareV1; o.oldSave = JSON.stringify(st);
    return o;
  });
  const o2 = Object.assign({}, o); delete o2.oldSave; console.log(JSON.stringify(o2, null, 1));
  if (/undefined|^ \/|\/ $|\/  \//.test(o.picked)) { bad.push('no parts found ' + o.picked); }
  else {
    if (o.after1.on !== 'factory' || !/^tr|/.test(o.after1.off) || /"rtires":true/.test(o.after1.share) || o.after1.shelfR !== '') bad.push('a new set starts shared, no copy ' + JSON.stringify(o.after1));
    if (!/^street18x8 /.test(o.after2.on) || /street18x8/.test(o.after2.off)) bad.push('the 18s on the drag set only ' + JSON.stringify(o.after2));
    if (!/^fwheels:street18x8 ftires:/.test(o.from) || o.fromT !== 'fwheels ftires') bad.push('the circuit set offered the 18s and their tires ' + o.from + ' / ' + o.fromT);
    const u = o.use;
    if (!/on both sets now/.test(u.msg) || !/"fwheels":true/.test(u.share) || !/"ftires":true/.test(u.share) || u.cc !== u.on || u.paid !== 0 || u.spent !== 0 || u.jobs.split(',').length !== 2) bad.push('use on both ' + JSON.stringify(u));
    if ((u.shelfW.match(/stock|fac/g) || []).length < 1) bad.push('the circuit set\'s old wheels to the shelf ' + u.shelfW);
    if (!/rtires \(wheels shared\)/.test(o.rem.remounts) || o.rem.hours !== 1.5 || !/remounted/.test(o.rem.line) || o.rem.quote !== 170) bad.push('remount ' + JSON.stringify(o.rem));
    if (o.swap.min !== 90 || o.swap.on !== 'circuit' || !/^street18x8 /.test(o.swap.fw)) bad.push('the swap ' + JSON.stringify(o.swap));
    if (o.ft2) {
      if (o.both.on !== o.ft2 || o.both.cc !== o.ft2 || !o.both.shared || o.both.shelfT.split(',').indexOf(o.picked.split(' / ')[0]) < 0) bad.push('both sets ' + JSON.stringify(o.both));
      if (o.one.on !== o.picked.split(' / ')[0] || o.one.cc !== o.ft2 || o.one.shared || o.one.shelfT.split(',').indexOf(o.ft2) >= 0) bad.push('only this set ' + JSON.stringify(o.one));
    }
    if (!o.remove.ok || o.remove.on !== 'factory' || o.remove.cc !== 'street18x8' || /street18x8/.test(o.remove.shelfW)) bad.push('remove from this set ' + JSON.stringify(o.remove));
    if (!/moved/.test(o.move.msg) || o.move.donor !== 'factory / factory' || o.move.here !== 'street18x8') bad.push('moved off both sets ' + JSON.stringify(o.move));
  }
  // the old save, loaded
  const mig = await p.evaluate((sv) => { const G = DR.Game; localStorage.setItem('pixeldrag_save_v1', sv); G.load(); const c = G.state.cars[0]; return { share: JSON.stringify(c.wset.share), wear: JSON.stringify(c.wset.wear), flag: !!G.state.wsShareV1 }; }, o.oldSave);
  console.log('MIG', JSON.stringify(mig));
  if (mig.share !== '{"wheels":true,"fwheels":true,"ftires":true}' || /wheels/.test(mig.wear) || !/rtires/.test(mig.wear) || !mig.flag) bad.push('old save ' + JSON.stringify(mig));
  // ---- the shop: the question, the block, the line
  await p.evaluate(() => {
    const G = DR.Game, WS = DR.WSet; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tips = { done: true }; G.state.tutorial = 'done'; DR.SCHED_OFF = true; G.state.money = 1e6;
    const inst = G.car(); WS.ensure(inst); WS.edit = null; G.save(); DR.UI.show(DR.UI.Parts, 'wheels');
  });
  await p.waitForTimeout(700);
  await p.evaluate(() => { const it = [...document.querySelectorAll('.bay-list .item')].filter(x => /^(Rear|Drive) Tires/i.test(x.innerText.trim()))[0]; if (it) it.click(); });
  await p.waitForTimeout(500);
  // buy & install a drag radial on the drag set: asked
  const shot = {};
  await p.evaluate(() => { const inst = DR.Game.car(); const id = DR.partOptions('rtires', inst).filter(t => /^dr_/.test(t.id))[0].id; DR.UI.fitAsk(inst, 'rtires', function () { const it = DR.Game.buyPart('rtires', id); DR.Game.installPart(inst, it.uid); DR.UI.refresh(); }); });
  await p.waitForTimeout(400);
  shot.ask = await p.evaluate(() => { const m = [...document.querySelectorAll('.modal .panel')].pop(); return m ? m.innerText.replace(/\n+/g, ' | ') : ''; });
  console.log('ASK', shot.ask);
  if (!/BOTH SETS\?/.test(shot.ask) || !/rear tires are on both sets/i.test(shot.ask) || !/Only the drag set/.test(shot.ask)) bad.push('the question ' + shot.ask);
  await p.screenshot({ path: require('path').resolve(__dirname, '../shots') + '/ws3_ask.png' });
  await p.evaluate(() => { const b = [...document.querySelectorAll('.modal button')].find(x => /^only the drag set/i.test(x.textContent.trim())); b.click(); });
  await p.waitForTimeout(500);
  shot.after = await p.evaluate(() => { const G = DR.Game, inst = G.car(); return (inst.parts.rtires || 'factory') + ' / ' + (DR.Team.circuitCar(inst).parts.rtires || 'factory') + ' / ' + DR.WSet.shared(inst, 'rtires'); });
  if (!/^dr_.* \/ factory \/ false$/.test(shot.after)) bad.push('only the drag set ' + shot.after);
  shot.bar = await p.evaluate(() => { const e = document.querySelector('.wsetbar'); return e ? e.innerText.replace(/\n+/g, ' | ') : ''; });
  if (!/On both sets: .*wheels/i.test(shot.bar)) bad.push('the shared line ' + shot.bar);
  // the circuit set picked: the drag set's radials offered
  await p.evaluate(() => { const b = [...document.querySelectorAll('.wsetbar button')].find(x => /circuit set/i.test(x.textContent)); b.click(); });
  await p.waitForTimeout(500);
  shot.block = await p.evaluate(() => { const e = document.querySelector('.wshare'); return e ? e.innerText.replace(/\n+/g, ' | ') : ''; });
  await p.screenshot({ path: require('path').resolve(__dirname, '../shots') + '/ws3_block.png' });
  if (!/ON YOUR DRAG SET/.test(shot.block) || !/Use on both sets/i.test(shot.block)) bad.push('the block ' + shot.block);
  await p.evaluate(() => { const b = [...document.querySelectorAll('.wshare button')][0]; if (b) b.click(); });
  await p.waitForTimeout(500);
  shot.used = await p.evaluate(() => { const G = DR.Game, inst = G.car(); return DR.WSet.shared(inst, 'rtires') + ' ' + !document.querySelector('.wshare'); });
  if (shot.used !== 'true true') bad.push('used on both from the block ' + shot.used);
  console.log('SHOP', JSON.stringify(shot, null, 1));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
