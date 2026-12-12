// ===========================================================================
// GAME — save data, money, garage, buying & selling, career ladder.
// ===========================================================================
(function () {
  var DR = globalThis.DR;
  var KEY = 'pixeldrag_save_v1';

  var G = DR.Game = { state: null };

  G.defaults = function () {
    return {
      v: 5, money: 4000, cars: [], active: null, uid: 1,
      career: G.careerDefaults(), stats: { races: 0, wins: 0, earned: 0 }, shows: {}, covers: [], inv: [],
      settings: { sound: true, music: true, autoShift: false, proTree: false, units: 'mph', pedal: 'hold', autoStage: true, autoRepair: false, volume: 1, sim: false, vibrate: true },
      started: false
    };
  };

  G.load = function () {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
    var d = G.defaults();
    if (!s || (s.v !== 1 && s.v !== 2 && s.v !== 3 && s.v !== 4 && s.v !== 5)) { G.state = d; return; }
    if (s.v === 1) migrate1(s);
    if (s.v === 2) migrate2(s);
    if (s.v === 3) migrate3(s);
    if (s.v === 4) migrate4(s);
    for (var k in d) if (s[k] == null) s[k] = d[k];
    for (k in d.settings) if (s.settings[k] == null) s.settings[k] = d.settings[k];
    // sim mode went from on to off by default: older saves start with it off once (Settings turns it back on)
    if (!s.simDefault2) { s.settings.sim = false; s.simDefault2 = true; }
    try { retired(s); } catch (e) { /* keep what loaded */ }
    try { carbV2(s); } catch (e) { /* keep what loaded */ }
    try { tubeV2(s); } catch (e) { /* keep what loaded */ }
    try { vbV2(s); } catch (e) { /* keep what loaded */ }
    try { turboV2(s); } catch (e) { /* keep what loaded */ }
    try { dieselV2(s); } catch (e) { /* keep what loaded */ }
    try { dieselV3(s); } catch (e) { /* keep what loaded */ }
    try { wheelsV1(s); } catch (e) { /* keep what loaded */ }
    try { wheelsV2(s); } catch (e) { /* keep what loaded */ }
    try { raceCarV1(s); } catch (e) { /* keep what loaded */ }
    try { fwdPartsV1(s); } catch (e) { /* keep what loaded */ }
    try { truckTiresV1(s); } catch (e) { /* keep what loaded */ }
    try { dtIcV1(s); } catch (e) { /* keep what loaded */ }
    try { wsShareV1(s); } catch (e) { /* keep what loaded */ }
    try { bigWheelsV1(s); } catch (e) { /* keep what loaded */ }
    try { transV1(s); } catch (e) { /* keep what loaded */ }
    try { engV1(s); } catch (e) { /* keep what loaded */ }
    // traction control used to come switched off: cars that have the ECU and
    // never turned it on get it on, once
    if (!s.tcV2) { (s.cars || []).forEach(function (c) { if ((c.parts || {}).ecu === 'ecu3' && !(c.tune && c.tune.tcSlip > 0)) { c.tune = c.tune || {}; c.tune.tcSlip = DR.TC_DEFAULT || 12; } }); s.tcV2 = true; }
    try { sanitize(s); } catch (e) { /* keep what loaded */ }
    // older saves could put a rear-drive gearbox in a front-drive car: it
    // becomes the matching transaxle (and the other way around)
    (s.cars || []).forEach(function (c) { try { if (c.parts) DR.fitTrans(c); } catch (e) { /* keep it */ } });
    G.state = s;
    if (G.syncUnlocks) try { G.syncUnlocks(); } catch (e) { /* keep what loaded */ }
  };
  // Parts that changed under an old save: the alignment parts are gone
  // (refunded in full), and the final drive is a gear set now - a car that
  // was tuned off its factory ratio gets a free quick-change rear so it
  // keeps its gearing.
  var RETIRED = { align: { al1: 150, al2: 700 } };
  function retired(s) {
    var refund = 0;
    (s.cars || []).forEach(function (c) {
      var p = c.parts || {};
      Object.keys(RETIRED).forEach(function (cat) { if (p[cat]) { refund += RETIRED[cat][p[cat]] || 0; delete p[cat]; } });
      var car = DR.CARS[c.carId], fd = c.tune && c.tune.fd;
      if (car && fd != null && !p.gears && Math.abs(fd - car.fd) > 0.03) p.gears = 'qc';
      // turbo cars: the headers become a turbo manifold (free); the headers
      // go back on the shelf
      var fi = p.fi || (DR.ENGINES[c.engine || (car && car.engine)] || {}).fi && DR.ENGINES[c.engine || car.engine].fi.part;
      if (p.headers && fi && DR.FI[fi] && DR.FI[fi].type === 'turbo' && !p.tmanifold) {
        p.tmanifold = p.headers === 'h3' ? 'tm2' : 'tm1';
        (s.inv = s.inv || []).push({ uid: (s.uid = (s.uid || 1000) + 1), cat: 'headers', id: p.headers, price: 0, eng: c.engine });
        delete p.headers;
      }
    });
    s.inv = (s.inv || []).filter(function (it) { if (it && RETIRED[it.cat]) { refund += it.price || RETIRED[it.cat][it.id] || 0; return false; } return true; });
    if (refund) s.money = (s.money || 0) + refund;
  }
  // A save is checked against today's catalog: cars, engines and parts the
  // game no longer has are dropped (one bad entry must not stop the garage
  // from opening), missing fields get defaults, and spare engine parts from
  // old saves that never said which engine they fit get the current one.
  // Every part the game has, by category: what any car (on its own engine)
  // or any engine (in a rear-drive, a front-drive, an AWD car and the
  // truck) can list. Built once, when a save loads. { cat: { id: {price} } }
  var catalogAll = null;
  function inCatalog(cat, id) {
    if (cat === 'engine') return DR.ENGINES[id] ? { price: DR.ENGINES[id].price } : null;
    if (!catalogAll) {
      catalogAll = {};
      var cats = Object.keys(DR.PART_CATS || {}).concat(['fi', 'trans', 'rtires', 'diff', 'gears']);
      var ctxs = Object.keys(DR.CARS).map(function (cid) { return { carId: cid, engine: DR.CARS[cid].engine, parts: {}, tune: {} }; });
      ['camaro', 'volta', 'evo', 'diesel'].forEach(function (cid) { if (DR.CARS[cid]) Object.keys(DR.ENGINES).forEach(function (eid) { ctxs.push({ carId: cid, engine: eid, parts: {}, tune: {} }); }); });
      ctxs.forEach(function (ctx) {
        cats.forEach(function (cat2) {
          var opts; try { opts = DR.partOptions(cat2, ctx) || []; } catch (e) { return; }
          var m = catalogAll[cat2] || (catalogAll[cat2] = {});
          opts.forEach(function (o) { if (o.id != null && !m[o.id]) m[o.id] = { price: o.price || 0 }; });
        });
      });
      // turbos and blowers the shop only lists for engines they suit, and
      // every gearbox and tire there is
      Object.keys(DR.FI || {}).forEach(function (f) { if (!DR.FI[f].alias) (catalogAll.fi = catalogAll.fi || {})[f] = catalogAll.fi[f] || { price: DR.FI[f].price || DR.FI[f].cost || 0 }; });
      Object.keys(DR.TRANS || {}).forEach(function (t) { (catalogAll.trans = catalogAll.trans || {})[t] = catalogAll.trans[t] || { price: DR.TRANS[t].price || 0 }; });
      Object.keys(DR.TIRES || {}).forEach(function (t) { (catalogAll.rtires = catalogAll.rtires || {})[t] = catalogAll.rtires[t] || { price: DR.TIRES[t].price || 0 }; });
      Object.keys(DR.TIRES || {}).forEach(function (t) { (catalogAll.ftires = catalogAll.ftires || {})[t] = catalogAll.ftires[t] || { price: DR.TIRES[t].price || 0 }; });
    }
    return (catalogAll[cat] || {})[id] || null;
  }
  G._inCatalog = inCatalog;
  function sanitize(s) {
    function carOf(id) { return DR.CARS[id] || (DR.CARS_RESERVE && DR.CARS_RESERVE[id]); }
    function fits(cat, inst, id) {
      if (cat === 'engine') return !!DR.ENGINES[id];
      // (tires, gearbox and turbo/blower have their own catalogs outside
      // PART_CATS: partOptions knows every category)
      try { return (DR.partOptions(cat, inst) || []).some(function (o) { return o.id === id; }); } catch (e) { return false; }
    }
    s.cars = (s.cars || []).filter(function (c) { return c && carOf(c.carId); });
    s.cars.forEach(function (c) {
      if (!DR.ENGINES[c.engine]) c.engine = carOf(c.carId).engine;
      c.parts = c.parts || {}; c.tune = c.tune || {}; c.vis = c.vis || {};
      if (typeof c.spent !== 'number' || !isFinite(c.spent)) c.spent = 0;
      // a fitted part the car can't take any more (the rules for what fits
      // changed) goes on the shelf; only a part the game no longer has at
      // all is dropped
      Object.keys(c.parts).forEach(function (cat) {
        var id = c.parts[cat];
        if (fits(cat, c, id)) return;
        delete c.parts[cat];
        var known = inCatalog(cat, id);
        if (!known || id === 'stock' || id === 'none') return;
        var it = { uid: (s.uid = (s.uid || 1000) + 1), cat: cat, id: id, price: known.price || 0, from: c.uid };
        if (G.isEngineBound(cat)) it.eng = c.engine;
        if (G.isCarBound(cat)) it.car = c.carId;
        (s.inv = s.inv || []).push(it);
      });
    });
    if (!s.cars.some(function (c) { return c.uid === s.active; })) s.active = s.cars.length ? s.cars[0].uid : null;
    if (!s.cars.length) s.started = false;
    var cur = s.cars.filter(function (c) { return c.uid === s.active; })[0];
    s.inv = (s.inv || []).filter(function (it) {
      if (!it || !it.cat) return false;
      if (G.isEngineBound(it.cat) && !DR.ENGINES[it.eng]) { var src = s.cars.filter(function (c) { return c.uid === it.from; })[0] || cur; if (!src) return false; it.eng = src.engine; }
      if (G.isCarBound(it.cat) && !it.car && it.from != null) { var fc = s.cars.filter(function (c) { return c.uid === it.from; })[0]; if (fc) it.car = fc.carId; }
      // a spare part is kept if the game still has it, whatever car is in
      // the garage right now (a transaxle off a front-driver, diesel or carb
      // parts, a conversion kit for another car all stay on the shelf)
      return !!inCatalog(it.cat, it.id);
    });
    if (typeof s.money !== 'number' || !isFinite(s.money)) s.money = 0;
  }
  // (Dec 8, engine audit) a car on its old stand-in factory engine gets its
  // real one (DR.ENG_MIGRATE); its engine settings start over, as after a swap,
  // and a gearbox bought for the old engine's bellhousing that doesn't go on
  // the real one comes off to the shelf (the car's factory box goes back in)
  function engV1(s) {
    if (s.engV1) return;
    (s.cars || []).forEach(function (c) {
      if (!DR.CARS[c.carId] || !c.engine) return;
      var n = DR.engMap(c.carId, c.engine);
      if (n === c.engine) return;
      c.engine = n;
      if (c.tune) { delete c.tune.boost; delete c.tune.launchRpm; delete c.tune.shiftRpm; delete c.tune.revLimit; }
      var p = c.parts || {}, t = p.trans;
      if (t && DR.TRANS && DR.TRANS[t] && !DR.transFits(c, t)) {
        var opt = DR.getOption('trans', c, t) || {}, w = c.wear && c.wear.trans;
        var item = { uid: s.uid++, cat: 'trans', id: t, price: opt.price || 0, eng: G.isEngineBound('trans') ? c.engine : undefined, car: G.isCarBound('trans') ? c.carId : undefined, from: c.uid };
        if (w && w.w > 0.005) { item.wear = Math.round(w.w * 1000) / 1000; item.passes = w.n; }
        if (c.wear) delete c.wear.trans;
        s.inv = s.inv || []; s.inv.push(item);
        c.spent = Math.max(0, (c.spent || 0) - (opt.price || 0));
        delete p.trans; if (c.tune) delete c.tune.gears;
      }
    });
    s.engV1 = true;
  }
  // (owner, Dec 7: docs/features/trans-system.md) the gearboxes became real
  // boxes with stages: what a car has keeps going, as its real box at the
  // lowest stage that holds at least as much (nothing breaks that didn't);
  // a box with no such stage stays as it was. The dealer's other box maps
  // to the car's new one. A box broken in the old save: burnt clutches.
  function transV1(s) {
    if (s.transV1) return;
    (s.cars || []).forEach(function (c) {
      if (!DR.CARS[c.carId]) return;
      c.parts = c.parts || {};
      if (c.facTrans && !(DR.TRANS[c.facTrans] || {}).fam) {
        var oldAlts = (DR.TRANS_CHOICE_LEGACY[c.carId] || []).map(function (x) { return x[0]; }), i = oldAlts.indexOf(c.facTrans), alt = (DR.TRANS_CHOICE[c.carId] || [])[i];
        if (alt) c.facTrans = alt[0]; else delete c.facTrans;
      }
      var t = c.parts.trans;
      if (t && !(DR.TRANS[t] || {}).fam) { var n = DR.transMapLegacy(c, t); if (n === DR.stockPart('trans', c)) delete c.parts.trans; else c.parts.trans = n; }
      if (c.damage && c.damage.trans && !c.damage.tparts) {
        var nid = DR.partId('trans', c), T = DR.TRANS[nid];
        if (T && T.fam) c.damage = { trans: true, tbox: nid, tparts: [{ auto: 'clutch', dct: 'packs', seq: 'dogs' }[T.kind] || 'synchro'] };
      }
    });
    (s.inv || []).forEach(function (it) {
      if (it.cat !== 'trans' || (DR.TRANS[it.id] || {}).fam) return;
      var from = (s.cars || []).filter(function (c) { return c.uid === it.from; })[0];
      if (from) it.id = DR.transMapLegacy(from, it.id);
    });
    s.transV1 = true;
  }
  // v1 -> v2: the car list was narrowed, converters were renamed and the
  // career ladder was rebuilt. Keep money, settings and any cars still sold.
  function migrate1(s) {
    var conv = { tc1: 'tcl', tc2: 'tcm', tc3: 'tch', tc4: 'tch' };
    s.cars = (s.cars || []).filter(function (c) { return DR.CARS[c.carId]; });
    s.cars.forEach(function (c) { if (c.parts && conv[c.parts.converter]) c.parts.converter = conv[c.parts.converter]; });
    if (!s.cars.some(function (c) { return c.uid === s.active; })) s.active = s.cars.length ? s.cars[0].uid : null;
    if (!s.cars.length) s.started = false;
    s.career = {};
    s.v = 2;
  }

  // v2 -> v3: the career became the stage / sponsor / unlock system and cars
  // got cosmetic parts. Keep money, cars and settings.
  function migrate2(s) {
    s.career = G.careerDefaults();
    (s.cars || []).forEach(function (c) { if (!c.vis) c.vis = {}; s.career.cars[c.carId] = 1; });
    s.v = 3;
  }

  // v3 -> v4: the parts catalog was split up (intake, internals, fuel
  // system, valvetrain...). Installed and spare parts become their new parts.
  function migrate3(s) {
    (s.cars || []).forEach(function (c) { c.parts = DR.expandParts(c.parts || {}); });
    var inv = [];
    (s.inv || []).forEach(function (it) {
      var one = {}; one[it.cat] = it.id;
      var ex = DR.expandParts(one), cats = Object.keys(ex);
      if (cats.length === 1 && ex[it.cat] === it.id) { inv.push(it); return; }
      cats.forEach(function (k, j) { inv.push({ uid: s.uid++, cat: k, id: ex[k], price: Math.round((it.price || 0) / cats.length / 10) * 10, eng: it.eng }); });
    });
    s.inv = inv;
    s.v = 4;
  }

  // v4 -> v5: a new first league (Backroad Beaters) went in ahead of the
  // others. Races won and sponsors move up one stage; a save already under
  // way starts in the stage it was in (the new league is there to race).
  // The carb rework (v2): the port EFI conversion moved from the carb slot to
  // the intake manifold (a multiport manifold), the kits stopped bringing a
  // pump, and carb cars got carb fuel pumps. Cars keep running as they did.
  // the automatic's shift kit / manual valve body moved from the shifter to
  // its own Valve Body section: an automatic's shifter part becomes the
  // matching valve body
  // the turbo rework (Nov 2026): the 61mm became the 6266, the 80mm the 7685
  function turboV2(s) {
    if (s.turboV2) return;
    var A = DR.FI_ALIAS || {};
    (s.cars || []).forEach(function (c) { var p = c.parts || {}; if (A[p.fi]) p.fi = A[p.fi]; });
    (s.inv || []).forEach(function (it) { if (it.cat === 'fi' && A[it.id]) it.id = A[it.id]; });
    s.turboV2 = true;
  }
  // the diesel rework (Nov 2026): a Cummins' gas parts become the nearest
  // diesel ones (injectors by fuel, pumps, ECU, turbo by power, converter)
  // (the lockup and bolt-together converters came after the diesel rework:
  // on a Cummins they become the race billet diesel converter)
  // the wheels & tires rework (Nov 2026): each axle has a wheel and a tire
  // that must fit each other. The drive tire gets a wheel it fits (old
  // beadlocks stay beadlocks, light wheels become forged, drag tires get
  // drag wheels); old front runners become real runners on runner wheels
  // sized for the car's brakes; matching tires all round become the same
  // tire on the other axle. Anything that no longer fits (a big slick under
  // stock wells, wheels inside big brakes) stays on and is flagged until
  // it's fixed (owner, Nov 14).
  function wheelsV1(s) {
    if (s.wheelsV1) return;
    var STY = { wh1: 'street', wh2: 'forged', wh3: 'bead' }, ROAD = { Street: 1, Track: 1, 'Race Slick': 1 };
    function wheelFor(t, pref, min) {
      var order = [pref, 'drag', 'bead', 'street', 'forged'], best = null;
      order.forEach(function (k) {
        if (best || !k) return;
        var fit = DR.WHEEL_STYLES[k].sizes.filter(function (z) { return z[0] === t.rim && z[1] >= t.wmin && z[1] <= t.wmax; });
        if (!fit.length) return;
        fit.sort(function (a, b) { return Math.abs(a[1] - (t.wmin + t.wmax) / 2) - Math.abs(b[1] - (t.wmin + t.wmax) / 2); });
        best = k + fit[0][0] + 'x' + fit[0][1];
      });
      return best;
    }
    (s.cars || []).forEach(function (c) {
      var car = DR.CARS[c.carId];
      if (!car || !DR.CAR_WT[c.carId]) return;
      var p = c.parts = c.parts || {}, oldW = p.wheels, oldF = p.ftires;
      var tid = p.rtires && p.rtires !== car.tire ? p.rtires : null, t = tid && DR.TIRES[tid];
      delete p.wheels; delete p.ftires; delete p.fwheels;
      var axD = DR.axleOf(c, 'wheels'), axO = axD === 'front' ? 'rear' : 'front';
      // the drive axle
      if (t && t.rim) {
        var pref = STY[oldW] || (ROAD[t.kind] ? 'street' : 'drag');
        if (pref === 'street' && !ROAD[t.kind]) pref = 'drag';
        var w = wheelFor(t, pref, DR.minWheel(c, axD));
        if (w) p.wheels = w;
      } else if (STY[oldW]) {
        // light wheels on factory tires: the same style at the factory size
        // if it's made in it, else onto the shelf
        var f = DR.factoryWT(c, axD), st = DR.WHEEL_STYLES[STY[oldW]], z = st.sizes.filter(function (q) { return q[0] === f.d && Math.abs(q[1] - f.w) <= 1.5; })[0];
        if (z) p.wheels = STY[oldW] + z[0] + 'x' + z[1];
        else (s.inv = s.inv || []).push({ uid: s.uid++, cat: 'wheels', id: { wh1: 'street17x8', wh2: 'forged18x9', wh3: 'bead15x10' }[oldW], price: DR.WHEEL_STYLES[STY[oldW]].price });
      }
      // the other axle
      var minO = DR.minWheel(c, axO);
      // (an AWD car's front axle drives: its old runners go to the shelf)
      if (oldF === 'ft1' && DR.driveOf(c) === 'AWD') (s.inv = s.inv || []).push({ uid: s.uid++, cat: 'ftires', id: 'fr_26', price: DR.TIRES.fr_26.price });
      else if (oldF === 'ft1') {
        if (minO <= 15) { p.fwheels = 'drag15x3.5'; p.ftires = 'fr_26'; }
        else if (minO <= 17) { p.fwheels = 'drag17x4'; p.ftires = 'fr_26b'; }
        else if (minO <= 18) { p.fwheels = 'drag18x5'; p.ftires = 'fr_18'; }
      } else if (oldF === 'ft2' && t && ROAD[t.kind] && p.wheels) {
        p.ftires = tid; p.fwheels = p.wheels;
      }
      // (only if they fit there: the old parts had no sizes, so a car must
      // not come out of this unable to race because of its other axle)
      if (p.ftires && otherAxleBad(c)) { delete p.ftires; delete p.fwheels; }
    });
    (s.inv || []).forEach(function (it) {
      if (it.cat === 'wheels' && STY[it.id]) it.id = { wh1: 'street17x8', wh2: 'forged18x9', wh3: 'bead15x10' }[it.id];
      if (it.cat === 'ftires' && (it.id === 'ft1' || it.id === 'ft2')) it.id = it.id === 'ft1' ? 'fr_26' : 'st_225';
    });
    s.wheelsV1 = true;
  }
  // the axle that isn't driven has a wheel/tire problem (too wide for its
  // wells, a wheel that doesn't clear the brakes...)
  function otherAxleBad(c) {
    var X = DR.wheelsTires(c);
    if (!X) return false;
    var AX = DR.axleOf(c, 'fwheels') === 'front' ? 'Front' : 'Rear';
    return X.issues.some(function (i) { return i.text.indexOf(AX) === 0; });
  }
  // Saves converted before Nov 15: "Matching Tires All Round" copied the
  // drive tires and wheels onto the other axle, and old front runners went
  // on, even where they don't fit (a dragster's tiny front wells, a big
  // track tire on a compact's front). Those come off to the shelf and the
  // car goes back to its factory wheels and tires on that axle.
  function wheelsV2(s) {
    if (s.wheelsV2) return;
    if (s.wheelsV1) (s.cars || []).forEach(function (c) {
      var p = c.parts || {};
      if (!DR.CAR_WT[c.carId] || !p.ftires) return;
      var copied = p.ftires === p.rtires && p.fwheels === p.wheels, runner = /^fr_/.test(p.ftires);
      if (!(copied || runner) || !otherAxleBad(c)) return;
      s.inv = s.inv || [];
      // (runners were bought; the copies came from the old matching-tires option)
      var wst = runner && /^([a-z]+)/.exec(p.fwheels || '');
      if (p.fwheels) s.inv.push({ uid: s.uid++, cat: 'fwheels', id: p.fwheels, price: wst && DR.WHEEL_STYLES[wst[1]] ? DR.WHEEL_STYLES[wst[1]].price : 0 });
      s.inv.push({ uid: s.uid++, cat: 'ftires', id: p.ftires, price: runner && DR.TIRES[p.ftires] ? DR.TIRES[p.ftires].price : 0 });
      delete p.ftires; delete p.fwheels;
    });
    s.wheelsV2 = true;
  }
  function dieselV3(s) {
    if (s.dieselV3) return;
    var M = { tclu: 'dc30', tclu7: 'dc30', tcbt: 'dc30', tcbtlu: 'dc30' };
    (s.cars || []).forEach(function (c) {
      var e = DR.ENGINES[c.engine || (DR.CARS[c.carId] || {}).engine];
      if (e && e.diesel && c.parts && M[c.parts.converter]) c.parts.converter = M[c.parts.converter];
    });
    s.dieselV3 = true;
  }
  function dieselV2(s) {
    if (s.dieselV2) return;
    var M = {
      injectors: { inj0: 'dinj25', inj1: 'dinj25', inj2: 'dinj50', inj3: 'dinj100', inj4: 'dinj200', inj5: 'dinj300', inj6: 'dinjr' },
      fuelpump: { fpm1: 'dlift', fpe1: 'dlift', fpe2: 'dcp3s', fp0: 'dlift', fp1: 'dlift', fp2: 'dcp3s', fp3: 'dcp3d', fp4: 'dcp3t', fp5: 'dcp3t' },
      ecu: { ecu0: 'dtune', ecu1: 'dtune', ecu2: 'drace', ecu3: 'drace' },
      converter: { tcl: 'dc26', tc32: 'dc30', tcm: 'dc30', tc44: 'dc30', tch: 'dc30', tc55: 'dc30', tcp6: 'dc30', tcp7: 'dc30', tclu: 'dc30', tclu7: 'dc30', tcbt: 'dc30', tcbtlu: 'dc30' },
      clutch: { cl1: 'dcl1', cl2: 'dcl1', cl3: 'dcl2', cls: 'dcl2', cl4: 'dcl3', cl5: 'dcl3' }
    };
    (s.cars || []).forEach(function (c) {
      var e = DR.ENGINES[c.engine || (DR.CARS[c.carId] || {}).engine];
      if (!e || !e.diesel || !c.parts) return;
      var p = c.parts;
      Object.keys(M).forEach(function (cat) { if (p[cat] && M[cat][p[cat]]) p[cat] = M[cat][p[cat]]; });
      var u = DR.FI[p.fi];
      if (u && u.price && !u.diesel) p.fi = u.type !== 'turbo' ? undefined : u.flow <= 700 ? 'd_s366' : u.flow <= 1000 ? 'd_s480' : u.flow <= 1700 ? 'd_cmp' : 'd_tri';
      if (!p.fi) delete p.fi;
    });
    s.dieselV2 = true;
  }
  function vbV2(s) {
    if (s.vbV2) return;
    (s.cars || []).forEach(function (c) {
      var p = c.parts || {}, vb = DR.VB_OF[p.shifter];
      if (!vb || c.ai || DR.TRANS[DR.partId('trans', c)].type !== 'auto') return;
      if (!p.valvebody) p.valvebody = vb;
      delete p.shifter;
    });
    s.vbV2 = true;
  }
  // Pro Mods and dragsters are tube-chassis race cars already: weight
  // reduction, cages, a tube chassis and battery moves don't apply to them
  // (Nov 15). Anything fitted goes back on the shelf, to sell or reuse.
  function raceCarV1(s) {
    if (s.raceCarV1) return;
    (s.cars || []).forEach(function (c) {
      if (!DR.CARS[c.carId] || DR.CARS[c.carId].shell !== Infinity) return;
      var p = c.parts || {};
      DR.RACE_CAR_NO.forEach(function (cat) {
        if (!p[cat] || p[cat] === 'stock') return;
        var o = DR.PART_CATS[cat] && DR.PART_CATS[cat].options.filter(function (x) { return x.id === p[cat]; })[0];
        s.inv.push({ uid: s.uid++, cat: cat, id: p[cat], price: o ? o.price || 0 : 0 });
        delete p[cat];
      });
    });
    s.raceCarV1 = true;
  }
  // The pickups got their own factory tires (Nov 28: the Lightning's
  // 295/45ZR18, the Ram's LT265/70R17, the C1500's P235/75R15; they used to
  // borrow a shop tire). A spare set on the trailer still on the truck's
  // own wheels with the old factory id is that factory set: it follows. (A
  // shop 305/30R20 on 20 in wheels stays what it is.)
  var TRUCK_TIRE_WAS = { lightning: 'st_305', diesel: 'st_305', hauler: 'st_255' };
  // (owner, Dec 6) an intercooler can't go on a draw-through: a car that has
  // both comes out of it with the intercooler on the shelf, once
  // (owner, Dec 6) the two wheel sets: a part the same on both (the
  // circuit set started as a copy of what was on) is one part on both
  // sets, with the wear of the one on the car (wheelsets.js: wset.share)
  function wsShareV1(s) {
    if (s.wsShareV1) return;
    (s.cars || []).forEach(function (c) {
      var w = c.wset; if (!w || w.share) return;
      w.share = {}; w.off = w.off || {};
      ['wheels', 'fwheels', 'rtires', 'ftires'].forEach(function (k) {
        var a = c.parts && c.parts[k] != null ? c.parts[k] : null, b = w.off[k] != null ? w.off[k] : null;
        if (a === b) { w.share[k] = true; if (w.wear) delete w.wear[k]; }
      });
    });
    s.wsShareV1 = true;
  }
  function dtIcV1(s) {
    if (s.dtIcV1) return;
    (s.cars || []).forEach(function (c) {
      var p = c.parts || {};
      if (!p.ic || p.ic === 'stock' || !DR.drawThruOn || !DR.drawThruOn(c)) return;
      var opt = DR.getOption('ic', c, p.ic) || {};
      s.inv = s.inv || []; s.inv.push({ uid: s.uid++, cat: 'ic', id: p.ic, price: opt.price || 0, eng: G.isEngineBound('ic') ? c.engine : undefined, car: G.isCarBound('ic') ? c.carId : undefined, from: c.uid });
      c.spent = Math.max(0, (c.spent || 0) - (opt.price || 0));
      delete p.ic;
    });
    s.dtIcV1 = true;
  }
  function truckTiresV1(s) {
    if (s.truckTiresV1) return;
    ((s.pit && s.pit.sets) || []).forEach(function (z) {
      var was = TRUCK_TIRE_WAS[z.car], car = DR.CARS[z.car];
      if (was && car && z.tire === was && (!z.wheel || z.wheel === 'stock' || z.wheel === DR.stockPart('wheels', { carId: z.car, parts: {} }))) z.tire = car.tire;
    });
    s.truckTiresV1 = true;
  }
  // Tire height (Nov 28): each car's wells take a tire only so tall (the
  // ride height, fender work and tubs move it). A car already on tires that
  // are now too tall gets what fixes it, free, once: its coilovers raised
  // just enough, its lowering springs off to the shelf, mini-tubs or full
  // tubs at the back, fender work up front.
  function tallAxles(c) {
    var w = DR.wheelsTires(c);
    if (!w || w.legacy) return [];
    return [[w.axD, w.tD], [w.axO, w.tO]].filter(function (a) { return DR.heightIssue(c, a[0], a[1]); }).map(function (a) { return a[0]; });
  }
  function bigWheelsV1(s) {
    if (s.bigWheelsV1) return;
    (s.cars || []).forEach(function (c) {
      if (!DR.CAR_WT[c.carId] || !DR.WELL_HT) return;
      c.parts = c.parts || {}; c.tune = c.tune || {};
      var bad = tallAxles(c);
      if (!bad.length) return;
      var st = c.activeSetup && (c.setups || []).filter(function (x) { return x.name === c.activeSetup; })[0];
      function setTune(k, v) { if (v == null) delete c.tune[k]; else c.tune[k] = v; if (st) { st.tune = st.tune || {}; if (v == null) delete st.tune[k]; else st.tune[k] = v; } }
      // coilovers: raise the axle just enough (as far as raising helps)
      var sp = DR.getOption('springs', c);
      if (sp.adjS) bad.forEach(function (ax) {
        var k = ax === 'front' ? 'rideF' : 'rideR', was = c.tune[k], top = Math.min(sp.ride[1] * 1000, DR.RAISE_MAX / 2 * 25.4);
        for (var v = Math.max(Math.ceil((was || 0) / 5) * 5, Math.round(sp.ride[0] * 1000)); v <= top + 0.01; v += 5) { setTune(k, v); if (tallAxles(c).indexOf(ax) < 0) return; }
        setTune(k, was);
      });
      // lowering springs back to stock (onto the shelf) and/or tubs at the
      // back, fender work up front: whichever fixes it with the least given
      // away (the lowering springs stay if that's as cheap)
      bad = tallAxles(c);
      if (bad.length) {
        var best = null;
        (sp.low ? [false, true] : [false]).forEach(function (off) {
          var keep = JSON.stringify(c.parts), cost = 0;
          if (off) delete c.parts.springs;
          var bad2 = tallAxles(c);
          [['rear', 'tubs', ['rw1', 'tub1', 'tub2']], ['front', 'fwells', ['fw1', 'fw2']]].forEach(function (x) {
            if (bad2.indexOf(x[0]) < 0 || !DR.partApplies(x[1], c)) return;
            var was = c.parts[x[1]], cur = DR.getOption(x[1], c), done = null;
            x[2].forEach(function (id) {
              var o = DR.getOption(x[1], c, id);
              if (done || !o || o.id !== id || ((cur.tubW || 0) >= (o.tubW || 0) && (cur.wellR || 0) >= (o.wellR || 0) && (cur.wellF || 0) >= (o.wellF || 0))) return;
              c.parts[x[1]] = id;
              if (tallAxles(c).indexOf(x[0]) < 0) done = o;
            });
            if (done) cost += done.price || 0; else if (was) c.parts[x[1]] = was; else delete c.parts[x[1]];
          });
          var res = { off: off, parts: JSON.stringify(c.parts), left: tallAxles(c).length, cost: cost };
          c.parts = JSON.parse(keep);
          if (!best || res.left < best.left || (res.left === best.left && res.cost < best.cost)) best = res;
        });
        if (best.left < bad.length) {
          if (best.off) (s.inv = s.inv || []).push({ uid: s.uid++, cat: 'springs', id: c.parts.springs, price: sp.price || 0 });
          c.parts = JSON.parse(best.parts);
        }
      }
      // still too tall: front runners swap for a shorter set; anything else
      // goes back to the factory tires and wheels on that axle (what came off
      // onto the shelf)
      tallAxles(c).forEach(function (ax) {
        var drive = DR.axleOf(c, 'wheels') === ax, tc = drive ? 'rtires' : 'ftires', wc = drive ? 'wheels' : 'fwheels', t = DR.tireSpec(c, tc);
        var shelf = function (cat) { var o = DR.getOption(cat, c, c.parts[cat]); (s.inv = s.inv || []).push({ uid: s.uid++, cat: cat, id: c.parts[cat], price: o && o.id === c.parts[cat] ? o.price || 0 : 0 }); };
        if (t.kind === 'Front Runner') {
          var w = DR.wheelSpec(c, wc), alt = ['fr_24', 'fr_22'].filter(function (id) { var x = DR.tireSpec(c, tc, id); return DR.tireFits(x, w) && !DR.heightIssue(c, ax, x); })[0];
          if (alt) { shelf(tc); c.parts[tc] = alt; return; }
        }
        if (c.parts[tc] && c.parts[tc] !== DR.CARS[c.carId].tire) { shelf(tc); delete c.parts[tc]; }
        if (c.parts[wc] && c.parts[wc] !== 'stock') { shelf(wc); delete c.parts[wc]; }
      });
    });
    // a circuit setup (a tuner's test day) set lower than the tires now
    // allow: its ride heights give way to the car's own
    (s.cars || []).forEach(function (c) {
      var set = c.ctune && c.ctune.set;
      if (!set || (set.rideF == null && set.rideR == null) || !DR.CAR_WT[c.carId]) return;
      var cc = JSON.parse(JSON.stringify(c)); cc.tune = cc.tune || {}; for (var k in set) cc.tune[k] = set[k];
      if (tallAxles(cc).length && !tallAxles(c).length) { delete set.rideF; delete set.rideR; }
    });
    s.bigWheelsV1 = true;
  }
  // Front-drive cars (Nov 15): rear-drive rear suspension and a driveshaft
  // don't apply to them (off to the shelf); their axles are front
  // halfshafts of the same strength.
  function fwdPartsV1(s) {
    if (s.fwdPartsV1) return;
    var AX = { ra1: 'fa1', ra2: 'fa2', ra3: 'fa3' };
    (s.cars || []).forEach(function (c) {
      if (!DR.CARS[c.carId] || DR.driveOf(c) !== 'FWD') return;
      var p = c.parts || {};
      ['rearsusp', 'driveshaft'].forEach(function (cat) {
        if (!p[cat] || p[cat] === 'stock' || /^rf/.test(p[cat])) return;
        var o = DR.PART_CATS[cat].options.filter(function (x) { return x.id === p[cat]; })[0];
        s.inv.push({ uid: s.uid++, cat: cat, id: p[cat], price: o ? o.price || 0 : 0 });
        delete p[cat];
      });
      if (AX[p.rearend]) p.rearend = AX[p.rearend];
    });
    s.fwdPartsV1 = true;
  }
  function tubeV2(s) {
    if (s.tubeV2) return;
    (s.cars || []).forEach(function (c) {
      var p = c.parts || {};
      if (p.weight !== 'w4') return;
      delete p.weight;
      if (p.chassis && p.chassis !== 'stock') s.inv.push({ uid: s.uid++, cat: 'chassis', id: p.chassis, price: (DR.getOption('chassis', c, p.chassis) || {}).price || 0 });
      p.chassis = 'ct';
    });
    (s.inv || []).forEach(function (it) { if (it.cat === 'weight' && it.id === 'w4') { it.cat = 'chassis'; it.id = 'ct'; } });
    s.tubeV2 = true;
  }
  function carbV2(s) {
    if (s.carbV2) return;
    (s.cars || []).forEach(function (c) {
      var p = c.parts || (c.parts = {}), eng = DR.ENGINES[c.engine || DR.CARS[c.carId].engine];
      if (!eng || !eng.carb) return;
      var conv = p.carb === 'mpfi' || p.carb === 'mpfis', tbi = p.carb === 'tbi' || p.carb === 'tbi2';
      if (conv) {
        delete p.carb; p.intake = 'mpi';
        if (!p.injectors || p.injectors === 'stock') p.injectors = 'inj0';
        if (!p.throttle || p.throttle === 'stock') p.throttle = 'tbm';
        if (!p.ecu || p.ecu === 'stock' || p.ecu === 'ecu0' || p.ecu === 'ecu1') p.ecu = 'ecu2';
      }
      var pump = p.fuelpump || 'stock';
      if (conv || tbi) { if (pump === 'stock' || pump === 'fpm1' || pump === 'fpe1' || pump === 'fpe2') p.fuelpump = 'fp1'; }
      else if (pump === 'fp0' || pump === 'fp1') p.fuelpump = 'fpe1';
      else if (pump === 'fp2' || pump === 'fp3') p.fuelpump = 'fpe2';
    });
    (s.inv || []).forEach(function (it) { if (it.cat === 'carb' && (it.id === 'mpfi' || it.id === 'mpfis')) { it.cat = 'intake'; it.id = 'mpi'; } });
    s.carbV2 = true;
  }
  function migrate4(s) {
    var c = s.career;
    if (c && c.won) {
      var won = {}, sp = {};
      Object.keys(c.won).forEach(function (id) { var p = id.split('.'); won[(+p[0] + 1) + '.' + p[1]] = c.won[id]; });
      Object.keys(c.sponsor || {}).forEach(function (si) { sp[+si + 1] = c.sponsor[si]; });
      c.won = won; c.sponsor = sp; c.stage = (c.stage || 0) + 1;
    }
    s.v = 5;
  }

  // Saves live in the web view's storage; in the installed app they're also
  // mirrored to the phone's native storage (Capacitor Preferences), which
  // the OS doesn't clear when it's short of space (iOS can clear web
  // storage). G.restoreNative puts a mirrored save back before boot.
  function prefs() { var C = globalThis.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.Preferences || null; }
  var mirrorT = 0;
  // Tester tool: the whole save as it was just before the last race (one
  // level), kept apart from the save itself
  var UNDO_KEY = 'pixeldrag_undo_v1';
  G.snapshotRace = function () { try { localStorage.setItem(UNDO_KEY, JSON.stringify({ at: Date.now(), car: (G.car() && DR.CARS[G.car().carId] || {}).name || '', s: G.state })); } catch (e) { /* storage full or off */ } };
  G.undoInfo = function () { try { var u = JSON.parse(localStorage.getItem(UNDO_KEY)); return u && u.s ? u : null; } catch (e) { return null; } };
  G.undoRace = function () {
    var u = G.undoInfo(); if (!u) return false;
    try { localStorage.setItem(KEY, JSON.stringify(u.s)); localStorage.removeItem(UNDO_KEY); } catch (e) { return false; }
    G.load(); G.save();
    return true;
  };
  G.save = function () {
    var json;
    try { json = JSON.stringify(G.state); localStorage.setItem(KEY, json); } catch (e) { /* storage unavailable */ }
    var P = prefs();
    if (P && json) { clearTimeout(mirrorT); mirrorT = setTimeout(function () { try { P.set({ key: KEY, value: json }); } catch (e) { /* ignore */ } }, 400); }
  };
  G.restoreNative = function () {
    var P = prefs();
    if (!P) return Promise.resolve(false);
    var have = null; try { have = localStorage.getItem(KEY); } catch (e) { /* ignore */ }
    return P.get({ key: KEY }).then(function (r) {
      if (!have && r && r.value) { try { localStorage.setItem(KEY, r.value); return true; } catch (e) { /* ignore */ } }
      return false;
    }, function () { return false; });
  };
  // a save as text, to back it up or move it to another phone
  G.exportSave = function () { return JSON.stringify(G.state); };
  G.importSave = function (text) {
    // (a bug report carries the save after its first lines: take the save)
    var t = String(text).trim(), a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a > 0 && b > a) t = t.slice(a, b + 1);
    var s; try { s = JSON.parse(t); } catch (e) { return 'That isn\'t a save'; }
    if (!s || typeof s !== 'object' || !s.v || !Array.isArray(s.cars)) return 'That isn\'t a save';
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { return 'Couldn\'t store it'; }
    G.load(); G.save();
    return '';
  };
  G.reset = function () { G.state = G.defaults(); G.save(); };

  G.newInst = function (carId) {
    var car = DR.CARS[carId];
    return { uid: G.state.uid++, carId: carId, engine: car.engine, parts: {}, tune: {}, vis: {}, color: car.col, stripe: '', rim: '#c8c8c8', spent: car.price, best: {}, damage: null };
  };
  G.car = function () {
    var s = G.state;
    for (var i = 0; i < s.cars.length; i++) if (s.cars[i].uid === s.active) return s.cars[i];
    return s.cars[0] || null;
  };
  // sim mode: the game shows the numbers and leaves the reading of them to you
  G.simMode = function () { return G.state.settings.sim !== false; };
  G.spec = function (inst) { return DR.buildSpec(inst || G.car()); };

  G.canAfford = function (p) { return G.state.money >= p; };
  G.pay = function (p) { G.state.money -= p; G.save(); };
  G.earn = function (p) { G.state.money += p; G.state.stats.earned += Math.max(0, p); G.save(); };

  // first-car choices: every car up to $8k except the Fox GT, which runs
  // with the first league's boss stock and is his car to win instead
  DR.NOT_STARTERS = { fox: 1 };
  G.starters = ['hachi'].concat(Object.keys(DR.CARS).filter(function (id) { return id !== 'hachi' && !DR.NOT_STARTERS[id] && DR.CARS[id].price <= 8000; })
    .sort(function (a, b) { return DR.CARS[b].price - DR.CARS[a].price; }));
  // The one-time conversions G.load runs for older saves (each marks itself
  // done). A new game is in today's format already, so it starts with them
  // all marked done: without this, its first reload ran every one on the
  // new player's cars (front tires and wheels deleted, beadlocks swapped,
  // a shifter turned into a valve body, traction control switched back on,
  // sim mode off). (Not in G.defaults: G.load fills an old save's missing
  // keys from the defaults before it converts.) A new conversion goes here too.
  G.CONVERTED = ['simDefault2', 'carbV2', 'tubeV2', 'vbV2', 'turboV2', 'dieselV2', 'dieselV3', 'wheelsV1', 'wheelsV2', 'raceCarV1', 'fwdPartsV1', 'tcV2', 'truckTiresV1', 'bigWheelsV1'];
  G.newGame = function (starterId) {
    G.state = G.defaults();
    G.CONVERTED.forEach(function (k) { G.state[k] = true; });
    var inst = G.newInst(starterId);
    inst.spent = Math.round(DR.CARS[starterId].price * 0.5);
    G.state.cars.push(inst); G.state.active = inst.uid; G.state.started = true;
    G.save();
  };

  // ---------------------------------------------------------------- cars
  // Garage slots: home.js replaces these with the bays of where you live
  G.carSlots = function () { var c = G.state.career || {}, n = 0; for (var k in c.sponsor || {}) if (c.sponsor[k].paid) n++; return 1 + n; };
  G.slotFree = function () { return G.state.cars.length < G.carSlots(); };
  // trId: the other factory gearbox picked at the dealer (DR.TRANS_CHOICE)
  G.transChoice = function (carId, trId) { return (DR.TRANS_CHOICE[carId] || []).filter(function (c) { return c[0] === trId; })[0] || null; };
  G.buyCar = function (carId, trId) {
    var ch = G.transChoice(carId, trId), p = DR.CARS[carId].price + (ch ? ch[1] : 0);
    if (!G.canAfford(p) || !G.slotFree()) return false;
    G.pay(p);
    var inst = G.newInst(carId);
    if (ch) { inst.facTrans = ch[0]; inst.spent = p; }
    G.state.cars.push(inst); G.state.active = inst.uid; G.save();
    return inst;
  };
  G.carValue = function (inst) { return Math.round(inst.spent * 0.6 / 50) * 50; };
  G.sellCar = function (uid) {
    var s = G.state;
    if (s.cars.length <= 1) return false;
    for (var i = 0; i < s.cars.length; i++) if (s.cars[i].uid === uid) {
      G.earn(G.carValue(s.cars[i]));
      s.cars.splice(i, 1);
      if (s.active === uid) s.active = s.cars[0].uid;
      G.save(); return true;
    }
    return false;
  };

  // ---------------------------------------------------------------- parts
  // Parts work like a real garage: the shop sells parts into your inventory
  // (G.state.inv) and you fit them to a car in the garage. Taking a part off
  // puts it back on the shelf, so it can go on another car or be sold.
  // Engine parts (intake, cams, turbos...) are made for one engine.
  //   item: { uid, cat, id, price, eng }
  G.isEngineBound = function (cat) { return DR.ENGINE_BOUND.indexOf(cat) >= 0; };
  G.isCarBound = function (cat) { return DR.CAR_BOUND.indexOf(cat) >= 0; };
  // The catalog entry for an inventory item (as it would be on this car).
  G.itemOption = function (item) {
    var inst = G.car(), ctx = { carId: inst.carId, engine: item.eng || inst.engine, parts: {}, tune: {} };
    var opts = DR.partOptions(item.cat, ctx);
    for (var i = 0; i < opts.length; i++) if (opts[i].id === item.id) return opts[i];
    return null;
  };
  G.partName = function (item) {
    var base = partBaseName(item), used = item.wear > 0.005 ? ' (used, ' + Math.round(item.wear * 100) + '% worn)' : '';
    // a factory part says what it came off
    if (item.stock && !G.isEngineBound(item.cat) && item.cat !== 'engine' && item.car && DR.CARS[item.car]) return base + ' (' + DR.CARS[item.car].name.replace(/ '\d+$/, '') + ')' + used;
    if (!item.stock && G.isCarBound(item.cat) && item.car && DR.CARS[item.car]) return base + ' (for the ' + DR.CARS[item.car].name.replace(/ '\d+$/, '') + ')' + used;
    if (item.stock && G.isEngineBound(item.cat) && DR.ENGINES[item.eng]) return base + ' (' + DR.ENGINES[item.eng].name.replace(/ \(.*\)$/, '') + ')' + used;
    return base + used;
  };
  function partBaseName(item) {
    if (item.cat === 'engine') return DR.ENGINES[item.id].name;
    if (item.cat === 'trans') return DR.TRANS[item.id].name;
    // (factory drive tires: the car's own size)
    if (item.cat === 'rtires' && item.stock && item.car && DR.CAR_WT && DR.CAR_WT[item.car]) return 'Factory Tires ' + DR.CAR_WT[item.car][DR.CARS[item.car].drive === 'FWD' ? 2 : 3];
    if (item.cat === 'rtires' || (item.cat === 'ftires' && DR.TIRES[item.id])) return DR.TIRES[item.id].name;
    var wm = (item.cat === 'wheels' || item.cat === 'fwheels') && /^(street|forged|drag|bead)(\d+)x([\d.]+)$/.exec(item.id);
    if (wm) return DR.WHEEL_STYLES[wm[1]].name + ' ' + wm[2] + 'x' + wm[3];
    if (item.cat === 'fi') return DR.FI[item.id].name;
    var inst = G.car(), ctx = { carId: inst.carId, engine: item.eng || inst.engine, parts: {}, tune: {} };
    var opts = DR.partOptions(item.cat, ctx);
    for (var i = 0; i < opts.length; i++) if (opts[i].id === item.id) return opts[i].name.replace(' (Factory)', '');
    return item.id;
  }
  // '' when the item can go on this car, otherwise why not.
  G.partFitIssue = function (item, inst) {
    // a generic factory part only fits the model it came off
    if (item.stock && (item.id === 'stock' || item.cat === 'rtires') && !G.isEngineBound(item.cat) && item.car && item.car !== inst.carId) return 'Factory part for the ' + DR.CARS[item.car].name;
    if (DR.partId(item.cat, inst) === item.id && (item.id !== 'stock' || DR.stockPart(item.cat, inst) === 'stock')) return 'Already on this car';
    if (G.isEngineBound(item.cat) && item.eng !== inst.engine) return DR.ENGINES[item.eng] ? 'Made for the ' + DR.ENGINES[item.eng].name : 'Made for another engine';
    if (G.isCarBound(item.cat) && item.car && item.car !== inst.carId && DR.CARS[item.car]) return 'Made for the ' + DR.CARS[item.car].name;
    if (!DR.partApplies(item.cat, inst)) {
      if (item.cat === 'clutch' || item.cat === 'flywheel') return 'Needs a manual gearbox';
      if (item.cat === 'converter' || item.cat === 'transbrake') return 'Needs an automatic';
      if (item.cat === 'ic' || item.cat === 'launch') return 'Needs a turbo or supercharger';
      if (item.cat === 'wastegate' || item.cat === 'bov') return 'Needs a turbo';
      if (item.cat === 'nosctrl' || item.cat === 'nosheat' || item.cat === 'nosbottle') return 'Needs a nitrous kit';
      if (item.cat === 'headers') return 'A turbo car takes a turbo manifold instead (Power Adders)';
      if (item.cat === 'injectors' || item.cat === 'ecu' || item.cat === 'throttle') return 'This engine is carbureted: it needs a Multiport EFI Manifold first (Intake Manifold)';
      if (item.cat === 'carb') return DR.hasMpi(inst) ? 'This engine runs port fuel injection now (Multiport EFI Manifold)' : 'Only for an engine that came with a carburetor';
      return 'Does not fit this car';
    }
    if (item.cat === 'ic' && DR.drawThruOn && DR.drawThruOn(inst)) return 'Can\'t go on a draw-through: the fuel would drop out in it';
    if (item.cat === 'weight' && DR.getOption('chassis', inst).tube) return 'A tube chassis is already as light as it gets';
    if (item.cat === 'engine' && item.id === inst.engine) return 'Already in this car';
    if (item.cat === 'engine') { var fit = DR.swapFit(inst, item.id); if (fit.block) return fit.block; }
    if (item.cat === 'trans' && item.id && !DR.transFits(inst, item.id)) {
      var tf = DR.TRANS[item.id] || {}, tw = tf.fam ? DR.transOffer(inst, tf.fam).why : '';
      if (tw) return tw;
      if (tf.fam && DR.ENGINES[inst.engine].diesel) return 'Behind a diesel only its race build (Stage ' + (DR.TFAM[tf.fam].dslRace || 3) + ' and up)';
      return DR.transMount(inst) === 'T' ? 'A rear-drive gearbox: this car takes a transaxle' : 'A transaxle only fits a car with a sideways engine and its factory driveline';
    }
    if (item.cat === 'converter' && DR.getOption('converter', inst, item.id).lockup && !DR.TRANS[DR.partId('trans', inst)].lu) return 'Needs a lockup-capable automatic (a Powerglide or TH400 built to Stage 4, or a factory electronic one)';
    if (item.cat === 'layout') {
      if (!DR.partOptions('layout', inst).some(function (o) { return o.id === item.id; })) return 'Does not fit this car';
      var opt = DR.getOption('layout', inst, item.id);
      if (opt.tv && DR.ENGINES[inst.engine].mount === 'L') return 'The ' + DR.ENGINES[inst.engine].name + ' sits lengthways: it needs the lengthways conversion';
    }
    return '';
  };
  G.invFor = function (cat) { return G.state.inv.filter(function (it) { return it.cat === cat; }); };
  G.ownedCount = function (cat, id) { return G.state.inv.filter(function (it) { return it.cat === cat && it.id === id; }).length; };
  G.partSellValue = function (item) { return Math.round((item.stock ? item.val || 0 : (item.price || 0) * 0.5) * (1 - 0.9 * (item.wear || 0)) / 10) * 10; };
  // Whether the factory "part" in a slot is a real part you can take off and
  // keep: not pump gas, an empty nitrous slot, the factory weight or layout,
  // or the block (studs, girdles and sleeves go on the same block); a
  // factory turbo's bits only when the engine came boosted.
  var NO_PART = { logger: 1, align: 1, wmi: 1, safety: 1, weight: 1, layout: 1, fueltype: 1, launch: 1, nitrous: 1, nosctrl: 1, nosheat: 1, nosbottle: 1, transbrake: 1, wheeliebar: 1, aero: 1, chassis: 1, block: 1, tubs: 1 };
  var FI_PARTS = { fi: 1, ic: 1, wastegate: 1, bov: 1 };
  G.stockIsPart = function (cat, inst) {
    if (cat === 'engine') return true;
    if (NO_PART[cat] || !DR.partApplies(cat, inst)) return false;
    if (FI_PARTS[cat]) return !!DR.ENGINES[inst.engine].fi;
    return true;
  };
  // What a used factory part is worth: an engine about a third of a new
  // one, anything else about 20% of the cheapest new part of its kind.
  G.stockValue = function (cat, inst, id) {
    if (cat === 'engine') return Math.round(DR.ENGINES[id].price * 0.35 / 10) * 10;
    // an original carb is worth what the restorers pay for one
    if (cat === 'carb' && id === 'stock' && DR.ENGINES[inst.engine].carb) return DR.ENGINES[inst.engine].carb.val || 100;
    var cheapest = DR.partOptions(cat, inst).filter(function (o) { return o.price; }).sort(function (a, b) { return a.price - b.price; })[0];
    return Math.max(10, Math.round((cheapest ? cheapest.price : 100) * 0.2 / 10) * 10);
  };

  // Moves the part installed in `cat` to the inventory. A factory part goes
  // too (as a used factory part, worth a little), unless it leaves with its
  // engine (keepStock: the engine's own factory bits stay on it).
  function stash(inst, cat, keepStock) {
    var id = DR.partId(cat, inst);
    if (id === DR.stockPart(cat, inst)) {
      if (keepStock || !G.stockIsPart(cat, inst)) { if (!keepStock && inst.wear) delete inst.wear[cat]; return null; }
      var st = { uid: G.state.uid++, cat: cat, id: id, price: 0, stock: true, val: G.stockValue(cat, inst, id), from: inst.uid };
      if (G.isEngineBound(cat)) st.eng = inst.engine; else if (id === 'stock' || G.isCarBound(cat) || cat === 'rtires') st.car = inst.carId;
      wearOff(inst, cat, st);
      G.state.inv.push(st);
      return st;
    }
    var opt = DR.getOption(cat, inst, id);
    var item = { uid: G.state.uid++, cat: cat, id: id, price: opt.price || 0, eng: G.isEngineBound(cat) ? inst.engine : undefined, car: G.isCarBound(cat) ? inst.carId : undefined, from: inst.uid };
    wearOff(inst, cat, item);
    G.state.inv.push(item);
    inst.spent = Math.max(0, inst.spent - item.price);
    return item;
  }
  // a consumable coming off keeps its wear; the slot starts fresh
  function wearOff(inst, cat, item) {
    var w = inst.wear && inst.wear[cat];
    if (w && w.w > 0.005 && item) { item.wear = Math.round(w.w * 1000) / 1000; item.passes = w.n; }
    if (inst.wear) delete inst.wear[cat];
  }
  function clearTune(inst, cat, fiWas) {
    if (cat === 'engine') { delete inst.tune.boost; delete inst.tune.launchRpm; delete inst.tune.shiftRpm; delete inst.tune.revLimit; }
    // a new carb comes with its own jets
    if (cat === 'engine' || cat === 'carb') delete inst.tune.jets;
    if (cat === 'fi' && (fiWas === 'none' || DR.partId('fi', inst) === 'none')) delete inst.tune.boost;
    if (cat === 'trans') delete inst.tune.gears;
    if (cat === 'rtires') delete inst.tune.psi;
    if (cat === 'rearsusp') delete inst.tune.antiSquat;
    if (['heads', 'cams', 'valvetrain', 'pistons', 'rods', 'crank', 'oiling', 'ecu'].indexOf(cat) >= 0) delete inst.tune.shiftRpm;
  }
  function setPart(inst, cat, id) {
    var fiWas = DR.partId('fi', inst);
    if (cat === 'engine') {
      DR.ENGINE_BOUND.forEach(function (c) { stash(inst, c, true); delete inst.parts[c]; });
      stash(inst, 'engine');
      inst.engine = id;
      if (inst.damage && inst.damage.engine) inst.damage = null;
      // a gearbox that doesn't go with the new engine comes off to the shelf
      // (a transaxle of another engine; the new one's own goes in)
      if (inst.parts.trans && !DR.transFits(inst, inst.parts.trans)) { stash(inst, 'trans'); delete inst.parts.trans; delete inst.tune.gears; }
    } else {
      stash(inst, cat);
      if (id === DR.stockPart(cat, inst)) delete inst.parts[cat]; else inst.parts[cat] = id;
      if (cat === 'trans' && inst.damage && inst.damage.trans) inst.damage = null;
      if (cat === 'rearend' && inst.damage && inst.damage.axle) inst.damage = null;
      if (cat === 'chassis' && inst.damage && inst.damage.chassis) inst.damage = null;
    }
    clearTune(inst, cat, fiWas);
    if (cat === 'layout') swapBoxKind(inst);
    // (owner, Dec 6) an intercooler can't go on a draw-through: it comes off to the shelf
    if (inst.parts.ic && DR.drawThruOn && DR.drawThruOn(inst)) { stash(inst, 'ic'); delete inst.parts.ic; inst.icOff = true; }
    // the traction-control ECU comes with traction control switched on
    if (cat === 'ecu' && (DR.getOption('ecu', inst).ecu || 0) >= 3 && !(inst.tune && inst.tune.tcSlip > 0)) { inst.tune = inst.tune || {}; inst.tune.tcSlip = DR.TC_DEFAULT; }
  }
  DR.TC_DEFAULT = 12;
  // converting to (or back from) a lengthways driveline takes off a gearbox
  // that no longer fits; the conversion comes with a box of the right kind
  function swapBoxKind(inst) {
    var t = inst.parts.trans;
    if (t && !DR.transFits(inst, t)) { stash(inst, 'trans'); delete inst.parts.trans; delete inst.tune.gears; }
  }

  // the adapter a box from another family needs on this engine ($)
  G.transAdapter = function (inst, id) {
    var t = DR.TRANS[id];
    if (!t || !t.fam || inst.ai || id === DR.stockPart('trans', inst) || t.fam === (DR.TRANS[DR.stockPart('trans', inst)] || {}).fam) return 0;
    return DR.transOffer(inst, t.fam).adapter || 0;
  };
  // (owner, Dec 7) build the box in the car up a stage: the box comes out,
  // gets the stage's parts, goes back in (a job on the bench). o.free: paid
  // already (a package, the repair's "while it's apart"); o.noJob: no bench
  // time of its own.
  DR.TRANS_STAGE_H = 8;
  G.transBuild = function (inst, sid, o) {
    o = o || {};
    var cur = DR.partId('trans', inst), T = DR.TRANS[sid];
    if (!T || DR.transNext(inst).indexOf(sid) < 0) return { ok: false, msg: 'That stage doesn\'t go on this box' };
    if (!o.free && G.partUnlocked && !G.partUnlocked('trans', T.lvl, sid)) return { ok: false, msg: 'Stage ' + T.stage + ' isn\'t unlocked yet' };
    var step = o.free ? 0 : G.partPrice('trans', { price: DR.transStep(cur, sid) });
    if (!G.canAfford(step)) return { ok: false, msg: 'The build costs ' + DR.money(step) };
    G.pay(step); inst.spent += step;
    if (sid === DR.stockPart('trans', inst)) delete inst.parts.trans; else inst.parts.trans = sid;
    if (!o.noJob && G.work) G.work(inst, DR.TRANS_STAGE_H, T.name);
    G.save();
    return { ok: true, msg: 'Stage ' + T.stage + ' built: the box holds ' + T.holds + ' lb-ft' };
  };
  G.buyPart = function (cat, id) {
    var inst = G.car(), opt = DR.getOption(cat, inst, id), price = G.partPrice ? G.partPrice(cat, opt) : opt.price || 0;
    if (!G.canAfford(price)) return null;
    G.pay(price);
    var item = { uid: G.state.uid++, cat: cat, id: id, price: price, eng: G.isEngineBound(cat) ? inst.engine : undefined, car: G.isCarBound(cat) ? inst.carId : undefined };
    G.state.inv.push(item); G.save();
    return item;
  };
  G.installPart = function (inst, uid) {
    var inv = G.state.inv, item = null;
    for (var i = 0; i < inv.length; i++) if (inv[i].uid === uid) { item = inv[i]; inv.splice(i, 1); break; }
    if (!item) return { ok: false, msg: 'Part not found' };
    var why = G.partFitIssue(item, inst);
    if (why) { inv.push(item); return { ok: false, msg: why }; }
    // an engine swap pays the shop for the install (labour, adapters,
    // fabrication); it is work, not a part, so it never comes back
    var fee = item.cat === 'engine' ? DR.swapFit(inst, item.id).install : item.cat === 'trans' ? G.transAdapter(inst, item.id) : 0;
    if (fee && !G.canAfford(fee)) { inv.push(item); return { ok: false, msg: 'The install costs ' + DR.money(fee) }; }
    if (fee) G.pay(fee);
    setPart(inst, item.cat, item.id);
    // a tube chassis replaces the weight reduction stages
    if (item.cat === 'chassis' && DR.getOption('chassis', inst).tube && DR.partId('weight', inst) !== 'stock') setPart(inst, 'weight', 'stock');
    if (item.wear) { inst.wear = inst.wear || {}; inst.wear[item.cat] = { w: item.wear, n: item.passes || 0 }; }
    inst.spent += item.price;
    G.save();
    var icNote = inst.icOff ? ' (the intercooler went to your shelf: it can\'t go on a draw-through)' : ''; delete inst.icOff;
    return { ok: true, msg: 'Installed ' + G.partName(item) + icNote };
  };
  // Why a part can't come off right now ('' if it can).
  G.removeIssue = function (inst, cat) {
    var car = DR.CARS[inst.carId];
    if (cat === 'layout' && car.drive === 'FWD' && DR.ENGINES[inst.engine].mount === 'L') return 'The ' + DR.ENGINES[inst.engine].name + ' needs the lengthways conversion. Swap the engine out first.';
    return '';
  };
  // The factory part that goes back in when an aftermarket one comes off:
  // yours from the inventory if you kept it, else a used one bought for
  // what it's worth. { item, cost }
  G.factoryFor = function (inst, cat) {
    var id = DR.stockPart(cat, inst);
    var mine = G.state.inv.filter(function (it) { return it.stock && it.cat === cat && it.id === id && !G.partFitIssueStock(it, inst); })[0];
    if (!G.stockIsPart(cat, inst)) return { item: null, cost: 0 };
    return { item: mine || null, cost: mine ? 0 : G.stockValue(cat, inst, cat === 'engine' ? DR.CARS[inst.carId].engine : id) };
  };
  G.partFitIssueStock = function (it, inst) {
    if (it.id === 'stock' && !G.isEngineBound(it.cat) && it.car && it.car !== inst.carId) return 'other car';
    if (G.isEngineBound(it.cat) && it.eng !== inst.engine) return 'other engine';
    if (G.isCarBound(it.cat) && it.car && it.car !== inst.carId) return 'other car';
    return '';
  };
  // Back to the factory part; the old one goes to the inventory.
  G.removePart = function (inst, cat) {
    if (DR.partId(cat, inst) === DR.stockPart(cat, inst) || G.removeIssue(inst, cat)) return false;
    var f = G.factoryFor(inst, cat);
    if (f.cost && !G.canAfford(f.cost)) return false;
    if (f.item) G.state.inv.splice(G.state.inv.indexOf(f.item), 1); else if (f.cost) G.pay(f.cost);
    if (cat === 'engine') setPart(inst, 'engine', DR.CARS[inst.carId].engine);
    else { var fiWas = DR.partId('fi', inst); stash(inst, cat); delete inst.parts[cat]; clearTune(inst, cat, fiWas); if (cat === 'layout') swapBoxKind(inst); }
    G.save();
    return true;
  };
  // Parts straight from one of your cars to another. An aftermarket part
  // comes off (the donor goes back to its factory part, yours off the shelf
  // or a used one) and goes on. An engine (factory or not) is swapped: the
  // donor takes the engine coming out, so neither car sits without one, and
  // each engine keeps its own parts (heads, cams, turbo...).
  G.carsWith = function (target, cat) {
    var out = [];
    (G.state.cars || []).forEach(function (d) {
      if (d === target || d.uid === target.uid) return;
      var x = G.moveQuote(d, cat, target); if (x) out.push(x);
    });
    return out;
  };
  // { donor, cat, id, swap, name, issue, fee, cost } or null (nothing to move)
  G.moveQuote = function (d, cat, target) {
    var isEng = cat === 'engine', id = isEng ? d.engine : DR.partId(cat, d);
    if (!isEng && (!DR.partApplies(cat, d) || id === DR.stockPart(cat, d))) return null;
    if (isEng && id === target.engine) return null;
    var q = { donor: d, cat: cat, id: id, swap: isEng, fee: 0, cost: 0, issue: '' };
    q.name = isEng ? DR.ENGINES[id].name : DR.getOption(cat, d, id).name;
    var away = DR.Team && DR.Team.carAway;
    if (away && (away(d.uid) || away(target.uid))) q.issue = 'A car is at the track';
    else if (isEng) {
      q.issue = G.partFitIssue({ cat: 'engine', id: id }, target);
      var back = G.partFitIssue({ cat: 'engine', id: target.engine }, d);
      if (!q.issue && back && back !== 'Already in this car') q.issue = 'Your ' + DR.ENGINES[target.engine].name + ' can\'t go in the ' + DR.CARS[d.carId].name + ' in its place (' + back + ')';
      if (!q.issue && ((d.damage && d.damage.engine) || (target.damage && target.damage.engine))) q.issue = 'A blown engine: repair it first';
      q.fee = DR.swapFit(target, id).install + DR.swapFit(d, target.engine).install;
    } else {
      q.issue = G.partFitIssue({ cat: cat, id: id, eng: G.isEngineBound(cat) ? d.engine : undefined, car: G.isCarBound(cat) ? d.carId : undefined }, target) || G.removeIssue(d, cat);
      q.cost = G.factoryFor(d, cat).cost;
      if (cat === 'trans' && !q.issue) q.fee = G.transAdapter(target, id);
    }
    return q;
  };
  G.moveOver = function (d, cat, target) {
    var q = G.moveQuote(d, cat, target);
    if (!q) return { ok: false, msg: 'Nothing to move' };
    if (q.issue) return { ok: false, msg: q.issue };
    if (!G.canAfford(q.fee + q.cost)) return { ok: false, msg: 'That costs ' + DR.money(q.fee + q.cost) };
    var dn = DR.CARS[d.carId].name, tn = DR.CARS[target.carId].name;
    if (!q.swap) {
      if (!G.removePart(d, cat)) return { ok: false, msg: 'It wouldn\'t come off' };
      var it = G.state.inv.filter(function (x) { return x.cat === cat && x.id === q.id && x.from === d.uid; }).sort(function (a, b) { return b.uid - a.uid; })[0];
      var r = it ? G.installPart(target, it.uid) : { ok: false, msg: 'Part not found' };
      return r.ok ? { ok: true, msg: q.name + ' moved from the ' + dn + ' to the ' + tn } : r;
    }
    // the engine swap: each car gets the other's engine and its parts
    G.pay(q.fee);
    var dE = d.engine, tE = target.engine, keys = DR.ENGINE_BOUND.concat(['engine']);
    function take(inst) {
      var o = { parts: {}, wear: {}, spent: 0 };
      DR.ENGINE_BOUND.forEach(function (c) { if (inst.parts[c] != null) { o.parts[c] = inst.parts[c]; o.spent += DR.getOption(c, inst, inst.parts[c]).price || 0; delete inst.parts[c]; } });
      keys.forEach(function (c) { if (inst.wear && inst.wear[c]) { o.wear[c] = inst.wear[c]; delete inst.wear[c]; } });
      return o;
    }
    function put(inst, eng, o) {
      inst.engine = eng;
      Object.keys(o.parts).forEach(function (c) { inst.parts[c] = o.parts[c]; });
      if (Object.keys(o.wear).length) { inst.wear = inst.wear || {}; Object.keys(o.wear).forEach(function (c) { inst.wear[c] = o.wear[c]; }); }
      clearTune(inst, 'engine', null);
    }
    var fromD = take(d), fromT = take(target);
    d.spent = Math.max(0, (d.spent || 0) - fromD.spent + fromT.spent);
    target.spent = Math.max(0, (target.spent || 0) - fromT.spent + fromD.spent);
    put(target, dE, fromD); put(d, tE, fromT);
    G.save();
    return { ok: true, swap: true, msg: 'Engines swapped: the ' + DR.ENGINES[dE].name + ' is in the ' + tn + ', the ' + DR.ENGINES[tE].name + ' in the ' + dn };
  };
  // A quick upgrade package (DR.packagePlan): pay the package price, then
  // each part goes on the car (at its share of the discount) and anything
  // it replaces goes to the shelf. Sets the boost the package was built
  // around; the rest of the tune is the player's.
  G.buyPackage = function (inst, plan) {
    if (!plan.steps.length || !G.canAfford(plan.price)) return false;
    G.pay(plan.price);
    var k = plan.full ? plan.price / plan.full : 1;
    plan.steps.forEach(function (s) {
      if (s.cat === 'trans' && s.opt && s.opt.build) { G.transBuild(inst, s.id, { free: true }); return; }
      var item = { uid: G.state.uid++, cat: s.cat, id: s.id, price: Math.round((s.opt.price || 0) * k), eng: G.isEngineBound(s.cat) ? inst.engine : undefined, car: G.isCarBound(s.cat) ? inst.carId : undefined };
      G.state.inv.push(item);
      G.installPart(inst, item.uid);
    });
    if (plan.after.tune && plan.after.tune.boost != null) inst.tune.boost = plan.after.tune.boost;
    G.save();
    return true;
  };
  // Sold parts wait at the counter until your next race: buy one back for
  // what you sold it for, in case a sale was a mistake.
  G.sellPart = function (uid, noSave) {
    var inv = G.state.inv, sold = G.state.sold || (G.state.sold = []);
    for (var i = 0; i < inv.length; i++) if (inv[i].uid === uid) {
      var v = G.partSellValue(inv[i]);
      sold.unshift({ item: inv[i], v: v });
      if (sold.length > 30) sold.length = 30;
      inv.splice(i, 1); G.earn(v);
      if (!noSave) G.save();
      return v;
    }
    return 0;
  };
  G.sellParts = function (uids) {
    var t = 0;
    uids.forEach(function (u) { t += G.sellPart(u, true); });
    G.save(); return t;
  };
  G.buyBack = function (uid) {
    var sold = G.state.sold || [];
    for (var i = 0; i < sold.length; i++) if (sold[i].item.uid === uid) {
      if (!G.canAfford(sold[i].v)) return false;
      G.pay(sold[i].v); G.state.inv.push(sold[i].item); sold.splice(i, 1); G.save(); return true;
    }
    return false;
  };
  G.clearSold = function () { G.state.sold = []; };
  // Every aftermarket part comes off and goes to your shelf; the car keeps
  // its factory parts (and is worth that much).
  // What stripping a car costs: used factory parts for any you sold.
  G.stripCost = function (inst) {
    var cats = Object.keys(inst.parts).filter(function (c) { return DR.partId(c, inst) !== DR.stockPart(c, inst); });
    if (inst.engine !== DR.CARS[inst.carId].engine) cats.push('engine');
    return cats.reduce(function (t, c) { return t + G.factoryFor(inst, c).cost; }, 0);
  };
  G.stripCar = function (inst) {
    var n = G.state.inv.length;
    if (inst.engine !== DR.CARS[inst.carId].engine) G.removePart(inst, 'engine');
    Object.keys(inst.parts).forEach(function (c) { G.removePart(inst, c); });
    G.save();
    return G.state.inv.length - n;
  };

  // ---------------------------------------------------------------- running costs
  // What a race pass burns: fuel by power and fuel type, and the nitrous
  // actually sprayed (the tires wear instead: see wear). Paid automatically after every race against someone (never on
  // solo or test passes), and never more than you have.
  var FUEL_COST = { stock: 1, e85: 1.15, race: 1.8, meth: 1.5 };
  DR.runCost = function (S, nosT) {
    var k = 0.0006, fuel = k * Math.pow(S.peakHp, 1.8) * (FUEL_COST[S.fuelId] || 1);
    var nos = S.nosHp ? S.nosRated * (nosT == null ? 6 : nosT) * 0.035 : 0;
    var r = { fuel: Math.round(fuel), nos: Math.round(nos) };
    r.total = r.fuel + r.nos;
    return r;
  };
  G.payRunCost = function (S, nosT) {
    var c = DR.runCost(S, nosT);
    // a fuel sponsor's discount
    if (G.fuelDiscount && G.fuelDiscount()) { c.fuel = Math.round(c.fuel * (1 - G.fuelDiscount())); c.total = c.fuel + c.nos; }
    c.paid = Math.min(c.total, Math.max(0, G.state.money));
    if (c.paid) G.pay(c.paid);
    return c;
  };

  // ---------------------------------------------------------------- wear
  // Drive tires and clutch discs wear with the energy put through them:
  // the burnout, wheelspin and the clutch slipping off the line. Lives
  // from racers' figures: street tires take ~70 burnout-and-pass cycles,
  // drag radials 40-70, slicks 30-50 (fewer the more power), a clutch's
  // discs 60-170 hard launches (bigger clutches have more friction surface).
  G.WEAR_CATS = ['rtires', 'clutch'];
  // MJ per kg of tire. Drag tires last 1.75x what they used to (real drag
  // slicks stay useful for ~50 passes; see docs/features/tuner-v2.md)
  var DRAG_LIFE_K = 1.75;
  var TIRE_LIFE = { Street: 0.8 * DRAG_LIFE_K, 'Drag Radial': 0.67 * DRAG_LIFE_K, Slick: 1.25 * DRAG_LIFE_K, Track: 0.9, 'Race Slick': 0.8, 'Radial Slick': 1.6 * DRAG_LIFE_K, 'Front Runner': 1 };   // (radial slicks: longer life, M/T)
  // AWD (the owner, Dec 3): the front tires drive too, so they wear too;
  // the work is shared by the weight on each axle
  G.awdShare = function (S) { return S && S.drive === 'AWD' ? S.f || 0.5 : 0; };
  G.addWear = function (inst, S, sim, passes) {
    if (inst.ai) return;
    passes = passes || 1;
    inst.wear = inst.wear || {};
    var fs = G.awdShare(S), t = inst.wear.rtires || (inst.wear.rtires = { w: 0, n: 0 });
    t.w = Math.min(1, t.w + sim.tireE * (1 - fs) / (S.tire.m * (TIRE_LIFE[S.tire.kind] || 0.8) * (S.tire.life || 1) * 1e6)); t.n += passes;
    if (fs) {
      var ft = S.awdTire || S.tire, f = inst.wear.ftires || (inst.wear.ftires = { w: 0, n: 0 });
      f.w = Math.min(1, f.w + sim.tireE * fs / ((ft.m || S.tire.m) * (TIRE_LIFE[ft.kind] || 0.8) * (ft.life || 1) * 1e6)); f.n += passes;
    }
    if (S.trType !== 'auto' && S.clCapNew) {
      var c = inst.wear.clutch || (inst.wear.clutch = { w: 0, n: 0 });
      c.w = Math.min(1, c.w + sim.clutchE / (S.clCapNew * 0.02e6)); c.n += passes;
    }
  };
  // ---------------------------------------------------------------- heat
  // Through the rounds of an elimination the engine and the nitrous bottle
  // don't get back to where they started: ~25 minutes between rounds takes
  // out about two-thirds of a pass's heat; a bottle without a heater drops
  // pressure every time it's sprayed and only partly recovers.
  var heat = null;
  G.roundHeat = function (inst, cfg) {
    // a ladder event's day: the engine's temperature by the clock (ladder.js)
    if (cfg.lad && DR.Ladder && DR.Ladder.heatFor) return (heat = DR.Ladder.heatFor(inst, cfg));
    if (!(cfg.mode === 'career' && cfg.ev && cfg.round > 0 && heat && heat.ev === cfg.ev && heat.uid === inst.uid)) heat = { ev: cfg.ev, uid: inst.uid, eng: 0, nosP: 1 };
    return heat;
  };
  G.afterRound = function (inst, S, sim) {
    if (!heat || heat.uid !== inst.uid) return;
    if (heat.lad) return DR.Ladder.heatAfter(heat, inst, S, sim);
    var load = (S.peakHp + S.nosHp) / Math.max(1, S.coolHp);
    var eng = heat.eng + 16 * Math.max(0.3, Math.min(2.2, load)) * Math.min(sim.et || 10, 15) / 10;
    heat.eng = eng * 0.35;
    if (S.nosHp && sim.nosT > 0.5) {
      var heater = DR.getOption('nosheat', inst).nosk >= 1;
      heat.nosP = Math.max(0.7, heat.nosP - (heater ? 0.015 : 0.07) * Math.min(1.5, sim.nosT / 5) * (S.nosLb >= 15 && DR.CNOS ? DR.CNOS.bigDrop : 1));
      heat.nosP = Math.min(1, heat.nosP + (1 - heat.nosP) * (heater ? 0.8 : 0.3));
    }
  };

  // circuit distance: a tire lasts so many km of hard laps (race slicks a
  // race weekend or two, track tires a few, street tires a season)
  var TIRE_KM = { Street: 900, Track: 500, 'Race Slick': 300, 'Drag Radial': 250, Slick: 120, 'Radial Slick': 150, 'Front Runner': 400 };
  G.addTireKm = function (inst, S, km) {
    if (inst.ai) return;
    inst.wear = inst.wear || {};
    var t = inst.wear.rtires || (inst.wear.rtires = { w: 0, n: 0 });
    // (km < 0: a watched race driven to save the tires gives a little back)
    t.w = Math.max(0, Math.min(1, t.w + km / ((TIRE_KM[S.tire.kind] || 500) * (S.tire.life || 1))));
    if (G.awdShare(S)) { var ft = S.awdTire || S.tire, f = inst.wear.ftires || (inst.wear.ftires = { w: 0, n: 0 }); f.w = Math.max(0, Math.min(1, f.w + km / ((TIRE_KM[ft.kind] || 500) * (ft.life || 1)))); }
  };
  // what fitting a fresh one costs: the same part, new
  G.servicePrice = function (inst, cat) {
    var S = G.spec(inst);
    if (cat === 'rtires') return DR.TIRES[S.tireId].price || 300;
    if (cat === 'ftires') { var fid = DR.partId('ftires', inst), ft = DR.TIRES[fid]; return (ft && ft.price) || DR.TIRES[S.tireId].price || 300; }
    var opt = DR.getOption(cat, inst);
    return opt.price || (cat === 'clutch' ? 600 : 0);
  };
  // the consumables on a car: [{cat, name, w, n, price}]
  G.wearList = function (inst) {
    var S = G.spec(inst), out = [];
    G.WEAR_CATS.concat(G.awdShare(S) ? ['ftires'] : []).forEach(function (cat) {
      if (cat === 'clutch' && S.trType === 'auto') return;
      var w = inst.wear && inst.wear[cat] || { w: 0, n: 0 }, ft = cat === 'ftires' ? DR.TIRES[DR.partId('ftires', inst)] : null;
      out.push({ cat: cat, name: cat === 'rtires' ? DR.TIRES[S.tireId].name : cat === 'ftires' ? (ft ? ft.name : DR.TIRES[S.tireId].name) : DR.getOption('clutch', inst).name, w: w.w, n: w.n, price: G.servicePrice(inst, cat) });
    });
    return out;
  };
  // what a worn part is called: "Drive tires", or "Rear tires" and "Front
  // tires" on an AWD car; short: "tires", "front tires", "clutch"
  G.wearName = function (cat, inst, short) {
    if (cat === 'clutch') return short ? 'clutch' : 'Clutch';
    var awd = inst && G.awdShare(G.spec(inst));
    if (cat === 'ftires') return short ? 'front tires' : 'Front tires';
    return short ? (awd ? 'rear tires' : 'tires') : awd ? 'Rear tires' : 'Drive tires';
  };
  // Fit fresh ones of the same parts; the worn ones go on the shelf, used.
  G.service = function (inst, cats) {
    var cost = cats.reduce(function (a, c) { return a + G.servicePrice(inst, c); }, 0);
    if (!G.canAfford(cost)) return false;
    G.pay(cost);
    cats.forEach(function (cat) {
      var id = DR.partId(cat, inst), stock = id === DR.stockPart(cat, inst);
      var w = inst.wear && inst.wear[cat];
      var item = { uid: G.state.uid++, cat: cat, id: id, price: stock ? 0 : DR.getOption(cat, inst, id).price || 0, from: inst.uid };
      if (stock) { item.stock = true; item.val = G.stockValue(cat, inst, id); if (id === 'stock') item.car = inst.carId; }
      if (w && w.w > 0.005) { item.wear = Math.round(w.w * 1000) / 1000; item.passes = w.n; }
      G.state.inv.push(item);
      if (inst.wear) delete inst.wear[cat];
    });
    G.save();
    return true;
  };

  // An older box (before the real gearboxes) -> the real box at the lowest
  // stage that holds at least as much; '*' = the car's own box of that kind
  // when it has one. Kept as it is when nothing real holds as much.
  var LEGACY_FAM = { m5_t5_4: 't5', m5_t5_v6: 't5', m5_t5_v8: 't5', m5_hd: 't5', m4_cl: '*4', m6: '*m', m6_hd: 't56', m6_tr: 't56', a4: '*a', a6: '*a', a8: '*a',
    a10: '10r80', a10_b: '10r80', a3_400: 'th400', a3_th: 'th400', a3_pm: 'th400', pg2: 'pg', a2_pg: 'pg', pg_pm: 'pg', dct6: '*d', dct7: '*d', seq6: 'seq', seq6_hd: 'seq',
    dog4: 'dogbox', cl5: 'clutchless', lenco5: 'lenco', a4_hd: '4r100', a6_hd: '68rfe', a6_68b: '68rfe', a4_48re: '48re', m6_g56: 'g56', a5_z: 're5r', a3_727: '727',
    m3_col: 'col3', m5_nv: 'nv3500', m5_light: '*m', tx5: '*m', tx5_hd: '*m', tx6: '*m', tx6_hd: '*m', tx4a: '*a', txdct: '*d', txseq: '*m' };
  var KIND_DEF = { gmv8: { m: 't56', a: 'th400', 4: 'muncie' }, gmv6: { m: 't5', a: '4l60e' }, fordsb: { m: 't5', a: 'aod' }, fordmod: { m: 'mt82', a: '4r100' }, ford23: { m: 't5', a: 'a4ld' },
    moparb: { m: 'a833', a: '727', 4: 'a833' }, hemi3: { m: 't56', a: '8hp' }, viper: { m: 't56' }, vwac: { m: 'type1', 4: 'type1' } };
  DR.transMapLegacy = function (inst, id) {
    var old = DR.TRANS[id], key = LEGACY_FAM[id];
    if (!old || !key) return id;
    var fac = DR.stockPart('trans', inst), facT = DR.TRANS[fac] || {}, want = old.type === 'auto' ? 'a' : old.type === 'dct' ? 'd' : 'm', fam = key;
    if (key.charAt(0) === '*') {
      var k = key.slice(1), sameKind = facT.fam && (k === 'a' ? facT.type === 'auto' : k === 'd' ? facT.type === 'dct' || facT.type === 'seq' : facT.type === 'manual');
      if (sameKind && (k !== '4' || facT.ratios.length === 4)) fam = facT.fam;
      else { var kd = KIND_DEF[DR.bellOf(inst)] || {}; fam = kd[k] || kd[want] || (want === 'a' ? 'th400' : want === 'd' ? 'seq' : 't56'); }
    }
    var need = old.maxTq * 0.7376 - 1, cands = [];
    if (facT.fam === fam) cands.push(fac);
    cands.push(fam);
    (DR.TFAM[fam].st || []).forEach(function (x, i) { cands.push(fam + '_s' + (i + 1)); });
    for (var i = 0; i < cands.length; i++) { var c = cands[i]; if (DR.TRANS[c].holds >= need && (c === fac || DR.transFits(inst, c))) return c; }
    return id;
  };

  // ---------------------------------------------------------------- damage
  // the full bill, always: short on money, it's the bank or selling something
  G.repairCost = function (inst) { return fullRepairCost(inst); };
  function fullRepairCost(inst) { return G.repairBill(inst).total; }
  // The shop's bill after a breakage, line by line: the teardown, the parts
  // the failure took out (your own parts, at their price) and the labour.
  G.repairBill = function (inst) {
    var d = inst.damage, L = [], e = DR.ENGINES[inst.engine], r5 = function (x) { return Math.round(x / 50) * 50; };
    function partCost(cat, stockK) { var o = DR.getOption(cat, inst); return o.price ? o.price : r5(e.price * stockK); }
    if (!d) return { lines: [], total: 0 };
    if (d.engine) {
      L.push(['Teardown & inspection', r5(300 + e.cyl * 40)]);
      L.push(['Pistons & rings', r5(partCost('pistons', 0.06) * 0.8)]);
      L.push(['Connecting rods', r5(partCost('rods', 0.05) * 0.7)]);
      L.push(['Machine work (bore, hone, crank)', r5(250 + e.cyl * 35 + e.price * 0.05)]);
      L.push(['Bearings, gaskets & assembly', r5(200 + e.price * 0.06)]);
    } else if (d.trans) {
      var tid = DR.partId('trans', inst), tr = DR.TRANS[tid];
      if (!d.tparts || !tr.fam) { L.push(['Remove & refit', 300]); L.push(['Rebuild parts (gears, bands, clutches)', r5(tr.price * 0.3)]); L.push(['Rebuild labour', r5(150 + tr.price * 0.08)]); }
      else {
        // (owner, Dec 7) what broke and what it took, at the box's grade;
        // a grenade is a new box (the old one goes back as a core)
        var val = DR.TFAM[tr.fam].p + (tr.stagePrice || 0), lab = DR.TINSIDE[tid].lab, nm = tr.name.replace(/ · Stage \d$/, '') + (tr.stage ? ' (Stage ' + tr.stage + ')' : '');
        L.push(['Remove & refit', 300]);
        if (d.grenade) L.push(['A new ' + nm + ': it grenaded', r5(val * 0.85)]);
        else {
          L.push(['Teardown & inspection', r5(150 + val * 0.02)]);
          d.tparts.forEach(function (p) { var k = (DR.TPART_COST_KIND[tr.kind] || {})[p] || DR.TPART_COST[p] || 0.1; L.push([DR.TPART_NAMES[p] + (lab[p] ? ' (Stage ' + lab[p] + ')' : ''), r5(Math.max(80, val * k))]); });
          L.push(['Rebuild labour', r5(200 + val * 0.04)]);
        }
      }
    } else if (d.axle) {
      var ax = DR.getOption('rearend', inst);
      L.push(['Axle shaft', ax.price ? r5(ax.price * 0.25) : 250]); L.push(['Bearings & seals', 120]); L.push(['Labour', 230]);
    } else if (d.chassis) {
      L.push(['Frame straightening', r5(600 + DR.CARS[inst.carId].price * 0.02)]); L.push(['Welding & bracing', r5(Math.min(3000, 300 + DR.CARS[inst.carId].price * 0.02))]);
    }
    return { lines: L, total: L.reduce(function (a, x) { return a + x[1]; }, 0) };
  };
  G.repair = function (inst) {
    var c = G.repairCost(inst);
    if (!G.canAfford(c)) return false;
    G.pay(c); inst.damage = null; G.save(); return true;
  };

  // ---------------------------------------------------------------- rivals
  // An opponent: car + parts + tune + driver skill.
  function O(name, carId, engine, parts, tune, skill, color) {
    return DR.fitSupport({ name: name, carId: carId, engine: engine || DR.CARS[carId].engine, parts: DR.expandParts(parts || {}, true), tune: tune || {}, skill: skill, color: color });
  }
  // Rival builds are written with the older combined parts (internals,
  // fuelsys...); O() expands them and adds the support parts they need.
  var BOLT = { intake: 'i1', exhaust: 'e1' };
  function P(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }

  // The rival pool in six skill bands (career.js builds the stages from it).
  var BANDS = [
    { name: 'Rookie Night', opps: [
      O('Grandma Edna', 'pip', null, {}, {}, 0.25, '#ff8fb8'),
      O('Tyler', 'ronin', null, BOLT, {}, 0.4, '#3a7bd2'),
      O('Jess', 'monte', null, {}, {}, 0.5, '#2fb3a8'),
      O('Dusty', 'mira', null, P(BOLT, { headers: 'h1', cams: 'c1', ecu: 'ecu1', rtires: 'st_225' }), {}, 0.55, '#151515'),
      O('Mullet Mike', 'fox', null, P(BOLT, { headers: 'h2' }), {}, 0.6, '#c01515')
    ]},
    { name: 'Bracket Bandits', opps: [
      O('Dale', 'camaro', null, {}, {}, 0.6, '#2e7d4f'),
      O('Kenji', 'silvia', null, P(BOLT, { rtires: 'st_225' }), {}, 0.6, '#9aa8b4'),
      O('Rosa', 'm3', null, {}, {}, 0.6, '#b0b0b0'),
      O('Hiro', 'supra', null, P(BOLT, { ecu: 'ecu1', ic: 'ic1', rtires: 'dr_275' }), { boost: 15 }, 0.65, '#d01818'),
      O('Big Earl', 'cobra03', 'v8_62', P(BOLT, { rtires: 'dr_275', converter: 'tcl' }), {}, 0.7, '#244fa8')
    ]},
    { name: 'Street Outlaws', opps: [
      O('Vince', 'r34', null, P(BOLT, { ecu: 'ecu1', ic: 'ic1', fueltype: 'e85', fuelsys: 'f1', rtires: 'dr_275' }), { boost: 22 }, 0.7, '#ff7a00'),
      O('Shadow', 'supra', null, P(BOLT, { headers: 'h2', fi: 't_large', ic: 'ic2', fueltype: 'e85', fuelsys: 'f2', internals: 'n2', ecu: 'ecu2', rtires: 'dr_315', clutch: 'cl3', launch: 'l1' }), { boost: 24 }, 0.8, '#151515'),
      O('Lexi', 'sti', null, P(BOLT, { headers: 'h2', fi: 't_med', ic: 'ic2', fueltype: 'e85', fuelsys: 'f2', internals: 'n2', ecu: 'ecu2', clutch: 'cl3', rtires: 'dr_275', launch: 'l1' }), { boost: 34 }, 0.72, '#f6f6f6'),
      O('Marcus', 'nova', 'v8_62', P(BOLT, { headers: 'h2', nitrous: 'n150', rtires: 'dr_315', rearsusp: 'rs1', clutch: 'cl2' }), {}, 0.72, '#1c5bd6'),
      O('Tank', 'chevelle', 'v8_62', P(BOLT, { headers: 'h2', nitrous: 'n250', rtires: 'dr_315', converter: 'tcm', transbrake: 'tb1', rearsusp: 'rs1' }), {}, 0.75, '#4b1a6e')
    ]},
    { name: 'Radial Wars', opps: [
      O('Akira', 'supra', null, { intake: 'i2', exhaust: 'e2', headers: 'h3', fi: 't_large', ic: 'ic2', internals: 'n2', fuelsys: 'f3', fueltype: 'e85', ecu: 'ecu2', rtires: 'dr_315', trans: 'seq6', clutch: 'cl3', launch: 'l2', rearsusp: 'rs2', diff: 'spool' }, { boost: 30 }, 0.8, '#ffffff'),
      O('Ricky Radial', 'fox', 'v8_62', { intake: 'i2', exhaust: 'e2', headers: 'h2', fi: 't_med', ic: 'ic1', internals: 'n2', fuelsys: 'f2', fueltype: 'e85', rtires: 'dr_275', rearsusp: 'rs2', trans: 'a3_400', converter: 'tcm', transbrake: 'tb1', diff: 'spool', launch: 'l1' }, { boost: 14 }, 0.75, '#c01515'),
      O('Nitro Nate', 'z06', 'v8_70', { intake: 'i2', exhaust: 'e2', headers: 'h2', cams: 'c2', nitrous: 'n250', internals: 'n1', rtires: 'dr_315', rearsusp: 'rs2', trans: 'a3_400', converter: 'tcm', transbrake: 'tb1', diff: 'spool' }, {}, 0.78, '#ffb300'),
      O('Kaz', 's2k', 'i6_30tt', { intake: 'i2', exhaust: 'e2', headers: 'h2', fi: 't_large', ic: 'ic2', internals: 'n2', fuelsys: 'f3', fueltype: 'e85', ecu: 'ecu3', rtires: 'dr_315', trans: 'seq6', clutch: 'cl4', launch: 'l2', rearsusp: 'rs2', diff: 'spool', wheeliebar: 'wb1' }, { boost: 32, tcSlip: 18 }, 0.8, '#7cd320'),
      O('Murder Fox', 'fox', 'v8_70', { intake: 'i3', exhaust: 'e3', headers: 'h3', heads: 'hd2', cams: 'c3', fi: 't_twin', ic: 'ic2', internals: 'n3', fuelsys: 'f3', fueltype: 'e85', ecu: 'ecu3', rtires: 'dr_315', trans: 'pg2', converter: 'tch', transbrake: 'tb1', rearsusp: 'rs3', diff: 'spool', launch: 'l2', weight: 'w2', shocks: 'sh2', wheeliebar: 'wb1' }, { boost: 22, tcSlip: 20, barDeg: 3 }, 0.85, '#151515')
    ]},
    { name: 'Big Tire Shootout', opps: [
      O('Gasser Gus', 'willys', 'bb_94', { fi: 'sc_roots', internals: 'n2', fuelsys: 'f3', fueltype: 'race', rtires: 'sl_33', trans: 'a3_400', converter: 'tch', transbrake: 'tb1', rearsusp: 'rs2', diff: 'spool', wheeliebar: 'wb1' }, { boost: 12, barDeg: 4 }, 0.8, '#efe14b'),
      O('Godzilla Ken', 'gtr', 'i6_30tt', { intake: 'i3', exhaust: 'e3', headers: 'h3', heads: 'hd3', cams: 'c4', fi: 't_huge', ic: 'ic3', internals: 'n4', fuelsys: 'f4', fueltype: 'meth', ecu: 'ecu3', rtires: 'sl_31', trans: 'seq6', clutch: 'cl4', launch: 'l2', weight: 'w3', diff: 'spool', rearsusp: 'rs3', wheeliebar: 'wb1' }, { boost: 45, tcSlip: 20 }, 0.9, '#3757a8'),
      O('Lisa Lightning', 'lightning', 'v8_70', { intake: 'i3', exhaust: 'e3', headers: 'h3', heads: 'hd2', cams: 'c3', fi: 't_huge', ic: 'ic3', internals: 'n3', fuelsys: 'f3', fueltype: 'meth', ecu: 'ecu3', rtires: 'sl_33', trans: 'a3_400', converter: 'tch', transbrake: 'tb1', rearsusp: 'rs3', diff: 'spool', launch: 'l2', weight: 'w3', wheeliebar: 'wb1', shocks: 'sh3', springs: 'sp3' }, { boost: 28, tcSlip: 20 }, 0.88, '#ffb300'),
      O('Hemi Hank', 'cuda', 'hemi_70', { heads: 'hd3', cams: 'c3', fi: 'sc_1471', internals: 'n3', fuelsys: 'f4', fueltype: 'meth', rtires: 'sl_33', trans: 'a3_400', converter: 'tch', transbrake: 'tb1', rearsusp: 'rs3', diff: 'spool', weight: 'w3', wheeliebar: 'wb1' }, { boost: 20, barDeg: 3.5 }, 0.85, '#ff6a00'),
      O('Twin Turbo Tina', 'chevelle', 'bb_94', { intake: 'i3', exhaust: 'e3', headers: 'h3', fi: 't_twin', ic: 'ic2', internals: 'n3', fuelsys: 'f3', fueltype: 'e85', ecu: 'ecu3', rtires: 'sl_33', trans: 'pg2', converter: 'tch', transbrake: 'tb1', rearsusp: 'rs3', diff: 'spool', launch: 'l2', weight: 'w3', wheeliebar: 'wb1', shocks: 'sh2' }, { boost: 20, tcSlip: 22 }, 0.85, '#151515')
    ]},
    { name: 'Pro Mod Legends', opps: [
      O('Nitrous Nick', 'promod', 'v8_86b', { nitrous: 'n650', internals: 'n2', fuelsys: 'f3', rtires: 'sl_33', trans: 'lenco5', clutch: 'cl5', diff: 'spool', rearsusp: 'rs3', wheeliebar: 'wb1', shocks: 'sh3', springs: 'sp3', weight: 'w4' }, { barDeg: 3 }, 0.85, '#7cd320'),
      O('Rice Rocket Rin', 'hachi', 'v8_86b', { fi: 'sc_1471', fuelsys: 'f4', fueltype: 'meth', internals: 'n3', rtires: 'sl_33', trans: 'pg2', converter: 'tch', transbrake: 'tb1', diff: 'spool', rearsusp: 'rs3', wheeliebar: 'wb1', shocks: 'sh3', springs: 'sp3', weight: 'w4' }, { boost: 22, barDeg: 3 }, 0.88, '#e31b6d'),
      O('Turbo Tony', 'supra', 'v8_86b', { fi: 't_promod', ic: 'ic3', fuelsys: 'f4', fueltype: 'meth', internals: 'n4', ecu: 'ecu3', rtires: 'sl_33', trans: 'lenco5', clutch: 'cl5', launch: 'l2', diff: 'spool', rearsusp: 'rs3', wheeliebar: 'wb1', shocks: 'sh3', springs: 'sp3', weight: 'w4' }, { boost: 30, tcSlip: 22, barDeg: 3.5 }, 0.9, '#ff7a00'),
      O('Blower Bill', 'charger', 'v8_86b', { fi: 'sc_1471', fuelsys: 'f4', fueltype: 'meth', internals: 'n3', rtires: 'sl_33', trans: 'lenco5', clutch: 'cl5', diff: 'spool', rearsusp: 'rs3', wheeliebar: 'wb1', shocks: 'sh3', springs: 'sp3', weight: 'w4' }, { boost: 25, barDeg: 3 }, 0.88, '#3a7bd2'),
      O('THE KING', 'promod', 'v8_86b', { intake: 'i3', exhaust: 'e3', headers: 'h3', heads: 'hd3', cams: 'c4', fi: 't_promod', ic: 'ic3', fuelsys: 'f4', fueltype: 'meth', internals: 'n4', ecu: 'ecu3', rtires: 'sl_33', trans: 'lenco5', clutch: 'cl5', launch: 'l2', diff: 'spool', rearsusp: 'rs3', wheeliebar: 'wb1', shocks: 'sh3', springs: 'sp3', weight: 'w4' }, { boost: 36, tcSlip: 15, barDeg: 3, fd: 3.6 }, 0.95, '#ffd700')
    ]}
  ];
  DR.RIVALS = BANDS.map(function (b) { return b.opps; });

  G.oppInst = function (o) {
    // ai: a rival's build is always fuelled and tuned properly
    return { uid: -1, ai: true, carId: o.carId, engine: DR.engMap(o.carId, o.engine), parts: DR.fitTrans({ carId: o.carId, parts: Object.assign({}, o.parts) }).parts, tune: o.tune, vis: o.vis || {}, color: o.color || DR.CARS[o.carId].col, stripe: o.stripe || '', rim: o.rim || '#d0d0d0' };
  };
  // Estimated ET for an opponent / car (cached per build).
  var etCache = {};
  // cond (optional): the day's conditions (DR.conditions), grip then rating
  // the surface against its usual grip
  G.estimate = function (inst, dist, grip, cond) {
    var key = JSON.stringify([inst.carId, inst.engine, inst.parts, inst.tune, dist, grip || 1, !!inst.ai, cond || 0]);
    if (etCache[key]) return etCache[key];
    var r = DR.simulate(DR.buildSpec(inst), { dist: dist || DR.QUARTER, grip: grip || 1, cond: cond });
    etCache[key] = { et: r.et, trap: r.trap, sixty: r.splits && r.splits['60ft'] ? r.splits['60ft'].t : null };
    return etCache[key];
  };

  // Street race: opponents near the player's estimated time at this spot.
  G.streetOpponents = function (playerET, dist, grip) {
    dist = dist || DR.EIGHTH; grip = grip || 0.85;
    // every career regular's car, in each of its builds, is a possible
    // street opponent (they cover the whole ladder, a step apart): the
    // nearest dozen on their prepped quarter, scaled roughly to this
    // distance and surface, then simulated properly
    var pool = [];
    if (DR.ROSTER && DR.regOpp) DR.ROSTER.forEach(function (cls, ci) { cls.forEach(function (R, r) { for (var s = 0; s < 5; s++) pool.push({ o: DR.regOpp(ci, r, s), q: R.et[s] }); }); });
    else DR.RIVALS.forEach(function (band) { band.forEach(function (o) { pool.push({ o: o, q: G.estimate(G.oppInst(o), DR.QUARTER).et }); }); });
    var k = (dist < DR.QUARTER - 1 ? 0.645 : 1) * (grip < 1 ? 1 + (1 - grip) * 0.4 : 1);
    pool.sort(function (a, b) { return Math.abs(a.q * k - playerET) - Math.abs(b.q * k - playerET); });
    var names = ['Spike', 'Rico', 'Jade', 'Duke', 'Sasha', 'Moose', 'Ziggy', 'Nova', 'Blaze', 'Cruz', 'Vega', 'Slim'];
    var scored = pool.slice(0, 12).map(function (x) {
      var est = G.estimate(G.oppInst(x.o), dist, grip);
      return { o: x.o, et: est.et };
    }).filter(function (x) { return x.et < 90; });
    scored.sort(function (a, b) { return Math.abs(a.et - playerET) - Math.abs(b.et - playerET); });
    var pick = scored.slice(0, 6);
    for (var i = pick.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = pick[i]; pick[i] = pick[j]; pick[j] = tmp; }
    return pick.slice(0, 3).map(function (x) {
      var o = Object.assign({}, x.o);
      o.name = names[Math.floor(Math.random() * names.length)];
      o.color = DR.PAINTS[Math.floor(Math.random() * DR.PAINTS.length)];
      o.skill = Math.max(0.4, Math.min(0.9, o.skill + (Math.random() - 0.5) * 0.2));
      return o;
    });
  };

  DR.money = function (n) {
    var s = Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (n < 0 ? '-$' : '$') + s;
  };
})();
