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
// ===========================================================================
(function () {
  var DR = globalThis.DR, G = DR.Game, UI = DR.UI, h = UI.h, btn = UI.btn, T = DR.Team, CAL = DR.Cal;
  var WS = DR.WSet = {};
  WS.CATS = ['wheels', 'fwheels', 'rtires', 'ftires'];
  WS.HOURS = 0.5;                                      // the swap: half an hour
  WS.NAME = { drag: 'drag set', circuit: 'circuit set' };
  function isSet(cat) { return WS.CATS.indexOf(cat) >= 0; }
  WS.isSetCat = isSet;
  WS.on = function (inst) { return inst && inst.wset ? inst.wset.on : 'drag'; };
  WS.other = function (which) { return which === 'drag' ? 'circuit' : 'drag'; };
  function partsOf(inst) { var o = {}; WS.CATS.forEach(function (c) { o[c] = inst.parts && inst.parts[c] != null ? inst.parts[c] : null; }); return o; }
  function wearOf(inst) { var o = {}; WS.CATS.forEach(function (c) { if (inst.wear && inst.wear[c]) o[c] = inst.wear[c]; }); return o; }
  // the two sets differ (a swap would change something)
  WS.differ = function (inst) {
    var s = inst && inst.wset; if (!s) return false;
    return WS.CATS.some(function (c) { return (inst.parts[c] != null ? inst.parts[c] : null) !== (s.off[c] != null ? s.off[c] : null); });
  };
  WS.needSwap = function (inst, want) { return !!(inst && WS.differ(inst) && WS.on(inst) !== want); };
  // a car's second set, made the first time it's wanted: what's on the car
  WS.ensure = function (inst) {
    if (!inst.wset) inst.wset = { on: 'drag', off: partsOf(inst), wear: wearOf(inst), psi: inst.tune && inst.tune.psi != null ? inst.tune.psi : null };
    return inst.wset;
  };
  // the sets change places (in place): the other set goes on, this one off
  function put(inst, parts, wear, psi) {
    inst.parts = inst.parts || {}; inst.wear = inst.wear || {}; inst.tune = inst.tune || {};
    WS.CATS.forEach(function (c) { if (parts[c] == null) delete inst.parts[c]; else inst.parts[c] = parts[c]; if (wear[c]) inst.wear[c] = wear[c]; else delete inst.wear[c]; });
    if (psi == null) delete inst.tune.psi; else inst.tune.psi = psi;
  }
  WS.exchange = function (inst) {
    var s = WS.ensure(inst), off = s.off, offWear = s.wear || {}, offPsi = s.psi;
    s.off = partsOf(inst); s.wear = wearOf(inst); s.psi = inst.tune && inst.tune.psi != null ? inst.tune.psi : null;
    put(inst, off, offWear, offPsi);
    s.on = WS.other(s.on);
  };
  // the car with a set on, as a copy (the car itself if it's on already)
  WS.carWith = function (inst, which) {
    if (!inst || !inst.wset || WS.on(inst) === which) return inst;
    var c = {}, k; for (k in inst) c[k] = inst[k];
    c.parts = {}; for (k in inst.parts || {}) c.parts[k] = inst.parts[k];
    c.wear = {}; for (k in inst.wear || {}) c.wear[k] = inst.wear[k];
    c.tune = {}; for (k in inst.tune || {}) c.tune[k] = inst.tune[k];
    c.wset = { on: which, off: partsOf(inst), wear: wearOf(inst), psi: inst.tune && inst.tune.psi != null ? inst.tune.psi : null };
    put(c, inst.wset.off, inst.wset.wear || {}, inst.wset.psi);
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
  function carName(inst) { return DR.CARS[inst.carId].name; }
  // what a set is, in a line: "Drag radials 275/40R17 on 17x10s"
  WS.setText = function (inst, which) {
    var c = WS.carWith(inst, which), t = DR.getOption('rtires', c, DR.partId('rtires', c)), w = DR.getOption('wheels', c, DR.partId('wheels', c));
    return (t ? t.name : 'Factory tires') + (w && DR.partId('wheels', c) !== DR.stockPart('wheels', c) ? ' on ' + w.name : '');
  };

  // ---------------------------------------------------------------- the swap
  // do it: yourself (30 min, the clock moves) or the shop (in its hours)
  WS.swapMyself = function (inst) {
    var why = WS.swapIssue(inst); if (why) return why;
    WS.exchange(inst);
    var news = G.advance(WS.HOURS);
    G.save();
    if (news && news.length && UI.timeNews) UI.timeNews(news);
    return '';
  };
  WS.shopQuote = function (inst) {
    var cost = Math.round(WS.HOURS * CAL.SHOP_RATE / 10) * 10, until = null, t = G.now(), need = Math.max(0.5, WS.HOURS * 0.5), guard = 0;
    while (need > 1e-6 && guard++ < 400) { var w = G.slotWindow('dyno', t); if (!w) break; if (t < w.start) t = w.start; var take = Math.min(need, w.end - t); t += take; need -= take; if (need > 1e-6) t = w.end + 0.01; }
    until = t;
    return { cost: cost, until: until };
  };
  WS.toShop = function (inst) {
    var why = WS.swapIssue(inst); if (why) return why;
    var q = WS.shopQuote(inst);
    if (!G.canAfford(q.cost)) return 'The shop wants ' + DR.money(q.cost);
    WS.exchange(inst);
    G.work(inst, WS.HOURS, 'Wheels and tires: the ' + WS.NAME[WS.on(inst)] + ' on');
    var w = DR.Work && DR.Work.toShop ? DR.Work.toShop(inst.uid) : G.rush(inst.uid);
    if (w) { WS.exchange(inst); G.state.cal.jobs = G.state.cal.jobs.filter(function (j) { return !(j.uid === inst.uid && /^Wheels and tires: /.test(j.label)); }); G.save(); return w; }
    G.save();
    return '';
  };
  // the choice, in a dialog: want = the set a race needs; then: go on after
  // a swap you did yourself (the shop keeps the car a while: no going on)
  WS.offer = function (inst, want, then, why) {
    var busy = G.carBusy && G.carBusy(inst);
    if (busy) return UI.toast(G.busyText(inst));
    var issue = WS.swapIssue(inst), q = WS.shopQuote(inst), close;
    var other = WS.on(inst);
    close = UI.modal([h('div', { class: 'pix acc' }, 'WHEELS AND TIRES'),
      h('p', {}, why ? why + ': ' + WS.setText(inst, want) + '.' : 'The ' + carName(inst) + ' has its ' + WS.NAME[other] + ' on. ' + (want === 'drag' ? 'Drag racing' : 'Circuit racing') + ' needs the ' + WS.NAME[want] + '.'),
      issue ? h('p', { class: 'bad gsmall' }, issue + '. Sort it in Upgrade > Parts first.') : h('p', { class: 'gsmall dim' }, 'Yourself: 30 min. The shop: ' + DR.money(q.cost) + ', ready ' + CAL.fmt(q.until) + '.'),
      h('div', { class: 'row', style: { justifyContent: 'flex-end', gap: '8px', flexWrap: 'wrap' } },
        btn('Cancel', function () { close(); }),
        issue ? null : btn('The shop: ' + DR.money(q.cost), function () { var w = WS.toShop(inst); close(); if (w) return UI.toast(w); UI.toast('The shop has the ' + carName(inst) + ' till ' + CAL.fmt(q.until) + ': the ' + WS.NAME[want] + ' goes on'); UI.refresh(); }),
        issue ? null : btn('Swap them myself', function () { var w = WS.swapMyself(inst); close(); if (w) return UI.toast(w); if (then) then(); else UI.refresh(); }, 'primary'))]);
  };
  // the swap from the garage (no race waiting): the same choice
  WS.offerSwap = function (inst) { WS.offer(inst, WS.other(WS.on(inst)), null, 'Put the ' + WS.NAME[WS.other(WS.on(inst))] + ' on'); };

  // ---------------------------------------------------------------- the circuit side reads the circuit set
  var cc0 = T.circuitCar;
  T.circuitCar = function (inst) { return cc0.call(this, WS.carWith(inst, 'circuit')); };

  // ---------------------------------------------------------------- which set races
  function byUid(uid) { return (G.state.cars || []).filter(function (c) { return c.uid === uid; })[0]; }
  // circuit races: the entry screen offers the swap (circuitui.js); here,
  // the rule for every way in
  var enter0 = T.enter;
  T.enter = function (clsId, uid, drvId, tid, opts) {
    var cars = [opts && opts.rent ? null : byUid(uid), opts && opts.mate ? byUid(opts.mate.uid) : null];
    for (var i = 0; i < cars.length; i++) if (cars[i] && WS.needSwap(cars[i], 'circuit')) return { msg: 'The ' + carName(cars[i]) + ' has its drag set of wheels and tires on: swap to the circuit set first (Upgrade > Parts > Wheels & Tires)' };
    return enter0.apply(this, arguments);
  };
  // the cars a circuit entry needs swapped, and the swaps one after another
  WS.circuitFirst = function (uids, then) {
    var need = uids.map(byUid).filter(function (c) { return c && WS.needSwap(c, 'circuit'); });
    if (!need.length) return then();
    WS.offer(need[0], 'circuit', function () { WS.circuitFirst(uids, then); });
  };
  // Drive a lap and a test day: the car goes to the track
  if (DR.Drive && DR.Drive.open) {
    var open0 = DR.Drive.open;
    DR.Drive.open = function (inst, tid) { var real = inst && byUid(inst.uid), args = arguments, self = this; if (real && WS.needSwap(real, 'circuit')) return WS.offer(real, 'circuit', function () { args[0] = real; open0.apply(self, args); }); return open0.apply(this, arguments); };
  }
  if (DR.Tuner && DR.Tuner.openCircuit) {
    var tday0 = DR.Tuner.openCircuit;
    DR.Tuner.openCircuit = function (inst) { var real = inst && byUid(inst.uid), args = arguments, self = this; if (real && WS.needSwap(real, 'circuit')) return WS.offer(real, 'circuit', function () { args[0] = real; tday0.apply(self, args); }); return tday0.apply(this, arguments); };
  }
  // drag: every pass you or your people make in your car, the race day card
  // and the load-up before a race day
  function dragFirst(cfg) { var inst = G.car(); return !(cfg && cfg.inst) && inst && WS.needSwap(inst, 'drag') ? inst : null; }
  var start0 = DR.Race.start;
  DR.Race.start = function (cfg) { var inst = dragFirst(cfg), self = this, args = arguments; if (inst) return WS.offer(inst, 'drag', function () { start0.apply(self, args); }); return start0.apply(this, arguments); };
  var rd0 = DR.Race.raceDay;
  DR.Race.raceDay = function (cfg) { var inst = dragFirst(cfg), self = this, args = arguments; if (inst) return WS.offer(inst, 'drag', function () { rd0.apply(self, args); }); return rd0.apply(this, arguments); };
  if (UI.loadUp) {
    var lu0 = UI.loadUp;
    UI.loadUp = function (ev, go) { var inst = G.car(), self = this, args = arguments; if (inst && WS.needSwap(inst, 'drag')) return WS.offer(inst, 'drag', function () { lu0.apply(self, args); }); return lu0.apply(this, arguments); };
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
  around('installPart'); around('removePart');
  // (the fit check takes (item, inst))
  var pfi0 = G.partFitIssue;
  G.partFitIssue = function (item, inst) { if (!editing(inst)) return pfi0.apply(this, arguments); var self = this, args = arguments; WS.ensure(inst); return WS.with(inst, WS.edit, function () { return pfi0.apply(self, args); }); };
  var mo0 = G.moveOver;
  if (mo0) G.moveOver = function (d, cat, target) { var self = this, args = arguments; if (!editing(target) || !isSet(cat)) return mo0.apply(this, arguments); WS.ensure(target); return WS.with(target, WS.edit, function () { return mo0.apply(self, args); }); };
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
    var bar = setBar(inst, want), col = view.querySelector && view.querySelector('.right > .col');
    if (col) col.insertBefore(bar, col.firstChild);
    return view;
  };
  function setBar(inst, want) {
    var on = WS.on(inst), differ = WS.differ(inst);
    function chip(which) { return btn((which === on ? '● ' : '') + (which === 'drag' ? 'Drag set' : 'Circuit set'), function () { WS.edit = which; UI.refresh(); }, 'chip' + (want === which ? ' on' : '')); }
    return h('div', { class: 'wsetbar' },
      h('div', { class: 'row', style: { gap: '6px', alignItems: 'center', flexWrap: 'wrap' } }, h('span', { class: 'plvl' }, 'WHEELS & TIRES FOR'), h('div', { class: 'schips', style: { padding: '0' } }, chip('drag'), chip('circuit')),
        UI.info ? UI.info('Two sets', ['Each car can have two sets of wheels and tires: a drag set (drag races, the street, test passes) and a circuit set (circuit races, Drive a lap, test days). ● marks the one on the car.', 'Pick a set here, then fit wheels and tires to it as usual. The circuit side\'s numbers always read the circuit set.', 'Swapping them is half an hour yourself, or the shop (' + DR.money(WS.shopQuote(inst).cost) + '). A race that needs the other set offers the swap.'], null, 'wheels') : null),
      h('div', { class: 'row', style: { gap: '6px', alignItems: 'center' } },
        h('span', { class: 'gsmall grow ' + (want === on ? 'dim' : 'acc') }, (want === on ? 'On the car.' : 'In the garage: what you fit goes on this set.') + (differ ? '' : ' Both sets are the same.')),
        differ ? btn('Swap sets', function () { WS.offerSwap(inst); }, 'small') : null));
  }

  // ---------------------------------------------------------------- the build sheet
  WS.sheetLine = function (inst) {
    if (!WS.differ(inst)) return null;
    return { on: WS.NAME[WS.on(inst)], off: WS.NAME[WS.other(WS.on(inst))] };
  };
})();
