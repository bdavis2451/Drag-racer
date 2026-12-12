// ===========================================================================
// TWO SETS OF WHEELS AND TIRES (the owner, Dec 3: "Go with 2"; wheels and
// tires only, the swap a garage job, 30 min / $60, offered at entry; see
// docs/features/shop-drag-circuit.md). Every car can have a drag set and a
// circuit set of wheels, front wheels, drive tires and front tires.
//  * One set is on the car (inst.parts, as always: the physics, the shop,
//    the pit and the shelf see the car as it is); the other waits in the
//    garage with the car: inst.wset = { on: 'drag' | 'circuit', off: { cat:
//    id | null }, wear: { cat: { w, n } }, psi } (its parts, its tires' wear,
//    its tire pressure). No wset: both sets are what's on the car.
//  * Drag passes need the drag set on, circuit races (and Drive a lap and a
//    test day) the circuit set, unless the two are the same. The swap is
//    offered there: 30 minutes yourself (whenever: it's lug nuts and a
//    jack), or the shop at its rate ($60), in its hours.
//  * The circuit side's numbers (ratings, class limits, Where you stand,
//    the test lap) read the circuit set wherever it is (T.circuitCar).
//  * Upgrade > Parts, a wheel or tire slot: a Drag set | Circuit set switch;
//    fitting a part with the other set picked fits it to that set (the
//    swap, the job, the swap back: every fit rule works as it does on the
//    car).
//  * (owner, Dec 6) A part can be on both sets: inst.wset.share[cat]. It's
//    one part (one wear) and stays on the car in a swap. A new second set
//    starts with every part shared; "Use on both sets" shares the other
//    set's part; fitting over a shared part asks "Both sets / Only this
//    set" (UI.fitAsk; code that doesn't ask fits the set it's on). A wheel
//    shared with a different tire on each set (or a shared tire on
//    different wheels) means the tires are remounted at every swap, an
//    hour a pair.
// ===========================================================================
(function () {
  var DR = globalThis.DR, G = DR.Game, UI = DR.UI, h = UI.h, btn = UI.btn, T = DR.Team, CAL = DR.Cal;
  var WS = DR.WSet = {};
  WS.CATS = ['wheels', 'fwheels', 'rtires', 'ftires'];
  WS.PAIRS = [['wheels', 'rtires'], ['fwheels', 'ftires']];   // each axle's wheel and tire
  WS.REMOUNT = 1;                                     // remounting a pair of tires: an hour
  WS.HOURS = 0.5;                                      // the swap: half an hour
  WS.NAME = { drag: 'drag set', circuit: 'circuit set' };
  function isSet(cat) { return WS.CATS.indexOf(cat) >= 0; }
  WS.isSetCat = isSet;
  WS.on = function (inst) { return inst && inst.wset ? inst.wset.on : 'drag'; };
  WS.other = function (which) { return which === 'drag' ? 'circuit' : 'drag'; };
  // a part on both sets: one part (one wear), it stays on in a swap. No
  // second set yet: everything is (both sets are what's on the car)
  WS.shared = function (inst, cat) { var s = inst && inst.wset; return !s || !!(s.share && s.share[cat]); };
  function idOf(parts, cat) { return parts && parts[cat] != null ? parts[cat] : null; }
  function partsOf(inst) { var o = {}; WS.CATS.forEach(function (c) { o[c] = inst.parts && inst.parts[c] != null ? inst.parts[c] : null; }); return o; }
  function wearOf(inst) { var o = {}; WS.CATS.forEach(function (c) { if (inst.wear && inst.wear[c]) o[c] = inst.wear[c]; }); return o; }
  // the two sets differ (a swap would change something)
  WS.differ = function (inst) {
    var s = inst && inst.wset; if (!s) return false;
    return WS.CATS.some(function (c) { return !WS.shared(inst, c) && idOf(inst.parts, c) !== idOf(s.off, c); });
  };
  WS.needSwap = function (inst, want) { return !!(inst && WS.differ(inst) && WS.on(inst) !== want); };
  // (owner, Dec 7) the restrictor plate: out for drag races, back in for
  // circuit races (when one's picked in Setup), 10 minutes each
  WS.PLATE_H = 1 / 6;
  WS.plateNeed = function (inst, want) {
    if (!inst || !DR.plateFitted || !DR.plateFitted(inst) || !DR.plateStep(inst)) return false;
    return want === 'drag' ? !inst.plateOut : !!inst.plateOut;
  };
  // anything to do before a race of this kind: the wheel set or the plate
  WS.needPrep = function (inst, want) { return WS.needSwap(inst, want) || WS.plateNeed(inst, want); };
  function plateTo(inst, want) { if (want === 'drag') inst.plateOut = true; else delete inst.plateOut; }
  function plateText(inst) { return 'the ' + Math.round(DR.PLATE_STEPS[DR.plateStep(inst)] * 100) + '% restrictor plate'; }
  // a car's second set, made the first time it's wanted: what's on the car,
  // every part on both sets (one set till something different goes on)
  WS.ensure = function (inst) {
    if (!inst.wset) { inst.wset = { on: 'drag', off: partsOf(inst), wear: {}, psi: inst.tune && inst.tune.psi != null ? inst.tune.psi : null, share: {} }; WS.CATS.forEach(function (c) { inst.wset.share[c] = true; }); }
    if (!inst.wset.share) inst.wset.share = {};
    return inst.wset;
  };
  // the other set's record of a shared part follows the car's
  function sync(inst) {
    var s = inst && inst.wset; if (!s) return;
    WS.CATS.forEach(function (c) { if (!WS.shared(inst, c)) return; if (inst.parts[c] == null) s.off[c] = null; else s.off[c] = inst.parts[c]; if (s.wear) delete s.wear[c]; });
  }
  WS.sync = sync;
  // the sets change places (in place): the other set goes on, this one off
  function put(inst, parts, wear, psi, share) {
    inst.parts = inst.parts || {}; inst.wear = inst.wear || {}; inst.tune = inst.tune || {};
    WS.CATS.forEach(function (c) { if (share && share[c]) return; if (parts[c] == null) delete inst.parts[c]; else inst.parts[c] = parts[c]; if (wear[c]) inst.wear[c] = wear[c]; else delete inst.wear[c]; });
    if (psi == null) delete inst.tune.psi; else inst.tune.psi = psi;
  }
  WS.exchange = function (inst) {
    var s = WS.ensure(inst), off = s.off, offWear = s.wear || {}, offPsi = s.psi;
    s.off = partsOf(inst); s.wear = wearOf(inst); s.psi = inst.tune && inst.tune.psi != null ? inst.tune.psi : null;
    put(inst, off, offWear, offPsi, s.share);
    s.on = WS.other(s.on);
    sync(inst);
  };
  // the car with a set on, as a copy (the car itself if it's on already)
  WS.carWith = function (inst, which) {
    if (!inst || !inst.wset || WS.on(inst) === which) return inst;
    var c = {}, k; for (k in inst) c[k] = inst[k];
    c.parts = {}; for (k in inst.parts || {}) c.parts[k] = inst.parts[k];
    c.wear = {}; for (k in inst.wear || {}) c.wear[k] = inst.wear[k];
    c.tune = {}; for (k in inst.tune || {}) c.tune[k] = inst.tune[k];
    c.wset = { on: which, off: partsOf(inst), wear: wearOf(inst), psi: inst.tune && inst.tune.psi != null ? inst.tune.psi : null, share: inst.wset.share };
    put(c, inst.wset.off, inst.wset.wear || {}, inst.wset.psi, inst.wset.share);
    return c;
  };
  // run fn with a set on the car, then back as it was
  WS.with = function (inst, which, fn) {
    if (!inst || WS.on(inst) === which) return fn();
    WS.exchange(inst);
    try { return fn(); } finally { WS.exchange(inst); }
  };
  // why the other set can't go on now ('' if it can): it has to fit the
  // car as it is now (tubs, fenders, brakes, ride height)
  WS.swapIssue = function (inst) {
    if (!WS.differ(inst)) return '';
    return WS.with(inst, WS.other(WS.on(inst)), function () { var x = DR.wheelsTires ? DR.wheelsTires(inst) : null; return x && x.issues.length ? 'The ' + WS.NAME[WS.on(inst)] + ' doesn\'t fit: ' + x.issues[0].text : ''; });
  };
  // the axles whose tires a swap remounts: the wheel on both sets and a
  // different tire on each, or the tire on both and different wheels
  WS.remounts = function (inst) {
    var s = inst && inst.wset; if (!s || !WS.differ(inst)) return [];
    return WS.PAIRS.filter(function (p) {
      var a = WS.shared(inst, p[0]), b = WS.shared(inst, p[1]); if (a === b) return false;
      var c = a ? p[1] : p[0]; return idOf(inst.parts, c) !== idOf(s.off, c);
    }).map(function (p) { return { w: p[0], t: p[1], wheelShared: WS.shared(inst, p[0]) }; });
  };
  WS.swapHours = function (inst) { return WS.HOURS + WS.remounts(inst).length * WS.REMOUNT; };
  WS.fmtH = function (hrs) { var hh = Math.floor(hrs + 1e-6), mm = Math.round((hrs - hh) * 60); return (hh ? hh + ' h' : '') + (hh && mm ? ' ' : '') + (mm ? mm + ' min' : ''); };
  WS.remountLine = function (inst) {
    var r = WS.remounts(inst); if (!r.length) return '';
    return 'It takes longer: ' + r.map(function (x) { return 'the ' + DR.axleOf(inst, x.t) + ' tires are remounted (' + (x.wheelShared ? 'their wheels are on both sets' : 'they\'re on both sets, the wheels aren\'t') + ')'; }).join(', and ') + ', an hour a pair.';
  };
  function carName(inst) { return DR.CARS[inst.carId].name; }
  // what a set is, in a line: "Drag radials 275/40R17 on 17x10s"
  WS.setText = function (inst, which) {
    var c = WS.carWith(inst, which), t = DR.getOption('rtires', c, DR.partId('rtires', c)), w = DR.getOption('wheels', c, DR.partId('wheels', c));
    return (t ? t.name : 'Factory tires') + (w && DR.partId('wheels', c) !== DR.stockPart('wheels', c) ? ' on ' + w.name : '');
  };

  // ---------------------------------------------------------------- the swap
  // do it: yourself (30 min, an hour more a pair of tires remounted: the
  // clock moves) or the shop (in its hours)
  // (want: the race's kind; the plate follows it. No want: the garage's
  // Swap sets, the wheels only)
  WS.prepHours = function (inst, want) { var other = want || WS.other(WS.on(inst)); return (WS.needSwap(inst, other) || !want ? WS.swapHours(inst) : 0) + (want && WS.plateNeed(inst, want) ? WS.PLATE_H : 0); };
  WS.swapMyself = function (inst, want) {
    var wheels = !want || WS.needSwap(inst, want), plate = want && WS.plateNeed(inst, want);
    var why = wheels ? WS.swapIssue(inst) : ''; if (why) return why;
    var hrs = WS.prepHours(inst, want);
    if (wheels) WS.exchange(inst);
    if (plate) plateTo(inst, want);
    var news = G.advance(hrs);
    G.save();
    if (news && news.length && UI.timeNews) UI.timeNews(news);
    return '';
  };
  WS.shopQuote = function (inst, want) {
    var hrs = WS.prepHours(inst, want), cost = Math.round(hrs * CAL.SHOP_RATE / 10) * 10, until = null, t = G.now(), need = Math.max(0.5, hrs * 0.5), guard = 0;
    while (need > 1e-6 && guard++ < 400) { var w = G.slotWindow('dyno', t); if (!w) break; if (t < w.start) t = w.start; var take = Math.min(need, w.end - t); t += take; need -= take; if (need > 1e-6) t = w.end + 0.01; }
    until = t;
    return { cost: cost, until: until, hours: hrs };
  };
  WS.toShop = function (inst, want) {
    var wheels = !want || WS.needSwap(inst, want), plate = want && WS.plateNeed(inst, want), wasOut = inst.plateOut;
    var why = wheels ? WS.swapIssue(inst) : ''; if (why) return why;
    var q = WS.shopQuote(inst, want);
    if (!G.canAfford(q.cost)) return 'The shop wants ' + DR.money(q.cost);
    if (wheels) WS.exchange(inst);
    if (plate) plateTo(inst, want);
    G.work(inst, q.hours, 'Wheels and tires: the ' + WS.NAME[WS.on(inst)] + ' on' + (plate ? (want === 'drag' ? ', the restrictor plate out' : ', the restrictor plate in') : ''));
    var w = DR.Work && DR.Work.toShop ? DR.Work.toShop(inst.uid) : G.rush(inst.uid);
    if (w) { if (wheels) WS.exchange(inst); if (wasOut) inst.plateOut = true; else delete inst.plateOut; G.state.cal.jobs = G.state.cal.jobs.filter(function (j) { return !(j.uid === inst.uid && /^Wheels and tires: /.test(j.label)); }); G.save(); return w; }
    G.save();
    return '';
  };
  // the choice, in a dialog: want = the set a race needs; then: go on after
  // a swap you did yourself (the shop keeps the car a while: no going on)
  // (the garage's Swap sets: garage = true, the wheels only)
  WS.offer = function (inst, want, then, why, garage) {
    var busy = G.carBusy && G.carBusy(inst);
    if (busy) return UI.toast(G.busyText(inst));
    var wheels = garage || WS.needSwap(inst, want), plate = !garage && WS.plateNeed(inst, want), w0 = garage ? null : want;
    var issue = wheels ? WS.swapIssue(inst) : '', q = WS.shopQuote(inst, w0), close;
    var other = WS.on(inst), lines = [];
    if (wheels) lines.push(why ? why + ': ' + WS.setText(inst, want) + '.' : 'The ' + carName(inst) + ' has its ' + WS.NAME[other] + ' on. ' + (want === 'drag' ? 'Drag racing' : 'Circuit racing') + ' needs the ' + WS.NAME[want] + '.');
    if (plate) lines.push(want === 'drag' ? 'Drag racing: ' + plateText(inst) + ' comes out (10 min). It goes back in for your next circuit race.' : 'Circuit racing: ' + plateText(inst) + ' goes back in (10 min).');
    close = UI.modal([h('div', { class: 'pix acc' }, wheels ? 'WHEELS AND TIRES' : 'RESTRICTOR PLATE'),
      lines.map(function (t) { return h('p', {}, t); }),
      issue ? h('p', { class: 'bad gsmall' }, issue + '. Sort it in Upgrade > Parts first.') : h('p', { class: 'gsmall dim' }, 'Yourself: ' + WS.fmtH(q.hours) + '.' + (wheels ? ' The shop: ' + DR.money(q.cost) + ', ready ' + CAL.fmt(q.until) + '.' : '')),
      issue || !wheels ? null : WS.remountLine(inst) ? h('p', { class: 'gsmall warn' }, WS.remountLine(inst)) : null,
      h('div', { class: 'row', style: { justifyContent: 'flex-end', gap: '8px', flexWrap: 'wrap' } },
        btn('Cancel', function () { close(); }),
        issue || !wheels ? null : btn('The shop: ' + DR.money(q.cost), function () { var w = WS.toShop(inst, w0); close(); if (w) return UI.toast(w); UI.toast('The shop has the ' + carName(inst) + ' till ' + CAL.fmt(q.until) + ': the ' + WS.NAME[want] + ' goes on'); UI.refresh(); }),
        issue ? null : btn(wheels ? 'Swap them myself' : want === 'drag' ? 'Pull it' : 'Put it in', function () { var w = WS.swapMyself(inst, w0); close(); if (w) return UI.toast(w); if (then) then(); else UI.refresh(); }, 'primary'))]);
  };
  // the swap from the garage (no race waiting): the same choice
  WS.offerSwap = function (inst) { WS.offer(inst, WS.other(WS.on(inst)), null, 'Put the ' + WS.NAME[WS.other(WS.on(inst))] + ' on', true); };

  // ---------------------------------------------------------------- the circuit side reads the circuit set
  var cc0 = T.circuitCar;
  T.circuitCar = function (inst) { var c = WS.carWith(inst, 'circuit'); if (c && c.plateOut) { var k, x = {}; for (k in c) x[k] = c[k]; delete x.plateOut; c = x; } return cc0.call(this, c); };

  // ---------------------------------------------------------------- which set races
  function byUid(uid) { return (G.state.cars || []).filter(function (c) { return c.uid === uid; })[0]; }
  // circuit races: the entry screen offers the swap (circuitui.js); here,
  // the rule for every way in
  var enter0 = T.enter;
  T.enter = function (clsId, uid, drvId, tid, opts) {
    var cars = [opts && opts.rent ? null : byUid(uid), opts && opts.mate ? byUid(opts.mate.uid) : null];
    for (var i = 0; i < cars.length; i++) {
      if (cars[i] && WS.needSwap(cars[i], 'circuit')) return { msg: 'The ' + carName(cars[i]) + ' has its drag set of wheels and tires on: swap to the circuit set first (Upgrade > Parts > Wheels & Tires)' };
      if (cars[i] && WS.plateNeed(cars[i], 'circuit')) return { msg: 'The ' + carName(cars[i]) + '\'s restrictor plate is out: it goes back in first (10 min)' };
    }
    return enter0.apply(this, arguments);
  };
  // the cars a circuit entry needs swapped, and the swaps one after another
  WS.circuitFirst = function (uids, then) {
    var need = uids.map(byUid).filter(function (c) { return c && WS.needPrep(c, 'circuit'); });
    if (!need.length) return then();
    WS.offer(need[0], 'circuit', function () { WS.circuitFirst(uids, then); });
  };
  // Drive a lap and a test day: the car goes to the track
  if (DR.Drive && DR.Drive.open) {
    var open0 = DR.Drive.open;
    DR.Drive.open = function (inst, tid) { var real = inst && byUid(inst.uid), args = arguments, self = this; if (real && WS.needPrep(real, 'circuit')) return WS.offer(real, 'circuit', function () { args[0] = real; open0.apply(self, args); }); return open0.apply(this, arguments); };
  }
  if (DR.Tuner && DR.Tuner.openCircuit) {
    var tday0 = DR.Tuner.openCircuit;
    DR.Tuner.openCircuit = function (inst) { var real = inst && byUid(inst.uid), args = arguments, self = this; if (real && WS.needPrep(real, 'circuit')) return WS.offer(real, 'circuit', function () { args[0] = real; tday0.apply(self, args); }); return tday0.apply(this, arguments); };
  }
  // drag: every pass you or your people make in your car, the race day card
  // and the load-up before a race day
  function dragFirst(cfg) { var inst = G.car(); return !(cfg && cfg.inst) && inst && WS.needPrep(inst, 'drag') ? inst : null; }
  var start0 = DR.Race.start;
  DR.Race.start = function (cfg) { var inst = dragFirst(cfg), self = this, args = arguments; if (inst) return WS.offer(inst, 'drag', function () { start0.apply(self, args); }); return start0.apply(this, arguments); };
  var rd0 = DR.Race.raceDay;
  DR.Race.raceDay = function (cfg) { var inst = dragFirst(cfg), self = this, args = arguments; if (inst) return WS.offer(inst, 'drag', function () { rd0.apply(self, args); }); return rd0.apply(this, arguments); };
  if (UI.loadUp) {
    var lu0 = UI.loadUp;
    UI.loadUp = function (ev, go) { var inst = G.car(), self = this, args = arguments; if (inst && WS.needPrep(inst, 'drag')) return WS.offer(inst, 'drag', function () { lu0.apply(self, args); }); return lu0.apply(this, arguments); };
  }

  // ---------------------------------------------------------------- the shop: fitting to a set
  // WS.edit: the set Upgrade > Parts shows and fits to in a wheel or tire
  // slot (null: the one on the car)
  WS.edit = null;
  function editing(inst) {
    if (!WS.edit || !inst || inst !== G.car() || WS.edit === WS.on(inst)) return false;
    var slot = UI.partsSlot ? UI.partsSlot() : null;
    return !!(slot && isSet(slot) && UI.cur && (UI.cur.fn === UI.Shop || UI.cur.fn === UI.Parts));
  }
  WS.editing = editing;
  function around(name) {
    var f0 = G[name]; if (!f0) return;
    G[name] = function (inst) { var self = this, args = arguments; if (!editing(inst)) return f0.apply(this, arguments); WS.ensure(inst); return WS.with(inst, WS.edit, function () { return f0.apply(self, args); }); };
  }
  // (owner, Dec 6) a part on both sets being replaced (or taken off):
  // WS.fitTo 'both' replaces it on both; 'one' (the default when nobody
  // asked: packages, the pit) only on the set it's going on, and the other
  // set keeps it (off the shelf, back on that set). A part moved to
  // another car leaves both sets (WS.moving).
  WS.fitTo = null; WS.moving = null;
  function fitWrap(name) {
    var f0 = G[name]; if (!f0) return;
    G[name] = function (inst, x) {
      var cat = name === 'installPart' ? (G.state.inv.filter(function (it) { return it.uid === x; })[0] || {}).cat : x;
      if (!inst || !inst.wset || !isSet(cat) || !WS.shared(inst, cat)) return f0.apply(this, arguments);
      var mode = WS.moving === inst ? 'both' : WS.fitTo || 'one', s = inst.wset;
      if (mode === 'both') { var rb = f0.apply(this, arguments); sync(inst); return rb; }
      var oldId = idOf(inst.parts, cat), oldRes = DR.partId(cat, inst), oldWear = inst.wear && inst.wear[cat], uid0 = G.state.uid;
      var r = f0.apply(this, arguments);
      if (!(name === 'installPart' ? r && r.ok : r)) return r;
      // the old part stays on the other set: off the shelf
      var back = G.state.inv.filter(function (it) { return it.uid >= uid0 && it.cat === cat && it.id === oldRes && it.from === inst.uid; })[0];
      if (back) { G.state.inv.splice(G.state.inv.indexOf(back), 1); if (!back.stock) inst.spent = (inst.spent || 0) + (back.price || 0); }
      delete s.share[cat]; s.off[cat] = oldId; s.wear = s.wear || {};
      if (oldWear) s.wear[cat] = oldWear; else delete s.wear[cat];
      G.save();
      return r;
    };
  }
  fitWrap('installPart'); fitWrap('removePart');
  around('installPart'); around('removePart');
  // (the fit check takes (item, inst))
  var pfi0 = G.partFitIssue;
  G.partFitIssue = function (item, inst) { if (!editing(inst)) return pfi0.apply(this, arguments); var self = this, args = arguments; WS.ensure(inst); return WS.with(inst, WS.edit, function () { return pfi0.apply(self, args); }); };
  var mo0 = G.moveOver;
  if (mo0) G.moveOver = function (d, cat, target) { var self = this, args = arguments; if (!editing(target) || !isSet(cat)) return mo0.apply(this, arguments); WS.ensure(target); return WS.with(target, WS.edit, function () { return mo0.apply(self, args); }); };
  // a part moved to another car leaves both of the donor's sets
  var mo1 = G.moveOver;
  if (mo1) G.moveOver = function (d) { var was = WS.moving; WS.moving = d; try { return mo1.apply(this, arguments); } finally { WS.moving = was; } };

  // the question before a fit over a part on both sets (Upgrade > Parts):
  // go() runs with WS.fitTo set. No second set yet and the car's set
  // picked: no question (it's one set)
  UI.fitAsk = function (inst, cats, go) {
    cats = [].concat(cats).filter(isSet);
    var want = (WS.editing(inst) && WS.edit) || WS.on(inst), on = WS.on(inst);
    var sh = cats.filter(function (c) { return WS.shared(inst, c); });
    if (!inst || inst !== G.car() || !sh.length || (!inst.wset && want === on)) return go();
    var names = sh.map(function (c) { return DR.catName(c, inst).toLowerCase(); }).join(' and '), close;
    function run(mode) { close(); var was = WS.fitTo; WS.fitTo = mode; try { go(); } finally { WS.fitTo = was; } }
    close = UI.modal([h('div', { class: 'pix acc' }, 'BOTH SETS?'),
      h('p', {}, 'Your ' + names + ' are on both sets. Change them on both, or only on the ' + WS.NAME[want] + '?'),
      h('p', { class: 'gsmall dim' }, 'Only the ' + WS.NAME[want] + ': the ' + WS.NAME[WS.other(want)] + ' keeps what it has.'),
      h('div', { class: 'row', style: { justifyContent: 'flex-end', gap: '8px', flexWrap: 'wrap' } },
        btn('Cancel', function () { close(); }),
        btn('Only the ' + WS.NAME[want], function () { run('one'); }),
        btn('Both sets', function () { run('both'); }, 'primary'))]);
  };

  // ---------------------------------------------------------------- use the other set's part on this one
  // the other set's part in a slot, and its tire or wheel when this set's
  // wouldn't go with it: [{ cat, id, name }] (empty: nothing to share)
  WS.shareFrom = function (inst, cat, want) {
    var s = inst && inst.wset; if (!s || WS.shared(inst, cat)) return [];
    var mine = WS.carWith(inst, want), theirs = WS.carWith(inst, WS.other(want));
    if (DR.partId(cat, mine) === DR.partId(cat, theirs)) return [];
    var pair = WS.PAIRS.filter(function (p) { return p.indexOf(cat) >= 0; })[0], mate = pair[0] === cat ? pair[1] : pair[0];
    var out = [{ cat: cat, id: DR.partId(cat, theirs), name: DR.getOption(cat, theirs, DR.partId(cat, theirs)).name }];
    // would this set's tire go on that wheel (or that tire on this set's wheel)?
    var c = {}, k; for (k in mine) c[k] = mine[k]; c.parts = {}; for (k in mine.parts) c.parts[k] = mine.parts[k];
    c.parts[cat] = DR.partId(cat, theirs);
    var ok = true; try { ok = DR.tireFits(DR.tireSpec(c, pair[1]), DR.wheelSpec(c, pair[0])); } catch (e) { /* no wheel data: share it alone */ }
    if (!ok && !WS.shared(inst, mate) && DR.partId(mate, mine) !== DR.partId(mate, theirs)) out.push({ cat: mate, id: DR.partId(mate, theirs), name: DR.getOption(mate, theirs, DR.partId(mate, theirs)).name });
    // (the wheels go on first: the tires go on them)
    return out.sort(function (a, b) { return (a.cat === pair[0] ? 0 : 1) - (b.cat === pair[0] ? 0 : 1); });
  };
  // put it on this set too: no part to buy; fitted like any wheel or tire
  // (the job); what this set had goes to the shelf
  WS.useOnBoth = function (inst, cat, want) {
    var list = WS.shareFrom(inst, cat, want); if (!list.length) return { ok: false, msg: 'Nothing to share' };
    var s = WS.ensure(inst), msg = '';
    var res = WS.with(inst, want, function () {
      for (var i = 0; i < list.length; i++) {
        var c = list[i].cat, oid = s.off[c], id = oid != null ? oid : DR.stockPart(c, inst), w = s.wear && s.wear[c];
        var stock = id === DR.stockPart(c, inst), opt = DR.getOption(c, inst, id) || {};
        var item = { uid: G.state.uid++, cat: c, id: id, price: stock ? 0 : opt.price || 0, from: inst.uid };
        if (stock) { item.stock = true; item.val = G.stockValue ? G.stockValue(c, inst, id) : 0; if (id === 'stock' || G.isCarBound(c) || c === 'rtires') item.car = inst.carId; }
        else { if (G.isEngineBound(c)) item.eng = inst.engine; if (G.isCarBound(c)) item.car = inst.carId; }
        if (w && w.w > 0.005) { item.wear = Math.round(w.w * 1000) / 1000; item.passes = w.n; }
        var why = G.partFitIssue(item, inst); if (why) return { ok: false, msg: why };
        G.state.inv.push(item);
        var was = WS.fitTo; WS.fitTo = 'one';
        var r; try { r = G.installPart(inst, item.uid); } finally { WS.fitTo = was; }
        if (!r || !r.ok) { G.state.inv = G.state.inv.filter(function (x) { return x !== item; }); return r || { ok: false, msg: 'It wouldn\'t go on' }; }
        // (it was paid for once, on the other set)
        inst.spent = Math.max(0, (inst.spent || 0) - item.price);
        s.share[c] = true;
        msg += (msg ? ' and ' : '') + list[i].name;
      }
      sync(inst);
      return { ok: true };
    });
    G.save();
    return res.ok ? { ok: true, msg: msg + ': on both sets now' } : res;
  };
  // the parts screen: a wheel or tire slot shows the set picked, with the
  // switch and the swap on top
  var parts0 = UI.Parts;
  UI.Parts = function (jump) {
    var inst = G.car(), slot = UI.partsSlot ? UI.partsSlot() : null;
    if (jump && isSet(jump) && DR.PART_CATS[jump] && !UI.refreshing) slot = jump;
    if (!inst || !slot || !isSet(slot)) { WS.edit = null; return parts0.apply(this, arguments); }
    var want = WS.edit || WS.on(inst), self = this, args = arguments, view;
    if (want !== WS.on(inst)) { WS.ensure(inst); view = WS.with(inst, want, function () { return parts0.apply(self, args); }); }
    else view = parts0.apply(this, arguments);
    var bar = setBar(inst, want, slot), col = view.querySelector && view.querySelector('.right > .col');
    if (col) { col.insertBefore(bar, col.firstChild); var sb = shareBlock(inst, want, slot); if (sb) col.insertBefore(sb, bar.nextSibling); }
    return view;
  };
  // the other set's part in this slot, to use on both
  function shareBlock(inst, want, slot) {
    var list = WS.shareFrom(inst, slot, want); if (!list.length) return null;
    var other = WS.other(want), both = list.length > 1;
    return h('div', { class: 'wshare' },
      h('div', { class: 'plvl' }, 'ON YOUR ' + WS.NAME[other].toUpperCase()),
      h('div', { class: 'row', style: { gap: '6px', alignItems: 'center' } },
        h('div', { class: 'grow' }, h('div', {}, list.map(function (x) { return x.name; }).join(' + ')),
          h('div', { class: 'gsmall dim' }, both ? 'Your ' + DR.catName(list[1].cat, inst).toLowerCase() + ' don\'t go with them, so both go on. No parts to buy; each is fitted like any wheel or tire.' : 'No part to buy: it\'s fitted like any wheel or tire, and stays on when you swap sets.')),
        btn('Use on both sets', function () { var r = WS.useOnBoth(inst, slot, want); UI.toast(r.msg); UI.refresh(); }, 'small go')));
  }
  function setBar(inst, want, slot) {
    var on = WS.on(inst), differ = WS.differ(inst);
    var sh = inst.wset && differ ? WS.CATS.filter(function (c) { return WS.shared(inst, c) && DR.partApplies(c, inst); }) : [];
    function chip(which) { return btn((which === on ? '● ' : '') + (which === 'drag' ? 'Drag set' : 'Circuit set'), function () { WS.edit = which; UI.refresh(); }, 'chip' + (want === which ? ' on' : '')); }
    return h('div', { class: 'wsetbar' },
      h('div', { class: 'row', style: { gap: '6px', alignItems: 'center', flexWrap: 'wrap' } }, h('span', { class: 'plvl' }, 'WHEELS & TIRES FOR'), h('div', { class: 'schips', style: { padding: '0' } }, chip('drag'), chip('circuit')),
        UI.info ? UI.info('Two sets', ['Each car can have two sets of wheels and tires: a drag set (drag races, the street, test passes) and a circuit set (circuit races, Drive a lap, test days). ● marks the one on the car.', 'Pick a set here, then fit wheels and tires to it as usual. The circuit side\'s numbers always read the circuit set.', 'A part can be on both sets: "Use on both sets" when the other set has something different. It stays on when you swap. A wheel on both sets with a different tire on each (or tires on both on different wheels) means the tires are remounted at every swap: an hour a pair.', 'Swapping them is half an hour yourself, or the shop (' + DR.money(Math.round(WS.HOURS * CAL.SHOP_RATE / 10) * 10) + '). A race that needs the other set offers the swap.'], null, 'wheels') : null),
      h('div', { class: 'row', style: { gap: '6px', alignItems: 'center' } },
        h('span', { class: 'gsmall grow ' + (want === on ? 'dim' : 'acc') }, (want === on ? 'On the car.' : 'In the garage: what you fit goes on this set.') + (differ ? '' : ' Both sets are the same.')),
        differ ? btn('Swap sets', function () { WS.offerSwap(inst); }, 'small') : null),
      sh.length ? h('div', { class: 'gsmall dim' }, 'On both sets: ' + sh.map(function (c) { return DR.catName(c, inst).toLowerCase(); }).join(', ') + '.' + (slot && sh.indexOf(slot) >= 0 ? ' (This one too.)' : '')) : null);
  }

  // ---------------------------------------------------------------- the build sheet
  WS.sheetLine = function (inst) {
    if (!WS.differ(inst)) return null;
    return { on: WS.NAME[WS.on(inst)], off: WS.NAME[WS.other(WS.on(inst))] };
  };
})();
