// ===========================================================================
// THE STREET START — a new game's first chapter (career rework Build 4, the
// owner's answers, Dec 2). Before the strip and the track, the street, at
// night:
//  * two street drag nights (Friday, 1/8 mile on the street): list nights of
//    3, then 4 callouts, slowest first, lose one at most; $50 a callout won;
//  * two night sprints (Saturday night): 2 laps of Bayview Airfield, then
//    the Downtown Grand Prix, a handicap start against five street racers;
//    you drive, or Danny does; $80 to win, the top five paid.
//  * The street's own racers (SS.LOCALS: new names), in cheap cars picked to
//    fit the car you start with (SS.fitFor). No entry fees.
//  * Each half opens its own career: the two street nights the strip's
//    (drag class 1), the two sprints the circuit's (Club).
//  * A new game starts on stock parts: each event opens its first upgrades,
//    one group of parts' first level (street night 1 the engine bolt-ons,
//    night 2 the 50-shot and the drivetrain basics, sprint 1 wheels, tires
//    and pads, sprint 2 suspension and weight basics).
//  * New games only (the car pick starts it: SS.begin). A save without it
//    (every save from before, and test games) plays as before.
// The drag nights run on the ladder's list-night machinery (ladder.js), the
// sprints on the circuit career's (ccareer.js, team.js): hooks below.
// ===========================================================================
(function () {
  var DR = globalThis.DR, G = DR.Game, UI = DR.UI, h = UI.h, btn = UI.btn, T = DR.Team, CLD = DR.CL;
  var SS = DR.StreetStart = {};
  function C() { return G.careerState(); }
  function S() { var c = C(); return c && c.ss ? c.ss : null; }
  // on: a new game's street start (stays on once done; everything's open then)
  SS.active = function () { var s = S(); return !!(s && s.on); };
  SS.won = function (id) { var s = S(); return !!(s && s.won && s.won[id]); };
  SS.dragDone = function () { return !SS.active() || (SS.won('SS.D1') && SS.won('SS.D2')); };
  SS.circDone = function () { return !SS.active() || (SS.won('SS.C1') && SS.won('SS.C2')); };
  SS.done = function () { return SS.dragDone() && SS.circDone(); };
  SS.count = function () { return ['SS.D1', 'SS.D2', 'SS.C1', 'SS.C2'].filter(SS.won).length; };
  // a group of parts' first level: open (always, without the street start)
  SS.groupOpen = function (g) { var s = S(); return !s || !s.on || !!(s.open && s.open[g]); };
  SS.SHORT = { engine: 'engine bolt-ons', power: 'the 25- and 50-shot nitrous kits', drive: 'drivetrain basics', tires: 'street wheels and tires', susp: 'suspension basics', body: 'weight basics' };
  SS.GROUP_TEXT = {
    engine: 'Engine bolt-ons: filters, intake, headers, exhaust, the ECU chip and flash, fuel and ignition basics, a data logger',
    power: 'Nitrous: the 25- and 50-shot kits',
    drive: 'Drivetrain basics: a Stage 1 clutch, a short shifter, a flywheel, gears',
    tires: 'Wheels and tires: street wheels, sport tires and budget drag radials, brake pads',
    susp: 'Suspension basics: lowering springs, sport shocks and bars, traction bars',
    body: 'Weight basics: the spare-and-jack delete, battery relocation, a race seat, a hitch'
  };

  // ---------------------------------------------------------------- the street's racers
  // name, a car of their own (before the fit), colour, drag skill (0-1),
  // circuit skills (braking, cornering, consistency)
  SS.LOCALS = [
    { name: 'Kit Navarro', car: 'beetle', col: '#7fd3ff', skill: 0.36, d: [26, 30, 28] },
    { name: 'Marco Ruiz', car: 'pip', col: '#4cd964', skill: 0.42, d: [30, 28, 32] },
    { name: 'Dee Watkins', car: 'fox23', col: '#ff4a3a', skill: 0.46, d: [32, 34, 30] },
    { name: 'Big Lou Ferraro', car: 'hauler', col: '#c8a2ff', skill: 0.44, d: [28, 26, 34] },
    { name: 'Jojo Akins', car: 'ronin', col: '#ffcc00', skill: 0.5, d: [36, 38, 34] },
    { name: 'Reggie Pugh', car: 'monte', col: '#ff6a00', skill: 0.52, d: [34, 32, 38] },
    { name: 'Tasha Greer', car: 'bolt', col: '#e31b6d', skill: 0.55, d: [38, 36, 36] },
    { name: 'Wen Li', car: 'hachi', col: '#f4f4f4', skill: 0.5, d: [40, 42, 38] }
  ];
  function local(name) { return SS.LOCALS.filter(function (L) { return L.name === name; })[0]; }

  // ---------------------------------------------------------------- the racers fit your car
  // (the owner's call, Dec 2: every starter can win the street start.) Set
  // once, when the game begins, from the car you picked, so your upgrades
  // make it easier: the street racers' cars come from the cheap cars, by
  // their eighth on the street at night; the sprints' pace from your car's
  // ideal lap at each circuit.
  //  * Night 1: three callouts slower than your car (by 0.25-0.7 s); none
  //    that slow (the Beetle): the slowest car, with a sloppier driver.
  //  * Night 2: four around your car with a few bolt-ons: two slower, one
  //    about even, one a little quicker (lose one at most).
  //  * The sprints: five laps slower than your car's ideal by 5-15% (sprint
  //    1), 3.5-12% (sprint 2): a hired rookie wins most of the first.
  SS.POOL_MAX = 12000;                                    // the cheap cars: price
  SS.N1 = [0.7, 0.45, 0.25]; SS.N1_MIN = 0.12; SS.N1_SLOPPY = 0.25;
  SS.N2 = [0.35, 0.2, 0.05, -0.1]; SS.BOLTONS = 0.08;     // (s behind your stock eighth)
  SS.C1K = [1.15, 1.12, 1.10, 1.075, 1.05]; SS.C2K = [1.12, 1.095, 1.075, 1.055, 1.035];
  function stockOpp(id) { return G.oppInst({ carId: id, engine: DR.CARS[id].engine, parts: {}, tune: {} }); }
  function streetCond() { return DR.conditions('street', true); }
  function etOf(inst) { return G.estimate(inst, DR.EIGHTH, 1, streetCond()).et; }
  function poolIds() { return Object.keys(DR.CARS).filter(function (id) { var c = DR.CARS[id]; return c.price <= SS.POOL_MAX && c.cat !== 'Pro'; }); }
  SS.pool = function () {
    return poolIds().map(function (id) { return { id: id, et: etOf(stockOpp(id)) }; });
  };
  // (owner, Dec 13: street-launch.md) the cheap cars' street times worked
  // out ahead, one car a tick (each is a launch search on the street, then
  // cached), so the car pick's Choose is quick and nothing freezes
  var warmAt = 0;
  SS.warm = function () {
    if (warmAt) return; warmAt = 1;
    var ids = poolIds(), i = 0;
    (function next() { if (i >= ids.length) return; try { etOf(stockOpp(ids[i++])); } catch (e) { /* worked out at Choose instead */ } setTimeout(next, 40); })();
  };
  // the nearest car to each target (min: no quicker than this), a car
  // already picked only when nothing else is near
  function pickCars(pool, targets, min, used) {
    return targets.map(function (t) {
      var ok = pool.filter(function (c) { return min == null || c.et >= min; }), weak = !ok.length;
      if (weak) ok = [pool.reduce(function (a, c) { return c.et > a.et ? c : a; })];
      var best = ok.slice().sort(function (a, b) { return Math.abs(a.et - t) + (used[a.id] ? 0.1 : 0) - Math.abs(b.et - t) - (used[b.id] ? 0.1 : 0); })[0];
      used[best.id] = 1;
      return { id: best.id, et: best.et, weak: weak };
    });
  }
  // a sprint's five: the slowest drag cars the slowest laps, Wen (sprints
  // only) the quickest; pace: their Pixel Raceway number, worked back from
  // the lap wanted here (team.js T.fieldPace)
  function fitSprint(evId, names, ks, inst, tid, carOf) {
    var club = T.classById('club'), ideal = T.idealLap(inst, tid), you0 = T.idealLap(inst, 'pixel');
    var others = names.filter(function (n) { return carOf[n]; }).sort(function (a, b) { return carOf[b].et - carOf[a].et; });
    var order = others.concat(names.filter(function (n) { return !carOf[n]; }));
    var wenCar = Object.keys(DR.TRACKS.pixel.stock || {}).filter(function (id) { return DR.CARS[id] && DR.CARS[id].price <= SS.POOL_MAX && DR.CARS[id].cat !== 'Pro' && DR.CARS[id].cat !== 'Truck'; })
      .sort(function (a, b) { return Math.abs(DR.TRACKS.pixel.stock[a] - you0 * 1.01) - Math.abs(DR.TRACKS.pixel.stock[b] - you0 * 1.01); })[0] || 'hachi';
    var es = order.map(function (n) { var L = local(n); return { name: n, team: 'Street', car: carOf[n] ? carOf[n].id : wenCar, col: L.col, pace: 100, d: { name: n, brk: L.d[0], cor: L.d[1], con: L.d[2] } }; });
    var fp = T.fieldPace(club, inst, tid, es, { id: 'SS.fit.' + evId + '.' + Date.now() }), dk = T.diff().k;
    es.forEach(function (e, i) { e.pace = Math.round(100 * ideal * ks[i] * dk / fp.all[i] * 100) / 100; });
    return es;
  }
  // the fit for a car: { car, D1: [{ name, car, skill }], D2, C1: [entry], C2 }
  SS.fitFor = function (inst) {
    var pool = SS.pool(), e0 = etOf(inst), used = {}, carOf = {};
    var n1 = pickCars(pool, SS.N1.map(function (d) { return e0 + d; }), e0 + SS.N1_MIN, used);
    var e1 = e0 - SS.BOLTONS, n2 = pickCars(pool, SS.N2.map(function (d) { return e1 + d; }), null, used);
    function dragList(names, picks) {
      picks = picks.slice().sort(function (a, b) { return b.et - a.et; });
      return names.map(function (n, i) { var L = local(n), pk = picks[i]; carOf[n] = pk; return { name: n, car: pk.id, skill: pk.weak || pk.et < e0 + SS.N1_MIN && picks.length === 3 ? Math.min(L.skill, SS.N1_SLOPPY) : L.skill }; });
    }
    var f = { car: inst.carId, et: +e0.toFixed(3) };
    f.D1 = dragList(SS.ev('SS.D1').who, n1); f.D2 = dragList(SS.ev('SS.D2').who, n2);
    f.C1 = fitSprint('C1', SS.ev('SS.C1').who, SS.C1K, inst, SS.ev('SS.C1').track, carOf);
    f.C2 = fitSprint('C2', SS.ev('SS.C2').who, SS.C2K, inst, SS.ev('SS.C2').track, carOf);
    return f;
  };
  // (the cheap cars' times take a moment the first time: worked out while
  // the car pick is up, so Choose is quick)
  var starter0 = UI.Starter, warmed = false;
  if (starter0) UI.Starter = function () {
    var out = starter0.apply(this, arguments);
    if (!warmed) { warmed = true; setTimeout(SS.warm, 600); }
    return out;
  };
  // this game's fit (made at the start; a street start saved without one:
  // made now, from the car you drive)
  SS.fit = function () {
    var s = S(); if (!s) return null;
    if (!s.fit) { var inst = G.car() || G.state.cars[0]; if (!inst) return null; s.fit = SS.fitFor(inst); G.save(); }
    return s.fit;
  };
  function dragOpp(x) { var L = local(x.name); return { name: x.name, carId: x.car, engine: DR.CARS[x.car].engine, parts: {}, tune: {}, skill: x.skill, color: L.col, ss: true }; }

  // ---------------------------------------------------------------- the events
  var club = T.classById('club');
  SS.EVENTS = [
    { id: 'SS.D1', ss: true, half: 'drag', ladder: true, type: 'street', fmt: 'card', stage: 0, sec: 0, lvl: 0, quals: 0, size: 16, dist: DR.EIGHTH, cash: 120, entry: 0, needWins: 0, stars: 0, unlocks: [],
      name: 'Street night 1', who: ['Kit Navarro', 'Marco Ruiz', 'Dee Watkins'], groups: ['engine'] },
    { id: 'SS.D2', ss: true, half: 'drag', ladder: true, type: 'street', fmt: 'card', stage: 0, sec: 0, lvl: 0, quals: 0, size: 16, dist: DR.EIGHTH, cash: 160, entry: 0, needWins: 0, stars: 0, unlocks: [],
      name: 'Street night 2', who: ['Big Lou Ferraro', 'Jojo Akins', 'Reggie Pugh', 'Tasha Greer'], groups: ['power', 'drive'], after: 'SS.D1' },
    { id: 'SS.C1', ss: true, half: 'circ', cl: true, theme: 'night', cls: 'club', stage: 0, sec: 0, lvl: 0, idx: 0, track: 'airfield', top: 1, cash: 80, fee: 0, unlocks: [],
      name: 'Night sprint 1', who: ['Kit Navarro', 'Marco Ruiz', 'Dee Watkins', 'Big Lou Ferraro', 'Wen Li'], groups: ['tires'] },
    { id: 'SS.C2', ss: true, half: 'circ', cl: true, theme: 'night', cls: 'club', stage: 0, sec: 0, lvl: 0, idx: 1, track: 'downtown', top: 1, cash: 80, fee: 0, unlocks: [],
      name: 'Night sprint 2', who: ['Jojo Akins', 'Reggie Pugh', 'Tasha Greer', 'Wen Li', 'Dee Watkins'], groups: ['susp', 'body'], after: 'SS.C1' }
  ];
  SS.ev = function (id) { return SS.EVENTS.filter(function (e) { return e.id === id; })[0] || null; };
  // a street night's card (this game's fit), slowest first. The ladder reads
  // ev.opps and ev._card: here they're always this game's.
  function card(ev) {
    var f = SS.fit(); if (!f) return [];
    if (ev.__f !== f) { ev.__f = f; ev.__c = f[ev.id.slice(3)].map(dragOpp); }
    return ev.__c;
  }
  SS.card = card;
  SS.EVENTS.forEach(function (ev) {
    if (ev.cl) { ev.laps = T.lapsAt(club, ev.track); return; }
    Object.defineProperty(ev, 'opps', { get: function () { return card(this); }, set: function () {}, enumerable: false, configurable: true });
    Object.defineProperty(ev, '_card', { get: function () { return card(this); }, set: function () {}, enumerable: false, configurable: true });
  });
  SS.field = function (ev) { var f = SS.fit(); return f ? f[ev.id.slice(3)].map(function (e) { var o = {}; for (var k in e) o[k] = e[k]; o.d = { name: e.d.name, brk: e.d.brk, cor: e.d.cor, con: e.d.con }; return o; }) : []; };
  SS.unlockText = function (ev) { return ev.groups.map(function (g) { return SS.GROUP_TEXT[g]; }); };

  // a win: the event, its parts, and a half done opens its career
  function winSS(ev) {
    var s = S(), out = { unlocks: [], lines: [], banner: '' };
    if (!s || s.won[ev.id]) return out;
    s.won[ev.id] = true; s.open = s.open || {};
    ev.groups.forEach(function (g) { s.open[g] = 1; out.unlocks.push('First upgrades: ' + SS.GROUP_TEXT[g]); });
    // by text, and NEW in the shop (the refinement pass)
    if (DR.Phone && DR.Phone.unlocked) DR.Phone.unlocked(ev.groups.map(function (g) { return 'ss:' + g; }));
    if (ev.half === 'drag' && SS.dragDone()) { out.banner = 'THE STRIP IS OPEN: your drag career starts (Race > Drag)'; if (DR.Phone) DR.Phone.send('ray', 'ssdrag'); }
    if (ev.half === 'circ' && SS.circDone()) { out.banner = 'THE CIRCUIT IS OPEN: your team\'s circuit career starts (Race > Circuit)'; if (DR.Phone) DR.Phone.send('ray', 'sscirc'); }
    G.save();
    return out;
  }

  // ---------------------------------------------------------------- locks
  SS.lock = function (ev, opt) {
    if (SS.won(ev.id)) return 'You won it';
    if (ev.after && !SS.won(ev.after)) return 'Win ' + SS.ev(ev.after).name + ' first';
    if (ev.cl) {
      if (T.active().some(function (r) { return r.ev === ev.id; })) return 'Your team is racing it now';
      if (G.centeredThisWeek(ev) && !(opt && opt.anyWeek)) return 'Raced this week: it runs again next Saturday night';
      return '';
    }
    var run = DR.Ladder.run();
    if (run && run.id === ev.id) return '';
    if (G.enteredThisWeek(ev) && !G.rerunOk(ev) && !(opt && opt.anyWeek)) return 'You raced it this week: it runs again next Friday';
    if (!G.rerunOk(ev) && !(opt && opt.anyWeek) && DR.Ladder.lateLock) { var late = DR.Ladder.lateLock(ev); if (late) return late; }
    return '';
  };
  // the strip career waits for the street nights, the circuit career for
  // the sprints
  var STRIP_WAIT = 'Win the two street nights first (Race > Street)', CIRC_WAIT = 'Win the two night sprints first (Race > Street)';
  var lock0 = G.eventLock;
  G.eventLock = function (ev, opt) {
    if (ev && ev.ss) return SS.lock(ev, opt);
    if (ev && !SS.dragDone() && ev.stage === 0 && (ev.ladder || ev.type === 'boss' || ev.type === 'callout')) return STRIP_WAIT;
    return lock0.apply(this, arguments);
  };
  var cal0 = G.calloutLock;
  G.calloutLock = function (ev) { if (ev && !SS.dragDone() && ev.stage === 0) return STRIP_WAIT; return cal0.apply(this, arguments); };
  var vis0 = G.eventVisible;
  G.eventVisible = function (ev) { return ev && ev.ss ? true : vis0.apply(this, arguments); };
  var cup0 = G.cupLock;
  G.cupLock = function (ev, opt) {
    if (ev && ev.ss) return SS.lock(ev, opt);
    if (ev && ev.cl && !ev.king && ev.stage === 0 && !SS.circDone()) return CIRC_WAIT;
    return cup0.apply(this, arguments);
  };

  // ---------------------------------------------------------------- the ladder's hooks (street nights)
  var byId0 = DR.Ladder.evById;
  DR.Ladder.evById = function (id) { return /^SS\./.test(id || '') ? SS.ev(id) : byId0.apply(this, arguments); };
  var name0 = DR.raceDayName;
  DR.raceDayName = function (ev) { return ev && ev.ss ? ev.name : name0.apply(this, arguments); };
  var fin0 = G.finishLadderEvent;
  G.finishLadderEvent = function (ev) {
    if (!(ev && ev.ss)) return fin0.apply(this, arguments);
    var r = winSS(ev);
    return { money: [], lines: [], unlocks: r.unlocks, banner: r.banner };
  };
  // no sponsors' bonuses or track awards on the street
  var aw0 = G.ladderAwards;
  if (aw0) G.ladderAwards = function (ev) { if (ev && ev.ss) return; return aw0.apply(this, arguments); };

  // ---------------------------------------------------------------- the circuit's hooks (night sprints)
  var field0 = CLD.field;
  CLD.field = function (ev) { return ev && ev.ss ? SS.field(ev) : field0.apply(this, arguments); };
  var cev0 = G.cupEvent;
  G.cupEvent = function (id) { return /^SS\./.test(id || '') ? SS.ev(id) : cev0.apply(this, arguments); };
  var cunl0 = G.cupUnlocks;
  G.cupUnlocks = function (ev) { return ev && ev.ss ? (SS.won(ev.id) ? [] : ev.groups.map(function (g) { return 'ss:' + g; })) : cunl0.apply(this, arguments); };
  var cfin0 = G.cupFinish;
  G.cupFinish = function (id, pos, r) {
    var ev = /^SS\./.test(id || '') ? SS.ev(id) : null;
    if (!ev) return cfin0.apply(this, arguments);
    var out = { name: ev.name, cash: CLD.purse(ev, pos), unlocks: [], note: '' };
    if (pos !== 1) { out.note = 'needed the win'; G.save(); return out; }
    if (SS.won(ev.id)) { out.note = 'won again'; return out; }
    var w = winSS(ev);
    out.unlocks = w.unlocks; out.note = w.banner || 'won';
    return out;
  };
  // 'ss:<group>' in the unlock lists the screens show
  var chip0 = DR.unlockChip, text0 = DR.unlockText;
  DR.unlockChip = function (u) { var p = String(u).split(':'); return p[0] === 'ss' ? { kind: 'parts', text: 'First upgrades: ' + SS.GROUP_TEXT[p[1]] } : chip0.apply(this, arguments); };
  DR.unlockText = function (u) { var p = String(u).split(':'); return p[0] === 'ss' ? 'First upgrades: ' + SS.GROUP_TEXT[p[1]] : text0.apply(this, arguments); };

  // ---------------------------------------------------------------- parts
  // a group's first level waits for its street event; the shop says where
  // (a higher level opened in a career, the strip's or the circuit's, opens
  // the first one too)
  function opener(g) { return SS.EVENTS.filter(function (e) { return e.groups.indexOf(g) >= 0; })[0]; }
  function waits(g) { var c = C(); return SS.active() && !SS.groupOpen(g) && !((c.perf && c.perf[g] || 1) > 1 || (c.cperf && c.cperf[g] || 1) > 1); }
  SS.waits = waits;
  var pu0 = G.partUnlocked;
  G.partUnlocked = function (cat, lvl, id) {
    if (lvl === 1 && waits(DR.groupOf(cat))) return false;
    return pu0.apply(this, arguments);
  };
  var uw0 = G.unlockWhere;
  G.unlockWhere = function (cat, lvl, id) {
    var g = DR.groupOf(cat);
    if (lvl === 1 && waits(g)) { var e = opener(g); return 'The street: ' + (e ? e.name : 'a street event'); }
    return uw0.apply(this, arguments);
  };

  // NEW in the shop: a group the street just opened, till you've looked
  function seenSS() { var s = S(); if (s) s.seen = s.seen || {}; return s ? s.seen : {}; }
  // (per shop section: the engine bolt-ons and the top end are both opened
  // by the engine group, and each is NEW till you've looked at it)
  function ssNew(g) { var s = S(); return !!(s && s.on && s.open && s.open[g.unlock || g.id] && !seenSS()[g.id]); }
  function shopGroup(cat) { return DR.PART_GROUPS.filter(function (g) { return g.cats.indexOf(cat) >= 0; })[0]; }
  var ghn0 = G.groupHasNew, gseen0 = G.markGroupSeen, gnew0 = G.isNewPart;
  if (ghn0) G.groupHasNew = function (g) { return ssNew(g) || ghn0.apply(this, arguments); };
  if (gseen0) G.markGroupSeen = function (g) { if (ssNew(g)) { seenSS()[g.id] = 1; G.save(); } return gseen0.apply(this, arguments); };
  if (gnew0) G.isNewPart = function (cat, lvl) { var g = shopGroup(cat); return (lvl === 1 && !!g && ssNew(g) && G.partUnlocked(cat, 1)) || gnew0.apply(this, arguments); };

  // ---------------------------------------------------------------- a new game
  SS.begin = function () {
    var c = C();
    c.ss = { on: true, won: {}, open: {} };
    SS.fit();
    if (DR.First) DR.First.fresh();
    if (DR.Phone) { if (DR.Phone.unsend) DR.Phone.unsend('intro'); DR.Phone.send('ray', 'ssstart'); }
    G.save();
  };

  // ---------------------------------------------------------------- This Week
  // the street nights on Friday nights, the sprints on Saturday nights
  var agenda0 = G.dayAgenda;
  G.dayAgenda = function (d0) {
    var out = agenda0.apply(this, arguments);
    if (!SS.active() || SS.done()) return out;
    SS.EVENTS.forEach(function (ev) {
      var slot = ev.cl ? CLD.slotFor(ev) : DR.evSlot(ev), w = G.slotWindow(slot, d0);
      if (!w || w.start >= d0 + 24 || w.start < d0) return;
      var cur = G.slotWindow(slot), later = cur && w.start > cur.start;
      if (SS.won(ev.id) || SS.lock(ev, { anyWeek: later })) return;
      out.push({ t: w.start, end: w.end, slot: slot, kind: ev.cl ? 'circuit' : 'drag', career: true, label: 'The street: ' + ev.name, sub: ev.cl ? 'Five street racers, 2 laps (you or Danny)' : ev.who.length + ' callouts on the street', go: function () { UI.careerSub = 'street'; UI.show(UI.RaceMenu, 'career'); } });
    });
    out.sort(function (a, b) { return a.t - b.t; });
    return out;
  };

  // ---------------------------------------------------------------- the screen (Race > Street)
  function money(x) { return DR.money(x); }
  function evCard(ev) {
    var won = SS.won(ev.id), lock = SS.lock(ev), run = !ev.cl && DR.Ladder.runFor(ev), live = ev.cl && T.active().filter(function (r) { return r.ev === ev.id; })[0];
    var slot = ev.cl ? CLD.slotFor(ev) : DR.evSlot(ev), rerun = !ev.cl && !run && !lock && G.rerunOk(ev);
    var what = ev.cl ? '2 laps of ' + (/^Downtown/.test(DR.TRACKS[ev.track].name) ? 'the ' : '') + DR.TRACKS[ev.track].name + ' at night, a handicap start against five street racers. You drive it, or Danny does.'
      : 'A list night on the street, 1/8 mile: one race against each callout, slowest first. Lose one at most.';
    var pay = ev.cl ? 'Win ' + money(ev.cash) + ' • P2-P5 ' + [2, 3, 4, 5].map(function (p) { return money(CLD.purse(ev, p)); }).join(' / ') + ' • no entry'
      : money(Math.round(ev.cash * 1.25 / ev.who.length / 10) * 10) + ' a callout won • no entry';
    var who = ev.cl ? SS.field(ev).map(function (e) { return e.name + ' (' + DR.CARS[e.car].name + ')'; }) : card(ev).map(function (o) { return o.name + ' (' + DR.CARS[o.carId].name + ')'; });
    function go() {
      if (live) { UI.watchRace = live.id; UI.circuitTab = 'races'; return UI.show(UI.RaceMenu, 'circuit'); }
      if (lock && !run) return UI.toast(lock);
      if (ev.cl) {
        var openIt = function () { if (UI.circuitEntry) UI.circuitEntry(ev); };
        return G.slotGate ? G.slotGate(slot, 'The street: ' + ev.name, openIt) : openIt();
      }
      if (run) return UI.Pit ? UI.show(UI.Pit, ev) : DR.Ladder.go(ev);
      var other = DR.Ladder.run(), oev = other && other.id !== ev.id && DR.Ladder.evById(other.id);
      if (oev) return UI.toast('You\'re still in the ' + DR.raceDayName(oev) + ': finish it or leave it first');
      var issue = G.car() ? G.carIssue(G.car(), ev) : 'No car';
      if (issue) return UI.toast(issue);
      // the load-up (how the car gets there, what goes with it), as at the strip
      var goIn = function (pack) { var w = DR.Ladder.enter(ev, pack); if (w) return UI.toast(w); if (UI.Pit) UI.show(UI.Pit, ev); else DR.Ladder.go(ev); };
      var enterIt = function () { if (UI.loadUp) return UI.loadUp(ev, goIn); goIn(null); };
      if (G.slotGate) G.slotGate(slot, 'The street: ' + ev.name, enterIt); else enterIt();
    }
    // a poster (the refinement pass, Dec 3): the rest is in Details
    var b = won && !live ? null : btn(run ? 'Continue' : live ? 'Watch' : rerun ? 'Run it again' : ev.cl ? 'Enter' : 'Race', go, 'small ' + (lock && !run && !live ? 'disabled' : 'go'));
    return UI.poster({ cls: 'sscard t-' + (ev.cl ? 'cnight' : 'street') + (won ? ' won' : '') + (lock && !run && !won ? ' locked' : ''),
      tag: ev.cl ? 'SPR' : 'ST', title: ev.name, badges: won ? h('span', { class: 'etype good' }, '✔') : null,
      when: G.whenText ? G.whenText(slot) : DR.slotName(slot),
      chips: ev.cl ? [DR.TRACKS[ev.track].name, '2 laps', '6 cars', 'Win ' + money(ev.cash), 'No entry'] : ['1/8 mi', 'Street', ev.who.length + ' callouts', money(Math.round(ev.cash * 1.25 / ev.who.length / 10) * 10) + ' a win', 'No entry'],
      gift: !won,
      status: run ? '▶ In it now: ' + DR.Ladder.stepLabel({ ev: ev }) : null,
      lock: lock && !run && !won ? lock : null,
      details: [what, h('div', { class: 'gsmall dim' }, (ev.cl ? 'The field: ' : 'The callouts: ') + who.join(', ')), pay,
        ev.half === 'drag' ? 'Win both street nights to open the strip\'s career.' : 'Win both night sprints to open your team\'s circuit career.'],
      way: b && !ev.cl && UI.changeLoad ? UI.changeLoad(ev, b, !run && !lock && !live) : null,
      foot: b ? [b] : null });
  }
  UI.streetStartView = function () {
    var n = SS.count();
    var head = h('div', { class: 'trkcard' },
      h('div', { class: 'pix acc' }, 'THE STREET'),
      h('div', {}, 'Street nights open the strip. Night sprints open the circuit. Every win opens new parts.'),
      h('div', { class: 'gsmall ' + (SS.done() ? 'good' : 'dim') }, n + ' of 4 won • the strip: ' + (SS.dragDone() ? 'open' : 'waiting') + ' • the circuit: ' + (SS.circDone() ? 'open' : 'waiting')));
    return h('div', { class: 'col', style: { gap: '8px' } }, head, h('div', { class: 'egrid' }, SS.EVENTS.map(evCard)));
  };
})();
