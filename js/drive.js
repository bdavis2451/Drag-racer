// ===========================================================================
// DRIVE — a car you drive round a circuit in real time (the test drive).
//
// The same build as the lap sim (DR.buildSpec, DR.handling), so the same
// parts and tune: power curve, gears and shift times, turbo spool, weight
// and balance, each axle's grip with load transfer and load sensitivity,
// downforce and drag, brakes, the differential. A two-axle ("bicycle")
// car: each axle's sideways grip comes from its slip angle on a curve that
// peaks at the same force the lap sim allows that axle, so a clean lap can
// match the sim's; the drive and brake forces share each axle's grip
// (friction ellipse).
//
// Assists (each can be off): steering help (the front tires never asked
// for more slip than they grip at, which also catches slides), ABS,
// traction control, automatic gears.
//
// The track: its centreline (every 3 m), width, a wall where the grass
// ends, the racing line and the lap sim's speeds along it (ghost, line).
// ===========================================================================
(function () {
  var DR = globalThis.DR, G = 9.81, LOAD_N = 0.85, BRAKE_K = 1.1;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  var D = DR.Drive = DR.Drive || {};
  D.DT = 1 / 240;          // physics step (s)
  D.RUNOFF = 14;           // grass beyond the kerb before the wall (m)
  // what's beside the road, per circuit: how far past the road edge the
  // walls stand (run; in the corners runCo on the outside, runCi on the
  // inside), the grip of the ground between (the road is 1) and kerbs.
  // Pixel Raceway: grass and tyre walls. The street circuits (step 3):
  // the airfield's open apron with tyre stacks in the corners; the
  // freeway's concrete barriers past the shoulder; the canyon's guard rail
  // and rock past a gravel shoulder; downtown's concrete walls, with
  // run-off and tyre walls on the outside of the corners.
  // (owner, Dec 16) off: what the dash says when a wheel's off the road,
  // the ground that's drawn there (the airfield's apron and downtown's
  // run-off are paved, not grass)
  D.SIDES = {
    pixel: { run: 14, grip: 0.55, kerb: true, off: 'GRASS' },
    airfield: { run: 12, runCo: 5, runCi: 3, grip: 0.9, off: 'OFF TRACK' },
    highway: { run: 1.6, grip: 0.95, off: 'SHOULDER' },
    canyon: { run: 1.2, grip: 0.6, off: 'GRAVEL' },
    downtown: { run: 1.2, runCo: 5, runCi: 1.2, grip: 0.9, kerb: true, off: 'RUN-OFF' }
  };

  // ---------------------------------------------------------------- track
  // The track as the car meets it: tangents and left normals of the
  // centreline, the wall either side (where the grass ends, or halfway to
  // another part of the track), corners' kerbs, the racing line.
  var geoCache = {};
  D.trackGeo = function (track) {
    if (geoCache[track.id]) return geoCache[track.id];
    var X = track.cx, Y = track.cy, n = X.length, i, j;
    var tx = new Float64Array(n), ty = new Float64Array(n), nx = new Float64Array(n), ny = new Float64Array(n), s = new Float64Array(n + 1);
    for (i = 0; i < n; i++) {
      var a = (i - 1 + n) % n, b = (i + 1) % n, dx = X[b] - X[a], dy = Y[b] - Y[a], l = Math.hypot(dx, dy) || 1;
      tx[i] = dx / l; ty[i] = dy / l; nx[i] = -ty[i]; ny[i] = tx[i];
      if (i) s[i] = s[i - 1] + Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]);
    }
    s[n] = s[n - 1] + Math.hypot(X[0] - X[n - 1], Y[0] - Y[n - 1]);
    var half = track.half || 6, wallL = new Float64Array(n), wallR = new Float64Array(n), SD = D.SIDES[track.theme || 'pixel'] || D.SIDES.pixel;
    // the racing line: for each centreline point, the nearest racing-line
    // point (the lap sim's speeds are per racing-line point)
    var nL = track.lx.length, toLine = new Int32Array(n), k0 = 0;
    for (i = 0; i < n; i++) {
      var best = 1e18, bk = k0;
      for (j = -40; j <= 40; j++) {
        var k = ((k0 + j) % nL + nL) % nL, e = Math.pow(track.lx[k] - X[i], 2) + Math.pow(track.ly[k] - Y[i], 2);
        if (e < best) { best = e; bk = k; }
      }
      if (i === 0) { for (k = 0; k < nL; k++) { e = Math.pow(track.lx[k] - X[0], 2) + Math.pow(track.ly[k] - Y[0], 2); if (e < best) { best = e; bk = k; } } }
      toLine[i] = bk; k0 = bk;
    }
    // the corners (racing-line stretches, 15 m either side): kerbs on both
    // edges where the circuit has them; zone: +1 a left-hander, -1 right
    var kerb = new Uint8Array(n), zone = new Int8Array(n);
    (track.corners || []).forEach(function (c) {
      var mid = c.s0 <= c.s1 ? (c.s0 + c.s1) / 2 : (c.s0 + c.s1 + track.len) / 2 % track.len, km = 0, bd = 1e9;
      for (i = 0; i < nL; i++) { var dd = Math.abs(track.s[i] - mid); if (dd < bd) { bd = dd; km = track.k[i]; } }
      for (i = 0; i < n; i++) {
        var sl = track.s[toLine[i]];
        if (c.s0 <= c.s1 ? sl >= c.s0 - 15 && sl <= c.s1 + 15 : sl >= c.s0 - 15 || sl <= c.s1 + 15) { if (SD.kerb) kerb[i] = 1; zone[i] = km >= 0 ? 1 : -1; }
      }
    });
    // walls: per the circuit (D.SIDES), or halfway to any other stretch of
    // the track that comes close
    var runMax = Math.max(SD.run, SD.runCo || 0, SD.runCi || 0);
    for (i = 0; i < n; i++) {
      var inL = zone[i] > 0, inR = zone[i] < 0;
      wallL[i] = half + (zone[i] && SD.runCo != null ? (inL ? SD.runCi : SD.runCo) : SD.run);
      wallR[i] = half + (zone[i] && SD.runCo != null ? (inR ? SD.runCi : SD.runCo) : SD.run);
    }
    var far = Math.ceil(60 / 3);
    for (i = 0; i < n; i++) {
      for (j = 0; j < n; j++) {
        var di = Math.abs(i - j); if (Math.min(di, n - di) < far) continue;
        var ex = X[j] - X[i], ey = Y[j] - Y[i], d = Math.hypot(ex, ey);
        if (d > 2 * (half + runMax) + 2 * half) continue;
        var side = ex * nx[i] + ey * ny[i], w = Math.max(half + Math.min(1.5, SD.run), d / 2 - 0.5);
        if (side > 0) wallL[i] = Math.min(wallL[i], w); else wallR[i] = Math.min(wallR[i], w);
      }
    }
    // smooth the walls a little so they don't jag
    [wallL, wallR].forEach(function (W) {
      var c = W.slice();
      for (i = 0; i < n; i++) { var m = 1e9; for (j = -3; j <= 3; j++) m = Math.min(m, c[(i + j + n) % n]); W[i] = m; }
    });
    // sector marks as centreline indices
    var sectors = (track.sectors || []).map(function (sv) {
      var bi = 0, bd = 1e9;
      for (i = 0; i < n; i++) { var dd = Math.abs(track.s[toLine[i]] - sv); if (dd < bd) { bd = dd; bi = i; } }
      return bi;
    });
    return (geoCache[track.id] = { track: track, n: n, X: X, Y: Y, tx: tx, ty: ty, nx: nx, ny: ny, s: s, len: s[n], half: half, wallL: wallL, wallR: wallR, toLine: toLine, kerb: kerb, zone: zone, offGrip: SD.grip, sides: SD, sectors: sectors });
  };
  // nearest centreline point to (x, y), searching around a guess
  D.nearest = function (geo, x, y, guess) {
    var n = geo.n, best = 1e18, bi = guess || 0, i, k, span = guess == null ? n : 30;
    for (k = -span; k <= span; k++) {
      i = guess == null ? (k + span) % n : ((guess + k) % n + n) % n;
      var dx = geo.X[i] - x, dy = geo.Y[i] - y, e = dx * dx + dy * dy;
      if (e < best) { best = e; bi = i; }
      if (guess == null && k + span >= n - 1) break;
    }
    return bi;
  };
  // offset left of the centreline (m) and the point's distance along it
  D.offsetAt = function (geo, x, y, i) {
    var dx = x - geo.X[i], dy = y - geo.Y[i];
    var along = dx * geo.tx[i] + dy * geo.ty[i];
    return { d: dx * geo.nx[i] + dy * geo.ny[i], s: (geo.s[i] + along + geo.len) % geo.len };
  };

  // ---------------------------------------------------------------- car
  // Everything the drive needs from a build (inst, S = DR.buildSpec).
  D.carParams = function (inst, S) {
    S = S || DR.buildSpec(inst);
    var H = DR.handling(inst, S), car = S.car || DR.CARS[inst.carId];
    var Gk = DR.CIRCUIT_GRIP || 1;
    var a = H.L * (1 - H.f), b = H.L * H.f;               // CG to the front / rear axle
    // where the tire's sideways grip peaks (slip angle, rad): stiff race
    // tires peak sooner than street tires, drag radials and slicks later
    function peak(t) { return { Street: 0.12, Track: 0.10, 'Race Slick': 0.085, 'Drag Radial': 0.15, Slick: 0.16, 'ET Street': 0.15 }[t && t.kind] || 0.12; }
    return {
      S: S, H: H, inst: inst, name: car.name,
      m: H.m, f: H.f, L: H.L, a: a, b: b, h: H.h, tw: H.tw, rollF: H.rollF,
      Iz: H.m * a * b * 1.05,
      muF: H.muF * Gk, muR: H.muR * Gk, muX: H.muX * Gk,
      a0F: peak(H.front), a0R: peak(H.rear),
      cla: H.cla, claF: H.claF, cda: H.cda, crr: H.crr,
      bcap: H.bcap, bias: H.bias, drive: S.drive,
      // gentle understeer below the limit (compliance and roll steer), road
      // wheel degrees per g: front-drive most, mid- and rear-engined least
      us: (S.drive === 'FWD' ? 3.5 : car.ep === 'mid' ? 1.5 : car.ep === 'rear' ? 1.2 : S.drive === 'AWD' ? 2.8 : 2.5) * (car.race ? 0.4 : 1) * Math.PI / 180,
      width: H.tw + 0.25, len: car.len || 4.4,
      steerMax: 0.6
    };
  };
  // wheel force (N) at full throttle in a gear at a road speed (the lap
  // sim's): -1 past the limiter
  function driveForce(S, gi, v, boost) {
    var ratio = S.ratios[gi] * S.fd, rpm = v / S.r * ratio * 60 / (2 * Math.PI);
    if (rpm > S.red + 1) return -1;
    rpm = Math.max(rpm, Math.min(S.red - 500, (S.tune && S.tune.launchRpm) || 3000));
    var b = S.fiType === 'none' ? 0 : Math.min(boost, DR.steadyBoost(S, rpm), S.gearBoost ? S.gearBoost[Math.min(gi, S.gearBoost.length - 1)] : 99);
    return DR.boostedTorque(S, rpm, b) * ratio * S.eff / S.r;
  }
  function bestGear(S, v, boost) {
    var best = 0, bf = -1;
    for (var g = 0; g < S.ratios.length; g++) { var f = driveForce(S, g, v, boost); if (f > bf) { bf = f; best = g; } }
    return best;
  }
  function effMass(S, gi) { var ratio = S.ratios[gi] * S.fd; return S.m + (S.Iw + S.Ie * ratio * ratio * S.eff) / (S.r * S.r); }
  // Nitrous for a run (circuit-nitrous.md): open, a full bottle (lb) and
  // the driver's ARM switch off; closed (or no kit): none
  D.nosSetup = function (run, open) {
    var S = run.P.S;
    if (!open || !S.nosHp) { run.nos = null; return; }
    run.nos = { cap: S.nosLb || DR.CNOS.lb, ramp: S.prog && S.tune && S.tune.nosRamp > 0 ? S.tune.nosRamp : 0.05, heater: !!S.nosHeater, armed: false };
    run.st.nosLb = run.nos.cap; run.st.nosLvl = 0; run.st.nosOn = false; run.st.nosLap = false;
  };
  D.rpmOf = function (S, v, gi) { return v / S.r * S.ratios[gi] * S.fd * 60 / (2 * Math.PI); };

  // sideways force share at a slip angle (x = slip / its peak): rises to 1
  // at the peak, then falls off a little as the tire slides
  function curve(x) {
    var ax = Math.abs(x), f = ax <= 1 ? ax * (2 - ax) : 1 - 0.12 * Math.min(1, (ax - 1) / 2);
    return x < 0 ? -f : f;
  }
  D.curve = curve;
  // an axle's cornering grip (N) at its load N with the car cornering at ay
  var axleCap = D.axleCap = function (P, N, ay, front, mu) {
    var share = front ? P.f : 1 - P.f, roll = front ? P.rollF : 1 - P.rollF;
    var nom = P.m * G * share / 2, dF = P.m * Math.abs(ay) * P.h / P.tw * roll;
    var inner = Math.max(0, N / 2 - dF), outer = N / 2 + dF;
    return mu * Math.pow(nom, 1 - LOAD_N) * (Math.pow(inner, LOAD_N) + Math.pow(outer, LOAD_N));
  };

  // ---------------------------------------------------------------- the run
  // A car on a track. state is plain numbers (so it can be saved and put
  // back: a rewind is a copy of it).
  D.newRun = function (P, geo, opts) {
    opts = opts || {};
    var i0 = opts.startIdx != null ? opts.startIdx : 0, S = P.S;
    var st = {
      x: geo.X[i0] - geo.tx[i0] * (opts.back || 0), y: geo.Y[i0] - geo.ty[i0] * (opts.back || 0),
      psi: Math.atan2(geo.ty[i0], geo.tx[i0]), vx: opts.v || 0, vy: 0, r: 0,
      steer: 0, gear: 0, shiftLeft: 0, boost: S.fiType === 'none' ? 0 : S.boostSet * 0.3,
      ax: 0, ay: 0, idx: i0, off: 0, sAlong: 0, rpm: S.idle || 900,
      spinD: 0, lockF: 0, lockR: 0, thr: 0, brk: 0, tcCut: 0, slipR: 0, slipF: 0,
      surfF: 0, surfR: 0, wall: 0, t: 0
    };
    if (st.vx > 1) st.gear = bestGear(S, st.vx, st.boost);
    return { P: P, geo: geo, st: st };
  };

  // one physics step. inp: { steer -1..1 (left > 0), thr 0..1, brk 0..1,
  // shift: +1 / -1 (manual) } ; as: assists { steer, abs, tc, auto }
  D.step = function (run, inp, as, dt) {
    var P = run.P, S = P.S, geo = run.geo, st = run.st;
    dt = dt || D.DT;
    var v = Math.hypot(st.vx, st.vy), fwd = st.vx >= 0 ? 1 : -1;
    // ---- where each axle is: the road, a kerb or the grass
    var cs = Math.cos(st.psi), sn = Math.sin(st.psi);
    st.idx = D.nearest(geo, st.x, st.y, st.idx);
    var o = D.offsetAt(geo, st.x, st.y, st.idx);
    st.off = o.d; st.sAlong = o.s;
    function surf(px, py) {
      var j = D.nearest(geo, px, py, st.idx), od = Math.abs(D.offsetAt(geo, px, py, j).d);
      return od <= geo.half ? 0 : od <= geo.half + 1.2 && geo.kerb[j] ? 1 : 2;
    }
    st.surfF = surf(st.x + cs * P.a, st.y + sn * P.a);
    st.surfR = surf(st.x - cs * P.b, st.y - sn * P.b);
    var gF = st.surfF === 2 ? geo.offGrip : 1, gR = st.surfR === 2 ? geo.offGrip : 1;
    // ---- steering: the input eases in (buttons are on/off)
    var want = clamp(inp.steer || 0, -1, 1), rate = Math.abs(want) > Math.abs(st.steer) && want * st.steer >= 0 ? 2.2 + 3 / (1 + v / 10) : 5;
    if (inp.direct) st.steer = want;          // (the autopilot steers directly)
    else if (inp.analog) st.steer += clamp(want - st.steer, -9 * dt, 9 * dt);   // slide, tilt, a stick: follows the hand
    else st.steer += clamp(want - st.steer, -rate * dt, rate * dt);
    var lock = P.steerMax / (1 + Math.pow(v / 28, 2));
    // a little finer near the centre, so a tap is a small correction
    var delta = inp.direct ? st.steer * lock : (st.steer < 0 ? -1 : 1) * Math.pow(Math.abs(st.steer), 1.3) * lock;
    // the front tires' direction of travel (relative to the car)
    var vxs = Math.max(Math.abs(st.vx), 0.5);
    var betaF = Math.atan2(st.vy + P.a * st.r, vxs), betaR = Math.atan2(st.vy - P.b * st.r, vxs);
    // compliance: the front's sideways force eases the steering a little
    // (the gentle understeer every road car has below the limit)
    var comp = P.us * (st.fyF || 0) / (P.m * G * P.f) * (v > 2 ? 1 : 0);
    if (as.steer && v > 3) {
      // steering help: never more front slip than the tire grips at, and
      // the steering follows a slide (catches it)
      var lim = P.a0F * 1.05;
      delta = clamp(delta, betaF + comp - lim, betaF + comp + lim);
      if (Math.abs(betaR) > P.a0R * 1.1 && !inp.steer) delta = clamp(betaF + comp, -lock * 1.5, lock * 1.5);
    }
    // ---- loads
    var down = 0.5 * DR.RHO * P.cla * v * v;
    var dN = P.m * st.ax * P.h / P.L;
    var Nf = Math.max(0, P.m * G * P.f + down * P.claF - dN), Nr = Math.max(0, P.m * G * (1 - P.f) + down * (1 - P.claF) + dN);
    var capYF = axleCap(P, Nf, st.ay, true, P.muF) * gF, capYR = axleCap(P, Nr, st.ay, false, P.muR) * gR;
    // ---- slip angles and the sideways forces they ask for
    var aF = fwd > 0 ? betaF - delta + comp : -(betaF + delta), aR = fwd > 0 ? betaR : -betaR;
    st.slipF = aF / P.a0F; st.slipR = aR / P.a0R;
    var FyF = -capYF * curve(st.slipF), FyR = -capYR * curve(st.slipR);
    if (fwd < 0) { FyF = -FyF; FyR = -FyR; }
    // ---- gears
    var thr = clamp(inp.thr || 0, 0, 1), brk = clamp(inp.brk || 0, 0, 1);
    var reversing = st.gear < 0;
    if (!reversing && v < 0.6 && brk > 0.5 && thr < 0.1) { st.revHold = (st.revHold || 0) + dt; if (st.revHold > 0.5) { st.gear = -1; reversing = true; } } else st.revHold = 0;
    if (reversing && thr > 0.1 && st.vx > -0.5) { st.gear = 0; reversing = false; }
    if (st.shiftLeft > 0) st.shiftLeft -= dt;
    var vw = Math.abs(st.vx);
    if (!reversing) {
      if (as.auto) {
        if (st.shiftLeft <= 0) {
          var fNow = driveForce(S, st.gear, vw, st.boost);
          if (thr > 0.5) {
            if (st.gear < S.ratios.length - 1 && (fNow < 0 || driveForce(S, st.gear + 1, vw, st.boost) > fNow * 1.0)) { st.gear++; st.shiftLeft = S.shiftTime; }
            else if (st.gear > 0 && D.rpmOf(S, vw, st.gear) < (S.idle || 900) * 1.6) st.gear--;
          } else {
            var bg = bestGear(S, vw, st.boost);
            if (bg < st.gear && D.rpmOf(S, vw, bg) < S.red - 250) st.gear = Math.max(bg, st.gear - 1);
          }
        }
      } else if (inp.shift && st.shiftLeft <= 0) {
        var ng = st.gear + inp.shift;
        if (ng >= 0 && ng < S.ratios.length && (inp.shift > 0 || D.rpmOf(S, vw, ng) < S.red + 150)) { st.gear = ng; st.shiftLeft = S.shiftTime; }
      }
    }
    // ---- drive force at the wheels (the lap sim's engine and turbo)
    var Fd = 0, rpm;
    if (reversing) { Fd = -thr * Math.min(P.m * 2.5, driveForce(S, 0, vw, st.boost)) * (st.vx < -6 ? 0 : 1); rpm = (S.idle || 900) + vw * 120; }
    else {
      var fRaw = st.shiftLeft > 0 ? 0 : driveForce(S, st.gear, vw, st.boost);
      rpm = D.rpmOf(S, vw, st.gear);
      if (fRaw < 0) { fRaw = 0; rpm = S.red; }                  // on the limiter
      Fd = thr * fRaw * (P.pk || 1);
      // nitrous (run.nos: the bottle's open here; circuit.js DR.CNOS):
      // armed, it sprays flat out above its rpm and stops on a lift, the
      // brake or a shift; the Progressive Controller ramps it in. The
      // bottle's level lives in st, so rewind puts it back.
      var nz = run.nos;
      if (nz) {
        var NC = DR.CNOS, sprayOk = !!(nz.armed && st.nosLb > 0 && thr >= NC.thr && brk < 0.05 && st.shiftLeft <= 0 && fRaw > 0 && rpm >= NC.rpm);
        st.nosLvl = sprayOk ? Math.min(1, (st.nosLvl || 0) + dt / nz.ramp) : Math.max(0, (st.nosLvl || 0) - dt * 8);
        st.nosOn = sprayOk;
        if (st.nosLvl > 0 && st.nosLb > 0) {
          Fd += st.nosLvl * DR.cnosPower(st.nosLb / nz.cap, nz.heater) * S.nosHp * DR.HP * (S.eff || 0.85) / Math.max(vw, 4) * (P.pk || 1);
          st.nosLb = Math.max(0, st.nosLb - NC.use * (S.nosRated || S.nosHp) * st.nosLvl * dt);
          if (sprayOk) st.nosLap = true;
        }
      }
      // engine braking off the throttle
      if (thr < 0.05 && st.shiftLeft <= 0 && vw > 2) Fd -= 0.012 * P.m * G * Math.min(1, rpm / S.red) * (S.ratios[st.gear] * S.fd / 10);
    }
    // turbo: spools on the throttle, falls away off it (the lap sim's)
    if (S.fiType !== 'none') {
      var full = S.boostSet, target = full * thr, rpmB = Math.max(rpm, 1500);
      var tau = target > st.boost ? (S.lag || 0.3) * Math.sqrt((S.spoolHi || 4000) / rpmB) : 0.25 + (S.bovT || 0.15);
      st.boost += (target - st.boost) * Math.min(1, dt / tau);
    }
    // ---- each axle's grip, shared between along and across (combined
    // slip): the slip the wheel needs for its drive or brake force, with its
    // sideways slip, makes one slip; the force is the tire curve at that
    // slip, split along and across in proportion. ABS and traction control
    // hold the wheel at its peak slip (a real ABS: braking hard in a corner
    // keeps ~70% of the steering grip); without them a wheel spins or locks
    // past it and the sideways grip falls away as it does.
    var dF = P.drive === 'FWD' ? 1 : P.drive === 'AWD' ? 0.4 : 0;
    var capXF = P.muX * Nf * gF, capXR = P.muX * Nr * gR;
    var muBF = P.muF * BRAKE_K * gF, muBR = P.muR * BRAKE_K * gR;
    var capBF = P.bias * muBF * Nf, capBR = P.bias * muBR * Nr;
    var DxF = Fd * dF, DxR = Fd * (1 - dF);
    st.lockF = 0; st.lockR = 0; st.spinD = 0; st.tcCut = 0;
    if (st.lchSpin && st.lchT > 0 && st.lchAge < st.lchT) st.spinD = st.lchSpin * (1 - st.lchAge / st.lchT);   // (a launch on too many revs: the tires spin)
    if (brk > 0 && !reversing && vw > 0.3) {
      // the brakes' own limit, split as the grip lies with ABS (its brake
      // force distribution); a fixed front-biased split without
      var Bmax = (P.bcap * G + 0.5 * down / P.m) * P.m * (P.brkK || 1);
      var shareF = muBF * Nf / Math.max(1, muBF * Nf + muBR * Nr);
      // (without ABS a fixed split, set so the fronts lock first, as real
      // brake proportioning is)
      if (!as.abs) shareF = clamp(P.f + P.h / P.L * 1.3, 0.55, 0.84);
      DxF -= brk * Bmax * shareF * fwd; DxR -= brk * Bmax * (1 - shareF) * fwd;
    }
    // the force along at longitudinal slip sx with sideways slip sa (both
    // as shares of their peak slip), as a share of the grip
    function along(sx, sa) { var s2 = Math.sqrt(sx * sx + sa * sa); return s2 > 1e-9 ? curve(s2) * sx / s2 : 0; }
    function axle(Dx, capD, capB, sa, capY, front) {
      var brake = Dx * fwd < 0, cap = brake ? capB : capD, asa = Math.abs(sa);
      var FyPure = -capY * curve(sa) * (fwd < 0 ? -1 : 1);
      if (cap <= 1 || Math.abs(Dx) < 1) return [Dx, FyPure];
      var u = Math.abs(Dx) / cap, held = brake ? as.abs : (as.tc && Dx > 0);
      // traction control, and ABS's brake force distribution at the rear,
      // keep the cornering grip first: only the slip that's left over
      // (at a crawl the slip angles mean little: pulling away with the wheel
      // turned isn't cornering, so it doesn't cut the drive)
      var aK = asa * clamp((Math.abs(st.vx) - 1) / 3, 0, 1);
      var keep = held && (!brake || !front), sxMax = keep ? Math.sqrt(Math.max(brake ? 0.03 : 0.06, 1 - aK * aK)) : 1;
      var fPk = along(sxMax, asa), sx;
      if (u <= fPk) { var lo = 0, hi = sxMax; for (var it = 0; it < 14; it++) { var mid = (lo + hi) / 2; if (along(mid, asa) < u) lo = mid; else hi = mid; } sx = (lo + hi) / 2; }
      else if (held) { sx = sxMax; if (!brake) st.tcCut = Math.max(st.tcCut, 1 - fPk / u); }
      else sx = Math.min(8, sxMax + 5 * (u / Math.max(0.05, fPk) - 1));      // spinning or locking
      var s2 = Math.sqrt(sx * sx + asa * asa), f = curve(s2);
      if (!held && sx > 1.05) { if (brake) { if (front) st.lockF = 1; else st.lockR = 1; } else st.spinD = Math.max(st.spinD, sx - 1); }
      var Fx = (Dx < 0 ? -1 : 1) * cap * f * sx / s2;
      var Fy = s2 > 1e-9 ? FyPure / Math.max(1e-9, curve(asa)) * f * asa / s2 : FyPure;
      if (asa < 1e-6) Fy = 0;
      return [Fx, Fy];
    }
    // (at a crawl the tires push sideways only as the car moves: no
    // sideways force from a standstill with the wheel turned)
    var lowK = clamp((Math.abs(st.vx) - 1) / 2.5, 0, 1);
    var rF = axle(DxF, capXF, capBF, st.slipF * lowK, capYF, true), rR = axle(DxR, capXR, capBR, st.slipR * lowK, capYR, false);
    var FxF = rF[0], FxR = rR[0];
    // (owner, Dec 16) the launch off the grid (drive3d.js launchGo): too
    // many revs and the tires spin, too few and it bogs; either way less
    // drive reaches the road for the first second or so, easing back in
    if (st.lchT > 0 && st.lchAge < st.lchT) {
      var lk = st.lchK0 + (1 - st.lchK0) * (st.lchAge / st.lchT);
      if (FxF > 0 && dF > 0) FxF *= lk; if (FxR > 0 && dF < 1) FxR *= lk;
      st.lchAge += dt;
    }
    FyF = rF[1]; FyR = rR[1];
    st.fyF = FyF * (fwd < 0 ? -1 : 1);
    // ---- the car: forces in its own frame
    var cd = Math.cos(delta), sd = Math.sin(delta);
    var Fx = FxF * cd - FyF * sd + FxR, Fy = FxF * sd + FyF * cd + FyR;
    var drag = 0.5 * DR.RHO * P.cda * v * v, roll = P.crr * P.m * G + (st.surfF === 2 ? 0.04 : 0) * P.m * G * P.f + (st.surfR === 2 ? 0.04 : 0) * P.m * G * (1 - P.f);
    var res = (drag + roll) * (Math.abs(st.vx) > 0.05 ? fwd : 0);
    if (Math.abs(st.vx) <= 0.05 && Math.abs(Fx) < roll) { Fx = 0; res = 0; }
    var mEff = reversing ? P.m * 1.05 : brk > 0.05 ? P.m + S.Iw / (S.r * S.r) : effMass(S, Math.max(0, st.gear));
    var dvx = (Fx - res) / mEff + st.vy * st.r;
    var dvy = Fy / P.m - st.vx * st.r;
    var Mz = P.a * (FxF * sd + FyF * cd) - P.b * FyR;
    st.esc = 0;
    if (as.steer && v > 6) {
      // the most yaw the grip allows at this speed, and the rear's slide
      var rMax = (Math.min(capYF / (P.m * P.f), capYR / (P.m * (1 - P.f))) * 1.2 + 2) / v;
      var exR = Math.abs(st.r) - rMax, slideR = Math.abs(st.slipR) - 1.3;
      if (exR > 0 || (slideR > 0 && st.r * st.slipR < 0)) {
        var corr = P.Iz * (Math.max(0, exR) * 8 + Math.max(0, slideR) * 6) * (st.r > 0 ? -1 : 1);
        Mz += corr; st.esc = Math.min(1, Math.abs(corr) / (P.Iz * 4));
      }
    }
    var dr = Mz / P.Iz;
    st.vx += dvx * dt; st.vy += dvy * dt; st.r += dr * dt;
    // slow: the kinematic car (slip angles mean little at a crawl)
    var kin = clamp((Math.abs(st.vx) - 1) / 2.5, 0, 1);
    if (kin < 1) {
      var beta = Math.atan(P.b / P.L * Math.tan(delta)), rK = st.vx * Math.cos(beta) * Math.tan(delta) / P.L, vyK = st.vx * Math.tan(beta);
      st.r = kin * st.r + (1 - kin) * rK; st.vy = kin * st.vy + (1 - kin) * vyK;
    }
    if (!reversing && st.vx < 0 && thr > 0) st.vx = Math.max(st.vx, 0);
    if (reversing && st.vx > 0 && thr > 0) st.vx = 0;
    st.ax = clamp(dvx - st.vy * st.r, -3 * G, 3 * G); st.ay = clamp(dvy + st.vx * st.r, -4 * G, 4 * G);
    st.psi += st.r * dt;
    var cs2 = Math.cos(st.psi), sn2 = Math.sin(st.psi);
    st.x += (st.vx * cs2 - st.vy * sn2) * dt; st.y += (st.vx * sn2 + st.vy * cs2) * dt;
    // ---- walls: a cushioned hit at the car's corner that's in the wall (a
    // stiff spring, 8 Hz, that gives back a quarter on the way out: a
    // head-on hit bounces you back a little), friction along the wall (a
    // scrape costs speed: sliding along a wall is never quicker than taking
    // the corner), and the knock turns the car about that corner. Never
    // deeper than 25 cm.
    st.wall = Math.max(0, st.wall - dt);
    D.wallHit(run, cs2, sn2, dt);
    // ---- what the engine is doing (sound, gauges)
    var rpmShow = reversing ? rpm : Math.max(S.idle || 900, Math.min(S.red, rpm * (1 + Math.min(0.6, st.spinD * 0.5))));
    if (!reversing && vw < 3) rpmShow = Math.max(rpmShow, (S.idle || 900) + thr * 2500);
    st.rpm += (rpmShow - st.rpm) * Math.min(1, dt * 18);
    st.thr = thr * (1 - st.tcCut); st.brk = brk; st.delta = delta; st.t += dt;
    return st;
  };

  // ---------------------------------------------------------------- laps
  // Lap timing on the centreline: a lap starts and ends at point 0; it
  // doesn't count if the car goes fully off the track (all four wheels), or
  // if you rewound during it (tm.rewound).
  D.newTimer = function (geo) { return { lap: 0, t0: null, last: null, best: null, sec: [], secT: [], lastSec: null, valid: true, prevIdx: null, laps: [] }; };
  D.timerStep = function (tm, run, now) {
    var geo = run.geo, st = run.st, n = geo.n, i = st.idx, out = null;
    if (tm.prevIdx != null) {
      // crossing the line forwards
      if (tm.prevIdx > n - 25 && i < 25) {
        if (tm.t0 != null) {
          var t = now - tm.t0, lapRec = { t: t, valid: tm.valid, rewound: !!tm.rewound, sec: tm.secT.concat([t]) };
          tm.laps.push(lapRec); tm.last = lapRec;
          if (tm.valid && !tm.rewound && (tm.best == null || t < tm.best.t)) tm.best = lapRec;
          out = lapRec;
        }
        tm.t0 = now; tm.lap++; tm.valid = true; tm.rewound = false; tm.secT = []; tm.secNext = 0;
      } else if (tm.prevIdx < 25 && i > n - 25) tm.t0 = null;     // backwards over the line: no lap
      // sectors
      if (tm.t0 != null && tm.secNext < geo.sectors.length) {
        var sIdx = geo.sectors[tm.secNext];
        if (tm.prevIdx < sIdx && i >= sIdx && i - tm.prevIdx < 25) { tm.secT.push(now - tm.t0); tm.secNext++; }
      }
    }
    // track limits: the whole car past the edge (+ the kerb where there is one)
    if (tm.t0 != null && Math.abs(st.off) > geo.half + (geo.kerb[i] ? 1.2 : 0) + run.P.width / 2) tm.valid = false;
    tm.prevIdx = i;
    return out;
  };

  // ---------------------------------------------------------------- ghost
  // The lap sim's lap as a car going round: time at every racing-line point
  D.ghostOf = function (track, lap) {
    var n = track.lx.length, T = new Float64Array(n + 1), ds = track.len / n;
    for (var i = 0; i < n; i++) T[i + 1] = T[i] + ds * 2 / (lap.v[i] + lap.v[(i + 1) % n]);
    return { T: T, n: n, track: track, lap: lap };
  };
  // where the ghost is t seconds into its lap: x, y, heading, speed
  D.ghostAt = function (gh, t) {
    var T = gh.T, n = gh.n, tr = gh.track;
    t = ((t % T[n]) + T[n]) % T[n];
    var lo = 0, hi = n;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (T[mid] <= t) lo = mid; else hi = mid; }
    var f = (t - T[lo]) / Math.max(1e-6, T[lo + 1] - T[lo]), a = lo % n, b = (lo + 1) % n;
    var x = tr.lx[a] + (tr.lx[b] - tr.lx[a]) * f, y = tr.ly[a] + (tr.ly[b] - tr.ly[a]) * f;
    var c = (lo + 2) % n, p = (lo - 1 + n) % n;
    return { x: x, y: y, psi: Math.atan2(tr.ly[c] - tr.ly[p], tr.lx[c] - tr.lx[p]), v: gh.lap.v[a] + (gh.lap.v[b] - gh.lap.v[a]) * f, i: a };
  };

  // The speeds a driver aims for: the lap sim's, braking a little earlier
  // (kb: the share of the sim's braking they use; a real driver keeps a
  // margin)
  // The rivals' (and the test driver's) braking: the share of the sim's
  // braking they use and their margin in the corners. Braking a little
  // early and carrying a little less speed in is quicker in 3D than braking
  // late and sliding wide (Dec 1: 0.92 / 0.985 had the 911, Lamborghini and
  // Viper sliding into the street circuits' walls; 0.86 / 0.975 is 0.1-3%
  // quicker for every car tested, with no wall touches).
  D.AI_KB = 0.86; D.AI_CORNER = 0.975;
  // how far off the sim's lap the autopilot runs with those (Dec 1: every
  // car that can race a circuit, 3 laps on each track; mean gap per track):
  // a rival's car is scaled by this so it runs the lap times its race plans
  D.AI_GAP = { pixel: 1.036, airfield: 1.034, highway: 1.031, canyon: 1.036, downtown: 1.038, any: 1.035 };
  D.aiProfile = function (track, lap, kb) {
    var n = lap.v.length, ds = track.len / n, v = Float64Array.from(lap.v), dec = new Float64Array(n), i, j;
    for (i = 0; i < n; i++) { var b = (i + 1) % n; dec[i] = lap.state[i] === 3 ? Math.max(0, (lap.v[i] * lap.v[i] - lap.v[b] * lap.v[b]) / (2 * ds)) : 0; }
    for (var lp = 0; lp < 2; lp++) for (j = 2 * n - 1; j >= 0; j--) {
      var a = j % n, c = (j + 1) % n;
      if (dec[a] > 0) { var vm = Math.sqrt(v[c] * v[c] + 2 * kb * dec[a] * ds); if (vm < v[a]) v[a] = vm; }
    }
    return v;
  };

  // A car made to run a pace: everything scaled so the lap runs k times
  // quicker (a rival's car "modified as it has to be" to run its race pace;
  // k > 1 quicker): grip and brakes x k^2, the gearing stretched by k (the
  // engine turns at the same rpm at k times the speed: before, a car scaled
  // up hit its rev limiter short of the speed its race needed, Dec 1), the
  // engine's force x k^3 (x k^2 at the wheels through the longer gearing),
  // shifts k times quicker.
  D.scaleCar = function (P, k) {
    var Q = Object.assign({}, P), k2 = k * k;
    Q.muF *= k2; Q.muR *= k2; Q.muX *= k2; Q.bcap *= k2;
    Q.S = Object.assign({}, P.S, { fd: P.S.fd / k, shiftTime: (P.S.shiftTime || 0) / k });
    Q.pk = (P.pk || 1) * k2 * k;
    return Q;
  };

  // ---------------------------------------------------------------- pit lane
  // Pixel Raceway's pit lane (endurance races, step 4c): beside the main
  // straight on the right, just after the start line (the road bends right
  // just before it), ~320 m long, 7.5 m out from the road edge. A car taking its stop is moved along a
  // set path (the owner's "press PIT, all automatic"): it slows to the
  // 60 km/h limit on the way in, stops at its box for the stop's time
  // (driver change, fuel, tires), drives out at the limit and speeds up
  // back onto the racing line. The state is plain numbers in st (pitPh:
  // 1 in, 2 stopped, 3 out; pitD: metres along; pitLeft: seconds left at
  // the box), so a rewind snapshot copies it.
  D.PIT_V = 60 / 3.6;
  D.pitLane = function (geo) {
    if (geo.pit !== undefined) return geo.pit;
    if (geo.track.id !== 'pixel') return (geo.pit = null);
    var inI = 12, outI = 120;
    function sAt(i) { return geo.s[i]; }
    var len = sAt(outI) - sAt(inI);                       // the lane, from its start line to its end
    return (geo.pit = { inI: inI, outI: outI, s0: sAt(inI), len: len, off: -(geo.half + 7.5), ramp: 60, boxAt: function (b) { return 105 + b * 9; } });
  };
  // a point along the centreline, d metres on from s0 (wrapping)
  function alongC(geo, s, guess) {
    s = ((s % geo.len) + geo.len) % geo.len;
    var i = guess != null ? guess : 0, n = geo.n, k = 0;
    while (k++ < n && !(geo.s[i] <= s && (i === n - 1 ? s <= geo.len : s < geo.s[i + 1]))) i = (i + 1) % n;
    var j = (i + 1) % n, seg = (i === n - 1 ? geo.len : geo.s[i + 1]) - geo.s[i], f = seg > 0 ? (s - geo.s[i]) / seg : 0;
    // the direction blended between the two points (no steps on a bend)
    var tx = geo.tx[i] + (geo.tx[j] - geo.tx[i]) * f, ty = geo.ty[i] + (geo.ty[j] - geo.ty[i]) * f, tl = Math.hypot(tx, ty) || 1;
    tx /= tl; ty /= tl;
    return { i: f < 0.5 ? i : j, x: geo.X[i] + (geo.X[j] - geo.X[i]) * f, y: geo.Y[i] + (geo.Y[j] - geo.Y[i]) * f, tx: tx, ty: ty, nx: -ty, ny: tx };
  }
  function smooth(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
  D.alongC = alongC; D.smooth = smooth;
  // how far before the lane a car at speed v starts in (m): braking at
  // ~0.75 g down to the limit, at least the 60 m ramp
  D.pitEntryDist = function (geo, v) { var pl = D.pitLane(geo); return Math.max(pl.ramp, (v * v - D.PIT_V * D.PIT_V) / (2 * 7.5) + 10); };
  // metres to go to the lane (the end of the entry ramp), or -1 once past it
  D.pitToLane = function (run) {
    var geo = run.geo, pl = D.pitLane(geo), lane = pl.s0 + pl.ramp, a = run.st.sAlong || 0;
    var dd = ((lane - a) % geo.len + geo.len) % geo.len;
    return dd > geo.len / 2 ? -1 : dd;
  };
  // into the pit: box b (0..), stopping stopT s
  D.pitStart = function (run, box, stopT) {
    var st = run.st, geo = run.geo, pl = D.pitLane(geo), toLane = Math.max(pl.ramp, D.pitToLane(run));
    st.pitPh = 1; st.pitD = 0; st.pitV = Math.hypot(st.vx, st.vy); st.pitOff0 = st.off || 0; st.pitBox = pl.boxAt(box || 0);
    st.pitS0 = pl.s0 + pl.ramp - toLane;                   // where the path starts (absolute, metres)
    st.pitIn = toLane;                                     // the entry ramp's length
    st.pitStopT = stopT; st.pitLeft = stopT; st.pitBrk = Math.max(0, (st.pitV * st.pitV - D.PIT_V * D.PIT_V) / (2 * Math.max(10, toLane - 8)));
    // where the racing line is at the lane's end: the way back on
    var oi = pl.outI, li = geo.toLine[oi], tr = geo.track;
    st.pitOffOut = D.offsetAt(geo, tr.lx[li], tr.ly[li], oi).d;
  };
  // one step along the pit path; returns true when the car is back on track
  D.pitStep = function (run, dt) {
    var st = run.st, geo = run.geo, pl = D.pitLane(geo), d = st.pitD, v = st.pitV, R = pl.ramp, L = pl.len, Rin = st.pitIn;
    // u: metres from the lane's start line (negative on the way in)
    var u = st.pitS0 + d - pl.s0;
    if (st.pitPh === 2) {
      st.pitLeft = Math.max(0, st.pitLeft - dt); v = 0;
      if (st.pitLeft <= 0) st.pitPh = 3;
    } else if (st.pitPh === 1) {
      // in: down to the limit by the lane, then stop at the box
      var toBox = st.pitBox - u;
      if (u < R) v = Math.max(D.PIT_V, v - st.pitBrk * dt);
      else v = Math.min(D.PIT_V, Math.sqrt(Math.max(0, 2 * 4.5 * Math.max(0, toBox))));
      if (toBox <= 0.05 && u >= R) { st.pitPh = 2; v = 0; }
    } else {
      // out: up to the limit, then away up the exit ramp
      v = Math.min(u < L - R ? D.PIT_V : 40, v + (u < L - R ? 4 : 6) * dt);
    }
    if (st.pitPh !== 2) d += v * dt;
    u = st.pitS0 + d - pl.s0;
    if (u > L) { d -= u - L; u = L; }
    // where that is: the lane's offset, eased in from the car's and out to the racing line's
    var fIn = Rin > 0 ? (u - (R - Rin)) / Rin : 1, off, slope;
    if (u < R) { off = st.pitOff0 + (pl.off - st.pitOff0) * smooth(fIn); slope = (pl.off - st.pitOff0) / Rin * 6 * clamp(fIn, 0, 1) * (1 - clamp(fIn, 0, 1)); }
    else if (u > L - R) { var fo = (u - (L - R)) / R; off = pl.off + (st.pitOffOut - pl.off) * smooth(fo); slope = (st.pitOffOut - pl.off) / R * 6 * fo * (1 - fo); }
    else { off = pl.off; slope = 0; }
    var c = alongC(geo, st.pitS0 + d, st.idx), hd = Math.atan2(c.ty, c.tx) + Math.atan(slope);
    st.x = c.x + c.nx * off; st.y = c.y + c.ny * off; st.psi = hd; st.idx = c.i; st.off = off;
    st.sAlong = ((st.pitS0 + d) % geo.len + geo.len) % geo.len;
    st.vx = v; st.vy = 0; st.r = 0; st.ax = 0; st.ay = 0; st.steer = 0; st.delta = 0;
    st.thr = st.pitPh === 3 ? 0.6 : 0; st.brk = st.pitPh === 1 && v > D.PIT_V + 0.5 ? 0.6 : 0;
    st.pitD = d; st.pitV = v; st.ghost = 1;
    st.rpm += ((v > 1 ? 2600 : 950) - (st.rpm || 950)) * Math.min(1, dt * 3);     // (the engine note in the lane)
    if (u >= L) { st.pitPh = 0; st.gear = bestGear(run.P.S, v, st.boost); st.shiftLeft = 0; return true; }
    return false;
  };

  // ---------------------------------------------------------------- walls
  var WALL = D.WALL = { hz: 8, zeta: 0.25, d0: 0.04, back: 0.25, mu: 0.35, rot: 0.6, maxPen: 0.25 };
  D.wallHit = function (run, cs2, sn2, dt) {
    var P = run.P, st = run.st, geo = run.geo, i = st.idx, Nx = geo.nx[i], Ny = geo.ny[i];
    var hl = P.len / 2, hw = P.width / 2, wl = geo.wallL[i], wr = geo.wallR[i], best = null, off = D.offsetAt(geo, st.x, st.y, i).d;
    // the corners' offsets across the road (left > 0)
    [[hl, hw], [hl, -hw], [-hl, -hw], [-hl, hw]].forEach(function (c) {
      var px = cs2 * c[0] - sn2 * c[1], py = sn2 * c[0] + cs2 * c[1], d = off + px * Nx + py * Ny;
      var pen = d > wl ? d - wl : d < -wr ? -wr - d : 0;
      if (pen > 0 && (!best || pen > best.pen)) best = { pen: pen, rx: px, ry: py, s: d > 0 ? 1 : -1 };
    });
    if (!best) return;
    // n: out of the wall, back toward the road; t: along it
    var nx = -best.s * Nx, ny = -best.s * Ny, tx = -ny, ty = nx;
    var wx = st.vx * cs2 - st.vy * sn2, wy = st.vx * sn2 + st.vy * cs2;
    var vx = wx - st.r * best.ry, vy = wy + st.r * best.rx, vn = vx * nx + vy * ny, vt = vx * tx + vy * ty;
    var I = P.Iz / WALL.rot, rn = best.rx * ny - best.ry * nx, rt = best.rx * ty - best.ry * tx;
    var mN = 1 / (1 / P.m + rn * rn / I), mT = 1 / (1 / P.m + rt * rt / I), w0 = 2 * Math.PI * WALL.hz;
    var Fn = mN * w0 * w0 * best.pen * (vn > 0 ? WALL.back * WALL.back : 1) - 2 * WALL.zeta * mN * w0 * vn * Math.min(1, best.pen / WALL.d0);
    var Jn = Math.max(0, Fn) * dt, Jt = clamp(-mT * vt, -WALL.mu * Jn, WALL.mu * Jn);
    var Jx = nx * Jn + tx * Jt, Jy = ny * Jn + ty * Jt;
    wx += Jx / P.m; wy += Jy / P.m;
    st.vx = wx * cs2 + wy * sn2; st.vy = -wx * sn2 + wy * cs2;
    st.r += (best.rx * Jy - best.ry * Jx) / I;
    if (best.pen > WALL.maxPen) { st.x += nx * (best.pen - WALL.maxPen); st.y += ny * (best.pen - WALL.maxPen); }
    // how hard (0..1, ~10 g = 1): the sound and the camera use it
    st.wall = Math.max(st.wall, Math.min(1, Jn / P.m / dt / 98));
    st.bump = Math.max(st.bump || 0, Math.min(1, Jn / P.m / dt / 98));
  };

  // ---------------------------------------------------------------- contact
  // Cars touching (a bump, no damage). Each car is a box its own length and
  // width. Overlapping boxes push apart like bumpers: a spring that squashes
  // over ~80-100 ms (6 Hz), damping that builds as it squashes, and less
  // push on the way out than on the way in (a bumper's hysteresis), so the
  // cars part at about a fifth of the speed they met (real low-speed hits:
  // 90-124 ms, restitution 0.3-0.5; less bounce here so cars don't
  // ping-pong). Side friction is low: cars slide along each other. An
  // off-centre knock turns the car, at half a real car's response. The
  // spring alone lets cars sink up to ~20 cm into each other in a pack, so
  // a hard stop at 3 cm: anything deeper is pushed straight back out,
  // split by weight. A car put back on the track (D.recover) passes
  // through others until it's clear of them.
  var BUMP = D.BUMP = { hz: 6, zeta: 0.2, d0: 0.05, back: 0.2, mu: 0.15, rot: 0.5, maxPen: 0.03 };
  function boxPts(st, P) {
    var c = Math.cos(st.psi), s2 = Math.sin(st.psi), hl = P.len / 2, hw = P.width / 2;
    return [[hl, hw], [hl, -hw], [-hl, -hw], [-hl, hw]].map(function (p) { return [st.x + c * p[0] - s2 * p[1], st.y + s2 * p[0] + c * p[1]]; });
  }
  function inBox(px, py, st, P) {
    var c = Math.cos(st.psi), s2 = Math.sin(st.psi), dx = px - st.x, dy = py - st.y;
    return Math.abs(dx * c + dy * s2) <= P.len / 2 && Math.abs(-dx * s2 + dy * c) <= P.width / 2;
  }
  // two boxes: how deep they overlap (m) and the push direction (A to B), or null
  function boxSat(a, PA, b, PB, ca, cb) {
    var best = null, angs = [a.psi, a.psi + Math.PI / 2, b.psi, b.psi + Math.PI / 2];
    for (var k = 0; k < 4; k++) {
      var ax = Math.cos(angs[k]), ay = Math.sin(angs[k]), a0 = 1e18, a1 = -1e18, b0 = 1e18, b1 = -1e18;
      for (var q = 0; q < 4; q++) {
        var pa = ca[q][0] * ax + ca[q][1] * ay, pb = cb[q][0] * ax + cb[q][1] * ay;
        if (pa < a0) a0 = pa; if (pa > a1) a1 = pa; if (pb < b0) b0 = pb; if (pb > b1) b1 = pb;
      }
      var o = Math.min(a1, b1) - Math.max(a0, b0);
      if (o <= 0) return null;
      if (!best || o < best.d) { var sg = (b.x - a.x) * ax + (b.y - a.y) * ay >= 0 ? 1 : -1; best = { d: o, nx: ax * sg, ny: ay * sg }; }
    }
    return best;
  }
  D.carsOverlap = function (A, B) { return boxSat(A.st, A.P, B.st, B.P, boxPts(A.st, A.P), boxPts(B.st, B.P)); };
  D.collide = function (runs) {
    function wv(st) { var c = Math.cos(st.psi), s2 = Math.sin(st.psi); return [st.vx * c - st.vy * s2, st.vx * s2 + st.vy * c]; }
    function addW(st, dx, dy) { var c = Math.cos(st.psi), s2 = Math.sin(st.psi); st.vx += dx * c + dy * s2; st.vy += -dx * s2 + dy * c; }
    var hit = false, dt = D.DT, i, j;
    for (i = 0; i < runs.length; i++) runs[i].st.ghostOn = false;
    for (i = 0; i < runs.length; i++) for (j = i + 1; j < runs.length; j++) {
      var A = runs[i], B = runs[j], a = A.st, b = B.st;
      if (Math.abs(a.x - b.x) > 10 || Math.abs(a.y - b.y) > 10) continue;
      var ca = boxPts(a, A.P), cb = boxPts(b, B.P), ov = boxSat(a, A.P, b, B.P, ca, cb);
      if (!ov) continue;
      if (a.ghost > 0 || b.ghost > 0) { if (a.ghost > 0) a.ghostOn = true; if (b.ghost > 0) b.ghostOn = true; continue; }
      hit = true;
      // where they touch: the corners inside the other car, else halfway
      var cx = 0, cy = 0, np = 0;
      for (var q = 0; q < 4; q++) {
        if (inBox(ca[q][0], ca[q][1], b, B.P)) { cx += ca[q][0]; cy += ca[q][1]; np++; }
        if (inBox(cb[q][0], cb[q][1], a, A.P)) { cx += cb[q][0]; cy += cb[q][1]; np++; }
      }
      if (np) { cx /= np; cy /= np; } else { cx = (a.x + b.x) / 2; cy = (a.y + b.y) / 2; }
      var nx = ov.nx, ny = ov.ny, tx = -ny, ty = nx;
      var ma = A.P.m, mb = B.P.m, Ia = A.P.Iz / BUMP.rot, Ib = B.P.Iz / BUMP.rot;
      var rax = cx - a.x, ray = cy - a.y, rbx = cx - b.x, rby = cy - b.y, wa = wv(a), wb = wv(b);
      // each car's speed at that point, and the two apart (vn > 0: parting)
      var rx = (wb[0] - b.r * rby) - (wa[0] - a.r * ray), ry = (wb[1] + b.r * rbx) - (wa[1] + a.r * rax);
      var vn = rx * nx + ry * ny, vt = rx * tx + ry * ty;
      var ran = rax * ny - ray * nx, rbn = rbx * ny - rby * nx, rat = rax * ty - ray * tx, rbt = rbx * ty - rby * tx;
      var mN = 1 / (1 / ma + 1 / mb + ran * ran / Ia + rbn * rbn / Ib), mT = 1 / (1 / ma + 1 / mb + rat * rat / Ia + rbt * rbt / Ib);
      var w0 = 2 * Math.PI * BUMP.hz, Fn = mN * w0 * w0 * ov.d * (vn > 0 ? BUMP.back * BUMP.back : 1) - 2 * BUMP.zeta * mN * w0 * vn * Math.min(1, ov.d / BUMP.d0);
      var Jn = Math.max(0, Fn) * dt, Jt = clamp(-mT * vt * 0.5, -BUMP.mu * Jn, BUMP.mu * Jn);
      var Jx = nx * Jn + tx * Jt, Jy = ny * Jn + ty * Jt;
      addW(a, -Jx / ma, -Jy / ma); addW(b, Jx / mb, Jy / mb);
      a.r -= (rax * Jy - ray * Jx) / Ia; b.r += (rbx * Jy - rby * Jx) / Ib;
      if (ov.d > BUMP.maxPen) {
        var e = ov.d - BUMP.maxPen, fa = mb / (ma + mb), fb = ma / (ma + mb);
        a.x -= nx * e * fa; a.y -= ny * e * fa; b.x += nx * e * fb; b.y += ny * e * fb;
      }
      // how hard (0..1, ~10 g = 1): the sound and the camera use it
      a.bump = Math.max(a.bump || 0, Math.min(1, Jn / ma / dt / 98)); b.bump = Math.max(b.bump || 0, Math.min(1, Jn / mb / dt / 98));
    }
    // a ghost (just put back) counts down once it's clear of everyone
    for (i = 0; i < runs.length; i++) { var g = runs[i].st; if (g.ghost > 0 && !g.ghostOn) g.ghost = Math.max(0, g.ghost - dt); }
    return hit;
  };
  // Traffic, for the cars the autopilot drives: a slower car ahead within
  // reach: pull out to the side with more room and pass; no room: sit
  // behind it at its speed. cars: [{ run, ap, prog, ai }] (prog: metres
  // raced). half: half the track width.
  D.traffic = function (cars, half, dt) {
    // where the racing line is across the road (m left of the centre), at a
    // car: st.off is measured from the centre, ap.off from the racing line
    function lineC(run) { var st = run.st, geo = run.geo, tr = geo.track, k = geo.toLine[st.idx]; return D.offsetAt(geo, tr.lx[k], tr.ly[k], st.idx).d; }
    cars.forEach(function (c) {
      if (!c.ai) return;
      var me = c.run.st, v = Math.hypot(me.vx, me.vy), best = null;
      cars.forEach(function (o) {
        if (o === c) return;
        var gap = o.prog - c.prog;
        if (gap <= 0 || gap > 32) return;
        var dl = (o.run.st.off || 0) - (me.off || 0);
        if (Math.abs(dl) > 3.2) return;
        if (!best || gap < best.gap) best = { o: o, gap: gap, dl: dl };
      });
      var ap = c.ap, room = Math.max(0, half - 1.6);
      ap.offT = ap.offT || 0;
      // a tight corner within the next ~80 m: no pulling out to pass
      var tight = false, gh = c.gh;
      if (gh && ap.li != null) { var tr = gh.track, nL = tr.k.length; for (var q = 0; q < 27; q++) if (Math.abs(tr.k[(ap.li + q) % nL]) > 0.012) { tight = true; break; } }
      if (best) {
        var ov = Math.hypot(best.o.run.st.vx, best.o.run.st.vy), theirOff = best.o.run.st.off || 0, theirLine = theirOff - lineC(best.o.run);
        if (v > ov + 0.3 || best.gap < 10) {
          // the side with more road beside the car ahead (picked across the
          // road, then followed beside the racing line)
          var side = theirOff > 0 ? -1 : 1, want = theirOff + side * 3.3;
          if (Math.abs(want) > room) { side = -side; want = theirOff + side * 3.3; }
          if (!tight || Math.abs(ap.offT) > 0.5) ap.offT = Math.abs(want) <= room ? theirLine + side * 3.3 : 0;
        }
        if (tight && Math.abs(ap.offT - theirLine) > 2.5) ap.offT *= Math.max(0, 1 - dt * 0.8);
        // no way past yet: hold its speed
        ap.vCap = best.gap < 9 && Math.abs(ap.offT - theirLine) < 2.5 ? ov * (best.gap < 6 ? 0.95 : 1) : null;
      } else { ap.offT *= Math.max(0, 1 - dt * 0.6); ap.vCap = null; }
      ap.off = (ap.off || 0) + clamp(ap.offT - (ap.off || 0), -1.6 * dt, 1.6 * dt);
      // a lane is kept beside the racing line, which swings across the road
      // through the corners: never a lane off the road
      if (ap.off || ap.offT) {
        var lcE = lineC(c.run), edgeE = half - c.run.P.width / 2 - 0.2;
        ap.off = clamp(ap.off, -edgeE - lcE, edgeE - lcE); ap.offT = clamp(ap.offT, -edgeE - lcE, edgeE - lcE);
      }
      if (D.ROOM && c.yields !== false) room4(c, ap, me);
    });
    // A car alongside (the bodies overlap lengthwise): keep to my side of
    // it with a gap between us, even where my racing line crosses its path
    // (racing AI: "allow a reasonable amount of space between any car in
    // front or that happens to be alongside"). No room left against the
    // edge and not ahead of it: back off and tuck in behind.
    function room4(c, ap, me) {
      var P = c.run.P, lo = -1e9, hi = 1e9, level = null;
      cars.forEach(function (o) {
        if (o === c || o.run.st.ghost > 0) return;
        var gap = o.prog - c.prog;
        if (Math.abs(gap) > (P.len + o.run.P.len) / 2 - 0.3) return;
        var oo = o.run.st.off || 0, dl = oo - (me.off || 0), need = (P.width + o.run.P.width) / 2 + 0.5;
        if (Math.abs(dl) > need + 2) return;
        if (dl > 0) hi = Math.min(hi, oo - need); else lo = Math.max(lo, oo + need);
        if (gap > -0.3 * P.len && (!level || gap > level.gap)) level = { o: o, gap: gap };
      });
      if (lo < -1e8 && hi > 1e8) return;
      var edge = half - P.width / 2 + 0.3;
      lo = Math.max(lo, -edge); hi = Math.min(hi, edge);
      var lc = lineC(c.run);
      if (lo <= hi) { ap.off = clamp(ap.off || 0, lo - lc, hi - lc); ap.offT = clamp(ap.offT || 0, lo - lc, hi - lc); }
      else if (level) { var lv = Math.hypot(level.o.run.st.vx, level.o.run.st.vy) - 1.5; ap.vCap = ap.vCap == null ? lv : Math.min(ap.vCap, lv); }
    }
  };
  D.ROOM = true;

  // A driven car that's stuck (against a wall, spun, facing the wrong way)
  // goes back on the racing line where it was, at a crawl, after a few
  // seconds: what arcade racers do for their rivals. Returns true when it
  // put the car back.
  D.recover = function (run, gh, ap, dt) {
    var st = run.st, tr = gh.track, n = tr.lx.length, v = Math.hypot(st.vx, st.vy), li = ap.li != null ? ap.li : run.geo.toLine[st.idx];
    var j1 = (li + 1) % n, hd = Math.atan2(tr.ly[j1] - tr.ly[li], tr.lx[j1] - tr.lx[li]), e = st.psi - hd;
    while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI;
    var bad = v < 1.5 || Math.abs(e) > 1.9;
    ap.stuck = bad ? (ap.stuck || 0) + dt : 0;
    if (ap.stuck < 3.5) return false;
    var k = (li - 2 + n) % n, k2 = (k + 1) % n;
    st.x = tr.lx[k]; st.y = tr.ly[k]; st.psi = Math.atan2(tr.ly[k2] - tr.ly[k], tr.lx[k2] - tr.lx[k]);
    st.vx = Math.min(12, gh.lap.v[k] * 0.5); st.vy = 0; st.r = 0; st.ax = 0; st.ay = 0; st.steer = 0;
    st.idx = D.nearest(run.geo, st.x, st.y, st.idx); st.gear = 0; st.shiftLeft = 0;
    ap.li = k; ap.off = 0; ap.offT = 0; ap.vCap = null; ap.stuck = 0;
    st.ghost = 1;                                              // through others till clear
    return true;
  };

  // ---------------------------------------------------------------- autopilot
  // Drives the racing line at the lap sim's speeds (tests the physics; the
  // rivals' driving later). ap: its memory between steps ({ pace: 0..1 }).
  // Returns the inputs for this step.
  D.autopilot = function (run, gh, ap) {
    var st = run.st, P = run.P, tr = gh.track, n = tr.lx.length, geo = run.geo, ds = tr.len / n;
    ap = ap || {};
    var v = Math.hypot(st.vx, st.vy);
    // the racing-line point nearest the car
    var li = ap.li != null ? ap.li : geo.toLine[st.idx], best = 1e18, k, j;
    for (k = -15; k <= 15; k++) { j = ((li + k) % n + n) % n; var e = Math.pow(tr.lx[j] - st.x, 2) + Math.pow(tr.ly[j] - st.y, 2); if (e < best) { best = e; ap.li = j; } }
    li = ap.li;
    var j1 = (li + 1) % n, hx = tr.lx[j1] - tr.lx[li], hy = tr.ly[j1] - tr.ly[li], hl = Math.hypot(hx, hy) || 1;
    hx /= hl; hy /= hl;
    // cross error (m, left of the line > 0) and course error
    // (ap.off: a lane beside the line, to pass or make room; m left of it)
    var ex = st.x - tr.lx[li], ey = st.y - tr.ly[li], cross = -hy * ex + hx * ey - (ap.off || 0);
    var course = st.psi + Math.atan2(st.vy, Math.max(0.5, Math.abs(st.vx))), he = Math.atan2(hy, hx) - course;
    while (he > Math.PI) he -= 2 * Math.PI; while (he < -Math.PI) he += 2 * Math.PI;
    // the curve a little ahead, and corrections back onto the line
    var look = Math.max(1, Math.round(v * 0.1 / ds)), kk = 0;
    for (k = 0; k <= look; k++) kk += tr.k[(li + k) % n];
    kk /= look + 1;
    var Ld = 8 + 0.5 * v, cl = (Math.abs(cross) > 1.5 ? 7 : 4) / Math.max(25, v * v), corr = clamp(2 * he / Ld - 2 * cross / (Ld * Ld), -cl, cl) * (v < 8 ? 3 : 1);
    var kap = kk + corr;
    // the front slip that sideways force needs (steady state share)
    var ay = v * v * kap, down = 0.5 * DR.RHO * P.cla * v * v;
    var Nf = P.m * G * P.f + down * P.claF - P.m * st.ax * P.h / P.L;
    var cap = Math.max(1, axleCap(P, Math.max(0, Nf), st.ay, true, P.muF) * (st.surfF === 2 ? geo.offGrip : 1));
    var u = clamp(Math.abs(P.m * ay * P.b / P.L) / cap, 0, 1), aReq = P.a0F * (1 - Math.sqrt(1 - u)) * (ay < 0 ? -1 : 1);
    var betaF = Math.atan2(st.vy + P.a * st.r, Math.max(0.5, Math.abs(st.vx)));
    var comp = P.us * (st.fyF || 0) / (P.m * G * P.f);
    var deltaWant = v < 4 ? Math.atan(P.L * kap) : betaF + comp + aReq;
    var lock = P.steerMax / (1 + Math.pow(v / 28, 2));
    // speed: its own plan (the sim's speeds, braking a little earlier), a
    // moment ahead; brake less while turning hard
    if (!ap.prof || ap.profLap !== gh.lap) { ap.prof = D.aiProfile(tr, gh.lap, ap.kb || D.AI_KB); ap.profLap = gh.lap; }
    var vT = ap.prof[(li + Math.round(Math.max(1, v * 0.1) / ds)) % n] * (ap.pace || 1);
    // a margin in the corners (a driver keeps a little in hand) and a lift
    // when running wide of the line
    if (Math.abs(kk) > 0.004) vT *= ap.cornerK || D.AI_CORNER;
    if (cross * kk < 0 && Math.abs(cross) > 1) vT *= 1 - clamp((Math.abs(cross) - 1) * 0.03, 0, 0.12);
    if (Math.abs(cross) > 1.5) vT *= 1 - clamp((Math.abs(cross) - 1.5) * 0.04, 0, 0.15);
    // off the line in a corner: a little slower; stuck behind a car: its speed
    if (ap.off && Math.abs(kk) > 0.004) vT *= 1 - 0.012 * Math.abs(ap.off);
    if (ap.vCap != null) vT = Math.min(vT, ap.vCap);
    var e2 = vT - v;
    var thr = e2 > 0 ? clamp(0.45 + e2 * 0.9, 0, 1) : clamp(0.3 + e2 * 0.8, 0, 1);
    var brk = e2 < -0.25 ? clamp(0.25 - e2 * 0.5, 0, 1) : 0;
    if (brk) brk *= Math.sqrt(Math.max(0.2, 1 - u * u));
    // pushing wide with the front tires at their limit: ease off the gas
    if (v > 4 && Math.abs(st.slipF) > 0.95 && cross * kk < 0 && Math.abs(cross) > 0.6) thr *= 0.4;
    return { steer: clamp(deltaWant / lock, -1, 1), thr: brk > 0 ? 0 : thr, brk: brk, direct: true };
  };
})();
