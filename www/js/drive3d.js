// ===========================================================================
// DRIVE 3D — the test drive on screen: a low-poly, flat-shaded 3D circuit
// (drawn small and scaled up with hard pixels, like the rest of the game),
// your car built from its side view, cockpit and chase cameras, on-screen
// controls (steering buttons, gas and brake; tilt and auto-gas as options),
// keyboard and game controllers, the lap timer, the sim's lap as a ghost
// and the racing line on the road from your car's nose on (full, or
// braking and turns only).
// The physics is DR.Drive (drive.js). three.js (r160, MIT) loads the first
// time you drive.
// ===========================================================================
(function () {
  var DR = globalThis.DR, G = DR.Game, UI = DR.UI, A = DR.Audio, D = DR.Drive;
  var h = UI.h;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  var THREE = null;

  // ---------------------------------------------------------------- settings
  var DEF = { cam: 'chase', steerHelp: true, abs: true, tc: true, auto: true, line: 'full', ghost: true, sound: true, best: true, controls: 'buttons', autoGas: false, tiltFlip: false, rewind: true, pedalPress: false, brightNight: false };
  function cfg() {
    var s = G.state.settings;
    if (!s.drive) s.drive = {};
    for (var k in DEF) if (s.drive[k] == null) s.drive[k] = DEF[k];
    return s.drive;
  }
  // the driven best laps: G.state.circuit.drive[track][uid] = { t, sec, sim, sig }
  function drvRecs(trackId) {
    var c = G.state.circuit || (G.state.circuit = { records: {} });
    c.drive = c.drive || {};
    return c.drive[trackId] || (c.drive[trackId] = {});
  }
  // (clean: your best lap without nitrous, for a class where the bottle's
  // shut; records from before nitrous had none, so they're clean)
  D.bestDriven = function (inst, trackId, clean) { var r = inst && drvRecs(trackId)[inst.uid] || null; return clean && r && r.nos ? r.clean || null : r; };
  function kmh() { return G.state.settings.units === 'kmh'; }
  function spd(ms) { return Math.round(Math.abs(ms) * (kmh() ? 3.6 : 2.23694)); }
  function fmt(t) { if (t == null) return '-:--.--'; var m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); }
  function fmtD(d) { return (d >= 0 ? '+' : '−') + Math.abs(d).toFixed(2); }

  // ---------------------------------------------------------------- three.js
  function loadThree(cb, fail) {
    if (globalThis.THREE) { THREE = globalThis.THREE; return cb(); }
    var sc = document.createElement('script');
    sc.src = 'lib/three.min.js';
    sc.onload = function () { THREE = globalThis.THREE; cb(); };
    sc.onerror = function () { UI.toast('The 3D view didn\'t load. Check the connection and try again.'); if (fail) fail(); };
    document.head.appendChild(sc);
  }
  // ready to drive? (the 3D view loaded and the browser can draw it):
  // checked before a race is entered, so a failure costs nothing
  D.load = function (cb, fail) {
    var ok = false;
    try { var c = document.createElement('canvas'); ok = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { ok = false; }
    if (!ok) { UI.toast('This browser can\'t show the 3D view.'); if (fail) fail(); return; }
    loadThree(cb, fail);
  };
  // a pile of flat-coloured triangles -> one mesh
  function Pile() { this.p = []; this.c = []; }
  Pile.prototype.tri = function (a, b, c, col) {
    this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    for (var i = 0; i < 3; i++) this.c.push(col.r, col.g, col.b);
  };
  Pile.prototype.quad = function (a, b, c, d, col) { this.tri(a, b, c, col); this.tri(a, c, d, col); };
  Pile.prototype.mesh = function (mat) {
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeVertexNormals();
    return new THREE.Mesh(g, mat || new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }));
  };
  var colCache = {};
  function C(hex) { return colCache[hex] || (colCache[hex] = new THREE.Color(hex)); }
  function shade(hex, k) { var c = new THREE.Color(hex); c.multiplyScalar(k); return c; }
  // track (x, y) -> world [X, Y up, Z]
  function W(x, y, up) { return [x, up || 0, -y]; }
  // shared with the night circuits (drive3dworld.js)
  D.G3 = { Pile: Pile, W: W, C: C, shade: shade };

  // ---------------------------------------------------------------- the track
  function buildTrack(scene, geo, track, lap) {
    var n = geo.n, X = geo.X, Y = geo.Y, half = geo.half, i, j;
    var pile = new Pile();
    function at(i, off, up) { return W(X[i] + geo.nx[i] * off, Y[i] + geo.ny[i] * off, up); }
    // ground: a big grass plain, darker far out
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (i = 0; i < n; i++) { minX = Math.min(minX, X[i]); maxX = Math.max(maxX, X[i]); minY = Math.min(minY, Y[i]); maxY = Math.max(maxY, Y[i]); }
    var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, R = Math.max(maxX - minX, maxY - minY) / 2 + 200;
    var grass = C('#4a9a3c'), grass2 = C('#428c36');
    var g0 = new Pile();
    for (var gx = -6; gx < 6; gx++) for (var gy = -6; gy < 6; gy++) {
      var x0 = cx + gx * R / 3, y0 = cy + gy * R / 3, s3 = R / 3;
      g0.quad(W(x0, y0, -0.02), W(x0 + s3, y0, -0.02), W(x0 + s3, y0 + s3, -0.02), W(x0, y0 + s3, -0.02), (gx + gy) & 1 ? grass : grass2);
    }
    scene.add(g0.mesh());
    // the road, in alternating shades so speed reads; the start line chequered
    var asph = C('#5b5d63'), asph2 = C('#55575c'), line = C('#e8e8e0');
    for (i = 0; i < n; i++) {
      j = (i + 1) % n;
      var col = Math.floor(i / 4) & 1 ? asph : asph2;
      pile.quad(at(i, half, 0.01), at(j, half, 0.01), at(j, -half, 0.01), at(i, -half, 0.01), col);
      // edge lines (white), kerbs in the corners (red and white)
      if (geo.kerb[i]) {
        var kc = i & 1 ? C('#d23a32') : C('#f0f0f0');
        pile.quad(at(i, half + 1.2, 0.03), at(j, half + 1.2, 0.03), at(j, half, 0.03), at(i, half, 0.03), kc);
        pile.quad(at(i, -half, 0.03), at(j, -half, 0.03), at(j, -half - 1.2, 0.03), at(i, -half - 1.2, 0.03), kc);
      } else {
        pile.quad(at(i, half - 0.15, 0.02), at(j, half - 0.15, 0.02), at(j, half - 0.4, 0.02), at(i, half - 0.4, 0.02), line);
        pile.quad(at(i, -half + 0.4, 0.02), at(j, -half + 0.4, 0.02), at(j, -half + 0.15, 0.02), at(i, -half + 0.15, 0.02), line);
      }
    }
    // the start line: two rows of chequers across the road
    var tx = geo.tx[0], ty = geo.ty[0], nx = geo.nx[0], ny = geo.ny[0], sq = (2 * half) / 12;
    for (var r = 0; r < 2; r++) for (var c = 0; c < 12; c++) {
      var o0 = -half + c * sq, a0 = r * sq - sq;
      var p = function (o, a) { return W(X[0] + nx * o + tx * a, Y[0] + ny * o + ty * a, 0.025); };
      pile.quad(p(o0, a0), p(o0 + sq, a0), p(o0 + sq, a0 + sq), p(o0, a0 + sq), (r + c) & 1 ? C('#f4f4f4') : C('#18181c'));
    }
    // walls where the grass ends: tyre barriers (red / white blocks)
    function wall(side) {
      for (i = 0; i < n; i++) {
        j = (i + 1) % n;
        var oi = side * (side > 0 ? geo.wallL[i] : geo.wallR[i]), oj = side * (side > 0 ? geo.wallL[j] : geo.wallR[j]);
        var wc = Math.floor(i / 2) & 1 ? C('#c9302c') : C('#ececec'), top = C('#2a2a2e');
        pile.quad(at(i, oi, 0), at(j, oj, 0), at(j, oj, 0.9), at(i, oi, 0.9), wc);
        pile.quad(at(i, oi, 0.9), at(j, oj, 0.9), at(j, oj + side * 0.5, 0.9), at(i, oi + side * 0.5, 0.9), top);
      }
    }
    wall(1); wall(-1);
    // the pit lane (endurance races, drive.js D.pitLane): asphalt off the
    // main straight on the right, along it and back on, a white line on its
    // track side, the boxes marked in yellow
    var pl = D.pitLane(geo);
    if (pl) {
      var laneC = C('#56585e'), yel = C('#e0b020'), white = C('#e8e8e0');
      var offU = function (u) { return u < pl.ramp ? -(half - 0.5) + (pl.off + half - 0.5) * D.smooth(u / pl.ramp) : u > pl.len - pl.ramp ? pl.off + (-(half - 0.5) - pl.off) * D.smooth((u - (pl.len - pl.ramp)) / pl.ramp) : pl.off; };
      var P3 = function (u, o, z) { var c = D.alongC(geo, pl.s0 + u); return W(c.x + c.nx * o, c.y + c.ny * o, z); };
      for (var u = 0; u < pl.len - 0.1; u += 3) {
        var u2 = Math.min(pl.len, u + 3), oa = offU(u), ob = offU(u2);
        pile.quad(P3(u, oa + 2.6, 0.012), P3(u2, ob + 2.6, 0.012), P3(u2, ob - 2.6, 0.012), P3(u, oa - 2.6, 0.012), laneC);
        if (u > pl.ramp && u2 < pl.len - pl.ramp) pile.quad(P3(u, pl.off + 2.6, 0.02), P3(u2, pl.off + 2.6, 0.02), P3(u2, pl.off + 2.35, 0.02), P3(u, pl.off + 2.35, 0.02), white);
      }
      for (var bx = 0; bx <= 10; bx++) { var ub = pl.boxAt(bx) - 4.5; pile.quad(P3(ub, pl.off + 2.3, 0.022), P3(ub + 0.3, pl.off + 2.3, 0.022), P3(ub + 0.3, pl.off - 2.6, 0.022), P3(ub, pl.off - 2.6, 0.022), yel); }
    }
    // the start: a gantry over the road, a grandstand on one side, the pits on the other
    var gs = 6;
    function box(px, py, ang, w, d, hh, col, up) {
      var ca = Math.cos(ang), sa = Math.sin(ang), z0 = up || 0;
      function P(u, v, z) { return W(px + ca * u - sa * v, py + sa * u + ca * v, z); }
      var a = P(-w / 2, -d / 2, z0), b = P(w / 2, -d / 2, z0), c2 = P(w / 2, d / 2, z0), dd = P(-w / 2, d / 2, z0);
      var a2 = P(-w / 2, -d / 2, z0 + hh), b2 = P(w / 2, -d / 2, z0 + hh), c3 = P(w / 2, d / 2, z0 + hh), d2 = P(-w / 2, d / 2, z0 + hh);
      pile.quad(a, b, b2, a2, shade(col, 0.85)); pile.quad(b, c2, c3, b2, col); pile.quad(c2, dd, d2, c3, shade(col, 0.85)); pile.quad(dd, a, a2, d2, col);
      pile.quad(a2, b2, c3, d2, shade(col, 1.12));
    }
    var hd = Math.atan2(ty, tx);
    box(X[0] + nx * (half + 1.5), Y[0] + ny * (half + 1.5), hd, 0.6, 0.6, 7, '#9aa0a8');
    box(X[0] - nx * (half + 1.5), Y[0] - ny * (half + 1.5), hd, 0.6, 0.6, 7, '#9aa0a8');
    box(X[0], Y[0], hd, 1.2, 2 * half + 3, 1.4, '#2f3a8f', 6.6);
    // the grandstand: stepped rows behind the wall on the left of the straight
    var stI = [], pitI = [];
    for (i = n - 30; i < n + 30; i++) { var ii = (i + n) % n; stI.push(ii); }
    for (var k2 = 0; k2 < stI.length; k2 += 6) {
      var q = stI[k2], qa = Math.atan2(geo.ty[q], geo.tx[q]), base = geo.wallL[q] + 4;
      for (var row = 0; row < 6; row++) {
        var off = base + row * 2.2;
        box(X[q] + geo.nx[q] * off, Y[q] + geo.ny[q] * off, qa, 18, 2.2, 0.8 + row * 1.1, row % 2 ? '#8f939c' : '#a7abb3');
        // the crowd: coloured specks on each row
        box(X[q] + geo.nx[q] * off, Y[q] + geo.ny[q] * off, qa, 17, 0.6, 0.5, ['#d05050', '#4f7fd0', '#e0c050', '#5fbf6a'][(row + k2) % 4], 0.8 + row * 1.1);
      }
      box(X[q] + geo.nx[q] * (base + 14.5), Y[q] + geo.ny[q] * (base + 14.5), qa, 18, 1.5, 9.5, '#6f737c');
    }
    // the pit building on the right, along the pit lane
    for (var k3 = 20; k3 <= 108; k3 += 8) {
      var q2 = (n + k3) % n, qa2 = Math.atan2(geo.ty[q2], geo.tx[q2]), off2 = geo.wallR[q2] + 9;
      box(X[q2] - geo.nx[q2] * off2, Y[q2] - geo.ny[q2] * off2, qa2, 24, 12, 6, k3 % 16 ? '#d8d8dc' : '#cfd2d8');
      box(X[q2] - geo.nx[q2] * (off2 - 6.2), Y[q2] - geo.ny[q2] * (off2 - 6.2), qa2, 20, 0.4, 3.2, '#2b3a55', 0.6);
    }
    // trees: clear of the walls and of every part of the track
    var rnd = (function (seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; })(1234567);
    var leaf = C('#2f6b2b'), leaf2 = C('#3d7d33'), trunk = C('#5a4030');
    for (var tt = 0; tt < 340; tt++) {
      var px = cx + (rnd() * 2 - 1) * (R - 40), py = cy + (rnd() * 2 - 1) * (R - 40);
      var ni = D.nearest(geo, px, py), dd2 = Math.abs(D.offsetAt(geo, px, py, ni).d), lim = Math.max(geo.wallL[ni], geo.wallR[ni]) + 6;
      if (Math.hypot(px - X[ni], py - Y[ni]) < lim || dd2 < lim) continue;
      if (Math.hypot(px - X[0], py - Y[0]) < 70) continue;
      var hgt = 6 + rnd() * 6, rad = 2 + rnd() * 1.6, lc = rnd() > 0.5 ? leaf : leaf2;
      var top = W(px, py, hgt + 1.5);
      for (var s = 0; s < 5; s++) {
        var a1 = s / 5 * Math.PI * 2, a2 = (s + 1) / 5 * Math.PI * 2;
        pile.tri(W(px + Math.cos(a1) * rad, py + Math.sin(a1) * rad, 1.5), W(px + Math.cos(a2) * rad, py + Math.sin(a2) * rad, 1.5), top, lc);
      }
      pile.quad(W(px - 0.3, py, 0), W(px + 0.3, py, 0), W(px + 0.3, py, 1.6), W(px - 0.3, py, 1.6), trunk);
    }
    // hills on the horizon (past the fog: always in view)
    var hills = new Pile(), hill = C('#6f8aa6'), hill2 = C('#7d97b0');
    for (var hh2 = 0; hh2 < 36; hh2++) {
      var b1 = hh2 / 36 * Math.PI * 2, b2 = (hh2 + 1) / 36 * Math.PI * 2, RR = R * 3.2;
      var ht = 60 + 90 * Math.abs(Math.sin(hh2 * 1.7)) + 40 * Math.abs(Math.sin(hh2 * 0.6));
      hills.tri(W(cx + Math.cos(b1) * RR, cy + Math.sin(b1) * RR, 0), W(cx + Math.cos(b2) * RR, cy + Math.sin(b2) * RR, 0),
        W(cx + Math.cos((b1 + b2) / 2) * RR, cy + Math.sin((b1 + b2) / 2) * RR, ht), hh2 & 1 ? hill : hill2);
    }
    scene.add(hills.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, fog: false })));
    var mesh = pile.mesh();
    scene.add(mesh);
    return { R: R, cx: cx, cy: cy };
  }
  // the racing line on the road: green where the sim is on the gas, yellow
  // at the grip limit, red braking. mode 'brake': only the braking zones
  // and the corners
  function lineMesh(track, lap, mode) {
    var n = track.lx.length, pile = new Pile(), i, j, w = 0.35, seg = new Int32Array(n).fill(-1), k = 0;
    var show = new Uint8Array(n);
    for (i = 0; i < n; i++) show[i] = mode === 'full' || lap.state[i] !== 1 ? 1 : 0;
    if (mode !== 'full') for (i = 0; i < n; i++) if (lap.state[i] === 3) for (j = 1; j <= 8; j++) show[(i - j + n) % n] = 1;
    var green = C('#3ad05a'), yel = C('#f0c830'), red = C('#e83a30');
    for (i = 0; i < n; i++) {
      if (!show[i]) continue;
      j = (i + 1) % n;
      var dx = track.lx[j] - track.lx[i], dy = track.ly[j] - track.ly[i], l = Math.hypot(dx, dy) || 1, ox = -dy / l * w, oy = dx / l * w;
      var col = lap.state[i] === 3 ? red : lap.state[i] === 2 ? yel : green;
      pile.quad(W(track.lx[i] + ox, track.ly[i] + oy, 0.04), W(track.lx[j] + ox, track.ly[j] + oy, 0.04), W(track.lx[j] - ox, track.ly[j] - oy, 0.04), W(track.lx[i] - ox, track.ly[i] - oy, 0.04), col);
      seg[i] = k++;
    }
    var m = pile.mesh(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
    m.userData.seg = seg;
    return m;
  }
  // Colour the line ahead by your speed, as Forza does: green where you can
  // take it at this speed, yellow where you'll need to lift or brake
  // lightly, red where you need to brake hard now. Further on (and behind)
  // it keeps the ideal lap's colours.
  var LC = null;
  function recolorLine(m, track, lap, li, v, aBrk) {
    if (!LC) LC = { g: C('#3ad05a'), y: C('#f0c830'), r: C('#e83a30') };
    var seg = m.userData.seg, col = m.geometry.attributes.color, arr = col.array, n = track.lx.length, ds = track.len / n;
    var last = m.userData.last || {};
    for (var k = 0; k < 140; k++) {
      var i = (li + k) % n, sI = seg[i];
      if (sI < 0) continue;
      // (where the ideal lap is on full throttle its speed isn't a limit,
      // just how far it has sped up: green. Before, driving within 2% of
      // it turned the line just ahead red on a straight, Dec 2)
      var d = Math.max(1, k * ds), vReq = lap.v[i] * 0.98, c;
      if (lap.state[i] === 1 || v <= vReq + 0.4) c = LC.g;
      else { var a = (v * v - vReq * vReq) / (2 * d); c = a < 0.3 * aBrk ? LC.g : a < 0.7 * aBrk ? LC.y : LC.r; }
      if (last[sI] === c) continue;
      last[sI] = c;
      for (var q = 0; q < 6; q++) { var o = (sI * 6 + q) * 3; arr[o] = c.r; arr[o + 1] = c.g; arr[o + 2] = c.b; }
      col.needsUpdate = true;
    }
    // what fell behind goes back to the ideal lap's colours
    var bk = (li - 1 + n) % n, sB = seg[bk];
    if (sB >= 0 && last[sB]) {
      var c0 = lap.state[bk] === 3 ? LC.r : lap.state[bk] === 2 ? LC.y : LC.g;
      for (q = 0; q < 6; q++) { o = (sB * 6 + q) * 3; arr[o] = c0.r; arr[o + 1] = c0.g; arr[o + 2] = c0.b; }
      delete last[sB]; col.needsUpdate = true;
    }
    m.userData.last = last;
  }
  // The line starts at your car's nose: nothing is drawn under or behind
  // the car. (From the chase camera, the stretch between the camera and
  // the car was most of the line you could see, and it changed colour as
  // you drove over it.) The hidden quads are folded to a point; they come
  // back once the car has moved on.
  var LINE_BEHIND = 40;   // metres hidden behind the car
  function hideNear(m, track, li, nose) {
    var seg = m.userData.seg, pos = m.geometry.attributes.position, arr = pos.array, n = track.lx.length, ds = track.len / n;
    if (!m.userData.p0) m.userData.p0 = arr.slice();
    var p0 = m.userData.p0, was = m.userData.hid || {}, now = {}, a = Math.ceil(LINE_BEHIND / ds), b = Math.ceil(nose / ds), k, i, sI, o, q, changed = false;
    for (k = -a; k <= b; k++) {
      i = ((li + k) % n + n) % n; sI = seg[i];
      if (sI < 0) continue;
      now[sI] = 1;
      if (!was[sI]) { o = sI * 18; for (q = 3; q < 18; q++) arr[o + q] = arr[o + q % 3]; changed = true; }
    }
    for (sI in was) if (!now[sI]) { o = sI * 18; for (q = 0; q < 18; q++) arr[o + q] = p0[o + q]; changed = true; }
    m.userData.hid = now;
    if (changed) pos.needsUpdate = true;
  }

  // ---------------------------------------------------------------- the car
  // Built from its side view: the outline gives the body's profile, the
  // glass the greenhouse; widths from the car's track. Local +X forward,
  // +Y up, +Z to the right; the origin at the centre of gravity.
  function carShape(inst, P) {
    var look = Object.assign({}, DR.carLook(inst), { color: '#00c000', stripe: '', vis: null });
    var spr = DR.carSprite(look), R = spr.raw || spr;
    // the sprite comes in two layers: the glass and interior under the
    // body (whose windows are cut out); put them together
    var cv = document.createElement('canvas'); cv.width = spr.canvas.width; cv.height = spr.canvas.height;
    var cx2 = cv.getContext('2d');
    if (spr.under) cx2.drawImage(spr.under, 0, 0);
    cx2.drawImage(spr.canvas, 0, 0);
    var W2 = cv.width, H2 = cv.height, data = cx2.getImageData(0, 0, W2, H2).data;
    var x0 = Math.round(R.padL), x1 = Math.round(R.padL + R.lenPx), gy = R.groundY;
    var mpp = (look.len || P.len) / Math.max(1, x1 - x0);
    function px(x, y) { var i = (y * W2 + x) * 4; return [data[i], data[i + 1], data[i + 2], data[i + 3]]; }
    // (the sprite is painted green for this: any green shade is paint; the
    // game's glass and interior are blue-tinted)
    function paint(c) { return c[3] > 0 && c[1] > 18 && c[1] > c[0] * 1.25 && c[1] > c[2] * 1.25; }
    function glass(c) { return c[3] > 0 && !paint(c) && c[2] > c[1] + 6 && c[2] > c[0] + 6; }
    var cols = [], beltS = [], botS = [], yMax = Math.min(H2, Math.ceil(gy) + 1);
    for (var x = x0; x < x1; x++) {
      var top = -1, bot = -1, gTop = -1, gBot = -1, red = 0, ry = 0, bright = 0, by = 0, y, c;
      // the body: from its lowest pixel up to the first gap (a wing above a gap is separate)
      for (y = yMax - 1; y >= 0; y--) { if (px(x, y)[3] >= 80) { bot = y; break; } }
      if (bot >= 0) { top = bot; for (y = bot - 1; y >= 0; y--) { if (px(x, y)[3] >= 80) top = y; else if (top - y > 1) break; } }
      var wTop = -1, wBot = -1;
      for (y = 0; y < top - 1; y++) { if (px(x, y)[3] >= 80) { if (wTop < 0) wTop = y; wBot = y; } }
      for (y = Math.max(0, top); y <= bot; y++) {
        c = px(x, y);
        if (c[3] < 80) continue;
        if (glass(c) && y < gy - (gy - top) * 0.35) { if (gTop < 0) gTop = y; gBot = y; }
        if (c[0] > 150 && c[1] < 90 && c[2] < 90) { red++; ry += y; }
        if (c[0] > 200 && c[1] > 190 && c[2] > 150) { bright++; by += y; }
      }
      var col = { x: x, top: top, bot: bot, wTop: wTop, wBot: wBot, g: gTop >= 0 && gBot - gTop >= 2, gTop: gTop, gBot: gBot, red: red ? ry / red : -1, bright: bright ? by / bright : -1 };
      cols.push(col);
      if (col.g) beltS.push(gBot);
      if (top >= 0 && x > x0 + (x1 - x0) * 0.35 && x < x1 - (x1 - x0) * 0.35) botS.push(bot);
    }
    // thin posts (a wing's uprights, an antenna) don't raise the body: the
    // top is the median over a few columns
    var tops = cols.map(function (c2) { return c2.top; });
    cols.forEach(function (c2, i) { var win = []; for (var k = -3; k <= 3; k++) { var t = tops[i + k]; if (t != null && t >= 0) win.push(t); } win.sort(function (p, q) { return p - q; }); if (win.length) c2.top = Math.max(c2.top, win[win.length >> 1]); });
    // a wing: pixels above the body over a run of columns
    var wc = cols.filter(function (c2) { return c2.wTop >= 0 && c2.x < x0 + (x1 - x0) * 0.4; });
    var wing = wc.length > (x1 - x0) * 0.04 ? { x0: wc[0].x, x1: wc[wc.length - 1].x, top: wc.map(function (c2) { return c2.wTop; }).sort(function (p, q) { return p - q; })[wc.length >> 1], bot: wc.map(function (c2) { return c2.wBot; }).sort(function (p, q) { return p - q; })[wc.length >> 1] } : null;
    function med(a, d) { if (!a.length) return d; a = a.slice().sort(function (p, q) { return p - q; }); return a[a.length >> 1]; }
    var belt = med(beltS, gy - (gy - Math.min.apply(null, cols.map(function (c2) { return c2.top < 0 ? 1e9 : c2.top; }))) * 0.55);
    var rocker = med(botS, gy - 0.2 / mpp);
    // car-local x of a sprite column: the rear axle at -b
    var rx = R.wheelR.x, fx = R.wheelF.x;
    function LX(x) { return (x - rx) * mpp - P.b; }
    function LY(y) { return (gy - y) * mpp; }
    var tail = cols.filter(function (c2) { return c2.red > 0 && c2.x < x0 + (x1 - x0) * 0.1; }).map(function (c2) { return c2.red; });
    var head = cols.filter(function (c2) { return c2.bright > 0 && c2.x > x1 - (x1 - x0) * 0.08; }).map(function (c2) { return c2.bright; });
    return {
      cols: cols, belt: LY(belt), rocker: LY(rocker), LX: LX, LY: LY, mpp: mpp,
      wing: wing ? { x0: LX(wing.x0), x1: LX(wing.x1), top: LY(wing.top), bot: LY(Math.max(wing.bot, wing.top + 1)) } : null,
      wheels: [{ x: LX(rx), r: R.wheelR.r * mpp }, { x: LX(fx), r: R.wheelF.r * mpp }],
      tailY: tail.length ? LY(med(tail)) : null, headY: head.length ? LY(med(head)) : null
    };
  }
  function carMesh(inst, P, paintHex, ghost) {
    var sh = carShape(inst, P), grp = new THREE.Group(), pile = new Pile();
    var paintC = C(paintHex), glassC = C('#1f2a3a'), dark = C('#141418'), hw = P.width / 2;
    // ~30 slices along the car
    var N = 30, cols = sh.cols.filter(function (c) { return c.top >= 0; }), sl = [];
    for (var k = 0; k <= N; k++) {
      var c = cols[Math.min(cols.length - 1, Math.round(k / N * (cols.length - 1)))];
      var top = sh.LY(c.top), bot = Math.max(0.12, Math.min(sh.LY(c.bot), sh.rocker)), belt = Math.min(sh.belt, top - 0.04);
      if (belt < bot + 0.05) belt = bot + (top - bot) * 0.6;
      var green = c.g && top > belt + 0.12;
      var tw = green ? hw * 0.64 : hw * 0.84;
      // ends taper in plan view
      var end = Math.min(k, N - k) / N, endW = end < 0.06 ? 0.86 + end * 2.3 : 1;
      sl.push({ x: sh.LX(c.x), bot: bot, belt: belt, top: top, g: green, w: hw * endW, tw: tw * endW });
    }
    function V(s, side, lvl) { var z = side * (lvl === 0 ? s.w * 0.97 : lvl === 1 ? s.w : s.tw), y = lvl === 0 ? s.bot : lvl === 1 ? s.belt : s.top; return [s.x, y, z]; }
    for (k = 0; k < N; k++) {
      var a = sl[k], b = sl[k + 1];
      [-1, 1].forEach(function (sd) {
        pile.quad(V(a, sd, 0), V(b, sd, 0), V(b, sd, 1), V(a, sd, 1), paintC);
        pile.quad(V(a, sd, 1), V(b, sd, 1), V(b, sd, 2), V(a, sd, 2), a.g && b.g ? glassC : paintC);
      });
      var steep = Math.abs(b.top - a.top) / Math.max(0.01, Math.abs(b.x - a.x)) > 0.3 && (a.g || b.g);
      // the top with a slight crown (roofs and hoods aren't flat)
      var ca = [a.x, a.top + (a.g ? 0.045 : 0.03), 0], cb = [b.x, b.top + (b.g ? 0.045 : 0.03), 0];
      pile.quad(V(a, -1, 2), V(b, -1, 2), cb, ca, steep ? glassC : paintC);
      pile.quad(ca, cb, V(b, 1, 2), V(a, 1, 2), steep ? glassC : paintC);
      pile.quad(V(a, -1, 0), V(b, -1, 0), V(b, 1, 0), V(a, 1, 0), dark);
    }
    // the ends
    [sl[0], sl[N]].forEach(function (s, e) {
      pile.quad(V(s, -1, 0), V(s, 1, 0), V(s, 1, 1), V(s, -1, 1), paintC);
      pile.quad(V(s, -1, 1), V(s, 1, 1), V(s, 1, 2), V(s, -1, 2), e || !s.g ? paintC : glassC);
      var xx = s.x + (e ? 0.015 : -0.015), w = s.w;
      function panel(y0, y1, z0, z1, col) { pile.quad([xx, y0, z0], [xx, y0, z1], [xx, y1, z1], [xx, y1, z0], col); }
      // the bumper: a dark band low down
      panel(s.bot, s.bot + 0.16, -w * 0.97, w * 0.97, C('#24252a'));
      var ly = e ? sh.headY : sh.tailY;
      if (ly == null) ly = s.bot + (s.belt - s.bot) * (e ? 0.55 : 0.7);
      if (!e) {
        // the back: a black tail-light panel, bright lamps at the ends, a plate
        panel(ly - 0.09, ly + 0.08, -w * 0.94, w * 0.94, C('#111114'));
        panel(ly - 0.07, ly + 0.06, -w * 0.92, -w * 0.5, C('#ff2a1e')); panel(ly - 0.07, ly + 0.06, w * 0.5, w * 0.92, C('#ff2a1e'));
        panel(s.bot + 0.2, s.bot + 0.34, -0.16, 0.16, C('#e8e8e0'));
      } else {
        // the front: headlights and a dark grille between them
        panel(ly - 0.07, ly + 0.06, -w * 0.9, -w * 0.5, C('#f6f2d8')); panel(ly - 0.07, ly + 0.06, w * 0.5, w * 0.9, C('#f6f2d8'));
        panel(s.bot + 0.18, ly - 0.02, -w * 0.45, w * 0.45, C('#16171b'));
      }
    });
    // a wing on posts (from the side view)
    if (sh.wing) {
      var wg = sh.wing, dk = C('#1c1d22');
      var y1 = wg.top, y0 = Math.max(wg.bot, y1 - 0.07), xa = wg.x0, xb = wg.x1, z = hw * 0.98;
      pile.quad([xa, y1, -z], [xb, y1, -z], [xb, y1, z], [xa, y1, z], paintC);
      pile.quad([xa, y0, -z], [xb, y0, -z], [xb, y0, z], [xa, y0, z], dk);
      pile.quad([xa, y0, -z], [xa, y1, -z], [xa, y1, z], [xa, y0, z], dk);
      pile.quad([xb, y0, -z], [xb, y1, -z], [xb, y1, z], [xb, y0, z], paintC);
      [-1, 1].forEach(function (sd) {
        pile.quad([xa, y0 - 0.02, sd * z], [xb, y0 - 0.02, sd * z], [xb, y1 + 0.03, sd * z], [xa, y1 + 0.03, sd * z], dk);   // end plates
        var px2 = (xa + xb) / 2, deck = Math.max.apply(null, sl.filter(function (q) { return q.x >= xa - 0.2 && q.x <= xb + 0.2; }).map(function (q) { return q.top; }).concat([y0 - 0.3]));
        pile.quad([px2 - 0.04, deck, sd * hw * 0.5], [px2 + 0.04, deck, sd * hw * 0.5], [px2 + 0.04, y0, sd * hw * 0.5], [px2 - 0.04, y0, sd * hw * 0.5], dk);
      });
    }
    var mat = ghost ? new THREE.MeshLambertMaterial({ color: 0x9fe6ff, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide })
      : new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
    var body = pile.mesh(mat);
    if (ghost) { body.geometry.deleteAttribute('color'); }
    grp.add(body);
    // wheels: a tyre and a rim, the fronts steer
    var tireM = ghost ? mat : new THREE.MeshLambertMaterial({ color: 0x1b1b1e, flatShading: true }), rimM = ghost ? mat : new THREE.MeshLambertMaterial({ color: 0xb8bcc4, flatShading: true });
    var wheels = [];
    sh.wheels.forEach(function (wl, i) {
      [-1, 1].forEach(function (sd) {
        var piv = new THREE.Group(); piv.position.set(wl.x, wl.r, sd * (P.tw / 2));
        var tg = new THREE.CylinderGeometry(wl.r, wl.r, 0.24, 10); tg.rotateX(Math.PI / 2);
        var t = new THREE.Mesh(tg, tireM); piv.add(t);
        var rg = new THREE.CylinderGeometry(wl.r * 0.62, wl.r * 0.62, 0.02, 5); rg.rotateX(Math.PI / 2); rg.translate(0, 0, sd * 0.125);
        var spin = new THREE.Group(); spin.add(new THREE.Mesh(rg, rimM)); piv.add(spin);
        grp.add(piv); wheels.push({ piv: piv, spin: spin, front: i === 1, r: wl.r });
      });
    });
    // where the lamps are (car-local: x forward, z to the right): the night
    // circuits light them
    var fr = sl[N], bk = sl[0], hy = sh.headY != null ? sh.headY : fr.bot + (fr.belt - fr.bot) * 0.55, ty = sh.tailY != null ? sh.tailY : bk.bot + (bk.belt - bk.bot) * 0.7;
    var lamps = { head: [[fr.x + 0.03, hy, -fr.w * 0.7], [fr.x + 0.03, hy, fr.w * 0.7]], tail: [[bk.x - 0.03, ty, -bk.w * 0.71], [bk.x - 0.03, ty, bk.w * 0.71]], front: fr.x };
    return { grp: grp, wheels: wheels, height: Math.max.apply(null, sl.map(function (s) { return s.top; })), shape: sh, lamps: lamps };
  }

  // ---------------------------------------------------------------- open
  // the test drive: inst on a track (Pixel Raceway in step 1)
  D.open = function (inst, trackId) {
    if (!inst) return;
    loadThree(function () { try { start(inst, trackId || 'pixel'); } catch (e) { console.error(e); UI.toast('The test drive couldn\'t start.'); } });
  };

  // a career race you drive (team.js T.enter with { self: true })
  D.race = function (r) {
    // the car you drive (a team race: the one you picked to drive)
    var ye = r.field.filter(function (e) { return e.drv === 'you'; })[0], yuid = ye && ye.uid != null ? ye.uid : r.car;
    var TM = DR.Team, own = G.state.cars.filter(function (c) { return c.uid === yuid; })[0] || r.rentInst;
    if (!own) return;
    // a Spec race in your own car: the car as it races there (the series'
    // power cap); a rental is already the series car
    var evo = r.ev && DR.CL && DR.CL.ev ? DR.CL.ev(r.ev) : null;
    if (evo && evo.theme === 'spec' && !r.rentInst && DR.CL.specRaceCar) own = DR.CL.specRaceCar(own, evo.stage);
    var inst = TM && TM.circuitCar ? TM.circuitCar(own) : own;
    D.liveRace = r.id;
    loadThree(function () { try { start(inst, r.track || 'pixel', r); } catch (e) { console.error(e); D.liveRace = null; UI.toast('The race couldn\'t start.'); } });
  };

  function start(inst, trackId, race) {
    var track = DR.TRACKS[trackId], S = G.spec(inst), lap = DR.lapSim(inst, track, S);
    var P = D.carParams(inst, S), geo = D.trackGeo(track), gh = D.ghostOf(track, lap), set = cfg();
    var paintHex = DR.carLook(inst).color || '#c03030';
    // ---- the screen
    var root = h('div', { class: 'drv' });
    var cv = h('canvas', { class: 'drvcv' }), dash = h('canvas', { class: 'drvdash' });
    root.appendChild(cv); root.appendChild(dash);
    document.body.appendChild(root);
    var renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false });
    renderer.setPixelRatio(1);
    var scene = new THREE.Scene(), sky = 0x6fa8e0;
    // the street circuits are at night (drive3dworld.js): sky, fog, lights,
    // lamps, headlights and their scenery; Pixel Raceway by day
    var world = track.theme && D.world ? D.world(scene, geo, track, { bright: !!set.brightNight }) : null;
    if (!world) {
      scene.background = new THREE.Color(sky);
      scene.fog = new THREE.Fog(sky, 220, 1100);
      scene.add(new THREE.HemisphereLight(0xdfeaff, 0x40602a, 1.3));
      var sun = new THREE.DirectionalLight(0xffffff, 1.9); sun.position.set(-300, 500, 200); scene.add(sun);
      buildTrack(scene, geo, track, lap);
    }
    var lines = { full: lineMesh(track, lap, 'full'), brake: lineMesh(track, lap, 'brake') };
    scene.add(lines.full); scene.add(lines.brake);
    var car = carMesh(inst, P, paintHex, false); scene.add(car.grp);
    if (world) world.addCar(car, true);
    var ghost = carMesh(inst, P, paintHex, true); scene.add(ghost.grp);
    // ---- a race: the field's other cars, each made to run its race pace
    var others = [], youIdx = -1, LAPS = race ? (race.selfLaps || race.laps) : 0, AIAS = { steer: true, abs: true, tc: true, auto: true };
    // a Hot Lap (ccareer.js): you alone on track, one flying lap from a
    // rolling start against the quickest regular's lap (the target)
    var hot = !!(race && race.hot), hotT = null;
    if (race) {
      race.field.forEach(function (e, fi) {
        // you (your team-mate's car, in a team race, drives as a rival does)
        if (e.drv === 'you' || (e.you && !race.field.some(function (x) { return x.drv === 'you'; }))) { youIdx = fi; return; }
        if (hot) { if (!hotT || e.cum[0] < hotT.t) hotT = { t: e.cum[0], name: e.name }; return; }
        var ai = { carId: e.car, engine: DR.CARS[e.car].engine, parts: {}, tune: {}, color: e.col, uid: 'ai' + fi };
        var S2 = DR.buildSpec(ai), lap2 = DR.lapSim(ai, track, S2), P2 = D.carParams(ai, S2);
        // its race pace: its laps as the race was planned (not the start lap)
        var lts = []; for (var q = 1; q < (e.cum || []).length; q++) lts.push(e.cum[q] - e.cum[q - 1]);
        lts.sort(function (a, b) { return a - b; });
        var base = lts.length ? lts[lts.length >> 1] : lap2.time;
        // (the autopilot runs ~3.5% off the lap it's given: D.AI_GAP, per track)
        var k = clamp(lap2.time / base * (D.AI_GAP[trackId] || D.AI_GAP.any), 0.8, 1.35);
        var lapK = { v: Array.prototype.map.call(lap2.v, function (x) { return x * k; }), state: lap2.state, time: lap2.time / k, H: lap2.H };
        var m = carMesh(ai, P2, e.col || '#888888', false); scene.add(m.grp);
        if (world) world.addCar(m, false);
        others.push({ e: e, fi: fi, P: D.scaleCar(P2, k), gh: D.ghostOf(track, lapK), ap: { pace: 1 }, mesh: m, tm: null, run: null, cross: [], finT: null, ai: true, name: e.name });
      });
      ghost.grp.visible = false;
    }
    // ---- an endurance race (step 4c): two stints in your car with one stop
    // in Pixel Raceway's pit lane (drive.js D.pitLane); you drive yours, your
    // co-driver theirs (the race runs on at 1x / 4x / 16x, or skips ahead).
    // Press PIT and the stop is automatic; if you haven't by your last
    // lap but one, the car boxes that lap.
    var endur = !!(race && race.endur && D.pitLane(geo)), ye = race ? race.field[youIdx] : null, en = null;
    if (endur) {
      var gap0 = D.AI_GAP[trackId] || D.AI_GAP.any;
      var coOf = function (base) { var k = clamp(lap.time / base * gap0, 0.8, 1.35); return { P: D.scaleCar(P, k), gh: D.ghostOf(track, { v: Array.prototype.map.call(lap.v, function (x) { return x * k; }), state: lap.state, time: lap.time / k, H: lap.H }) }; };
      en = { stint: 1, pitted: false, armed: false, ff: 1, skip: false, ap: { pace: 1 }, stopT: 0, gal: 0, newT: !!ye.newT,
        who: [ye.drv === 'you' ? 'You' : ye.name, ye.drv2 === 'you' ? 'You' : (ye.d2 || 'Your co-driver')],
        co: [ye.drv === 'you' ? null : coOf(ye.base || lap.time * 1.05), ye.drv2 === 'you' ? null : coOf(ye.base2 || ye.base || lap.time * 1.05)] };
    }
    function youDriving() { return !en || en.who[en.stint - 1] === 'You'; }
    function stintP() { return en && en.co[en.stint - 1] ? en.co[en.stint - 1].P : P; }
    // the stop: pit lane and driver change, the fuel for the laps left, tires,
    // less your mechanic's hands (as team.js plans it, for the lap you stop)
    function stopTimes(stopLap) {
      var PT = DR.Team.PIT, left = Math.max(1, LAPS - stopLap), b2 = ye.base2 || ye.base || lap.time * 1.05, gal = PT.gph * S.peakHp * left * b2 / 3600;
      var plan0 = PT.base + (ye.gal || 0) / PT.rate + (en.newT ? PT.tires : 0), save = ye.stopT ? Math.max(0, plan0 - ye.stopT) : 0;
      return { t: Math.max(15, PT.base + gal / PT.rate + (en.newT ? PT.tires : 0) - save), gal: gal };
    }
    // the time at the box: the stop less the pit lane's extra driving
    function boxTime(stopT) { return Math.max(5, stopT - 13); }
    // in the zone to turn in for a stop (stopLap: the lap it ends; null: now)
    function inPitZone(r2, ld, stopLap) {
      var pl2 = D.pitLane(geo), a = r2.st.sAlong || 0, tl = D.pitToLane(r2), v2 = Math.hypot(r2.st.vx, r2.st.vy);
      if (tl < 40 || tl > D.pitEntryDist(geo, v2)) return false;
      if (stopLap == null) return true;
      return a > geo.len / 2 ? ld === stopLap - 1 : ld === stopLap;
    }
    var cam = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 4000);
    // internal resolution: 240 px tall, as wide as the screen's shape
    var IH = 240, IW = 427;
    function resize() {
      var w = root.clientWidth || innerWidth, hh = root.clientHeight || innerHeight;
      IW = Math.round(IH * w / hh);
      renderer.setSize(IW, IH, false);
      dash.width = IW; dash.height = IH;
      cam.aspect = IW / IH; cam.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    // ---- HUD and controls
    var hud = h('div', { class: 'drvhud' });
    var hLap = h('div', { class: 'drvlap' }), hTime = h('div', { class: 'drvtime' }), hRows = h('div', { class: 'drvrows' });
    var hDelta = h('div', { class: 'drvdelta' }), hMsg = h('div', { class: 'drvmsg' });
    var hSpd = h('div', { class: 'drvspd' }), hGear = h('div', { class: 'drvgear' }), hRpm = h('div', { class: 'drvrpm' }, h('i'));
    var hAid = h('div', { class: 'drvaid' }), hPos = h('div', { class: 'drvpos' }), hLights = h('div', { class: 'drvlights' }), hNos = h('div', { class: 'drvnos' });
    hud.appendChild(h('div', { class: 'drvtl' }, hLap, hTime, hRows));
    hud.appendChild(hDelta); hud.appendChild(hMsg);
    if (race) { hud.appendChild(hPos); hud.appendChild(hLights); }
    hud.appendChild(h('div', { class: 'drvbc' }, hSpd, hGear, hRpm, hAid, hNos));
    root.appendChild(hud);
    var hPit = h('div', { class: 'drvpitbox' }), hCo = h('div', { class: 'drvco' });
    if (en) { root.appendChild(hPit); root.appendChild(hCo); }
    // your co-driver's stint: watch at 1x / 4x / 16x, or skip ahead
    function buildCo() {
      hCo.innerHTML = '';
      if (!en) return;
      hCo.appendChild(h('span', { class: 'drvcowho' }, ''));
      [1, 4, 16].forEach(function (f) { hCo.appendChild(h('button', { class: 'drvbtn' + (en.ff === f && !en.skip ? ' on' : ''), onclick: function () { en.ff = f; en.skip = false; buildCo(); } }, f + 'x')); });
      hCo.appendChild(h('button', { class: 'drvbtn' + (en.skip ? ' on' : ''), onclick: function () { en.skip = true; buildCo(); } }, en.stint === 1 && en.who[1] === 'You' ? 'Skip to your stint' : 'Skip to the flag'));
    }
    buildCo();
    function yourStopCheck() {
      if (en.pitted || run.st.pitPh) return;
      var ld = youCross.length - 1;
      if (youDriving()) {
        // your last lap but one: the car boxes that lap
        if (!en.armed && ld >= LAPS - 2) { en.armed = true; flash('Box this lap: your stop', ''); buildTop(); }
        if (en.armed && inPitZone(run, ld, null)) startYourStop(ld);
      } else if (inPitZone(run, ld, ye.stop || Math.round(LAPS / 2))) startYourStop(ld);
    }
    function startYourStop(ld) {
      var sp = stopTimes(run.st.sAlong > geo.len / 2 ? ld + 1 : ld);
      en.stopT = sp.t; en.gal = sp.gal;
      D.pitStart(run, youIdx, boxTime(sp.t)); hist = [];
    }
    function yourPitStep() {
      var was = run.st.pitPh, out = D.pitStep(run, D.DT);
      if (was === 1 && run.st.pitPh === 2) {
        // the driver change: the second stint's driver takes the car
        en.stint = 2; run.P = stintP(); en.ap = { pace: 1 }; hist = [];
        if (run.nos) { run.st.nosLb = run.nos.cap; run.st.nosLvl = 0; run.nos.armed = false; nosWasEmpty = false; }
        if (youDriving()) { en.skip = false; en.ff = 1; }
        buildCo();
      }
      if (out) { en.pitted = true; en.armed = false; hist = []; flash(youDriving() ? 'Your stint: go!' : en.who[1] + ' takes it to the flag', youDriving() ? 'good' : ''); buildTop(); }
    }
    var paused = false, menu = null;
    var keys = {}, held = {};
    function pad(cls, label, k) {
      var el = h('div', { class: 'drvpad ' + cls }, label), ids = {};
      // gas and brake can press harder the lower the finger sits (an option)
      function press(e) {
        if ((k !== 'gas' && k !== 'brake') || !cfg().pedalPress) return 1;
        var r = el.getBoundingClientRect(), f = clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1);
        return 0.35 + 0.65 * f;
      }
      function on(e) { e.preventDefault(); ids[e.pointerId] = 1; held[k] = press(e); el.style.setProperty('--p', Math.round(held[k] * 100) + '%'); el.classList.add('on'); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } }
      function move(e) { if (ids[e.pointerId]) { held[k] = press(e); el.style.setProperty('--p', Math.round(held[k] * 100) + '%'); } }
      function off(e) { delete ids[e.pointerId]; if (!Object.keys(ids).length) { held[k] = 0; el.classList.remove('on'); } }
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off);
      el.addEventListener('lostpointercapture', off);
      return el;
    }
    var ctl = h('div', { class: 'drvctl' });
    function buildControls() {
      ctl.innerHTML = '';
      var s = cfg();
      if (s.controls === 'buttons') ctl.appendChild(h('div', { class: 'drvsteer' }, pad('left', '◀', 'left'), pad('right', '▶', 'right')));
      if (s.controls === 'slide') ctl.appendChild(slideZone());
      var pedals = h('div', { class: 'drvpedals' });
      if (!s.auto) pedals.appendChild(h('div', { class: 'drvshift' }, pad('up', '▲', 'up'), pad('dn', '▼', 'dn')));
      pedals.appendChild(pad('brake', 'BRAKE', 'brake'));
      if (!s.autoGas) pedals.appendChild(pad('gas', 'GAS', 'gas'));
      ctl.appendChild(pedals);
    }
    // Slide steering: touch anywhere on the left and slide; the further from
    // where you touched, the more it steers (GRID Autosport's touch wheel)
    var slide = 0;
    function slideZone() {
      var z = h('div', { class: 'drvslide' }), bar = h('div', { class: 'drvslbar' }, h('i')), id = null, x0 = 0;
      z.appendChild(bar);
      function span() { return Math.max(40, (root.clientWidth || innerWidth) * 0.1); }
      function show(x) { var r = z.getBoundingClientRect(), sp = span(); bar.style.display = 'block'; bar.style.left = (x0 - r.left - sp) + 'px'; bar.style.width = 2 * sp + 'px'; bar.firstChild.style.left = (clamp(x - x0, -sp, sp) + sp - 9) + 'px'; }
      z.addEventListener('pointerdown', function (e) { e.preventDefault(); id = e.pointerId; x0 = e.clientX; slide = 0; show(x0); try { z.setPointerCapture(id); } catch (x) { /* fine */ } });
      z.addEventListener('pointermove', function (e) { if (e.pointerId !== id) return; slide = clamp((x0 - e.clientX) / span(), -1, 1); show(e.clientX); });
      function up(e) { if (e.pointerId !== id) return; id = null; slide = 0; bar.style.display = 'none'; }
      z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up); z.addEventListener('lostpointercapture', up);
      return z;
    }
    buildControls();
    root.appendChild(ctl);
    var topBtns = h('div', { class: 'drvtop' });
    function buildTop() {
      topBtns.innerHTML = '';
      // rewind: hold to wind back (up to 30 s)
      if (cfg().rewind) topBtns.appendChild(pad('rw', '◀◀', 'rewind'));
      // an endurance race: PIT (the stop is automatic, this lap)
      if (en && !en.pitted && youDriving()) topBtns.appendChild(h('button', { class: 'drvbtn pit' + (en.armed ? ' on' : ''), onclick: function () {
        if (en.pitted || run.st.pitPh) return;
        if (en.armed && youCross.length - 1 >= LAPS - 2) return flash('Box this lap: your stop', '');
        en.armed = !en.armed; flash(en.armed ? 'Pit this lap' : 'Pit cancelled', ''); buildTop();
      } }, en.armed ? 'PIT ✓' : 'PIT'));
      // nitrous: ARM, and it sprays whenever you're flat out
      if (run && run.nos && youDriving()) topBtns.appendChild(h('button', { class: 'drvbtn nos' + (run.nos.armed ? ' on' : ''), onclick: function () { nosToggle(); } }, run.nos.armed ? 'N2O ✓' : 'ARM'));
      topBtns.appendChild(h('button', { class: 'drvbtn', onclick: function () { var s = cfg(); s.cam = s.cam === 'chase' ? 'cockpit' : 'chase'; G.save(); } }, 'CAM'));
      topBtns.appendChild(h('button', { class: 'drvbtn', onclick: function () { openMenu(); } }, '❚❚'));
    }
    function nosToggle() {
      if (!run || !run.nos || !youDriving()) return;
      run.nos.armed = !run.nos.armed;
      flash(run.nos.armed ? (run.st.nosLb > 0 ? 'Nitrous armed: flat out to spray' : 'The bottle\'s empty') : 'Nitrous off', '');
      buildTop();
    }
    // (your co-driver doesn't spray here: their car runs their planned
    // laps, and the race model's plan already has their rationed nitrous
    // in it; the stop swaps the bottle either way)
    buildTop();
    root.appendChild(topBtns);

    // tilt steering: turn the phone like a wheel (gravity along its long
    // side); iOS asks permission once, from a tap
    var tilt = 0;
    function onTilt(e) {
      var g = e.accelerationIncludingGravity; if (!g) return;
      var ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      var v = ang === 90 ? g.y : ang === -90 || ang === 270 ? -g.y : g.x;
      tilt = clamp((v || 0) / 4.5, -1, 1) * (cfg().tiltFlip ? -1 : 1);
    }
    function tiltOn(cb) {
      var DME = window.DeviceMotionEvent;
      if (DME && typeof DME.requestPermission === 'function') {
        DME.requestPermission().then(function (r) { if (r === 'granted') { window.addEventListener('devicemotion', onTilt); cb(true); } else cb(false); }).catch(function () { cb(false); });
      } else if (DME) { window.addEventListener('devicemotion', onTilt); cb(true); } else cb(false);
    }
    if (set.controls === 'tilt') tiltOn(function (ok) { if (!ok) { cfg().controls = 'buttons'; buildControls(); } });

    function onKey(e) {
      var k = e.key.toLowerCase(), down = e.type === 'keydown';
      if (down && (k === 'escape' || k === 'p')) { if (menu) closeMenu(); else openMenu(); e.preventDefault(); return; }
      if (down && k === 'c') { var s = cfg(); s.cam = s.cam === 'chase' ? 'cockpit' : 'chase'; }
      if (down && k === 'n' && !e.repeat) nosToggle();
      if (down && (k === 'e' || k === 'x') && !e.repeat) shiftReq = 1;
      if (down && (k === 'q' || k === 'z') && !e.repeat) shiftReq = -1;
      keys[k] = down ? 1 : 0;
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(k) >= 0) e.preventDefault();
    }
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);

    // ---- the run
    var run, tm, simT, acc = 0, msgT = 0, shiftReq = 0, lastBtn = {}, padPrev = {}, nosLapSeen = 0, nosWasEmpty = false;
    var startIdx = geo.n - 3, phase = race ? (hot ? 'race' : 'grid') : 'drive', count = 0, youCross = [], youFin = null, results = null;
    // a Hot Lap's rolling start: back over the flat-out stretch before the
    // line, the last corner and the straight before it, so you start at
    // that straight's beginning (a little past the corner before), at the
    // ideal lap's speed there: a run-up through the last corner to the line
    // (Pixel Raceway: about 650 m)
    function rollStart() {
      var i = geo.n - 3, k = 0, ph = 0, want = [true, false, true];
      function full(j) { return lap.state[geo.toLine[j]] === 1; }
      while (ph < 3 && k < geo.n / 2) {
        var j = (i - 1 + geo.n) % geo.n;
        if (full(j) !== want[ph]) { ph++; continue; }
        i = j; k++;
      }
      i = (i + 5) % geo.n;
      return { idx: i, v: lap.v[geo.toLine[i]] };
    }
    // a grid slot: two by two, staggered, behind the line (pole on the left)
    function gridRun(Pc, g) {
      var row = Math.floor((g - 1) / 2), side = (g - 1) % 2 ? -1 : 1, back = 9 + row * 9 + ((g - 1) % 2) * 4.5;
      var i = ((geo.n - Math.round(back / 3)) % geo.n + geo.n) % geo.n, off = side * Math.min(2.6, geo.half - 2);
      var r = D.newRun(Pc, geo, { startIdx: i, v: 0 });
      r.st.x += geo.nx[i] * off; r.st.y += geo.ny[i] * off;
      return r;
    }
    // a rented Spec car (cspec.js): each hard hit (a big thud, ~8 g) bends
    // it, billed with the race; kept in the rewind snapshots, so rewinding
    // past a hit takes it back
    var RENT_HARD = 0.8, rent = { on: !!(race && race.rent), hits: 0, inHit: false, calm: 0, undone: false, each: race && race.rent && DR.CL ? Math.round(race.rent.price * DR.CL.DMG_K / 10) * 10 : 0 };
    function restart() {
      if (hot) {
        var rs = rollStart();
        run = D.newRun(P, geo, { startIdx: rs.idx, v: rs.v });
        phase = 'race'; count = 0; youCross = []; youFin = null; results = null;
      } else if (race) {
        if (en) { en.stint = 1; en.pitted = false; en.armed = false; en.skip = false; en.ff = 1; en.ap = { pace: 1 }; }
        run = gridRun(stintP(), race.field[youIdx].grid || race.field.length);
        others.forEach(function (o) { o.run = gridRun(o.P, o.e.grid || 2); o.tm = D.newTimer(geo); o.cross = []; o.finT = null; o.ap = { pace: 1 }; o.pitted = false; o.paceK = 1; o.lapPace = null; o.mk = null; o.mkNext = null; });
        phase = 'grid'; count = 3.6; youCross = []; youFin = null; results = null; rent.hits = 0; rent.inHit = false;
      } else run = D.newRun(P, geo, { startIdx: startIdx, v: 0 });
      tm = D.newTimer(geo); simT = 0; acc = 0;
      camState = null; hist = []; histAcc = 0;
      // nitrous: a full bottle, where it's open (a race in an Unlimited
      // class; Drive a lap, any car with a kit)
      D.nosSetup(run, race ? !!race.nos : true);
      nosLapSeen = 0; nosWasEmpty = false;
      buildTop();
      if (en && typeof buildCo === 'function') buildCo();
    }
    // ---- rewind: the car and the lap clock 30 times a second, 30 s back
    var hist = [], histAcc = 0, REW_N = 900, rewinding = false;
    function tmSnap(t) { return { lap: t.lap, t0: t.t0, last: t.last, best: t.best, valid: t.valid, rewound: t.rewound, secT: t.secT.slice(), secNext: t.secNext, prevIdx: t.prevIdx, n: t.laps.length }; }
    function tmRestore(tm2, t) { tm2.lap = t.lap; tm2.t0 = t.t0; tm2.last = t.last; tm2.best = t.best; tm2.valid = t.valid; tm2.rewound = t.rewound; tm2.secT = t.secT.slice(); tm2.secNext = t.secNext; tm2.prevIdx = t.prevIdx; tm2.laps.length = t.n; }
    function snap() {
      return { st: Object.assign({}, run.st), simT: simT, tm: tmSnap(tm), youCross: youCross.slice(), dmg: rent.hits,
        others: others.map(function (o) { return { st: Object.assign({}, o.run.st), tm: tmSnap(o.tm), cross: o.cross.slice(), finT: o.finT, off: o.ap.off, offT: o.ap.offT, li: o.ap.li, pitted: o.pitted, paceK: o.paceK, lapPace: o.lapPace, mk: o.mk ? { t: o.mk.t, lost: o.mk.lost, T: o.mk.T } : null, mkNext: o.mkNext ? { t: o.mkNext.t, at: o.mkNext.at, a0: o.mkNext.a0 } : null }; }) };
    }
    function restore(sn) {
      run.st = Object.assign({}, sn.st); simT = sn.simT;
      if (rent.on && sn.dmg != null && sn.dmg < rent.hits) { rent.hits = sn.dmg; rent.undone = true; }
      tmRestore(tm, sn.tm); youCross = sn.youCross.slice();
      tm.rewound = true;                       // this lap won't count as your best
      (sn.others || []).forEach(function (x, i) { var o = others[i]; o.run.st = Object.assign({}, x.st); tmRestore(o.tm, x.tm); o.cross = x.cross.slice(); o.finT = x.finT; o.ap.off = x.off; o.ap.offT = x.offT; o.ap.li = x.li; o.ap.vCap = null; o.pitted = x.pitted; o.paceK = x.paceK; o.lapPace = x.lapPace; o.mk = x.mk ? { t: x.mk.t, lost: x.mk.lost, T: x.mk.T } : null; o.mkNext = x.mkNext ? { t: x.mkNext.t, at: x.mkNext.at, a0: x.mkNext.a0 } : null; });
      camState = null;                         // the chase camera stays behind the car
    }
    var camState = null;
    restart();
    var best = D.bestDriven(inst, trackId);
    function flash(t, cls) { hMsg.textContent = t; hMsg.className = 'drvmsg show ' + (cls || ''); msgT = 2.5; }
    function onLapDone(L) {
      if (race) { flash('Lap ' + fmt(L.t), ''); return; }
      var rec = drvRecs(trackId), old = rec[inst.uid];
      if (!L.valid) { flash('Lap ' + fmt(L.t) + ' doesn\'t count: off the track', 'bad'); return; }
      if (L.rewound) { flash('Lap ' + fmt(L.t) + ': rewound, so it doesn\'t count', ''); return; }
      // a lap where you sprayed nitrous is marked N2O; the best lap without
      // it is kept too (a class where the bottle's shut grids you on that)
      var cl0 = old ? (old.nos ? old.clean || null : { t: old.t, sec: old.sec }) : null, cl = cl0;
      if (!L.nos && (!cl || L.t < cl.t)) cl = { t: L.t, sec: L.sec };
      if (!old || L.t < old.t) {
        rec[inst.uid] = { t: L.t, sec: L.sec, sim: lap.time, name: DR.CARS[inst.carId].name, nos: L.nos || undefined, clean: L.nos && cl ? cl : undefined };
        best = rec[inst.uid]; G.save();
        flash('New best ' + fmt(L.t) + (L.nos ? ' N2O' : '') + (old ? ' (' + fmtD(L.t - old.t) + ')' : ''), 'good');
      } else if (old.nos && cl !== cl0) { old.clean = cl; G.save(); flash('Best without nitrous ' + fmt(L.t), 'good'); }
      else flash('Lap ' + fmt(L.t) + (L.nos ? ' N2O' : ''), '');
    }

    // ---- inputs
    function gamepad() {
      var gps = navigator.getGamepads ? navigator.getGamepads() : [], gp = null;
      for (var i = 0; i < gps.length; i++) if (gps[i] && gps[i].connected) { gp = gps[i]; break; }
      if (!gp) return null;
      function b(i) { return gp.buttons[i] ? gp.buttons[i].value || (gp.buttons[i].pressed ? 1 : 0) : 0; }
      var st = Math.abs(gp.axes[0] || 0) > 0.08 ? -(gp.axes[0]) : 0;
      var o = { steer: st, thr: Math.max(b(7), b(0)), brk: Math.max(b(6), b(2)), up: b(5) > 0.5, dn: b(4) > 0.5, cam: b(3) > 0.5, menu: b(9) > 0.5, rewind: b(1) > 0.5 };
      return o;
    }
    var apMem = {}, padRewind = false;
    function inputs() {
      var s = cfg(), steer = 0, thr = 0, brk = 0;
      if (D.debugAuto) { apMem.pace = D.debugPace || 1; if (D.debugAp) { apMem.cornerK = D.debugAp.cornerK; apMem.kb = D.debugAp.kb; } return D.autopilot(run, gh, apMem); }   // (tests: D.debugPace / D.debugAp set its pace and margins)
      var L = held.left || keys.arrowleft || keys.a, Rr = held.right || keys.arrowright || keys.d;
      steer = (L ? 1 : 0) - (Rr ? 1 : 0);
      var analog = false;
      if (s.controls === 'tilt') { steer = -tilt; analog = true; }
      if (s.controls === 'slide') { steer = slide; analog = true; }
      thr = Math.max(held.gas || 0, keys.arrowup || keys.w ? 1 : 0);
      brk = Math.max(held.brake || 0, keys.arrowdown || keys.s || keys[' '] ? 1 : 0);
      var gp = gamepad();
      if (gp) {
        if (gp.steer) { steer = gp.steer; analog = true; } thr = Math.max(thr, gp.thr); brk = Math.max(brk, gp.brk);
        if (gp.up && !padPrev.up) shiftReq = 1; if (gp.dn && !padPrev.dn) shiftReq = -1;
        if (gp.cam && !padPrev.cam) s.cam = s.cam === 'chase' ? 'cockpit' : 'chase';
        if (gp.menu && !padPrev.menu) openMenu();
        padRewind = gp.rewind;
        padPrev = gp;
      }
      if (held.up && !lastBtn.up) shiftReq = 1; if (held.dn && !lastBtn.dn) shiftReq = -1;
      lastBtn = { up: held.up, dn: held.dn };
      if (s.autoGas && !brk) thr = 1;
      return { steer: steer, thr: thr, brk: brk, shift: 0, analog: analog };
    }

    // ---- the menu (pauses)
    function openMenu() {
      if (menu) return;
      paused = true;
      Object.keys(held).forEach(function (k) { held[k] = 0; }); Object.keys(keys).forEach(function (k) { keys[k] = 0; });
      menu = h('div', { class: 'drvmenu' });
      var asking = false;
      function render() {
        var s = cfg();
        menu.innerHTML = '';
        // retiring: asked here (a game dialog would open behind this screen)
        if (asking) {
          menu.appendChild(h('div', { class: 'drvmhead' }, hot ? 'Give up the Hot Lap?' : 'Retire from the race?'));
          menu.appendChild(h('div', { class: 'gsmall' }, 'You\'ll be classified last.'));
          menu.appendChild(h('div', { class: 'drvrow' },
            h('button', { class: 'btn small go', onclick: function () { asking = false; render(); } }, 'Keep racing'),
            h('button', { class: 'btn small', onclick: function () { submit(true); close(); } }, 'Retire')));
          return;
        }
        // the buttons first, so they show without scrolling on a phone
        var done = race && race.result;
        menu.appendChild(h('div', { class: 'drvrow drvmtop' }, h('div', { class: 'drvmhead' }, (hot ? 'HOT LAP • ' : race ? 'RACE • ' : 'TEST DRIVE • ') + track.name),
          done ? null : h('button', { class: 'btn small', onclick: function () { restart(); closeMenu(); } }, 'Restart'),
          h('button', { class: 'btn small', onclick: function () {
            if (!race || race.result) { close(); return; }
            asking = true; render();
          } }, race && !done ? 'Retire' : 'Exit'),
          h('button', { class: 'btn small go', onclick: function () { closeMenu(); } }, 'Drive')));
        function tog(label, k, tip) {
          return h('button', { class: 'btn chip' + (s[k] ? ' on' : ''), title: tip || '', onclick: function () { s[k] = !s[k]; G.save(); if (k === 'auto' || k === 'autoGas') buildControls(); if (k === 'rewind') buildTop(); if (k === 'brightNight' && world) world.setBright(s[k]); render(); } }, label);
        }
        function pick(label, k, opts) {
          return h('div', { class: 'drvrow' }, h('span', { class: 'dim' }, label), opts.map(function (o) {
            return h('button', { class: 'btn chip' + (s[k] === o[0] ? ' on' : ''), onclick: function () {
              if (k === 'controls' && o[0] === 'tilt') { tiltOn(function (ok) { s.controls = ok ? 'tilt' : 'buttons'; if (!ok) UI.toast('Tilt steering isn\'t available here.'); G.save(); buildControls(); render(); }); return; }
              s[k] = o[0]; G.save(); buildControls(); render();
            } }, o[1]);
          }));
        }
        menu.appendChild(h('div', { class: 'drvrow' }, h('span', { class: 'dim' }, 'Assists'),
          tog('Steering help', 'steerHelp', 'Less steering lock as speed grows, and help catching a slide'), tog('ABS', 'abs'), tog('Traction control', 'tc'), tog('Automatic gears', 'auto'),
          tog('Rewind (hold ◀◀)', 'rewind', 'Wind back up to 30 seconds; a lap you rewind in doesn\'t count as your best')));
        menu.appendChild(pick('Racing line', 'line', [['full', 'Full'], ['brake', 'Braking & turns'], ['off', 'Off']]));
        menu.appendChild(h('div', { class: 'drvrow' }, h('span', { class: 'dim' }, 'Show'),
          tog(hot ? 'Ghost (the target lap)' : 'Ghost (the ideal lap)', 'ghost'), hot ? null : tog('Gap to the ideal lap', 'best'), tog('Engine sound', 'sound')));
        menu.appendChild(h('div', { class: 'drvrow' }, pick('Steering', 'controls', [['buttons', 'Buttons'], ['slide', 'Slide'], ['tilt', 'Tilt']]),
          s.controls === 'tilt' ? tog('Flip tilt', 'tiltFlip', 'If tilting steers the wrong way') : null));
        menu.appendChild(h('div', { class: 'drvrow' }, h('span', { class: 'dim' }, 'Pedals'), tog('Auto-gas (brake to slow)', 'autoGas'),
          tog('Press harder lower on the pedal', 'pedalPress', 'Gas and brake: the top of the pedal is light, the bottom full')));
        var camRow = pick('Camera', 'cam', [['chase', 'Chase'], ['cockpit', 'Cockpit']]);
        // at night: a brighter night, for a bright room or a dimmed screen
        if (world) camRow.appendChild(tog('Brighter night', 'brightNight', 'Lighter sky and lights, for a bright room or a dimmed screen'));
        menu.appendChild(camRow);
        menu.appendChild(h('div', { class: 'gsmall dim' }, 'Keys: arrows or WASD, Q / E to shift, R rewind, C camera, Esc menu. Game controllers work too.'));
      }
      render();
      root.appendChild(menu);
      soundSet(false);
    }
    function closeMenu() { if (!menu) return; menu.remove(); menu = null; paused = false; last = performance.now(); soundSet(cfg().sound); }

    // ---- sound: the game's engine sound following your revs
    var voice = null;
    function soundSet(on) {
      if (!on) { if (voice) { try { A.stopAll(); } catch (e) { /* none */ } voice = null; if (DR.Music) DR.Music.duck(false); } return; }
      if (voice || !A || !A.engine || !G.state.settings.sound) return;
      try {
        A.init(); A.resume();
        var go = function () { if (voice || !alive || paused || !cfg().sound) return; try { voice = A.engine(S.eng, 0.5, A.buildOf(S)); } catch (e) { voice = null; } if (DR.Music) DR.Music.duck(true); };
        if (A.banksReady && !A.banksReady([S.eng])) A.whenBanks([S.eng], go); else go();
      } catch (e) { voice = null; }
    }
    soundSet(set.sound);

    // ---- the race: the other cars, positions, the finish
    function progOf(r, t) { return (t.lap - 1) * geo.len + (r.st.sAlong || 0) + (t.lap === 0 ? 0 : 0); }
    function raceCars() {
      var list = [{ run: run, ap: null, prog: progOf(run, tm), ai: false, you: true }];
      others.forEach(function (o) { if (!o.run.st.pitPh) list.push({ run: o.run, ap: o.ap, gh: o.gh, prog: progOf(o.run, o.tm), ai: true, o: o }); });
      return list;
    }
    // A rival's planned mistakes (team.js: the laps it loses time on, and
    // how much, 0.8-3.5 s, as in a race your hired driver runs): on that
    // lap, into a corner, it locks up or runs wide and goes at half pace.
    // The time it loses is measured (its speed against its clean lap's
    // there), and it picks up again when that, plus what getting back up
    // to speed will cost, makes the planned time (MK_KR: measured, Dec 2:
    // a mistake costs about its planned time, by car and track).
    var MK_PACE = 0.5, MK_KR = 1.15;
    // its acceleration getting back up to speed (m/s2), from its power at
    // the race pace it runs (D.scaleCar: pk) and its drag
    function mkAccel(o, v, vr) {
      var P = o.P, vm = Math.max(8, (v + vr) / 2), F = (P.S.peakHp || 200) * 745.7 * 0.8 * (P.pk || 1) / vm - 0.5 * DR.RHO * (P.cda || 0.7) * vm * vm;
      return clamp(F / P.m, 1, 8);
    }
    function mistakeFor(o, lapI) {
      var m = (o.e.mk || []).filter(function (x) { return x[0] === lapI; })[0];
      // at: how far into the lap (m from the line: a0, where it crossed)
      return m ? { t: m[1], at: geo.len * (0.1 + Math.random() * 0.65), a0: o.run.st.sAlong || 0 } : null;
    }
    function stepMistake(o) {
      var a = o.mkNext ? ((o.run.st.sAlong || 0) - o.mkNext.a0 + geo.len) % geo.len : 0;
      if (o.mkNext && !o.mk && o.finT == null && !o.run.st.pitPh && a >= o.mkNext.at) {
        // where it brakes for a corner (or 400 m on, whatever comes)
        var pr = o.ap.prof, li = o.ap.li, nP = pr ? pr.length : 0, ah = nP ? Math.round(30 * nP / geo.len) : 0;
        if (!nP || li == null || pr[(li + ah) % nP] < pr[li] * 0.85 || a >= o.mkNext.at + 400) { o.mk = { t: o.mkNext.t, lost: 0, T: 0 }; o.mkNext = null; }
      }
      if (!o.mk) return;
      var st = o.run.st, p2 = o.ap.prof, l2 = o.ap.li;
      if (st.pitPh || o.finT != null || !p2 || l2 == null) { o.mk = null; return; }
      var v = Math.hypot(st.vx, st.vy), vr = p2[l2] * (o.lapPace || o.paceK || 1);
      o.mk.lost += D.DT * Math.max(0, 1 - v / vr); o.mk.T += D.DT;
      var rec = v < vr ? MK_KR * (vr - v) * (vr - v) / (2 * mkAccel(o, v, vr) * vr) : 0;
      if (o.mk.lost + rec >= o.mk.t || o.mk.T > 15) o.mk = null;
    }
    function stepOthers() {
      others.forEach(function (o) {
        stepMistake(o);
        // its pace this lap; a cool-down lap after the flag
        o.ap.pace = o.finT != null ? 0.85 : (o.lapPace || o.paceK || 1) * (o.mk ? MK_PACE : 1);
        // an endurance race: its stop on its planned lap, then its second driver
        if (endur && o.e.stop && !o.pitted && !o.run.st.pitPh && o.finT == null && inPitZone(o.run, o.cross.length - 1, o.e.stop)) D.pitStart(o.run, o.fi, boxTime(o.e.stopT || 40));
        if (o.run.st.pitPh) {
          if (D.pitStep(o.run, D.DT)) { o.pitted = true; o.paceK = o.e.base && o.e.base2 ? o.e.base / o.e.base2 : 1; o.ap.li = null; }
        } else {
          if (simT > 10) D.recover(o.run, o.gh, o.ap, D.DT);      // (not in the scrum off the line)
          var ip = D.autopilot(o.run, o.gh, o.ap);
          D.step(o.run, ip, AIAS, D.DT);
        }
        D.timerStep(o.tm, o.run, simT);
        if (o.tm.lap > o.cross.length) {
          o.cross.push(simT);
          // each lap a little different (the driver's consistency), and
          // the mistake it makes on this lap, if it makes one
          o.lapPace = (o.paceK || 1) * (1 + (Math.random() - 0.5) * 0.012);
          o.mkNext = mistakeFor(o, o.cross.length - 1);
          if (o.cross.length > LAPS && o.finT == null) o.finT = simT;
        }
      });
      D.collide([run].concat(others.map(function (o) { return o.run; })));
    }
    // the running order: finished cars by their time, then by distance
    function order() {
      var rows = [{ you: true, fin: youFin, prog: progOf(run, tm), name: 'You', i: youIdx, cross: youCross }];
      others.forEach(function (o) { rows.push({ you: false, fin: o.finT, prog: progOf(o.run, o.tm), name: o.name, i: o.fi, cross: o.cross, o: o }); });
      rows.sort(function (a, b) { if (a.fin != null && b.fin != null) return a.fin - b.fin; if (a.fin != null) return -1; if (b.fin != null) return 1; return b.prog - a.prog; });
      return rows;
    }
    // your flag: the rest finish their race (quickly, off screen), then the results
    function finishRace() {
      phase = 'done';
      for (var t = 0; t < 240 * 200 && others.some(function (o) { return o.finT == null; }); t++) { simT += D.DT; D.traffic(raceCars(), geo.half, D.DT); stepOthers(); }
      results = hot ? hotOrder() : order();
      // the result is saved now (a reload on the results screen keeps it);
      // it pays out once you leave (team.js skips the live race)
      submit(false);
      showResults();
    }
    function lapTimes(cross) { var out = []; for (var q = 1; q < cross.length; q++) out.push(cross[q] - cross[q - 1]); return out; }
    // a Hot Lap's places: your lap among the regulars' (their clean laps)
    function hotOrder() {
      var rows = [{ you: true, fin: youFin, name: 'You', i: youIdx, cross: [0, youFin], car: inst.carId }];
      race.field.forEach(function (e, fi) { if (fi !== youIdx) rows.push({ you: false, fin: e.cum[0], name: e.name, i: fi, cross: [0, e.cum[0]], car: e.car }); });
      rows.sort(function (a, b) { return a.fin - b.fin; });
      return rows;
    }
    function showResults() {
      var rows = results, lead = rows[0].fin;
      var box = h('div', { class: 'drvmenu drvres' });
      var pos = rows.findIndex(function (r) { return r.you; }) + 1;
      if (hot) box.appendChild(h('div', { class: 'drvmhead' }, (pos === 1 ? 'YOU BEAT THE TARGET! ' : 'P' + pos + ' • ') + 'HOT LAP • ' + track.name));
      else box.appendChild(h('div', { class: 'drvmhead' }, (pos === 1 ? 'YOU WON! ' : 'P' + pos + ' • ') + track.name));
      if (hot && hotT) box.appendChild(h('div', { class: 'gsmall ' + (youFin < hotT.t ? 'good' : 'dim') }, 'Your lap ' + fmt(youFin) + ' • the target ' + fmt(hotT.t) + ' (' + hotT.name + '): ' + (youFin < hotT.t ? (hotT.t - youFin).toFixed(2) + ' s under' : (youFin - hotT.t).toFixed(2) + ' s over')));
      box.appendChild(h('table', { class: 'trktab' }, rows.map(function (r, i) {
        var best = Math.min.apply(null, lapTimes(r.cross).concat([1e9]));
        return h('tr', { class: r.you ? 'me' : '' }, h('td', { class: 'acc' }, 'P' + (i + 1)), h('td', {}, r.name),
          h('td', { class: 'dim' }, r.you ? DR.CARS[inst.carId].name : DR.CARS[r.o ? r.o.e.car : r.car].name),
          h('td', { class: 'num' }, r.fin == null ? '—' : i === 0 ? fmt(r.fin) : '+' + (r.fin - lead).toFixed(2)),
          hot ? null : h('td', { class: 'num dim' }, best < 1e9 ? fmt(best) : ''));
      })));
      if (rent.on) box.appendChild(h('div', { class: 'gsmall ' + (rent.hits ? 'bad' : 'good') }, rent.hits ? 'Rental bent ' + rent.hits + (rent.hits > 1 ? ' times' : ' time') + ': −' + DR.money(rent.hits * rent.each) + ', charged with the race' : 'The rental comes back without a scratch'));
      box.appendChild(h('div', { class: 'drvrow end' }, h('button', { class: 'btn small go', onclick: function () { submit(false); close(); } }, 'Continue')));
      root.appendChild(box);
      soundSet(false);
    }
    // the result back to the race (team.js pays it out and moves the career on)
    function submit(retired) {
      if (!race || race.done || race.result) return;
      if (race.rent) race.rent.dmg = rent.hits;          // a rental: bent by your hard hits (cspec.js bills them)
      if (retired) { DR.Team.selfResult(race, null); return; }
      var out = results.map(function (r) { var lt = lapTimes(r.cross); return { i: r.i, cum: r.cross.slice(1).map(function (t) { return +(t).toFixed(3); }), best: lt.length ? +Math.min.apply(null, lt).toFixed(3) : undefined }; });
      DR.Team.selfResult(race, out);
    }

    // ---- the frame
    var alive = true, last = performance.now(), raf = 0;
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      var dt = Math.min(0.1, (now - last) / 1000); last = now;
      var s = cfg();
      lines.full.visible = s.line === 'full'; lines.brake.visible = s.line === 'brake';
      if (s.line !== 'off') {
        var lst = run.st, lv = Math.hypot(lst.vx, lst.vy), lli = geo.toLine[lst.idx];
        var lm = s.line === 'full' ? lines.full : lines.brake;
        recolorLine(lm, track, lap, lli, lv, DR.brakeLimit(lap.H, lv) * (s.abs ? 0.95 : 0.85));
        hideNear(lm, track, lli, P.len / 2 + 0.5);
      }
      var wantRew = s.rewind && !paused && (!race || phase === 'race') && youDriving() && !run.st.pitPh && !(en && en.skip) && (held.rewind || keys.r || padRewind);
      if (wantRew && hist.length) {
        // winding back at twice real time
        var k = Math.max(1, Math.round(dt * 60)), sn = null;
        while (k-- > 0 && hist.length) sn = hist.pop();
        if (sn) restore(sn);
        acc = 0; rewinding = true;
        hMsg.textContent = '◀◀ REWIND ' + (hist.length / 30).toFixed(1) + ' s'; hMsg.className = 'drvmsg show'; msgT = 0.3;
      } else if (!paused) {
        if (rewinding) { rewinding = false; last = now; }
        var inp = inputs(), as = { steer: s.steerHelp, abs: s.abs, tc: s.tc, auto: s.auto };
        if (race && phase === 'grid') {
          // the start lights: everyone waits on the grid
          count -= dt * (D.debugSpeed || 1);
          if (count <= 0) { phase = 'race'; simT = 0; flash('GO!', 'good'); }
          acc = 0;
        } else if (race && phase === 'done') acc = 0;
        else acc += dt * (D.debugSpeed || 1) * (en && !youDriving() ? (en.skip ? 600 : en.ff) : 1);
        if (race && phase === 'race') D.traffic(raceCars(), geo.half, Math.min(0.25, dt * (D.debugSpeed || 1)));
        var budget = 240 * 40, nStep = 0;                   // (a skip: at most ~40 s of race a frame)
        while (acc >= D.DT) {
          if (++nStep > budget) { acc = 0; break; }
          inp.shift = shiftReq; shiftReq = 0;
          if (run.st.pitPh) yourPitStep();
          else if (youDriving()) D.step(run, inp, as, D.DT);
          else { if (run.nos) run.nos.armed = false; D.step(run, D.autopilot(run, en.co[en.stint - 1].gh, en.ap), AIAS, D.DT); }
          simT += D.DT; acc -= D.DT;
          if (en && race && phase === 'race' && !youDriving() && (nStep & 3) === 0 && (en.skip || en.ff > 1)) D.traffic(raceCars(), geo.half, D.DT * 4);
          if (en && phase === 'race') yourStopCheck();
          var L = D.timerStep(tm, run, simT);
          if (tm.lap !== nosLapSeen) { if (L) L.nos = !!run.st.nosLap; run.st.nosLap = false; nosLapSeen = tm.lap; }
          if (run.nos && youDriving() && !nosWasEmpty && run.st.nosLb <= 0) { nosWasEmpty = true; flash('The nitrous bottle\'s empty', ''); }
          if (race) {
            if (tm.lap > youCross.length) youCross.push(simT);
            stepOthers();
            // a Hot Lap: the first lap that counts ends it (off the track or
            // rewound: it doesn't count, and the next lap is a flying lap too)
            if (hot) {
              if (L && phase === 'race') {
                if (L.valid && !L.rewound) { youFin = L.t; finishRace(); break; }
                flash('Lap ' + fmt(L.t) + ' doesn\'t count: ' + (L.valid ? 'rewound' : 'off the track') + '. This lap counts', 'bad'); L = null;
              }
            } else if (youCross.length > LAPS && phase === 'race') { youFin = simT; finishRace(); break; }
          }
          if (L) onLapDone(L);
          inp.shift = 0;
          histAcc += D.DT;
          if (histAcc >= 1 / 30) { histAcc -= 1 / 30; if (youDriving() && !run.st.pitPh) { hist.push(snap()); if (hist.length > REW_N) hist.shift(); } }
        }
        if (voice && s.sound) { try { A.update(voice, run.st.rpm, Math.max(0.05, run.st.thr), run.st.boost || 0, Math.min(1, run.st.spinD), S.fiType); } catch (e) { /* sound off */ } }
        else if (s.sound && !voice) soundSet(true);
        else if (!s.sound && voice) soundSet(false);
      }
      place(dt);
      hudUpdate(dt);
      renderer.render(scene, cam);
      drawDash();
    }
    // the car, its wheels, the ghost and the camera
    // the bump sound: a low thud, with a clack on a hard hit
    var fx3 = { prev: 0, pk: 0, shake: 0 };
    function thud(b) {
      if (!A || !A.burst || !A.ctx) return;
      try { A.burst(0.18, 90 + 70 * b, 0.8, 0.3 + 0.7 * b, 'lowpass'); if (b > 0.3) A.burst(0.06, 700 + 300 * b, 1.5, 0.25 * b, 'bandpass'); } catch (e) { /* no sound */ }
    }
    function place(dt) {
      var st = run.st, s = cfg();
      car.grp.position.set(st.x, 0, -st.y);
      car.grp.rotation.set(0, st.psi, 0);
      // a little roll and pitch from the g's
      car.grp.rotation.z = clamp(-st.ax / 9.81 * 0.02, -0.04, 0.04);
      car.grp.rotation.x = clamp(st.ay / 9.81 * 0.025, -0.05, 0.05);
      car.wheels.forEach(function (w) {
        if (w.front) w.piv.rotation.y = st.delta || 0;
        w.spin.rotation.z -= st.vx / w.r * dt;
      });
      others.forEach(function (o) {
        var os = o.run.st, g2 = o.mesh.grp;
        g2.position.set(os.x, 0, -os.y); g2.rotation.set(0, os.psi, 0);
        g2.rotation.z = clamp(-os.ax / 9.81 * 0.02, -0.04, 0.04); g2.rotation.x = clamp(os.ay / 9.81 * 0.025, -0.05, 0.05);
        o.mesh.wheels.forEach(function (w) { if (w.front) w.piv.rotation.y = os.delta || 0; w.spin.rotation.z -= os.vx / w.r * dt; });
      });
      // the night: headlights on the road, lamps glowing (brakes brighten the tails)
      if (world) world.update(dt, [st.brk || 0].concat(others.map(function (o) { return o.run.st.brk || 0; })), s.cam === 'cockpit');
      // the ghost: the sim's lap, timed from your lap's start (practice; a
      // Hot Lap: at the target's pace)
      var showG = (!race || (hot && hotT && youFin == null)) && s.ghost && tm.t0 != null;
      ghost.grp.visible = showG;
      if (showG) {
        var g = D.ghostAt(gh, (simT - tm.t0) * (hot ? lap.time / hotT.t : 1));
        ghost.grp.position.set(g.x, 0.01, -g.y); ghost.grp.rotation.set(0, g.psi, 0);
      }
      // a bump: a thud scaled to how hard it was, and a small shake on a big one
      var bmp = rewinding || paused ? 0 : st.bump || 0;
      if (rent.on && phase === 'race') {
        if (bmp >= RENT_HARD && !rent.inHit) { rent.hits++; rent.inHit = true; flash('Rental bent: −' + DR.money(rent.each), 'bad'); }
        if (bmp < 0.1) { rent.calm += dt; if (rent.calm > 0.4) rent.inHit = false; } else rent.calm = 0;
      }
      if (rent.undone && !rewinding) { rent.undone = false; flash('Rewound: rental damage undone', 'good'); }
      st.bump = 0;
      if (bmp > 0.04 && (fx3.prev < 0.02 || bmp > fx3.pk * 1.6)) { fx3.pk = bmp; if (s.sound && G.state.settings.sound) thud(bmp); }
      fx3.prev = bmp; fx3.pk *= Math.exp(-dt * 3);
      if (bmp > 0.25) fx3.shake = Math.max(fx3.shake, bmp);
      fx3.shake *= Math.exp(-dt * 9);
      var shA = fx3.shake > 0.01 ? 0.22 * fx3.shake : 0, shX = (Math.random() - 0.5) * shA, shY = (Math.random() - 0.5) * shA, shZ = (Math.random() - 0.5) * shA;
      // cameras
      var fx = Math.cos(st.psi), fy = Math.sin(st.psi);
      if (s.cam === 'cockpit') {
        var eye = 1.05, back = -0.25;
        cam.fov = 64;
        cam.position.set(st.x + fx * back - fy * 0.0 + shX * 0.5, eye + shY * 0.5, -(st.y + fy * back) + shZ * 0.5);
        var look = { x: st.x + fx * 20, y: st.y + fy * 20 };
        cam.lookAt(look.x, eye - 0.35, -look.y);
        camState = null;
      } else {
        cam.fov = 60;
        // the chase camera trails behind the car's direction of travel
        var heading = st.psi;
        if (!camState) camState = { h: heading, x: st.x - fx * 7, y: st.y - fy * 7 };
        var dh = heading - camState.h; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI;
        camState.h += dh * Math.min(1, dt * 4.5);
        var cx = st.x - Math.cos(camState.h) * 7.6, cy = st.y - Math.sin(camState.h) * 7.6;
        camState.x += (cx - camState.x) * Math.min(1, dt * 10); camState.y += (cy - camState.y) * Math.min(1, dt * 10);
        cam.position.set(camState.x + shX, 2.6 + shY, -camState.y + shZ);
        cam.lookAt(st.x + fx * 8, 0.75, -(st.y + fy * 8));
      }
      cam.updateProjectionMatrix();
      car.grp.visible = s.cam !== 'cockpit';
    }
    // the dash (cockpit view) at the game's pixel size
    function drawDash() {
      var c = dash.getContext('2d'), s = cfg(), st = run.st;
      c.clearRect(0, 0, IW, IH);
      if (s.cam !== 'cockpit') return;
      var Wd = IW, Hd = IH;
      // A-pillars and the roof line
      c.fillStyle = '#121216';
      c.beginPath(); c.moveTo(0, 0); c.lineTo(Wd * 0.1, 0); c.lineTo(0, Hd * 0.55); c.fill();
      c.beginPath(); c.moveTo(Wd, 0); c.lineTo(Wd * 0.9, 0); c.lineTo(Wd, Hd * 0.55); c.fill();
      c.fillRect(0, 0, Wd, 10);
      // the dash panel
      var top = Hd * 0.74;
      c.fillStyle = '#1b1c21'; c.beginPath(); c.moveTo(0, top + 10); c.quadraticCurveTo(Wd / 2, top - 12, Wd, top + 10); c.lineTo(Wd, Hd); c.lineTo(0, Hd); c.fill();
      c.fillStyle = '#26272e'; c.fillRect(0, top + 22, Wd, 2);
      // the gauges: revs as a bar, speed and gear as digits
      var gx = Wd / 2 - 46, gy = top + 4;
      c.fillStyle = '#0b0c10'; c.fillRect(gx, gy, 92, 30);
      var rr = clamp((st.rpm - (S.idle || 900)) / (S.red - (S.idle || 900)), 0, 1);
      for (var i = 0; i < 20; i++) { c.fillStyle = i / 20 < rr ? (i > 16 ? '#ff4040' : i > 13 ? '#ffd040' : '#58e070') : '#22242a'; c.fillRect(gx + 4 + i * 4.2, gy + 3, 3, 6); }
      c.fillStyle = '#e8f4ff'; c.font = '16px VT323, monospace'; c.textBaseline = 'top';
      c.fillText(String(spd(Math.hypot(st.vx, st.vy))), gx + 6, gy + 12);
      c.fillStyle = '#ffd040'; c.fillText(st.gear < 0 ? 'R' : String(st.gear + 1), gx + 72, gy + 12);
      // the steering wheel turns with the steering
      var wx = Wd * 0.3, wy = Hd + 6, wr = 40, ang = -(st.steer || 0) * 1.6;
      c.save(); c.translate(wx, wy); c.rotate(ang);
      c.strokeStyle = '#2a2b30'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, wr, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#3a3c44'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, wr - 1, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      c.fillStyle = '#2a2b30'; c.fillRect(-wr, -4, wr * 2, 8); c.fillStyle = '#d23a32'; c.fillRect(-2, -wr - 3, 4, 6);
      c.restore();
    }
    // the readouts
    function hudUpdate(dt) {
      var st = run.st, s = cfg(), lt = tm.t0 != null ? simT - tm.t0 : null, rows;
      if (en) {
        var co = !youDriving() && phase !== 'done';
        hCo.style.display = co ? 'flex' : 'none'; root.classList.toggle('drvcoon', co);
        if (co && hCo.firstChild) hCo.firstChild.textContent = en.who[en.stint - 1] + (en.skip ? ' is driving: skipping ahead…' : ' is driving');
        hPit.style.display = st.pitPh ? 'block' : 'none';
        if (st.pitPh) {
          hPit.innerHTML = '';
          hPit.appendChild(h('div', { class: 'drvmhead' }, st.pitPh === 1 ? 'PIT LANE • 60 km/h' : st.pitPh === 2 ? 'PIT STOP' : 'PIT EXIT'));
          hPit.appendChild(h('div', {}, 'Driver change: ' + en.who[1] + (en.who[1] === 'You' ? ' take over' : ' takes over')));
          hPit.appendChild(h('div', {}, 'Fuel: ' + en.gal.toFixed(1) + ' gal • ' + (en.newT ? 'new tires' : 'tires stay on')));
          if (st.pitPh === 2) {
            hPit.appendChild(h('div', { class: 'acc' }, st.pitLeft.toFixed(1) + ' s'));
            var bar = h('div', { class: 'drvpitbar' }, h('i')); bar.firstChild.style.width = Math.round(100 * (1 - st.pitLeft / Math.max(0.1, st.pitStopT))) + '%'; hPit.appendChild(bar);
          }
        }
      }
      if (hot) {
        // a Hot Lap: the lap clock, the target, the gap to it (below)
        hPos.style.display = 'none'; hLights.style.display = 'none';
        hLap.textContent = phase === 'done' ? 'HOT LAP' : tm.t0 == null ? 'TO THE LINE' : 'HOT LAP';
        hTime.textContent = fmt(youFin != null ? youFin : lt);
        hTime.classList.toggle('bad', youFin == null && tm.t0 != null && (!tm.valid || !!tm.rewound));
        rows = [['TARGET', hotT ? fmt(hotT.t) : '-:--.--']];
        if (hotT) rows.push(['', hotT.name.split(' ')[0]]);
      } else if (race) {
        var ord = order(), myPos = ord.findIndex(function (r) { return r.you; }) + 1;
        hPos.innerHTML = ''; hPos.appendChild(h('b', {}, 'P' + myPos)); hPos.appendChild(document.createTextNode('/' + ord.length));
        hLap.textContent = phase === 'grid' ? 'GRID' : 'LAP ' + Math.min(LAPS, Math.max(1, tm.lap)) + '/' + LAPS;
        hTime.textContent = fmt(phase === 'grid' ? 0 : youFin || simT);
        hTime.classList.remove('bad');
        var lts = lapTimes(youCross);
        rows = [['LAST', lts.length ? fmt(lts[lts.length - 1]) : '-:--.--'], ['BEST', lts.length ? fmt(Math.min.apply(null, lts)) : '-:--.--']];
        // the cars just ahead and behind
        var me = ord[myPos - 1];
        if (myPos > 1) rows.push(['AHEAD', ord[myPos - 2].name.split(' ')[0]]);
        if (myPos < ord.length) rows.push(['BEHIND', ord[myPos].name.split(' ')[0]]);
        // start lights: red one by one, then out for GO
        if (phase === 'grid') { var on = Math.min(3, Math.max(0, Math.floor(4 - count))); hLights.innerHTML = ''; for (var li2 = 0; li2 < 3; li2++) hLights.appendChild(h('i', { class: li2 < on ? 'on' : '' })); hLights.style.display = ''; }
        else hLights.style.display = 'none';
      } else {
      hLap.textContent = tm.t0 == null ? 'OUT LAP' : 'LAP ' + tm.lap;
      hTime.textContent = fmt(lt);
      hTime.classList.toggle('bad', tm.t0 != null && !tm.valid);
      rows = [['LAST', tm.last ? fmt(tm.last.t) + (tm.last.valid ? '' : '*') + (tm.last.nos ? ' N2O' : '') : '-:--.--'], ['BEST', best ? fmt(best.t) + (best.nos ? ' N2O' : '') : '-:--.--']];
      if (s.best) rows.push(['IDEAL', fmt(lap.time)]);
      }
      hRows.innerHTML = '';
      rows.forEach(function (r) { hRows.appendChild(h('div', {}, h('span', { class: 'k' }, r[0]), h('span', {}, r[1]))); });
      // live gap to the ideal lap (the sim's) at this point of the track (a
      // Hot Lap: to the target, the ideal lap's shape at its pace)
      if (((!race && s.best) || (hot && hotT && youFin == null)) && lt != null && lt > 1) {
        var li = geo.toLine[st.idx], d = lt - gh.T[li] * (hot ? hotT.t / lap.time : 1);
        hDelta.textContent = fmtD(d); hDelta.className = 'drvdelta ' + (d <= 0 ? 'good' : 'bad');
      } else hDelta.textContent = '';
      var v = Math.hypot(st.vx, st.vy);
      hSpd.innerHTML = ''; hSpd.appendChild(h('b', {}, String(spd(v)))); hSpd.appendChild(document.createTextNode(kmh() ? ' km/h' : ' mph'));
      hGear.textContent = st.gear < 0 ? 'R' : String(st.gear + 1);
      hRpm.firstChild.style.width = Math.round(clamp((st.rpm - (S.idle || 900)) / (S.red - (S.idle || 900)), 0, 1) * 100) + '%';
      hRpm.classList.toggle('red', st.rpm > S.red - 300);
      var aids = [];
      if (st.tcCut > 0.05) aids.push('TC'); if (st.esc > 0.05) aids.push('STAB');
      if (st.lockF || st.lockR) aids.push('LOCK'); if (st.spinD > 0.1) aids.push('SPIN');
      if (st.surfF === 2 || st.surfR === 2) aids.push('GRASS');
      hAid.textContent = aids.join(' ');
      // nitrous: the bottle left; the light on when armed, bright spraying
      if (run.nos && youDriving()) { hNos.textContent = 'N2O ' + Math.round(100 * st.nosLb / run.nos.cap) + '%'; hNos.className = 'drvnos' + (st.nosOn ? ' on' : run.nos.armed ? ' armed' : ''); }
      else hNos.textContent = '';
      hud.classList.toggle('cockpit', s.cam === 'cockpit');
      if (msgT > 0) { msgT -= dt; if (msgT <= 0) hMsg.className = 'drvmsg'; }
    }
    function onVis() { if (document.hidden && !menu) openMenu(); }
    document.addEventListener('visibilitychange', onVis);
    function close() {
      alive = false; cancelAnimationFrame(raf);
      if (race) D.liveRace = null;
      soundSet(false);
      window.removeEventListener('resize', resize); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey);
      window.removeEventListener('devicemotion', onTilt); document.removeEventListener('visibilitychange', onVis);
      scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      renderer.dispose();
      try { renderer.forceContextLoss(); } catch (e) { /* fine */ }
      root.remove();
      // a race you drove pays out now (team.js)
      if (race && DR.Team && DR.Team.report) DR.Team.report();
      UI.refresh();
    }
    D.close = close;
    D.debug3d = { lines: lines, scene: scene, cam: cam, car: car, renderer: renderer, THREE: THREE, carMesh: function (i, hex) { return carMesh(i, D.carParams(i, G.spec(i)), hex, false); } };
    D.debug = { en: function () { return en; }, rent: function () { return rent; }, others: function () { return others; }, phase: function () { return phase; }, results: function () { return results; }, run: function () { return run; }, tm: function () { return tm; }, held: held, keys: keys, openMenu: openMenu, closeMenu: closeMenu, cfg: cfg };
    raf = requestAnimationFrame(frame);
  }
})();
