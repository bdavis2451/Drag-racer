// ===========================================================================
// TEAM — the circuit racing team (Juiced style): up to four hired drivers
// with three skills that grow as they race, a hiring board, and circuit
// races your drivers run in your cars against AI teams on Pixel Raceway.
//
// A race is worked out when it's entered (every lap of every car), then
// plays out in real time at 4x: the car and the driver are away at the
// track until it's over, and can't be used for anything else.
//
// Skills (0-100):
//   Braking:     how close to the car's braking limit they brake
//   Cornering:   how much of the car's cornering grip they use
//   Consistency: lap-to-lap spread and how often they make a mistake
// ===========================================================================
(function () {
  var DR = globalThis.DR, G = DR.Game, UI = DR.UI;
  var T = DR.Team = {};
  T.MAX = 3;                // circuit drivers
  T.DMAX = 2;               // drag drivers
  T.ROLES = { drag: 'Drag tuner', circuit: 'Circuit tuner' };   // one staff tuner each
  T.MMAX = 1;               // a mechanic for race days
  T.SPEED = 4;              // race clock vs real time
  T.TRACK = 'pixel';        // the reference track: classes go by the ideal lap here
  // where the team races: the purpose-built circuit and three night street
  // circuits, Underground style
  T.VENUES = [
    { id: 'pixel', blurb: 'The purpose-built circuit: curbs, gravel traps, a long main straight. Daytime racing.' },
    { id: 'airfield', blurb: 'Night race at the old airfield: flat out down the runway, a cone hairpin onto the taxiway, round the hangars. Power counts.' },
    { id: 'highway', blurb: 'Route 99 after dark: flat-out freeway sweepers, a tight off-ramp and two city blocks. The fastest, longest lap.' },
    { id: 'canyon', blurb: 'The back road into the hills: narrow, twisty, guard rails and switchbacks. Light, nimble cars shine.' },
    { id: 'downtown', blurb: 'Closed-off city streets at night: square corners between the towers, neon, a long avenue by the docks. Braking and traction win here.' }
  ];
  T.venue = function (id) { return T.VENUES.filter(function (v) { return v.id === id; })[0] || T.VENUES[0]; };
  // Race lengths (docs/features/career-rework.md, Build 1, Dec 2): a normal
  // race is 2-3 minutes: 2 laps (Route 99, the longest lap: 1). Endurance
  // keeps its old length (T.lapsOld x 3); a Championship is a feature race
  // of about 8 minutes (T.featLaps). Money per minute stays as it was: a
  // race's purse, entry fee and drivers' wages scale with its length
  // against the old one (T.lenK); the long races (features, endurance) pay
  // 1.5x per minute (T.LONG_K).
  T.RACE_LAPS = { pixel: 2, airfield: 2, canyon: 2, downtown: 2, highway: 1 };
  T.FEATURE_S = 480;          // a feature race: about 8 minutes
  T.LONG_K = 1.5;             // the long races' pay per minute, x a short race's
  T.SHORT_K = 0.4;            // a short race's wage against the old full-length one (the team screen's figure)
  T.HCAP_MARGIN = 0.05;       // the handicap start: you, driving, are slotted as a car running its ideal lap + 5% (a good drive)
  T.lapsOld = function (cls, tid) { return Math.max(2, Math.round(cls.laps * DR.TRACKS.pixel.len / DR.TRACKS[tid].len)); };
  T.lapsAt = function (cls, tid) { return T.RACE_LAPS[tid] || 2; };
  T.lenK = function (cls, tid) { return T.lapsAt(cls, tid) / T.lapsOld(cls, tid); };
  T.featLaps = function (cls, tid) {
    var lap = (cls.floor || cls.pace || 90) * 1.07 * DR.TRACKS[tid].len / DR.TRACKS.pixel.len;
    return Math.max(3, Math.round(T.FEATURE_S / lap));
  };
  // a race's length against the old one, for the money (an endurance race
  // or the King: as long as before; a Championship or a Feature: its
  // length; a Hot Lap: a short race's)
  T.raceK = function (cls, tid, ev) {
    if (ev && (ev.theme === 'endur' || ev.king)) return 1;
    if (ev && ev.champ) return ev.laps / (T.lapsOld(cls, tid) + 2);
    if (ev && ev.theme === 'feature') return ev.laps / T.lapsOld(cls, tid);
    return T.lenK(cls, tid);
  };
  // a driver's wage for a race (d.wage: an old full-length race's; no
  // race: a short race's, as the team screen shows it)
  T.wageFor = function (d, cls, tid, ev) {
    if (!d || !d.wage) return 0;
    return Math.max(10, Math.round(d.wage * (cls ? T.raceK(cls, tid || 'pixel', ev) : T.SHORT_K) / 10) * 10);
  };
  // an open race's entry fee here (the same per minute as before)
  T.fee = function (cls, tid) { return Math.max(10, Math.round(cls.fee * T.lenK(cls, tid || T.TRACK) / 10) * 10); };
  T.SCOUT_COST = 750;
  T.REFRESH_EVERY = 3;      // finished races between new faces on the board

  // Classes by pace: a car may enter if its ideal (test) lap is no quicker
  // than the floor, like a breakout class; the AI field runs from the floor
  // to a few seconds slower. (owner, Dec 7: docs/features/car-classes.md)
  // the career's six classes, one letter each, the same as the circuit
  // rating's (ratings.js): D Club 1:44, C Touring 1:38, B Sport 1:34, A GT
  // 1:29, S GT Pro 1:25, R Unlimited.
  T.CLASSES = [
    { id: 'D', name: 'Club Cup', floor: 104, spread: 9, laps: 5, fee: 300, prize: [2000, 1200, 700, 400, 200, 0], ai: [30, 55], perf: 2, stages: [0] },
    { id: 'C', name: 'Touring Cup', floor: 98, spread: 8, laps: 6, fee: 500, prize: [3500, 2100, 1250, 700, 350, 0], ai: [36, 62], perf: 2, stages: [1] },
    { id: 'B', name: 'Sport Series', floor: 94, spread: 7, laps: 6, fee: 800, prize: [5000, 3000, 1800, 1000, 500, 0], ai: [44, 70], perf: 3, stages: [2] },
    { id: 'A', name: 'GT Challenge', floor: 89, spread: 6, laps: 8, fee: 2000, prize: [12000, 7200, 4200, 2400, 1200, 0], ai: [52, 78], perf: 4, stages: [3] },
    { id: 'S', name: 'Supercar Trophy', floor: 85, spread: 6, laps: 10, fee: 5000, prize: [30000, 18000, 10000, 6000, 3000, 0], ai: [62, 88], perf: 5, stages: [4] },
    { id: 'R', name: 'Unlimited GP', floor: 0, spread: 8, laps: 12, fee: 10000, prize: [60000, 36000, 20000, 12000, 6000, 0], ai: [72, 95], pace: 79, stages: [5] }
  ];
  // (old saves: the five classes before, D C B A O, by name onto the six)
  T.CLS_V2 = { D: 'D', C: 'B', B: 'A', A: 'S', O: 'R' };
  function clsV2(s) {
    if (s.clsV2) return;
    var m = T.CLS_V2, f = function (x) { if (x && x.cls && m[x.cls]) x.cls = m[x.cls]; };
    (s.races || []).forEach(f); (s.history || []).forEach(f); f(s.invite); f(s.series);
    var w = {}; Object.keys(s.wins || {}).forEach(function (k) { w[m[k] || k] = s.wins[k]; }); s.wins = w;
    s.clsV2 = true;
  }
  T.classById = function (id) { return T.CLASSES.filter(function (c) { return c.id === id; })[0]; };

  // ---------------------------------------------------------------- state
  function st() {
    var s = G.state.team;
    if (!s) s = G.state.team = { drivers: [], board: null, races: [], history: [], done: 0, boardAt: 0, wins: {}, nid: 1, clsV2: true };
    if (!s.clsV2) clsV2(s);
    s.drivers = s.drivers || []; s.races = s.races || []; s.history = s.history || []; s.wins = s.wins || {};
    // the drag side and the staff tuners (saves from before them start empty)
    s.ddrivers = s.ddrivers || []; s.tuners = s.tuners || []; s.mechs = s.mechs || [];
    if (!s.board) { s.board = makeBoard(); s.boardAt = s.done || 0; }
    if (!s.dboard) s.dboard = makeDragBoard();
    if (!s.tboard) s.tboard = makeTunerBoard();
    if (!s.mboard) s.mboard = makeMechBoard();
    return s;
  }
  T.state = st;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function gauss() { var u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  // ---------------------------------------------------------------- drivers
  var FIRST = ['Mika', 'Sofia', 'Dante', 'Aiko', 'Ruben', 'Nadia', 'Kofi', 'Lena', 'Marco', 'Priya', 'Jonas', 'Yuki', 'Andre', 'Elena', 'Tomas', 'Chloe', 'Ravi', 'Ines', 'Hugo', 'Zara',
    'Diego', 'Maya', 'Felix', 'Amara', 'Luca', 'Noor', 'Kai', 'Freya', 'Mateo', 'Hana', 'Oskar', 'Leila', 'Sam', 'Tess', 'Viktor', 'Jade', 'Rafa', 'Uma', 'Cole', 'Ayla'];
  var LAST = ['Okafor', 'Lindqvist', 'Moreau', 'Tanaka', 'Silva', 'Kowalski', 'Haddad', 'Reyes', 'Novak', 'Brennan', 'Sato', 'Mensah', 'Rossi', 'Varga', 'Kaur', 'Duarte', 'Berg',
    'Castillo', 'Nakamura', 'Osei', 'Petrov', 'Laurent', 'Quinn', 'Ferraro', 'Ibarra', 'Holm', 'Adeyemi', 'Marchetti', 'Ahn', 'Vance'];
  var COLORS = ['#e31b6d', '#ffcc00', '#3aa0ff', '#4cd964', '#ff6a00', '#b05cff', '#f4f4f4', '#2fb3a8', '#ff4a3a', '#c8a2ff'];
  function sk(q) { return Math.round(clamp(q + rnd(-12, 12), 12, 96)); }
  // ---------------------------------------------------------------- difficulty
  // For the races you drive yourself (Settings): the rivals' pace and the
  // prize money. Normal is the career as planned. Easy: rivals 4% slower
  // (about 30 of F1 25's AI levels), prizes 20% less; Hard: rivals 2.5%
  // quicker, prizes 25% more (Forza pays more for harder rivals; GT7's
  // Easy / Normal / Hard change only the rivals' speed). Hired drivers'
  // races don't change. See docs/features/difficulty.md.
  T.DIFF = {
    // (retuned Dec 2 for short races from a handicap start, career-rework.md:
    // a good drive, 5% off the car's ideal lap in a class-limit car, wins
    // about half the time on Normal, most of the time on Easy; Hard takes
    // a very good drive)
    easy: { name: 'Easy', k: 1.02, pay: 0.8, txt: 'slower rivals, prizes 20% less' },
    normal: { name: 'Normal', k: 0.99, pay: 1, txt: 'the standard field' },
    hard: { name: 'Hard', k: 0.97, pay: 1.25, txt: 'quicker rivals, prizes 25% more' }
  };
  // (owner, Dec 12: docs/features/circuit-skill-curve.md) the career's ramp
  // on top of the difficulty, in the same races: the early classes' rivals
  // a little slower (the Club Championship's quickest about 4% off a
  // perfect lap on Normal, was 1%), easing back to the standard field by
  // GT Pro. By the race's class: the career's classes and the open races'
  // alike (a Club race is always Club-easy). Hired drivers' races don't
  // change.
  T.CURVE = { club: 1.03, D: 1.03, touring: 1.02, C: 1.02, sport: 1.01, B: 1.01, gt: 1.005, A: 1.005 };
  T.curveK = function (cls) { return (cls && T.CURVE[cls.id]) || 1; };
  T.diffId = function () { var v = G.state && G.state.settings && G.state.settings.difficulty; return T.DIFF[v] ? v : 'normal'; };
  T.diff = function (id) { return T.DIFF[id || T.diffId()] || T.DIFF.normal; };
  // a prize as paid in a race you drive at that difficulty (id: the race's)
  // (a race from before difficulty, or one you didn't drive: as planned)
  T.diffPay = function (prize, id) { var k = (T.DIFF[id] || T.DIFF.normal).pay; return k === 1 || !prize ? prize : Math.round(prize * k / 10) * 10; };
  // ' (Hard)' after a prize paid at Easy or Hard
  T.diffTag = function (r) { return r && r.self && r.diff && r.diff !== 'normal' && T.DIFF[r.diff] ? ' (' + T.DIFF[r.diff].name + ')' : ''; };

  // a new driver around quality q (0-100)
  function makeDriver(q) {
    var age = Math.round(clamp(rnd(19, 30) + (q - 40) * 0.25 + rnd(-3, 8), 18, 46));
    var d = { name: pick(FIRST) + ' ' + pick(LAST), age: age, brk: sk(q), cor: sk(q), con: sk(q), col: pick(COLORS), races: 0, wins: 0, podiums: 0 };
    // room to grow: the young ones have it
    var top = Math.max(d.brk, d.cor, d.con);
    d.pot = Math.round(clamp(top + (age < 24 ? rnd(14, 34) : age < 30 ? rnd(8, 24) : age < 36 ? rnd(3, 12) : rnd(0, 5)), top, 99));
    d.fee = T.hireFee(d); d.wage = T.wage(d);
    return d;
  }
  T.avg = function (d) { return d.kind === 'mech' ? d.wr : d.kind === 'drag' ? (d.rt + d.lau + d.con) / 3 : d.kind === 'tuner' ? (d.eng + d.chs + d.dat) / 3 : (d.brk + d.cor + d.con) / 3; };
  T.hireFee = function (d) { var a = T.avg(d); return Math.round((a * a * 2 + d.pot * 12) / 50) * 50; };
  T.wage = function (d) { var a = T.avg(d); if (d.kind === 'mech') return Math.round((150 + a * 1.5) / 10) * 10; return Math.round((40 + a * a * 0.06) * (d.kind === 'tuner' ? 1.6 : 1) / 10) * 10; };
  T.stars = function (d) { return Math.round(d.pot / 20 * 2) / 2; };   // potential, 0.5-5
  function makeBoard() {
    var qs = [rnd(18, 32), rnd(22, 38), rnd(28, 44), rnd(40, 58), rnd(45, 65), Math.random() < 0.35 ? rnd(72, 88) : rnd(58, 75)];
    return qs.map(function (q) { return makeDriver(q); });
  }
  T.scout = function () {
    if (!G.canAfford(T.SCOUT_COST)) return false;
    G.pay(T.SCOUT_COST);
    var s = st(); s.board = makeBoard(); s.dboard = makeDragBoard(); s.tboard = makeTunerBoard(); s.mboard = makeMechBoard(); s.boardAt = s.done; G.save();
    return true;
  };
  // ---------------------------------------------------------------- drag drivers
  // Drag racing asks different things of a driver (and the two crowds don't
  // mix: a drag driver doesn't run circuits):
  //   Reaction:    how quickly they leave on the green (and how rarely early)
  //   Launch:      leaving the line, feeding the throttle, pedalling tire shake
  //   Consistency: how little they vary pass to pass (the bracket racer's gift)
  function potFor(top, age) { return Math.round(clamp(top + (age < 24 ? rnd(14, 34) : age < 30 ? rnd(8, 24) : age < 36 ? rnd(3, 12) : rnd(0, 5)), top, 99)); }
  function makeDragDriver(q) {
    var age = Math.round(clamp(rnd(19, 32) + (q - 40) * 0.25 + rnd(-3, 8), 18, 52));
    var d = { kind: 'drag', name: pick(FIRST) + ' ' + pick(LAST), age: age, rt: sk(q), lau: sk(q), con: sk(q), col: pick(COLORS), races: 0, wins: 0, podiums: 0 };
    d.pot = potFor(Math.max(d.rt, d.lau, d.con), age);
    d.fee = T.hireFee(d); d.wage = T.wage(d);
    return d;
  }
  function makeDragBoard() { return [rnd(18, 34), rnd(28, 46), rnd(40, 60), Math.random() < 0.35 ? rnd(70, 88) : rnd(55, 72)].map(makeDragDriver); }
  // ---------------------------------------------------------------- tuners
  // A staff tuner, for the drag team or the circuit team:
  //   Engine:  calibration on the dyno (how close to the limits they dare go,
  //            and how few pulls they need)
  //   Chassis: launch, converter, gearing and suspension at the track or test day
  //   Data:    reading timeslips and logs (fewer passes, not fooled by a bad one)
  function makeTuner(q, role) {
    var age = Math.round(clamp(rnd(24, 40) + (q - 40) * 0.3 + rnd(-2, 8), 21, 64));
    var d = { kind: 'tuner', role: role, name: pick(FIRST) + ' ' + pick(LAST), age: age, eng: sk(q), chs: sk(q), dat: sk(q), col: pick(COLORS), jobs: 0 };
    d.pot = potFor(Math.max(d.eng, d.chs, d.dat), age - 6);
    d.fee = T.hireFee(d); d.wage = T.wage(d);
    return d;
  }
  function makeTunerBoard() { return [makeTuner(rnd(22, 40), 'drag'), makeTuner(rnd(40, 62), 'drag'), makeTuner(rnd(22, 40), 'circuit'), makeTuner(Math.random() < 0.35 ? rnd(68, 86) : rnd(45, 66), Math.random() < 0.5 ? 'drag' : 'circuit')]; }
  // ---------------------------------------------------------------- mechanics
  // A mechanic for race days: wrenching decides how fast the pit work goes
  // and which jobs they take on (clutches from about 45, transmissions from
  // 60). Paid by the race day: about $150-300 (a pit crew's day: ~$17/h).
  function makeMech(q) {
    var age = Math.round(clamp(rnd(20, 44) + (q - 40) * 0.25 + rnd(-2, 6), 19, 62));
    var d = { kind: 'mech', name: pick(FIRST) + ' ' + pick(LAST), age: age, wr: sk(q), col: pick(COLORS), jobs: 0 };
    d.pot = potFor(d.wr, age - 4);
    d.fee = Math.round(T.hireFee(d) * 0.4 / 50) * 50; d.wage = T.wage(d);
    return d;
  }
  function makeMechBoard() { return [makeMech(rnd(25, 42)), makeMech(rnd(45, 62)), makeMech(Math.random() < 0.35 ? rnd(70, 88) : rnd(55, 72))]; }
  T.mechanic = function () { return st().mechs[0] || null; };
  T.mechWage = function (d) { return d.wage; };
  T.learnMech = function (d) {
    var ageK = d.age < 30 ? 1.2 : d.age < 45 ? 1 : 0.5;
    d.wr = Math.min(d.pot, d.wr + Math.max(0, d.pot - d.wr) * rnd(0.02, 0.04) * ageK);
    d.jobs = (d.jobs || 0) + 1; d.wage = T.wage(d); G.save();
  };
  T.dragDrivers = function () { return st().ddrivers; };
  T.tuner = function (role) { return st().tuners.filter(function (x) { return x.role === role; })[0] || null; };
  // hire from a board: 'circuit' (drivers), 'drag' or 'tuner'
  T.hireFrom = function (which, i) {
    var s = st(), board = which === 'drag' ? s.dboard : which === 'tuner' ? s.tboard : which === 'mech' ? s.mboard : s.board, d = board[i];
    if (!d) return 'Gone';
    if (which === 'circuit') return T.hire(i);
    if (which === 'drag' && s.ddrivers.length >= T.DMAX) return 'Your drag team is full (' + T.DMAX + ' drivers). Release one first.';
    if (which === 'mech' && s.mechs.length >= T.MMAX) return 'You have a mechanic. Release them first.';
    if (which === 'tuner' && T.tuner(d.role)) return 'You already have a ' + T.ROLES[d.role].toLowerCase() + '. Release them first.';
    if (!G.canAfford(d.fee)) return 'Signing ' + d.name + ' costs ' + DR.money(d.fee);
    G.pay(d.fee);
    d.id = (which === 'drag' ? 'g' : which === 'mech' ? 'm' : 't') + (s.nid++); d.hired = Date.now();
    (which === 'drag' ? s.ddrivers : which === 'mech' ? s.mechs : s.tuners).push(d); board.splice(i, 1); G.save();
    return '';
  };
  T.releaseStaff = function (id) {
    var s = st();
    s.ddrivers = s.ddrivers.filter(function (d) { return d.id !== id; });
    s.tuners = s.tuners.filter(function (d) { return d.id !== id; });
    s.mechs = s.mechs.filter(function (d) { return d.id !== id; });
    G.save();
    return '';
  };
  T.staff = function (id) { var s = st(); return s.ddrivers.concat(s.tuners, s.mechs).filter(function (d) { return d.id === id; })[0] || null; };
  // a drag driver learns from every pass, more from the ones that matter
  T.learnDrag = function (d, won) {
    var ageK = d.age < 25 ? 1.3 : d.age < 31 ? 1 : d.age < 37 ? 0.6 : 0.3, out = {};
    ['rt', 'lau', 'con'].forEach(function (k) {
      var before = Math.floor(d[k]);
      d[k] = Math.min(d.pot, d[k] + Math.max(0, d.pot - d[k]) * rnd(0.012, 0.03) * ageK * (won ? 1.25 : 1));
      if (Math.floor(d[k]) > before) out[k] = Math.floor(d[k]) - before;
    });
    d.races++; if (won) d.wins++;
    d.wage = T.wage(d); G.save();
    return out;
  };
  // a tuner gets better with every job
  T.learnTuner = function (d) {
    var ageK = d.age < 30 ? 1.2 : d.age < 45 ? 1 : 0.5;
    ['eng', 'chs', 'dat'].forEach(function (k) { d[k] = Math.min(d.pot, d[k] + Math.max(0, d.pot - d[k]) * rnd(0.02, 0.04) * ageK); });
    d.jobs = (d.jobs || 0) + 1; d.wage = T.wage(d); G.save();
  };

  T.racesToNewBoard = function () { var s = st(); return Math.max(0, T.REFRESH_EVERY - (s.done - s.boardAt)); };
  // A new career comes with Ray's nephew: a rookie circuit driver, free to
  // sign, paid by the race like anyone. The circuit career is the team's;
  // he means it can start the first Sunday.
  var newGame0 = G.newGame;
  G.newGame = function () {
    var out = newGame0.apply(this, arguments), s = st();
    var d = makeDriver(30); d.name = 'Danny Ortiz'; d.age = 19; d.pot = Math.max(d.pot, 62); d.fee = 0; d.wage = T.wage(d); d.nephew = true;
    d.id = 'd' + (s.nid++); d.hired = Date.now(); s.drivers.push(d);
    G.save();
    if (DR.Phone) setTimeout(function () { DR.Phone.send('ray', 'nephew'); }, 0);
    return out;
  };
  T.hire = function (i) {
    var s = st(), d = s.board[i];
    if (!d) return 'Gone';
    if (s.drivers.length >= T.MAX) return 'Your team is full (' + T.MAX + ' drivers). Release one first.';
    if (!G.canAfford(d.fee)) return 'Signing ' + d.name + ' costs ' + DR.money(d.fee);
    G.pay(d.fee);
    d.id = 'd' + (s.nid++); d.hired = Date.now();
    s.drivers.push(d); s.board.splice(i, 1); G.save();
    return '';
  };
  T.release = function (id) {
    var s = st();
    if (T.driverBusy(id)) return 'They are racing right now';
    s.drivers = s.drivers.filter(function (d) { return d.id !== id; }); G.save();
    return '';
  };
  // you, driving it yourself (a drivable race): no wage, no license
  T.YOU = { id: 'you', name: 'You', brk: 70, cor: 70, con: 70, wage: 0, pot: 0, col: '#ffcc00', lic: 'full', you: true };
  T.driver = function (id) { return id === 'you' ? T.YOU : st().drivers.filter(function (d) { return d.id === id; })[0]; };
  // how a driver's skills turn into the share of the car's limits they use
  T.factors = function (d) {
    return { lat: 0.88 + 0.12 * d.cor / 100, brk: 0.70 + 0.30 * d.brk / 100,
      sd: 0.002 + 0.010 * (1 - d.con / 100), err: 0.02 + 0.13 * (1 - d.con / 100) };
  };

  // ---------------------------------------------------------------- busy
  T.active = function () { return st().races.filter(function (r) { return !r.done; }); };
  // (a team race has two of your cars and drivers in it)
  function carsOf(r) { return r.cars || [r.car]; }
  function drvsOf(r) { return r.drvs || [r.drv]; }
  T.carsOf = carsOf; T.drvsOf = drvsOf;
  T.raceFor = function (uid) { return T.active().filter(function (r) { return carsOf(r).indexOf(uid) >= 0; })[0] || null; };
  T.carAway = function (uid) { return !!T.raceFor(uid); };
  T.driverBusy = function (id) { return T.active().some(function (r) { return drvsOf(r).indexOf(id) >= 0; }); };
  // the race clock runs at 4x real time, or 8x with the time multiplier on
  // (owner, Dec 8: 8x in place of 16x; switchable any time: the clock
  // carries on from where it is)
  T.FF = 2;
  T.rate = function (r) { return T.SPEED * (r.ff ? T.FF : 1); };
  T.clock = function (r) {
    var now = Date.now();
    return Math.max(0, r.anc ? r.anc.c + (now - r.anc.t) / 1000 * T.rate(r) : (now - r.start) / 1000 * T.SPEED);
  };
  T.left = function (r) { return Math.max(0, (r.end - T.clock(r)) / T.rate(r)); };
  T.setFast = function (r, on) {
    var c = T.clock(r);
    r.ff = !!on; r.anc = { c: c, t: Date.now() };
    st().fast = !!on; G.save();
  };
  T.awayText = function (uid) {
    var r = T.raceFor(uid); if (!r) return '';
    var i = carsOf(r).indexOf(uid), d = T.driver(drvsOf(r)[Math.max(0, i)]), c = T.classById(r.cls), ev = r.ev && G.cupEvent ? G.cupEvent(r.ev) : null;
    return (d ? d.name : 'Your driver') + ' is racing it in the ' + (ev ? ev.name : c.name) + ' at ' + DR.TRACKS[r.track || T.TRACK].name + ': back in ' + fmtLeft(T.left(r)) + '.';
  };
  function fmtLeft(s) { s = Math.ceil(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  T.fmtLeft = fmtLeft;

  // ---------------------------------------------------------------- pace
  // The car's ideal lap and how much a driver's shortfall costs it
  // (sensitivity to cornering and braking), cached per build.
  var paceCache = {};
  function sig(inst) { return JSON.stringify([inst.carId, inst.engine, inst.parts, inst.tune, inst.ctune]); }
  // The circuit setup a tuner worked out (inst.ctune) goes on for circuit
  // racing only, over the car's own (drag) tune.
  T.circuitCar = function (inst) {
    if (!inst || !inst.ctune || !inst.ctune.set) return inst;
    var c = {}; for (var k in inst) c[k] = inst[k];
    c.tune = {}; for (k in inst.tune) c.tune[k] = inst.tune[k];
    for (k in inst.ctune.set) c.tune[k] = inst.ctune.set[k];
    return c;
  };
  // The car's rating (its ideal lap) and the field's pace go by the car on
  // fresh tires and clutch, so neither moves with wear (the race itself
  // runs on the car's real tires)
  T.freshCar = function (inst) {
    var c = T.circuitCar(inst);
    if (!c || !c.wear || !Object.keys(c.wear).length) return c;
    if (c === inst) { c = {}; for (var k in inst) c[k] = inst[k]; }
    c.wear = {};
    return c;
  };
  T.idealLap = function (inst, tid) {
    tid = tid || T.TRACK; inst = T.freshCar(inst);
    var k = tid + sig(inst);
    if (!paceCache[k]) paceCache[k] = { ideal: DR.lapSim(inst, DR.TRACKS[tid]).time };
    return paceCache[k].ideal;
  };
  // Nitrous where a class opens the bottle (circuit-nitrous.md; DR.CNOS):
  // the Unlimited classes, never a spec race. T.nosGain: what spraying at
  // every full-throttle moment gains a lap here (s) and the bottle it takes
  // (lb a lap, seconds sprayed). T.nosRace: over a race of `laps` with
  // `bottles` full ones, rationed (the long straights first): the lap time
  // it gains on average and the share of the race spent spraying.
  var nosCache = {};
  T.nosOpen = function (cls, ev) { return !!(cls && DR.CNOS && DR.CNOS.classes[cls.id] && !(ev && ev.theme === 'spec')); };
  T.nosGain = function (inst, tid) {
    tid = tid || T.TRACK;
    var c = T.freshCar(inst), S = DR.buildSpec(c);
    if (!S.nosHp) return null;
    var k = tid + sig(c);
    if (!nosCache[k]) { var L = DR.lapSim(c, DR.TRACKS[tid], S, { nos: true }); nosCache[k] = { dt: Math.max(0, T.idealLap(inst, tid) - L.time), lb: L.nosLb, t: L.nosT, lap: L.time, cap: S.nosLb || DR.CNOS.lb }; }
    return nosCache[k];
  };
  T.nosRace = function (inst, tid, laps, bottles) {
    var g = T.nosGain(inst, tid), C = DR.CNOS;
    if (!g || !(g.lb > 0)) return { dt: 0, spray: 0, f: 0 };
    var f = Math.min(1, g.cap * (bottles || 1) / (g.lb * laps));
    return { dt: g.dt * Math.min(1, f * C.ration) * C.avgK, spray: f * g.t / g.lap, f: f, lapsPerBottle: g.cap / g.lb };
  };
  // the drive tires' wear and what it costs a lap here (the race runs on
  // them, the rating doesn't): { w, cost (s a lap) }, or null near new
  var wearCache = {};
  T.tireWear = function (inst, tid) {
    var w = inst && inst.wear && inst.wear.rtires ? inst.wear.rtires.w : 0;
    if (inst && inst.wear && inst.wear.ftires && DR.driveOf(inst) === 'AWD') w = Math.max(w, inst.wear.ftires.w);   // AWD: the more worn axle
    if (!(w >= 0.05)) return null;
    tid = tid || T.TRACK;
    var c = T.circuitCar(inst), k = tid + sig(c) + w.toFixed(3);
    if (wearCache[k] == null) wearCache[k] = Math.max(0, DR.lapSim(c, DR.TRACKS[tid]).time - T.idealLap(inst, tid));
    return { w: w, cost: wearCache[k] };
  };
  T.tireWearText = function (inst, tid) {
    var t = T.tireWear(inst, tid); if (!t) return '';
    return 'Tires ' + Math.round(t.w * 100) + '% worn' + (t.cost >= 0.05 ? ': about +' + t.cost.toFixed(1) + ' s a lap at ' + DR.TRACKS[tid || T.TRACK].name : '');
  };
  function sensitivity(inst, ideal, tid) {
    inst = T.freshCar(inst);
    var tr = DR.TRACKS[tid], S = DR.buildSpec(inst);
    return { lat: (DR.lapSim(inst, tr, S, { lat: 0.95 }).time / ideal - 1) / 0.05, brk: (DR.lapSim(inst, tr, S, { brk: 0.9 }).time / ideal - 1) / 0.1 };
  }
  // Where your car stands (the entry screen, when you drive): the rivals'
  // race pace here as T.enter works it out, at the difficulty set now:
  // { lo, hi } (s a lap; all: each rival's, when the field is known).
  // T.hcapSlot: where you'd start in a handicap start (driving yourself).
  T.hcapSlot = function (inst, tid, fp) {
    if (!fp || !fp.all) return 0;
    var me = T.idealLap(inst, tid) * (1 + T.HCAP_MARGIN), ahead = fp.all.filter(function (t) { return t > me; }).length;
    return Math.max(2, ahead + 1);
  };
  // (field: the event's rivals when they're known (a career event, a
  // season's); none: an open race's are picked at entry, so the class's
  // range (its quickest car with its best driver, its slowest with its
  // weakest).)
  var standCache = {};
  T.fieldPace = function (cls, inst, tid, field, ev) {
    var dk = T.diff().k * T.curveK(cls), key = [tid, sig(T.freshCar(inst)), cls.id, ev ? ev.id : '', field ? field.map(function (o) { return o.name; }).join() : '', dk].join('|');
    if (standCache[key]) return standCache[key];
    var tr = DR.TRACKS[tid], ideal = T.idealLap(inst, tid), sens = sensitivity(inst, ideal, tid);
    var stock0 = DR.TRACKS[T.TRACK].stock || {}, stockT = tr.stock || stock0, kLen = tr.len / DR.TRACKS[T.TRACK].len, kYou = ideal / T.idealLap(inst, T.TRACK), ts = [];
    function lapOf(pace, car, d, kTr) {
      var of = T.factors(d), k2 = car && stockT[car] && stock0[car] ? stockT[car] / stock0[car] : kTr;
      return pace * k2 * (1 + sens.lat * (1 - of.lat) + sens.brk * (1 - of.brk)) * dk;
    }
    if (field && field.length) field.forEach(function (o) { ts.push(lapOf(o.pace, o.car, o.d, kLen)); });
    else {
      var base = (cls.floor || cls.pace) + (ev ? ev.pace : 0), ai = ev && ev.ai ? ev.ai : cls.ai;
      ts.push(lapOf(base + 0.2, null, { brk: ai[1], cor: ai[1], con: ai[1] }, kYou), lapOf(base + cls.spread, null, { brk: ai[0], cor: ai[0], con: ai[0] }, kYou));
    }
    return (standCache[key] = { lo: Math.min.apply(null, ts), hi: Math.max.apply(null, ts), all: field && field.length ? ts.slice() : null });
  };
  // a Hot Lap's target (ccareer.js): the quickest regular's clean lap,
  // as T.enter works it out; you: you drive it (or watch it in 3D), at
  // your difficulty and the class's ramp; else a hired driver's (neither).
  // { t, name }
  T.hotTarget = function (cls, inst, ev, you) {
    // (owner, Dec 4) the quickest regular sits a Hot Lap out: the target is
    // the second-quickest regular's lap
    var fl = DR.CL.field(ev), fp = T.fieldPace(cls, inst, ev.track, fl, ev), k = you ? 1 : 1 / (T.diff().k * T.curveK(cls));
    var all = fp.all.map(function (t, i) { return { t: t * k, name: fl[i].name }; }).sort(function (a, b) { return a.t - b.t; });
    return all[all.length > 1 ? 1 : 0] || null;
  };
  // ev: a circuit ladder event (ccareer.js) has its class's floor too
  T.eligible = function (inst, cls, ev) {
    if (DR.CARS[inst.carId].cat === 'Pro') return 'Dragsters and Pro Mods don\'t turn: they can\'t race a circuit';
    if (ev && !ev.cl) return '';
    // a spec event: the series car built to its spec (cspec.js), no floor
    if (ev && ev.theme === 'spec' && DR.CL && DR.CL.specIssue) return DR.CL.specIssue(inst, ev.stage);
    if (cls.floor && T.idealLap(inst) < cls.floor) {
      // (owner, Dec 7) in ratings: the class's letter and the car's
      var RT = DR.Rating, rc = RT && RT.circuit(inst), cl = RT && RT.classLetter(cls);
      return 'Too quick for ' + (cls.name || 'this class') + (rc ? ': your car rates ' + RT.text(rc) + ', the class takes ' + cl + ' (' + RT.MAX[cl] + ' and under)' : '') + '. Ideal lap ' + fmtLap(T.idealLap(inst)) + ', the class allows ' + fmtLap(cls.floor) + ' or slower';
    }
    return '';
  };
  function fmtLap(t) { var m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); }
  T.fmtLap = fmtLap;

  // lap time lost to cold tires on lap 1, and per lap of wear (x lap no.),
  // for a car of about 220 hp per tonne
  var TIRE_COLD = { Street: 0.006, Track: 0.012, 'Race Slick': 0.02, 'Drag Radial': 0.01, Slick: 0.02, 'Radial Slick': 0.02, 'Front Runner': 0.006 };
  var TIRE_DEG = { Street: 0.0005, Track: 0.0008, 'Race Slick': 0.0011, 'Drag Radial': 0.0014, Slick: 0.0022, 'Radial Slick': 0.0018, 'Front Runner': 0.0006 };

  // an endurance stop (cendur.js): pit lane and the driver change (s); fuel
  // on track ~0.04 US gal an hour per peak hp, poured at 5 gal per 35 s
  // (club dump cans); four new tires
  T.PIT = { base: 35, gph: 0.042, rate: 5 / 35, tires: 30 };

  // ---------------------------------------------------------------- the field
  var TEAMS = ['Apex Motorsport', 'Redline Racing', 'Kerbside', 'Slipstream', 'Late Apex', 'Grid Kings', 'Pit Lane Co.', 'Tarmac Union', 'Blue Flag', 'Chequered',
    'Night Shift', 'Torque Bros', 'Downforce', 'Heel & Toe', 'Hairpin Heroes'];
  // a car that runs about this pace, modified if it has to be
  function carFor(pace) {
    var stock = DR.TRACKS[T.TRACK].stock || {};
    var ids = Object.keys(stock).filter(function (id) { return id !== 'promod' && id !== 'rail' && id !== 'diesel' && id !== 'hauler' && stock[id] >= pace - 1 && stock[id] <= pace + 12; });
    if (!ids.length) ids = Object.keys(stock).sort(function (a, b) { return stock[a] - stock[b]; }).slice(0, 6);
    return pick(ids);
  }
  // ev: a career race sets its own pace (seconds off the class's) and skill
  // band, and its named rival leads the field
  function aiField(cls, n, per, ev) {
    var used = {}, out = [], base = (cls.floor || cls.pace) + (ev ? ev.pace : 0), team, ai = ev ? ev.ai : cls.ai;
    for (var i = 0; i < n; i++) {
      if (i % (per || 1) === 0) { do team = pick(TEAMS); while (used[team]); used[team] = 1; }
      var q = rnd(ai[0], ai[1]), d = makeDriver(q);
      var pace = base + rnd(0.2, cls.spread);
      if (ev && ev.rival && i === 0) { d = makeDriver(ai[1]); d.name = ev.rival.name; d.col = ev.rival.col; team = ev.rival.team; pace = base + 0.1; }
      out.push({ name: d.name, team: team, car: ev && ev.rival && i === 0 && ev.rival.car ? ev.rival.car : carFor(pace), col: d.col, pace: pace, d: d });
    }
    return out;
  }

  // ---------------------------------------------------------------- race
  // Every lap of every car, worked out up front. Overtaking: a quicker car
  // that catches the one ahead gets by if its pace advantage that lap is
  // big enough (luck helps); otherwise it's stuck behind for the lap.
  // opts: { field: a fixed AI field (a championship's), series: round no. }
  // opts.mate: { uid, drv } a second car and driver: a team race, your two
  // against two AI teams of two, team points deciding it
  T.enter = function (clsId, uid, drvId, tid, opts) {
    opts = opts || {};
    // (owner, Dec 8) watching your hired driver race in 3D: the race happens
    // on screen as when you drive it (drive3d.js, your driver on the
    // autopilot), the rivals at your Settings difficulty, the 3D race the
    // result
    var self = !!(opts.self || opts.watch);
    // (owner, Dec 15) a test race (T.testRace): the field and the race as
    // a career race builds them, nothing checked, charged, filed or saved
    var test = !!opts.test;
    tid = DR.TRACKS[tid] ? tid : T.TRACK;
    var cls = T.classById(clsId), s = st(), mine = [{ uid: uid, drv: drvId }].concat(opts.mate ? [opts.mate] : []);
    if (!cls) return { msg: 'Pick a class' };
    if (mine.length > 1 && (mine[0].uid === mine[1].uid || mine[0].drv === mine[1].drv)) return { msg: 'A team race needs two cars and two drivers' };
    var cost = 0;
    for (var m = 0; m < mine.length; m++) {
      var mi = mine[m];
      mi.inst = G.state.cars.filter(function (c) { return c.uid === mi.uid; })[0]; mi.d = T.driver(mi.drv);
      // a spec race: a rented series car (cspec.js), or your own car as it
      // races there (the series' power cap)
      if (m === 0 && opts.rentInst) { mi.inst = opts.rentInst; mi.uid = opts.rentInst.uid; }
      else if (m === 0 && opts.carFor && mi.inst) mi.inst = opts.carFor(mi.inst);
      if (!mi.inst || !mi.d) return { msg: 'Pick ' + (mine.length > 1 ? 'two cars and two drivers' : 'a car and a driver') };
      if (test) continue;
      if (mi.inst.damage) return { msg: 'Repair the ' + DR.CARS[mi.inst.carId].name + ' first' };
      if (!opts.rentInst && T.carAway(mi.uid)) return { msg: 'The ' + DR.CARS[mi.inst.carId].name + ' is already at the track' };
      if (T.driverBusy(mi.drv)) return { msg: mi.d.name + ' is already racing' };
      var why = T.eligible(mi.inst, cls, opts.ev); if (why) return { msg: why };
      cost += (opts.ev ? opts.ev.fee : T.fee(cls, tid)) + T.wageFor(mi.d, cls, tid, opts.ev);
    }
    // an endurance race (cendur.js): a second driver in the same car, one
    // stop; their wage and the mechanic's day on top
    var en = opts.endur, d2 = en ? T.driver(en.drv2) : null;
    if (en) {
      if (!d2 || d2.id === drvId) return { msg: 'Pick two drivers for the car' };
      if (T.driverBusy(d2.id)) return { msg: d2.name + ' is already racing' };
      cost += d2.wage + (en.mechWage || 0);
    }
    if (!test && !G.canAfford(cost)) return { msg: 'Entry and wages: ' + DR.money(cost) };
    var inst = mine[0].inst, d = mine[0].d;
    var tr = DR.TRACKS[tid], S = DR.buildSpec(T.circuitCar(inst)), ideal = T.idealLap(inst, tid), sens = sensitivity(inst, ideal, tid), laps = opts.ev ? opts.ev.laps : opts.laps || T.lapsAt(cls, tid);
    // a Hot Lap (ccareer.js): one flying lap each against the clock, the
    // regulars on a clean lap (no traffic, warm tires)
    var hot = !!(opts.ev && opts.ev.theme === 'hot');
    var stock0 = DR.TRACKS[T.TRACK].stock || {}, stockT = tr.stock || stock0;
    var f = T.factors(d), you = DR.lapSim(T.circuitCar(inst), tr, S, { lat: f.lat, brk: f.brk });
    // the shape of a lap in time (fraction of the lap time at each point),
    // used to place every car on the map
    var Tt = [0], n = you.v.length, ds = tr.len / n;
    for (var i = 0; i < n; i++) Tt.push(Tt[i] + 2 * ds / (you.v[i] + you.v[(i + 1) % n]));
    var prof = []; for (i = 0; i <= n; i += 4) prof.push(+(Tt[i] / Tt[n]).toFixed(4));
    // the sound of your car round the lap: speed, gear, pedal, boost
    var snd = { v: [], g: [], s: [], b: [] };
    for (i = 0; i < n; i += 4) { snd.v.push(+you.v[i].toFixed(1)); snd.g.push(you.gear[i]); snd.s.push(you.state[i]); snd.b.push(+you.boost[i].toFixed(1)); }
    // heat: a build making far more power than its radiator was sized for
    // runs hot as the laps go by, and the ECU pulls timing (up to ~5%)
    // tires: cold for the first laps, then they go off a little every lap,
    // faster the softer the compound and the more power through them
    // nitrous: only where the class opens the bottle; heat and tire wear
    // count it for the share of the race it sprays (nz: T.nosRace)
    var nosOpen = T.nosOpen(cls, opts.ev);
    function entry(mi, S, lap, nz) {
      var hpR = S.peakHp + S.nosHp * (nz ? nz.spray : 0), kg = S.m / 1000, powK = clamp(hpR / kg / 220, 0.6, 2.2);
      return { name: mi.d.name, team: 'Your team', car: mi.inst.carId, col: mi.inst.color || mi.d.col, base: lap.time - (nz ? nz.dt : 0), f: T.factors(mi.d), you: true, drv: mi.d.id, uid: mi.uid,
        heat: Math.max(0, Math.min(1.5, hpR / S.coolHp - 1)), cold: TIRE_COLD[S.tire.kind] || 0.012, deg: (TIRE_DEG[S.tire.kind] || 0.0008) * powK / (S.tire.life || 1) };   // (Dec 4: a 200-treadwear tire fades sooner, a touring tire later)
    }
    // (an endurance car: the stop swaps in a full bottle)
    var nzY = nosOpen && S.nosHp ? T.nosRace(inst, tid, laps, en ? 2 : 1) : null;
    var field = [entry(mine[0], S, you, nzY)];
    // the stop: pit lane and the driver change, the fuel the second stint
    // needs, new tires; your mechanic's hands (en.save, seconds)
    function stopOf(e, hp, save) {
      var laps2 = laps - e.stop, gal = T.PIT.gph * hp * laps2 * e.base2 / 3600;
      e.gal = +gal.toFixed(1);
      e.stopT = +Math.max(15, T.PIT.base + gal / T.PIT.rate + (e.newT ? T.PIT.tires : 0) - (save || 0)).toFixed(1);
    }
    if (en) {
      var f2y = T.factors(d2), y = field[0];
      y.f2 = f2y; y.base2 = DR.lapSim(T.circuitCar(inst), tr, S, { lat: f2y.lat, brk: f2y.brk }).time - (nzY ? nzY.dt : 0); y.d2 = d2.name; y.drv2 = d2.id;
      y.stop = clamp(Math.round(en.stop || laps / 2), 1, laps - 1); y.newT = !!en.tires;
      stopOf(y, S.peakHp, en.save);
    }
    mine.slice(1).forEach(function (mi) {
      var ci = T.circuitCar(mi.inst), S2 = DR.buildSpec(ci), f2 = T.factors(mi.d);
      mi.S = S2; field.push(entry(mi, S2, DR.lapSim(ci, tr, S2, { lat: f2.lat, brk: f2.brk }), nosOpen && S2.nosHp ? T.nosRace(mi.inst, tid, laps, 1) : null));
    });
    // driving it yourself: the rivals at the difficulty you picked (Settings)
    // and the class's place on the career's ramp
    var dId = self ? T.diffId() : null, dk = dId ? T.diff(dId).k * T.curveK(cls) : 1;
    (opts.field || (mine.length > 1 ? aiField(cls, 4, 2) : aiField(cls, opts.rivals || 5, 1, opts.ev))).forEach(function (o) {
      var of = T.factors(o.d);
      // their pace here: the same car's stock lap here vs on the reference track
      var k2 = stockT[o.car] && stock0[o.car] ? stockT[o.car] / stock0[o.car] : tr.len / DR.TRACKS[T.TRACK].len;
      var ae = { name: o.name, team: o.team, car: o.car, col: o.col, base: o.pace * k2 * (1 + sens.lat * (1 - of.lat) + sens.brk * (1 - of.brk)) * dk, f: of, cold: TIRE_COLD.Track, deg: TIRE_DEG.Track };
      if (o.d2) {
        var of2 = T.factors(o.d2);
        ae.f2 = of2; ae.base2 = o.pace * k2 * (1 + sens.lat * (1 - of2.lat) + sens.brk * (1 - of2.brk)) * dk; ae.d2 = o.d2.name;
        ae.stop = clamp(o.stop || Math.round(laps / 2), 1, laps - 1); ae.newT = !!o.tires;
        stopOf(ae, o.hp || 300, o.save || 0);
      }
      field.push(ae);
    });
    // The grid. A normal race: the handicap start (career-rework.md): the
    // whole field in reverse pace order, the slowest on pole and the
    // quickest at the back (a touring-car reversed grid), your car(s)
    // slotted among them by pace (driving yourself: the car's ideal lap
    // plus a good driver's margin; a hired driver: their planned pace),
    // never on pole. A Championship or an endurance race (and the King):
    // qualifying, one flying lap each.
    var hcap = !hot && !(opts.ev && (opts.ev.champ || opts.ev.theme === 'endur' || opts.ev.king)), order;
    var yi = opts.self ? mine.map(function (mm) { return mm.drv; }).indexOf('you') : -1;
    if (hot) order = field.slice();
    else if (hcap) {
      field.forEach(function (e) { e.q = e.base; });
      if (yi >= 0) field[yi].q = (yi ? T.idealLap(mine[yi].inst, tid) : ideal) * (1 + T.HCAP_MARGIN);
      order = field.slice().sort(function (a, b) { return b.q - a.q; });
      if (order[0].you) { var ri = order.findIndex(function (e) { return !e.you; }); if (ri > 0) { var o0 = order[0]; order[0] = order[ri]; order[ri] = o0; } }
    } else {
      // (you, driving yourself: your best driven lap here, or the ideal
      // lap + 4% if you haven't driven one; an endurance race where your
      // co-driver starts: they qualify; where the bottle's shut: your
      // best lap without nitrous)
      field.forEach(function (e) { e.q = e.base * (1 + gauss() * e.f.sd) + (Math.random() < e.f.err * 0.5 ? rnd(0.5, 2.5) : 0); });
      var yb = yi >= 0 && DR.Drive && DR.Drive.bestDriven ? DR.Drive.bestDriven(mine[yi].inst, tid, !nosOpen) : null;
      if (yi >= 0) field[yi].q = yb ? yb.t : (yi ? T.idealLap(mine[yi].inst, tid) : ideal) * 1.04;
      order = field.slice().sort(function (a, b) { return a.q - b.q; });
    }
    order.forEach(function (e, gi) { e.grid = gi + 1; e.cum = []; e.laps = []; e.best = 1e9; e.err = 0; e.mk = []; });
    var prev = order.map(function (e) { return 0; });
    for (var lap = 0; lap < laps; lap++) {
      var raw = order.map(function (e, k) {
        // (an endurance car: the second driver after the stop)
        var two = e.stop && lap >= e.stop, base = two ? e.base2 : e.base, fx = two ? e.f2 : e.f, clean = hot && !e.you;
        var lt = clean ? base : base * (1 + gauss() * fx.sd);
        if (!clean && Math.random() < fx.err) { var mt = rnd(0.8, 3.5); lt += mt; e.err++; e.mk.push([lap, +mt.toFixed(2)]); }
        if (lap === 0 && !hot) lt += 3.0 + (e.grid - 1) * 0.25;   // standing start, from the grid
        // cold tires on the opening laps, worn ones later
        if (lap < 2 && !hot) lt += e.base * e.cold * (lap === 0 ? 1 : 0.35);
        // the stop on the in-lap; new tires: cold on the out-lap, wear from zero
        if (e.stop && lap === e.stop - 1) lt += e.stopT;
        if (two && e.newT && lap === e.stop) lt += base * e.cold * 0.7;
        var tl = base * e.deg * (two && e.newT ? lap - e.stop : lap); lt += tl; e.tires = (e.tires || 0) + tl;
        if (e.heat && lap >= 2) { var hl = e.base * Math.min(0.05, e.heat * 0.012 * (lap - 1)); lt += hl; e.hot = (e.hot || 0) + hl; }
        return { e: e, lt: lt, t: prev[k] + lt };
      });
      // resolve in running order: the car ahead is settled first (a Hot
      // Lap: no traffic)
      for (var k = 1; k < (hot ? 0 : raw.length); k++) {
        var ahead = raw[k - 1], me = raw[k];
        if (me.t < ahead.t + 0.3) {
          var adv = ahead.lt - me.lt, chance = clamp(0.15 + adv * 0.5, 0.05, 0.9);
          if (Math.random() >= chance) me.t = ahead.t + 0.3 + Math.random() * 0.25;
        }
      }
      raw.forEach(function (x) { var lt = x.t - (x.e.cum.length ? x.e.cum[x.e.cum.length - 1] : 0); x.e.cum.push(+x.t.toFixed(3)); x.e.laps.push(+lt.toFixed(3)); if ((lap > 0 || hot) && lt < x.e.best) x.e.best = lt; });
      raw.sort(function (a, b) { return a.t - b.t; });
      order = raw.map(function (x) { return x.e; });
      prev = order.map(function (e) { return e.cum[e.cum.length - 1]; });
    }
    // (owner, Dec 4) a Hot Lap is won by beating the second-quickest
    // regular: the quickest one sits this one out
    if (hot) {
      var regs = order.filter(function (e) { return !e.you; });
      if (regs.length > 1) { var q = regs.reduce(function (a, b) { return a.cum[0] <= b.cum[0] ? a : b; }); order = order.filter(function (e) { return e !== q; }); }
    }
    var end = Math.max.apply(null, order.map(function (e) { return e.cum[e.cum.length - 1]; }));
    if (!test) G.pay(cost);
    var r = { id: test ? 'test' : 'r' + (s.nid++), cls: cls.id, track: tid, car: mine[0].uid, drv: d.id, rentInst: opts.rentInst || undefined, start: Date.now(), end: end + 2, laps: laps, prof: prof, cost: cost, series: opts.series, ev: opts.ev ? opts.ev.id : undefined,
      cars: mine.length > 1 ? mine.map(function (x) { return x.uid; }) : undefined, drvs: mine.length > 1 ? mine.map(function (x) { return x.drv; }) : en ? [d.id, d2.id] : undefined, teams: mine.length > 1 || undefined, endur: en ? true : undefined,
      field: order.map(function (e) { var x = { name: e.name, team: e.team, car: e.car, col: e.col, you: !!e.you, drv: e.drv, uid: e.uid, grid: e.grid, cum: e.cum, best: +e.best.toFixed(3), err: e.err, hot: e.hot ? +e.hot.toFixed(1) : 0, tires: e.tires ? +e.tires.toFixed(1) : 0 };
        if (e.stop) { x.stop = e.stop; x.stopT = e.stopT; x.newT = e.newT || undefined; x.gal = e.gal; x.d2 = e.d2; x.drv2 = e.drv2; x.base = +e.base.toFixed(3); x.base2 = e.base2 ? +e.base2.toFixed(3) : undefined; }
        // (a race you drive: drive3d.js plays them, for every car you don't drive)
        // (a watched race: your hired driver's too, and their clean pace for
        // a Hot Lap)
        if (self && e.drv !== 'you' && e.drv2 !== 'you' && e.mk.length) x.mk = e.mk;
        if (opts.watch && e.you && x.base == null) x.base = +e.base.toFixed(3);
        return x; }),
      ideal: ideal, base: you.time, snd: snd };
    // driven yourself: the race happens on screen (drive3d.js), its result
    // comes back through T.selfResult
    if (self) { r.self = true; r.end = 1e12; r.selfLaps = laps; r.diff = dId; }
    if (opts.watch) r.watch = true;
    if (nosOpen) r.nos = true;   // the bottle's open in this race (drive3d.js: ARM)
    if (hcap) r.hcap = true;     // a handicap start (the entry and results screens say so)
    if (hot) r.hot = true;       // a Hot Lap: one flying lap each (drive3d.js: you alone on track)
    // a test race: the car as it goes to a circuit (drive3d.js drives this
    // copy); not in the race list, no tire wear, no save
    if (test) { r.test = true; r.testInst = inst; return { race: r }; }
    s.races.push(r);
    // the race distance comes off your car's tires
    // (a Hot Lap: the out-lap too)
    mine.forEach(function (mi) { G.addTireKm(mi.inst, mi.S || S, (hot ? 2 : laps) * tr.len / 1000); });
    if (s.fast) T.setFast(r, true); else G.save();
    return { race: r };
  };

  // (owner, Dec 15: docs/features/test-race.md) a test race: you drive your
  // car on a track you pick, against rivals of its class (by its circuit
  // rating) at your Settings difficulty, cars on the grid and laps your pick.
  // It counts for nothing: no fee, no purse, no wear, nothing filed or saved.
  // The car goes as it would to a circuit (its circuit set of wheels and
  // tires, the restrictor plate in), wherever it is. Straight to the raw
  // entry: the wrappers (the calendar, the ladder, the wheel sets) are
  // about career races.
  var enterRaw = T.enter;
  T.testCar = function (inst) {
    var c = DR.WSet && DR.WSet.carWith ? DR.WSet.carWith(inst, 'circuit') : inst;
    if (c && c.plateOut) { var x = {}; for (var k in c) x[k] = c[k]; delete x.plateOut; c = x; }
    return c;
  };
  T.testClass = function (inst) {
    var rc = DR.Rating && inst ? DR.Rating.circuit(T.testCar(inst)) : null;
    return (rc && T.classById(rc.l)) || T.CLASSES[0];
  };
  T.testRace = function (inst, tid, cars, laps) {
    if (!inst || !DR.CARS[inst.carId]) return { msg: 'Pick a car' };
    if (DR.CARS[inst.carId].cat === 'Pro') return { msg: 'Dragsters and Pro Mods don\'t turn: they can\'t race a circuit' };
    var car = T.testCar(inst);
    return enterRaw.call(T, T.testClass(inst).id, inst.uid, 'you', tid, { test: true, self: true, carFor: function () { return car; }, rivals: Math.max(1, (cars || 6) - 1), laps: laps || undefined });
  };

  // where a car is at race time t: lap, fraction of the track, finished?
  T.where = function (r, e, t) {
    var L = 0; while (L < e.cum.length && e.cum[L] <= t) L++;
    if (L >= e.cum.length) return { lap: e.cum.length, frac: 0, done: true, t: e.cum[e.cum.length - 1] };
    var t0 = L ? e.cum[L - 1] : 0, x = (t - t0) / (e.cum[L] - t0), p = r.prof;
    var lo = 0, hi = p.length - 1;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (p[m] <= x) lo = m; else hi = m; }
    var fr = (lo + (p[hi] > p[lo] ? (x - p[lo]) / (p[hi] - p[lo]) : 0)) / (p.length - 1);
    return { lap: L, frac: fr, done: false };
  };
  // the running order at race time t, with gaps to the leader
  T.standings = function (r, t) {
    var rows = r.field.map(function (e) { var w = T.where(r, e, t); return { e: e, w: w, prog: w.done ? 1e6 - w.t : w.lap + w.frac }; });
    rows.sort(function (a, b) { return b.prog - a.prog; });
    return rows;
  };

  // ---------------------------------------------------------------- results
  // Finish the races that are over: prize money, the driver learns, the
  // class win opens parts and cars. Returns messages to show.
  T.tick = function () {
    var s = G.state && G.state.team; if (!s || !s.races) return [];
    var msgs = [];
    s.races.forEach(function (r) {
      if (r.self && !r.done) { if (DR.Drive && DR.Drive.liveRace === r.id) return; if (!r.result) { if (r.watch) T.watchPlanned(r); else T.selfResult(r, null); } }
      if (r.done || T.clock(r) < r.end) return;
      r.done = true;
      var cls = T.classById(r.cls), you = r.field.filter(function (e) { return e.you; })[0], pos = r.field.indexOf(you) + 1, prize = T.prize(cls, pos, r.track);
      var d = T.driver(r.drv), car = G.state.cars.filter(function (c) { return c.uid === r.car; })[0] || r.rentInst, grew, line;
      if (r.teams) {
        // a team race: the team's points decide it, each driver learns from their own finish
        var tt = T.teamTable(r), tp = tt.findIndex(function (x) { return x.you; }) + 1, mine = tt[tp - 1];
        pos = tp; prize = T.teamPrize(cls, tp, r.track); if (r.self) prize = T.diffPay(prize, r.diff); grew = {};
        r.field.forEach(function (e, i) { if (!e.you) return; var dd = T.driver(e.drv); if (dd && !dd.you) { var g = learn(dd, i + 1, e); Object.keys(g).forEach(function (k) { grew[k] = (grew[k] || 0) + g[k]; }); } });
        if (prize) G.earn(prize);
        line = 'Team race, ' + cls.name + ' at ' + DR.TRACKS[r.track || T.TRACK].name + (r.watch && r.result && !r.result.planned ? ' (watched in 3D)' : '') + ': your team ' + ['won', 'came 2nd', 'came 3rd'][tp - 1] + ' on ' + mine.pts + ' points (' + mine.rows.map(function (e) { return e.name.split(' ')[0] + ' P' + (r.field.indexOf(e) + 1); }).join(', ') + ')' + (prize ? ': +' + DR.money(prize) + T.diffTag(r) : '');
        d = { name: mine.rows.map(function (e) { return e.name.split(' ')[0]; }).join(' & ') };
      } else {
        // a career race: its purse and unlocks if the goal was met
        var cr = r.ev && G.cupFinish ? G.cupFinish(r.ev, pos, r) : null;
        if (cr) prize = cr.cash;
        if (r.self) prize = T.diffPay(prize, r.diff);
        if (prize) G.earn(prize);
        grew = d && !d.you ? learn(d, pos, you) : null;
        // an endurance race: the second driver learns from it too
        var dB = r.endur && r.drvs ? T.driver(r.drvs[1]) : null;
        if (dB) { if (!dB.you) { var gB = learn(dB, pos, you); grew = grew || {}; Object.keys(gB).forEach(function (k) { grew[k] = (grew[k] || 0) + gB[k]; }); } d = { name: (d ? d.name.split(' ')[0] : '?') + ' & ' + dB.name.split(' ')[0], id: d && d.id }; }
        line = (r.self && !r.watch ? (r.result && r.result.dnf ? 'You retired: P' : 'You finished P') : (d ? d.name : 'Your driver') + ' finished P') + pos + ' in ' + (cr ? cr.name : 'the ' + cls.name) + ' at ' + DR.TRACKS[r.track || T.TRACK].name + (car ? ' (' + DR.CARS[car.carId].name + ')' : '') + (r.watch && r.result && !r.result.planned ? ', watched in 3D' : '') + (prize ? ': +' + DR.money(prize) + T.diffTag(r) : '') + (cr && cr.note ? ' • ' + cr.note : '');
      }
      // open class races pay prize money; the career's circuit races open parts and cars
      var unl = cr ? cr.unlocks : [];
      if (pos === 1 && !r.ev) s.wins[cls.id] = (s.wins[cls.id] || 0) + 1;
      s.done++;
      T.rollInvite();
      if (s.done - s.boardAt >= T.REFRESH_EVERY) { s.board = makeBoard(); s.dboard = makeDragBoard(); s.tboard = makeTunerBoard(); s.mboard = makeMechBoard(); s.boardAt = s.done; }
      s.history.unshift({ cls: cls.id, track: r.track || T.TRACK, pos: pos, team: r.teams || undefined, ev: r.ev, note: cr ? cr.note : undefined, prize: prize, drv: d ? d.name : '?', car: car ? car.carId : you.car, at: Date.now(), best: you.best, grew: grew, unl: unl });
      s.history = s.history.slice(0, 20);
      var sm = r.series != null ? seriesRound(r) : null;
      msgs.push({ text: line + (sm ? ' • ' + sm : ''), race: r, pos: pos, prize: prize, grew: grew, unl: unl });
    });
    // keep just the last few finished races around to look at
    var fin = s.races.filter(function (r) { return r.done; });
    if (fin.length > 3) s.races = s.races.filter(function (r) { return !r.done || fin.indexOf(r) >= fin.length - 3; });
    if (msgs.length) G.save();
    return msgs;
  };
  // A race you drove: its finishing order (ids in r.field order: you are
  // the entry with .you; order: [{ i, t, laps }] fastest first, from the
  // drive). null: you retired (closed the game mid-race): last.
  T.selfResult = function (r, order) {
    if (!r || r.done) return;
    // you: the car you drove (a team race has two of yours)
    var you = r.field.filter(function (e) { return e.drv === 'you'; })[0] || r.field.filter(function (e) { return e.you; })[0], rest = r.field.filter(function (e) { return e !== you; });
    if (!order) {
      r.field = rest.concat([you]); r.result = { dnf: true };
    } else {
      r.field = order.map(function (o) { var e = r.field[o.i]; if (o.cum) e.cum = o.cum; if (o.best) e.best = o.best; if (o.err != null) e.err = o.err; return e; });
      r.result = { dnf: !!order.dnf };
    }
    r.end = 0;
    G.save();
  };
  // a watched race the 3D screen didn't finish (the app was closed on it):
  // it finishes as it was planned at the entry (the field's planned order)
  T.watchPlanned = function (r) {
    if (!r || r.done || r.result) return;
    r.result = { planned: true }; r.end = 0;
    G.save();
  };
  // night street circuits pay a bonus on every prize
  T.NIGHT_BONUS = 1.25;
  T.isNight = function (tid) { return !!(DR.TRACKS[tid] && DR.TRACKS[tid].theme); };
  T.prize = function (cls, pos, tid) { var p = (cls.prize[pos - 1] || 0) * T.lenK(cls, tid || T.TRACK); p = Math.round(p / 10) * 10; return T.isNight(tid) ? Math.round(p * T.NIGHT_BONUS / 10) * 10 : p; };

  // ---------------------------------------------------------------- invitations
  // Team races (2v2v2) aren't on the board every day: now and then a team
  // invites yours, at your stage's class, and the invitation stands for a
  // few races. Never with fewer than two circuit drivers; likelier with
  // three. Rolled each time one of your races finishes.
  T.INVITE_P = [0, 0, 0.18, 0.32];   // by circuit drivers on the team
  T.INVITE_FOR = 4;                  // finished races it stands for
  T.invite = function () { var s = st(); if (s.invite && s.done >= s.invite.exp) s.invite = null; return s.invite || null; };
  T.rollInvite = function (force) {
    var s = st(), n = Math.min(3, s.drivers.length);
    if (T.invite()) return null;
    if (!force && Math.random() >= T.INVITE_P[n]) return null;
    var c = G.careerState(), cls = T.classById(T.stageClass(G.cstage ? G.cstage() : c.stage)), tid = pick(['pixel'].concat(T.SERIES));
    s.invite = { cls: cls.id, track: tid, team: pick(TEAMS), exp: s.done + T.INVITE_FOR };
    if (DR.Phone) DR.Phone.send('street', 'invite', s.invite);
    return s.invite;
  };
  T.STAGE_CLASS = ['D', 'C', 'B', 'A', 'S', 'R'];
  T.stageClass = function (si) { return T.STAGE_CLASS[Math.min(si, T.STAGE_CLASS.length - 1)]; };

  // ---------------------------------------------------------------- team races
  // Three teams of two, points 25-18-15-12-10-8 for every car; the most
  // points wins (ties: the better best finish). The team's prize, as a share
  // of the class's win prize: two entries' worth of the solo purse for the
  // winners, so a team race pays like two solo races run well.
  T.TEAM_PRIZE = [1.6, 0.8, 0.3];
  T.teamPrize = function (cls, tpos, tid) { var p = Math.round(cls.prize[0] * (T.TEAM_PRIZE[tpos - 1] || 0) * T.lenK(cls, tid || T.TRACK) / 10) * 10; return T.isNight(tid) ? Math.round(p * T.NIGHT_BONUS / 10) * 10 : p; };
  // the Night Series title (its rounds as long as its prize was set for:
  // the average of their lengths against the old)
  T.titlePrize = function (cls, pos) {
    if (!T.TITLE[pos - 1]) return 0;
    var k = T.SERIES.reduce(function (a, tid) { return a + T.lenK(cls, tid); }, 0) / T.SERIES.length;
    return Math.round(cls.prize[0] * T.TITLE[pos - 1] * k / 50) * 50;
  };
  // [{ team, pts, you, rows: [field entries] }], best first. order: the
  // field in running order (default: the finish)
  T.teamTable = function (r, order) {
    order = order || r.field;
    var by = {}, out = [];
    order.forEach(function (e, i) {
      var k = e.you ? 'you' : e.team;
      if (!by[k]) out.push(by[k] = { team: e.you ? 'Your team' : e.team, you: !!e.you, pts: 0, best: i, rows: [] });
      by[k].pts += T.POINTS[i] || 0; by[k].rows.push(e);
    });
    return out.sort(function (a, b) { return b.pts - a.pts || a.best - b.best; });
  };

  // ---------------------------------------------------------------- Night Series
  // A championship across the four street circuits: one car and driver for
  // the season against the same five AI rivals, points every round, a title
  // prize at the end. Each round is entered when you're ready (the car can
  // be worked on between rounds, but must stay in its class).
  T.SERIES = ['airfield', 'highway', 'canyon', 'downtown'];
  T.POINTS = [25, 18, 15, 12, 10, 8];
  T.TITLE = [3, 1.5, 0.75];    // title prize: x the class's win prize
  T.series = function () { return st().series || null; };
  T.startSeries = function (clsId, uid, drvId, watch) {
    var s = st(), cls = T.classById(clsId);
    if (s.series && !s.series.done) return { msg: 'A Night Series is already running' };
    var field = aiField(cls, 5);
    s.series = { cls: clsId, car: uid, drv: drvId, round: 0, field: field, pts: { you: 0 }, res: [], done: false };
    field.forEach(function (o) { s.series.pts[o.name] = 0; });
    var res = T.nextRound(watch);
    if (!res.race) { s.series = null; G.save(); }
    return res;
  };
  // (watch: this round in 3D, your hired driver on the autopilot)
  T.nextRound = function (watch) {
    var s = st(), se = s.series;
    if (!se || se.done) return { msg: 'No season running' };
    if (T.active().some(function (r) { return r.series != null; })) return { msg: 'This round is still running' };
    return T.enter(se.cls, se.car, se.drv, T.SERIES[se.round], { field: se.field, series: se.round, self: se.drv === 'you', watch: !!watch && se.drv !== 'you' });
  };
  T.quitSeries = function () { var s = st(); if (s.series && !T.active().some(function (r) { return r.series != null; })) { s.series = null; G.save(); return ''; } return 'Wait for this round to finish'; };
  // the season table: [{ name, team, pts, you }], leader first
  T.seriesTable = function () {
    var se = T.series(); if (!se) return [];
    var d = T.driver(se.drv), rows = [{ name: d ? d.name : 'Your driver', team: 'Your team', pts: se.pts.you, you: true, col: '#ffcc00' }];
    se.field.forEach(function (o) { rows.push({ name: o.name, team: o.team, pts: se.pts[o.name] || 0, col: o.col, car: o.car }); });
    return rows.sort(function (a, b) { return b.pts - a.pts || (a.you ? -1 : 1); });
  };
  function seriesRound(r) {
    var se = st().series; if (!se || se.done || r.series !== se.round) return '';
    r.field.forEach(function (e, i) { var k = e.you ? 'you' : e.name; se.pts[k] = (se.pts[k] || 0) + (T.POINTS[i] || 0); });
    se.res.push(r.field.map(function (e) { return e.you ? 'you' : e.name; }));
    se.round++;
    if (se.round < T.SERIES.length) return 'Night Series: round ' + se.round + ' of ' + T.SERIES.length + ' done';
    se.done = true;
    var table = T.seriesTable(), pos = table.findIndex(function (x) { return x.you; }) + 1, cls = T.classById(se.cls);
    var prize = T.titlePrize(cls, pos);
    if (prize) G.earn(prize);
    se.pos = pos; se.prize = prize;
    var s = st(); s.titles = s.titles || {}; if (pos === 1) s.titles[se.cls] = (s.titles[se.cls] || 0) + 1;
    return 'NIGHT SERIES FINAL: P' + pos + ' in the championship' + (prize ? ', title prize +' + DR.money(prize) : '');
  }

  // skills grow toward the driver's potential; racing at the front teaches more
  // you: the driver's entry in the race
  function learn(d, pos, you) {
    var ageK = d.age < 25 ? 1.3 : d.age < 31 ? 1 : d.age < 37 ? 0.6 : 0.3, posK = pos <= 3 ? 1.25 : 1;
    var out = {};
    ['brk', 'cor', 'con'].forEach(function (k) {
      var g = Math.max(0, d.pot - d[k]) * rnd(0.025, 0.055) * ageK * posK;
      if (k === 'con' && you.err) g *= 0.6;   // mistakes slow it
      var before = Math.floor(d[k]);
      d[k] = Math.min(d.pot, d[k] + g);
      if (Math.floor(d[k]) > before) out[k] = Math.floor(d[k]) - before;
    });
    d.races++; if (pos === 1) d.wins++; if (pos <= 3) d.podiums++;
    d.wage = T.wage(d);
    return out;
  }


  // ---------------------------------------------------------------- the rest of the game
  // A car at the track can't be raced, worked on, shown or sold.
  function awayScreen(inst) {
    var r = T.raceFor(inst.uid);
    return h('div', { class: 'screen' }, UI.top('AT THE TRACK', function () { UI.show(UI.Garage); }),
      h('div', { class: 'content' }, h('div', { class: 'awaybox' },
        h('div', { class: 'pix acc' }, DR.CARS[inst.carId].name + ' is away'),
        h('div', {}, T.awayText(inst.uid)),
        h('div', { class: 'dim gsmall' }, 'Cars at the circuit can\'t be raced, worked on, shown or sold until they\'re back.'),
        h('div', { class: 'row' },
          UI.btn('Watch the race', function () { UI.circuitTab = 'races'; UI.watchRace = r && r.id; UI.show(UI.RaceMenu, 'circuit'); }, 'primary'),
          G.state.cars.length > 1 ? UI.btn('Switch car', function () { UI.show(UI.Cars); }) : null,
          UI.btn('Garage', function () { UI.show(UI.Garage); })))));
  }
  var h = UI.h;
  ['Shop', 'Parts', 'Tune', 'Dyno', 'Body', 'Paint', 'Shows'].forEach(function (name) {
    var orig = UI[name];
    if (!orig) return;
    UI[name] = function (arg) {
      var inst = G.car();
      if (inst && T.carAway(inst.uid)) return awayScreen(inst);
      return orig.apply(this, arguments);
    };
  });
  // the garage says where the car is
  var origGarage = UI.Garage;
  UI.Garage = function () {
    var el = origGarage.apply(this, arguments), inst = G.car();
    if (inst && T.carAway(inst.uid)) {
      var r = T.raceFor(inst.uid);
      (el.querySelector('.gstatuses') || el).appendChild(h('div', { class: 'awaybanner', onclick: function () { UI.circuitTab = 'races'; UI.watchRace = r.id; UI.show(UI.RaceMenu, 'circuit'); } },
        h('span', { class: 'acc' }, 'AT THE TRACK'), h('span', {}, T.awayText(inst.uid)), h('span', { class: 'dim' }, 'Tap to watch ▸')));
    }
    return el;
  };
  var origStart = DR.Race.start;
  DR.Race.start = function (cfg) {
    var inst = cfg.inst || G.car();
    if (!cfg.inst && inst && T.carAway(inst.uid)) { UI.toast(T.awayText(inst.uid)); return; }
    return origStart.apply(this, arguments);
  };
  // the drag side's events: a car at the circuit can't be entered (the
  // race day would take the entry and the week, and the car couldn't run)
  var origIssue = G.carIssue;
  if (origIssue) G.carIssue = function (inst) { if (inst && T.carAway(inst.uid)) return T.awayText(inst.uid); return origIssue.apply(this, arguments); };
  if (DR.Ladder && DR.Ladder.enter) {
    var origLadEnter = DR.Ladder.enter;
    DR.Ladder.enter = function (ev) { var inst = G.car(); if (inst && T.carAway(inst.uid) && !DR.Ladder.runFor(ev)) return T.awayText(inst.uid); return origLadEnter.apply(this, arguments); };
  }
  var origInstall = G.installPart;
  G.installPart = function (inst, uid) {
    if (inst && T.carAway(inst.uid)) return { ok: false, msg: 'The car is at the track' };
    return origInstall.apply(this, arguments);
  };
  ['removePart', 'stripCar', 'sellCar'].forEach(function (fn) {
    var orig = G[fn]; if (!orig) return;
    G[fn] = function (a) {
      var uid = typeof a === 'object' ? a && a.uid : a;
      if (T.carAway(uid)) { UI.toast('That car is at the track'); return fn === 'stripCar' ? 0 : false; }
      return orig.apply(this, arguments);
    };
  });

  // finished races report in wherever you are
  function report() {
    if (!G.state || !G.state.team) return;
    var msgs = T.tick();
    if (msgs.some(function (m) { return m.prize; }) && DR.Audio && DR.Audio.cash) { DR.Audio.init(); DR.Audio.cash(); }
    msgs.forEach(function (m, i) {
      setTimeout(function () { UI.toast('🏁 ' + m.text); }, i * 2600);
    });
    if (msgs.length && UI.cur && UI.cur.fn === UI.RaceMenu) UI.refresh();
  }
  T.report = report;
  setInterval(report, 3000);
  var origShow = UI.show;
  UI.show = function () { var out = origShow.apply(this, arguments); setTimeout(report, 0); return out; };
})();
