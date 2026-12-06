// Two sets of wheels and tires (the model): an old save as before; a circuit set fitted from the shop (the
// switch); the circuit side reads it wherever it is; races need the right set (T.enter's rule); the swap
// yourself and at the shop (the car away): the wheels are on both sets with a different tire on each, so the
// tires are remounted (owner, Dec 6: 30 min + 1 h, $170); wear and tire pressure per set; a set
// that no longer fits can't go on; the save keeps it all.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const o = await p.evaluate(() => {
    const G = DR.Game, WS = DR.WSet, T = DR.Team, o = {};
    localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true }; G.state.tutorial = 'done'; DR.SCHED_OFF = false; G.state.money = 1e6;
    const inst = G.car(), club = T.classById('club');
    // ---- an old save: no second set
    o.old = JSON.stringify({ wset: inst.wset || null, same: T.circuitCar(inst).parts === inst.parts || JSON.stringify(T.circuitCar(inst).parts) === JSON.stringify(inst.parts), need: WS.needSwap(inst, 'circuit') || WS.needSwap(inst, 'drag') });
    o.lap0 = T.idealLap(inst, 'pixel').toFixed(2);
    // tires that fit the factory wheels: a track tire and a drag radial
    // (with a set of aftermarket wheels both fit on)
    function fits(id, wid) { const was = inst.parts.rtires, ww = inst.parts.wheels; inst.parts.rtires = id; if (wid) inst.parts.wheels = wid; const x = DR.wheelsTires(inst); if (was == null) delete inst.parts.rtires; else inst.parts.rtires = was; if (ww == null) delete inst.parts.wheels; else inst.parts.wheels = ww; return x && !x.issues.length; }
    const opts = DR.partOptions('rtires', inst).filter(t => t.price), wopts = DR.partOptions('wheels', inst).filter(w => w.price);
    let track = null, drag = null, wheel = null;
    for (const w of wopts) { const tr = opts.filter(t => DR.partDisc('rtires', t.id) === 'circuit' && fits(t.id, w.id))[0], dr = opts.filter(t => /^(dr_|sl_|ets_)/.test(t.id) && fits(t.id, w.id))[0]; if (tr && dr) { track = tr; drag = dr; wheel = w; break; } }
    o.picked = (track && track.id) + ' / ' + (drag && drag.id) + ' / ' + (wheel && wheel.id);
    if (!track || !drag) return o;
    // the same wheels on both sets first (fitted to the car before any second set)
    const iw = G.buyPart('wheels', wheel.id); G.installPart(inst, iw.uid); G.state.cal.jobs = [];
    // ---- the shop: the circuit set picked, a track tire fitted to it
    DR.UI.show(DR.UI.Shop, 'wheels'); WS.edit = 'circuit';
    const m0 = G.state.money, it = G.buyPart('rtires', track.id), r = G.installPart(inst, it.uid);
    o.fitC = r.msg + ' | on ' + (inst.parts.rtires || 'stock') + ' | circuit set ' + inst.wset.off.rtires + ' | on the car: ' + WS.on(inst) + ' | jobs ' + G.carJobs(inst.uid).map(j => j.label + ' ' + j.h).join(', ');
    G.state.cal.jobs = [];
    // the drag set: drag radials
    WS.edit = 'drag';
    const it2 = G.buyPart('rtires', drag.id), r2 = G.installPart(inst, it2.uid);
    o.fitD = r2.msg + ' | on ' + inst.parts.rtires + ' | circuit set ' + inst.wset.off.rtires;
    G.state.cal.jobs = []; WS.edit = null; DR.UI.show(DR.UI.Garage);
    // ---- the circuit side reads the circuit set; the drag side what's on
    o.cc = T.circuitCar(inst).parts.rtires + ' | ' + inst.parts.rtires;
    o.lapC = T.idealLap(inst, 'pixel').toFixed(2); o.lapDrag = DR.lapSim(inst, DR.TRACKS.pixel).time.toFixed(2);
    // ---- which set races
    o.need = WS.needSwap(inst, 'circuit') + ' ' + WS.needSwap(inst, 'drag');
    const d = T.state().drivers[0];
    o.enterBlocked = (T.enter('club', inst.uid, d.id, 'pixel', {}).msg || 'entered');
    // ---- wear and pressure per set; the swap yourself
    inst.wear = inst.wear || {}; inst.wear.rtires = { w: 0.3, n: 12 }; inst.tune.psi = 18;
    const t0 = G.now(), w1 = WS.swapMyself(inst);
    o.swap1 = (w1 || 'ok') + ' | ' + ((G.now() - t0) * 60).toFixed(0) + ' min | on ' + inst.parts.rtires + ' (' + WS.on(inst) + ') | wear ' + JSON.stringify(inst.wear.rtires || null) + ' psi ' + inst.tune.psi + ' | off ' + inst.wset.off.rtires + ' wear ' + JSON.stringify(inst.wset.wear.rtires) + ' psi ' + inst.wset.psi;
    DR.SCHED_OFF = true; o.enterNow = T.enter('club', inst.uid, d.id, 'pixel', {}); DR.SCHED_OFF = false;
    o.enterNow = o.enterNow.race ? 'entered' : o.enterNow.msg;
    T.state().races = [];
    o.needDrag = WS.needSwap(inst, 'drag');
    // swap back: the drag set's wear and pressure come back
    WS.swapMyself(inst);
    o.swap2 = inst.parts.rtires + ' wear ' + JSON.stringify(inst.wear.rtires) + ' psi ' + inst.tune.psi;
    // ---- the shop: $60, the car away
    const tw = G.slotWindow('dyno'); if (tw && !tw.open) G.advanceTo(tw.start + 1);
    const m1 = G.state.money, ws = WS.toShop(inst);
    o.shop = (ws || 'ok') + ' | paid ' + (m1 - G.state.money) + ' | busy ' + !!G.carBusy(inst) + ' | on ' + WS.on(inst);
    G.advance(3); o.shopAfter = 'busy ' + !!G.carBusy(inst) + ' on ' + WS.on(inst) + ' ' + inst.parts.rtires;
    WS.swapMyself(inst);   // back to the drag set
    // ---- a set that no longer fits: a huge slick on the circuit set
    const big = DR.partOptions('rtires', inst).filter(t => t.price && !fits(t.id))[0];
    if (big) { inst.wset.off.rtires = big.id; o.issue = WS.swapIssue(inst); o.swapRefused = WS.swapMyself(inst) || 'swapped'; inst.wset.off.rtires = track.id; }
    // ---- the save
    G.save(); o.saved = JSON.stringify(JSON.parse(localStorage.getItem(Object.keys(localStorage).filter(k => /save|drag/i.test(k))[0]) || '{}').cars?.[0]?.wset || null);
    o.offerLabel = WS.setText(inst, 'circuit') + ' || ' + WS.setText(inst, 'drag');
    return o;
  });
  console.log(JSON.stringify(o, null, 1));
  if (!/"wset":null/.test(o.old) || /"need":true/.test(o.old)) bad.push('old save ' + o.old);
  if (/undefined|null/.test(o.picked)) { console.log('no tires found ' + o.picked); process.exitCode = 2; await b.close(); return; }
  if (!/on stock \| circuit set tr_|on stock \| circuit set /.test(o.fitC) || !/on the car: drag/.test(o.fitC) || !/ 1$/.test(o.fitC)) bad.push('fit circuit ' + o.fitC);
  if (!new RegExp('on ' + o.picked.split(' / ')[1]).test(o.fitD)) bad.push('fit drag ' + o.fitD);
  if (o.cc.split(' | ')[0] !== o.picked.split(' / ')[0] || o.cc.split(' | ')[1] !== o.picked.split(' / ')[1]) bad.push('circuit car ' + o.cc);
  if (!(+o.lapC < +o.lapDrag)) bad.push('circuit set lap ' + o.lapC + ' vs drag set ' + o.lapDrag);
  if (o.need !== 'true false' || !/swap to the circuit set first/.test(o.enterBlocked)) bad.push('rule ' + o.need + ' ' + o.enterBlocked);
  if (!/^ok \| 90 min/.test(o.swap1) || !/\(circuit\)/.test(o.swap1) || !/wear null/.test(o.swap1) || !/"w":0.3/.test(o.swap1) || !/psi 18$/.test(o.swap1)) bad.push('swap ' + o.swap1);
  if (o.enterNow !== 'entered' || o.needDrag !== true) bad.push('after the swap ' + o.enterNow + ' ' + o.needDrag);
  if (!/"w":0.3/.test(o.swap2) || !/psi 18$/.test(o.swap2)) bad.push('swap back ' + o.swap2);
  if (!/^ok \| paid 170 \| busy true \| on circuit/.test(o.shop || '') || !/busy false on circuit/.test(o.shopAfter || '')) bad.push('shop ' + o.shop + ' ' + o.shopAfter);
  if (o.issue !== undefined && (!/doesn't fit/.test(o.issue) || o.swapRefused === 'swapped')) bad.push('misfit ' + o.issue + ' ' + o.swapRefused);
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
