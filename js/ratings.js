// ===========================================================================
// CAR RATINGS (owner, Dec 7: docs/features/car-classes.md). Two ratings per
// car, a number (100-999, bigger is quicker) and a class letter, so a build
// shows where it's going while you shop:
//  * Circuit: from the car's ideal lap at Pixel Raceway (its circuit set of
//    wheels, its circuit setup, the restrictor plate in): the same lap the
//    circuit classes go by. D up to 400 = Club (1:44 and slower), C to 500 =
//    Touring (1:38), B to 600 = Sport (1:34), A to 700 = GT (1:29), S to 800
//    = GT Pro (1:25), R = Unlimited. A class takes its letter and below.
//    Dragsters and Pro Mods: none (they don't turn).
//  * Drag: from the car's 1/4 mile estimate (its drag set, its tune, the
//    plate out), the letters lined up with the drag classes' fields: D 14.5 s
//    and slower (Class 1), C to 12.5 (Class 2), B to 10.7 (Class 3), A to 9.1
//    (Class 4), S to 7.4 (Class 5), R quicker (Class 6). Information only.
// Rivals have none (their cars aren't rated).
// ===========================================================================
(function () {
  var DR = globalThis.DR, G = DR.Game, T = DR.Team;
  var R = DR.Rating = {};
  R.LETTERS = ['D', 'C', 'B', 'A', 'S', 'R'];
  R.MAX = { D: 400, C: 500, B: 600, A: 700, S: 800, R: 999 };
  // (seconds, rating) through the class lines; straight between them
  R.CIRC = [[130, 100], [104, 400], [98, 500], [94, 600], [89, 700], [85, 800], [75, 999]];
  R.DRAG = [[18.5, 100], [14.5, 400], [12.5, 500], [10.7, 600], [9.1, 700], [7.4, 800], [5.6, 999]];
  // the circuit classes' names by letter (team.js T.CLASSES, ccareer.js)
  R.CNAME = { D: 'Club', C: 'Touring', B: 'Sport', A: 'GT', S: 'GT Pro', R: 'Unlimited' };
  function interp(pts, x) {
    if (x >= pts[0][0]) return pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1];
      if (x >= b[0]) return a[1] + (b[1] - a[1]) * (a[0] - x) / (a[0] - b[0]);
    }
    return pts[pts.length - 1][1];
  }
  // (rounded up: a car a hair past a class line reads past it)
  function num(pts, x) { return Math.max(100, Math.min(999, Math.ceil(interp(pts, x) - 1e-9))); }
  R.letter = function (n) { for (var i = 0; i < R.LETTERS.length; i++) if (n <= R.MAX[R.LETTERS[i]]) return R.LETTERS[i]; return 'R'; };
  R.fromLap = function (lap) { return num(R.CIRC, lap); };
  R.fromEt = function (et) { return num(R.DRAG, et); };
  // a class letter's slowest lap / ET line ('' for none)
  R.lapFor = function (l) { var i = R.LETTERS.indexOf(l); return i >= 0 && i < R.CIRC.length - 2 ? R.CIRC[i + 1][0] : 0; };

  function key(inst) { return JSON.stringify([inst.carId, inst.engine, inst.parts, inst.tune, inst.ctune, inst.wset]); }
  var cacheC = {}, cacheD = {}, nC = 0, nD = 0;
  // { n, l, lap } or null (a dragster or Pro Mod)
  R.circuit = function (inst) {
    if (!inst || !DR.CARS[inst.carId] || DR.CARS[inst.carId].cat === 'Pro' || !T || !T.idealLap) return null;
    var k = key(inst);
    if (cacheC[k]) return cacheC[k];
    var lap = T.idealLap(inst, 'pixel'), n = R.fromLap(lap);
    if (++nC > 400) { cacheC = {}; nC = 0; }
    return (cacheC[k] = { n: n, l: R.letter(n), lap: lap });
  };
  // { n, l, et }: the drag set on, the plate out, fresh tires
  R.drag = function (inst) {
    if (!inst || !DR.CARS[inst.carId]) return null;
    var k = key(inst);
    if (cacheD[k]) return cacheD[k];
    var c = DR.WSet ? DR.WSet.carWith(inst, 'drag') : inst, x = {}, p;
    for (p in c) x[p] = c[p];
    x.plateOut = true; x.wear = {};
    var et = DR.simulate(DR.buildSpec(x), {}).et, n = R.fromEt(et);
    if (++nD > 400) { cacheD = {}; nD = 0; }
    return (cacheD[k] = { n: n, l: R.letter(n), et: et });
  };
  R.text = function (r) { return r ? r.l + ' ' + r.n : '–'; };
  // a circuit class's letter (by its pace line; no line: R) and its top
  R.classLetter = function (cls) { return cls && cls.floor ? R.letter(R.fromLap(cls.floor)) : 'R'; };
  R.classMax = function (cls) { return R.MAX[R.classLetter(cls)]; };
  // the class the circuit career is in now (null before it starts)
  R.raceClass = function () { var si = G.cstage ? G.cstage() : null; return si != null && DR.CSTAGES && DR.CSTAGES[si] ? DR.CSTAGES[si].cls : null; };
  function fmtLap(t) { return T && T.fmtLap ? T.fmtLap(t) : t.toFixed(2); }
  // what the ratings mean, for a "?"
  R.help = function (inst) {
    var c = inst ? R.circuit(inst) : null, d = inst ? R.drag(inst) : null;
    return ['Circuit rating: from the car\'s ideal lap at Pixel Raceway (its circuit set of wheels and tires, its circuit setup, the restrictor plate in). D up to 400 is Club (1:44 and slower), C Touring (to 1:38), B Sport (to 1:34), A GT (to 1:29), S GT Pro (to 1:25), R Unlimited. A class takes its letter and below.',
      'Drag rating: from the car\'s 1/4 mile estimate (its drag set, its tune, the plate out), lettered like the drag classes\' fields: D 14.5 s and slower (Class 1), C to 12.5, B to 10.7, A to 9.1, S to 7.4, R quicker (Class 6). It only shows where you stand.',
      'Too quick for a class? A Restrictor Plate Set (Bolt-Ons) takes power away; slower tires or fewer parts do too.'].concat(c || d ? ['This car: ' + (c ? 'ideal lap ' + fmtLap(c.lap) + ' (circuit ' + R.text(c) + ')' : 'no circuit rating (it can\'t turn)') + (d ? ', 1/4 mile ' + d.et.toFixed(2) + ' s (drag ' + R.text(d) + ').' : '.')] : []);
  };
  var UI = DR.UI, h = UI.h;
  // CIRCUIT C 482 · DRAG D 371, with the "?"
  UI.ratingsLine = function (inst, cls) {
    var c = R.circuit(inst), d = R.drag(inst);
    return h('div', { class: 'row rateline' + (cls ? ' ' + cls : '') }, h('span', { class: 'k' }, 'CIRCUIT'), h('span', { class: 'rate r' + (c ? c.l : 'X') }, R.text(c)),
      h('span', { class: 'k' }, 'DRAG'), h('span', { class: 'rate r' + d.l }, R.text(d)), UI.info('Ratings', R.help(inst), null, 'classes'));
  };
  // the garage's two rows (its side column is narrow)
  UI.ratingsRows = function (inst) {
    var c = R.circuit(inst), d = R.drag(inst);
    return [h('div', { class: 'gst' }, h('span', { class: 'k' }, 'CIRCUIT', UI.info('Ratings', R.help(inst), null, 'classes')), h('span', { class: 'rate r' + (c ? c.l : 'X') }, R.text(c))),
      h('div', { class: 'gst' }, h('span', { class: 'k' }, 'DRAG'), h('span', { class: 'rate r' + d.l }, R.text(d)))];
  };
  // the class badge's chip: drag, the field's letter and your car's;
  // circuit, the class's letter and your car's (✓ / too quick)
  UI.rateChip = function (kind, si) {
    var inst = G.car(); if (!inst) return null;
    if (kind === 'drag') { var d = R.drag(inst); return h('span', { class: 'gsmall ratechip', title: 'The class\'s field and your car (drag ratings)' }, 'Field ' + R.LETTERS[Math.min(si, 5)] + ' · you ' + R.text(d)); }
    var k = DR.CSTAGES[si] && DR.CSTAGES[si].cls; if (!k) return null;
    var ft = R.fit(inst, k);
    return h('span', { class: 'gsmall ratechip ' + (ft.ok ? 'good' : 'warn'), title: 'The class and your car (circuit ratings)' }, k.name + ' ' + ft.letter + (k.floor ? ' (' + ft.max + ')' : '') + ' · you ' + R.text(ft.r) + (ft.ok ? ' ✓' : ft.r ? ' too quick' : ''));
  };
  // a circuit class and the car against it: { letter, max, r, ok }
  R.fit = function (inst, cls, ev) {
    var l = R.classLetter(cls), r = R.circuit(inst);
    return { letter: l, max: R.MAX[l], r: r, ok: !!r && !(T.eligible && T.eligible(inst, cls, ev)) };
  };
  // the slowest circuit class a car's rating fits (its letter's class)
  R.className = function (r) { return r ? R.CNAME[r.l] : ''; };
})();
