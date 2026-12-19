// ===========================================================================
// RAY'S BUILDS (owner, Dec 12: docs/features/big-build-taste.md) — a new
// game's opening, before the car pick: a taste of what a build does, the
// way Need for Speed Underground opened on a built Integra.
//  * Uncle Ray rolls two of his own builds out of the shop: his '68 Nova
//    (a 9.5-second turbo LS street car) and his C5 Corvette (Sport class,
//    right at its limit). One quarter-mile pass in the Nova (the dealer's
//    test drive pass), then two laps of Pixel Raceway in the C5 (the 3D test
//    drive), help on. Then you pick your own car. All of it can be skipped.
//  * Nothing in it is saved or paid: Ray's cars are never yours.
//  * They stay in his shop as your goals: the garage shows them, and Ray
//    texts when your own car runs a 9 in the quarter, and when it rates
//    Sport (B) or quicker on the circuit (the owner's pick: a text, no
//    reward).
//  * New games only (C().ray, set at the car pick); older saves: nothing.
// ===========================================================================
(function () {
  var DR = globalThis.DR, G = DR.Game, UI = DR.UI, h = UI.h, btn = UI.btn;
  var RB = DR.RayBuilds = {};

  // ---------------------------------------------------------------- the cars
  // Built as cars you drive (a rival build counts as tuned and fuelled on
  // its own; these carry a real tune, fuel, internals and cage): the Nova
  // runs 9.5 on the estimate at 800 hp (scratchpad ray/nova.js, Dec 12), the
  // C5 rates Sport (B) 595 (94.2 s at Pixel Raceway, 402 hp).
  RB.CARS = {
    drag: { carId: 'nova', engine: 'v8_62', color: '#e8b020', stripe: '#141414', rim: '#c8c8c8',
      name: 'Ray\'s \'68 Nova',
      what: 'A 6.2 LS3 on a 6266 turbo and E85, about 800 hp, forged pistons and rods, a race ECU with traction control; a TH400 with a transbrake; drag radials on beadlocks; a roll bar. A 9.5-second street car.',
      parts: { rtires: 'dr_325', wheels: 'bead15x10', fwheels: 'drag15x3.5', ftires: 'ft1', fi: 't_med', ic: 'ic2', wastegate: 'wg1', bov: 'bov1',
        ecu: 'ecu3', ignition: 'ig2', headstud: 'hs1', pistons: 'p1', rods: 'r1', injectors: 'inj3', fuelpump: 'fp2', fueltype: 'e85',
        heads: 'hd2', cams: 'c2', valvetrain: 'vt2', intake: 'i2', trans: 'a3_400', converter: 'tc44', transbrake: 'tb1', diff: 'spool',
        rearend: 'ra2', chassis: 'cg2', weight: 'w3', frontsusp: 'fs1', rearsusp: 'rs2', battery: 'bt1' },
      // the help: the race ECU eases it off the line (60% throttle, full in
      // a second), its traction control holds the spin to 18%, and stiffer
      // rear rebound damps the tire shake. A newcomer holds full gas from
      // the tree to the stripe: 9.66-9.84 in six passes (scratchpad
      // ray/pass.js, Dec 12); without the help, 12-13 s of smoke. (It never
      // breaks either: race.js, cfg.ray)
      tune: { launchThr: 60, thrRamp: 1.0, tcSlip: 18, tcGain: 6, rebR: 8 } },
    circ: { carId: 'vette5', engine: 'v8_57', color: '#1a3fa8', stripe: '#f2f2f2', rim: '#2a2a2a',
      name: 'Ray\'s C5 Corvette',
      what: 'The LS1 with a cold air intake, long tubes, a cat-back and a tune (about 400 hp); coilovers, sport shocks and bars, a limited-slip diff; 285 tires on wide forged wheels. Sport class, right at its limit.',
      parts: { springs: 'sp2', shocks: 'sh1', sway: 'sw2', brakes: 'br0', diff: 'lsd', wheels: 'forged18x11', fwheels: 'forged18x11', fwells: 'fw1',
        rtires: 'st_285', ftires: 'st_285', airfilter: 'af2', headers: 'h2', exhaust: 'e1', ecu: 'ecu1', weight: 'w0' },
      tune: {} }
  };
  RB.NINE = 10;                                           // a "9": a quarter-mile ET under 10 s
  // a fresh copy of one of Ray's cars (never in the garage, never saved)
  RB.inst = function (k) {
    var c = RB.CARS[k];
    var inst = { uid: 'ray-' + k, carId: c.carId, engine: c.engine, parts: JSON.parse(JSON.stringify(c.parts)), tune: JSON.parse(JSON.stringify(c.tune)),
      vis: {}, color: c.color, stripe: c.stripe, rim: c.rim, best: {}, inv: [], wear: {}, ray: k };
    inst.parts = DR.fitTrans ? DR.fitTrans({ carId: inst.carId, parts: inst.parts }).parts : inst.parts;
    return inst;
  };

  // ---------------------------------------------------------------- the opening
  // step: 'intro' | 'nova' | 'c5' | 'end'; et: the Nova pass; laps: the C5's
  var flow = { step: 'intro', et: null, laps: null };
  // It runs before the new game exists: a save already loaded (you chose to
  // start over) is held aside and the opening runs on a blank state, so the
  // old career's own screens (the bailout, game over) stay out of it and
  // nothing of it is touched; back at the title it comes back, and the car
  // pick's new game replaces it as before.
  var held = null, active = false;
  RB.start = function () {
    flow = { step: 'intro', et: null, laps: null }; active = true;
    if (G.state && G.state.started) { held = G.state; G.state = G.defaults(); G.state.settings = JSON.parse(JSON.stringify(held.settings || G.state.settings)); }
    UI.show(UI.RayBuilds);
    // the street start's cars, worked out while Ray talks (streetstart.js)
    if (DR.StreetStart && DR.StreetStart.warm) setTimeout(DR.StreetStart.warm, 1500);
  };
  RB.holding = function () { return !!held; };
  var title0 = UI.Title;
  UI.Title = function () { active = false; if (held) { G.state = held; held = null; } return title0.apply(this, arguments); };
  var newGame0 = G.newGame;
  G.newGame = function () { active = false; held = null; return newGame0.apply(this, arguments); };
  // nothing is saved while it runs (the blank state must never replace a save)
  var save0 = G.save;
  G.save = function () { if (active) return; return save0.apply(this, arguments); };
  RB.active = function () { return active; };
  function toPick() { UI.show(UI.Starter); }
  function fmtLap(t) { if (t == null) return '-:--.--'; var m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); }
  // Ray on your Nova pass
  RB.passSay = function (et) {
    if (!(et > 0)) return 'Ray: "Didn\'t get it down the track. Happens to all of us. Go again, it\'s free."';
    if (et < 9.6) return 'Ray: "' + et.toFixed(2) + '! That\'s a 9.5 car and you drove it like one."';
    if (et < RB.NINE) return 'Ray: "Nines, kid! ' + et.toFixed(2) + '. Clean it up off the line and it goes 9.5."';
    return 'Ray: "' + et.toFixed(2) + '. It\'s a 9.5 car: the first 60 feet is where it\'s at. Go again."';
  };
  // a step's screen: one of Ray's cars in his shop, the words and the
  // stats on the side, the buttons along the bottom (as the car pick)
  function stats(k) {
    var c = RB.CARS[k], inst = RB.inst(k), S = DR.buildSpec(inst), rt = k === 'circ' && DR.Rating ? DR.Rating.circuit(inst) : null;
    function gst(a, b, cls) { return h('div', { class: 'gst' }, h('span', { class: 'k' }, a), h('span', { class: 'v ' + (cls || '') }, b)); }
    return [h('div', { class: 'pix acc' }, c.name), h('div', { class: 'gsmall dim' }, DR.CARS[c.carId].real),
      gst('POWER', Math.round(S.peakHp) + ' hp', 'acc'), gst('WEIGHT', UI.kgLb(S.m)),
      k === 'drag' ? gst('QUARTER', '9.5 s', 'acc') : gst('CLASS', rt ? DR.Rating.className(rt) + ' (' + DR.Rating.text(rt) + ')' : 'Sport', 'acc'),
      h('div', { class: 'gsmall' }, c.what)];
  }
  function line(t, cls) { return t ? h('div', { class: 'rayline ' + (cls || '') }, t) : null; }
  UI.RayBuilds = function () {
    var st = flow.step, car = st === 'c5' || st === 'end' ? 'circ' : 'drag', side, foot;
    if (st === 'intro') {
      side = [line('The night before you start, Uncle Ray rolls two cars out of the back of his shop and pulls the covers off.'),
        line('Ray: "Before you pick your own car, see what a build does. One pass in the Nova, two laps in the Vette. Help\'s on."', 'acc'),
        stats('drag')];
      foot = [btn('Drive them', function () { flow.step = 'nova'; UI.refresh(); }, 'go'), btn('Skip to your car', toPick)];
    } else if (st === 'nova') {
      side = [line('Ray: "Quarter mile, test night at the strip. It shifts itself: hold the GAS, the transbrake holds it, LAUNCH on green."', 'acc'), stats('drag')];
      foot = [btn('Make a pass', function () { RB.pass(); }, 'go'), btn('Skip to your car', toPick)];
    } else if (st === 'c5') {
      side = [flow.et != null ? line(RB.passSay(flow.et)) : null,
        line('Ray: "Now corners. Two laps of Pixel Raceway. Follow the line: green go, red brake."', 'acc'), stats('circ')];
      foot = [btn('Drive two laps', function () { RB.laps(); }, 'go'), btn('Skip to your car', toPick)];
    } else {
      var best = flow.laps && flow.laps.length ? Math.min.apply(null, flow.laps) : null;
      side = [best ? line('Your best lap: ' + fmtLap(best) + '.') : null,
        line('Ray: "That\'s what a build does. Both of them started out as junk, same as what you can afford. Now pick your own car. We start on the street, like everybody."', 'acc'),
        line('His two cars stay in his shop as your goals: get your own car to a 9-second pass, and to Sport (B) on the circuit.', 'dim')];
      foot = [btn('Pick your car', toPick, 'go')];
    }
    return h('div', { class: 'screen' }, UI.top('RAY\'S BUILDS', function () { UI.show(UI.Title); }),
      h('div', { class: 'gwrap raybuilds' }, DR.roomCanvas(RB.inst(car), { theme: 'garage' }),
        h('div', { class: 'gside rayside' }, side),
        h('div', { class: 'gsel raybtns' }, foot)));
  };

  // ---- the Nova's pass: the dealer's test drive pass (race.js), with Ray's
  // tip before it, his word on the slip and the way on after it
  RB.pass = function () {
    DR.Race.start({ mode: 'test', inst: RB.inst('drag'), dist: DR.QUARTER, theme: 'strip', grip: 1, night: true,
      ray: { label: 'RAY\'S NOVA',
        tipHead: 'RAY\'S NOVA',
        tip: ['Ray: "It\'s an automatic with a transbrake: hold the GAS and it sits on the brake on the line."',
          '"Tap LAUNCH when the light goes green and it lets go. It shifts itself. Keep it straight."'],
        say: RB.passSay,
        next: 'Next: the Corvette',
        go: function (et) { flow.et = et; flow.step = 'c5'; UI.show(UI.RayBuilds); },
        back: function () { flow.step = flow.et != null ? 'c5' : 'nova'; UI.show(UI.RayBuilds); } } });
  };
  // ---- the C5's two laps: the 3D test drive with a lap count (drive3d.js)
  RB.laps = function () {
    if (!DR.Drive || !DR.Drive.open) { flow.step = 'end'; return UI.show(UI.RayBuilds); }
    DR.Drive.open(RB.inst('circ'), 'pixel', { laps: 2, title: 'RAY\'S C5', say: 'Ray: "See? Brake where it\'s red, power on where it\'s green. That\'s all there is to it. Then you spend ten years on it."',
      done: function (times) { flow.laps = times; flow.step = 'end'; UI.show(UI.RayBuilds); } });
  };

  // ---------------------------------------------------------------- the goals
  function C() { return G.state && G.state.started && G.careerState ? G.careerState() : null; }
  RB.state = function () { var c = C(); return c && c.ray && c.ray.on ? c.ray : null; };
  // the car pick of a new game (screens.js): Ray's cars become your goals
  RB.begin = function () { var c = C(); if (c) { c.ray = { on: true }; G.save(); } };
  // your best quarter-mile pass (any car) and your quickest circuit rating
  RB.yourBest = function () {
    var et = null, rt = null;
    (G.state.cars || []).forEach(function (x) {
      var q = x.best && x.best.q;
      if (q > 0 && (et == null || q < et)) et = q;
      var r = DR.Rating ? DR.Rating.circuit(x) : null;
      if (r && (!rt || r.n > rt.n)) rt = r;
    });
    return { et: et, rt: rt };
  };
  // Ray's texts when your own car gets there (checked as screens change)
  RB.check = function () {
    var r = RB.state(); if (!r || !DR.Phone || (r.nine && r.sport)) return;
    var cars = G.state.cars || [];
    if (!r.nine && cars.some(function (x) { return x.best && x.best.q > 0 && x.best.q < RB.NINE; })) { r.nine = true; DR.Phone.send('ray9'); }
    if (!r.sport && DR.Rating && cars.some(function (x) { var rt = DR.Rating.circuit(x); return rt && rt.n > DR.Rating.MAX.C; })) { r.sport = true; DR.Phone.send('raySport'); }
  };
  if (DR.Phone && DR.Phone.SCRIPT) {
    DR.Phone.SCRIPT.ray9 = ['ray', function () { return 'Nines! Your own car just ran a nine-second pass. Took me three engines to get the Nova there. Proud of you, kid.'; }];
    DR.Phone.SCRIPT.raySport = ['ray', function () { return 'Your car rates Sport now, same class as my Vette. Next time we\'re both at Pixel Raceway, you\'re chasing me.'; }];
  }
  var show0 = UI.show;
  UI.show = function () { var out = show0.apply(this, arguments); try { RB.check(); } catch (e) { console.error(e); } return out; };
  // the garage: Ray's builds, until your car has got to both
  RB.goals = function () {
    var r = RB.state() || {}, y = RB.yourBest();
    var close = UI.modal([h('div', { class: 'pix acc' }, 'RAY\'S BUILDS'),
      h('div', { class: 'gsmall dim' }, 'In his shop. Not yours to drive: get your own car there, and he\'ll text you.'),
      h('div', { class: 'raygoal' }, h('div', { class: 'acc' }, (r.nine ? '✓ ' : '') + RB.CARS.drag.name + ': 9.5 in the quarter'),
        h('div', { class: 'gsmall' }, y.et ? 'Your best: ' + y.et.toFixed(2) : 'Your best: no quarter-mile pass yet')),
      h('div', { class: 'raygoal' }, h('div', { class: 'acc' }, (r.sport ? '✓ ' : '') + RB.CARS.circ.name + ': Sport (B) on the circuit'),
        h('div', { class: 'gsmall' }, y.rt ? 'Your quickest car: ' + DR.Rating.className(y.rt) + ' (' + DR.Rating.text(y.rt) + ')' : 'Your quickest car: not rated')),
      h('div', { class: 'row', style: { justifyContent: 'flex-end', marginTop: '8px' } }, btn('Close', function () { close(); }, 'primary'))]);
  };
  var garage0 = UI.Garage;
  UI.Garage = function () {
    var el = garage0.apply(this, arguments), r = RB.state();
    if (r && !(r.nine && r.sport)) {
      var box = el.querySelector('.gstatuses');
      if (box) box.appendChild(h('div', { class: 'gstatus gray', onclick: function () { RB.goals(); } },
        h('span', { class: 'acc' }, 'Ray\'s builds'), h('span', {}, ((r.nine ? 1 : 0) + (r.sport ? 1 : 0)) + ' of 2 ▸')));
    }
    return el;
  };
})();
