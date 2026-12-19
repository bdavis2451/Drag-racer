// ===========================================================================
// DRIVE 3D CANYON - Canyon Run as a mountain road (owner, Dec 16:
// docs/features/canyon-rework.md). The mountain is on the inside of the
// lap, your left, all the way round: solid rock, a cliff 18-45 m tall with
// ledges and bands of rock, its top running back up the mountain so there's
// nothing to see over or behind. The drop is on your right: past the guard
// rail the ground falls away to a valley 60 m below, pines down the slope.
// One tunnel, through a rocky spur on the right-hander at 0.9 km, lit by
// orange sodium lamps. The road, its walls and the physics are as they
// were: the rock and the rail stand where the walls already are.
// Built by drive3dworld.js (D.world) for the canyon, with its builders.
// ===========================================================================
(function () {
  var DR = globalThis.DR, D = DR.Drive;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  // the valley floor (m, below the road), the tunnel (m along the lap), its
  // height at the crown and where the arch springs from the walls
  D.CANYON = { valley: -60, tunnel: [900, 1170], crown: 6.6, spring: 4.4, spur: 34 };

  // k: the world's builders and the track (drive3dworld.js)
  D.canyonWorld = function (k) {
    var geo = k.geo, n = geo.n, X = geo.X, Y = geo.Y, W = k.W, C = k.C, pile = k.pile, unlit = k.unlit, r = rng(4711), i, c, q;
    var CN = D.CANYON, VAL = CN.valley, half = geo.half;
    // which side is the mountain: the inside of the lap (the loop's turning side)
    var area = 0; for (i = 0; i < n; i++) { var j0 = (i + 1) % n; area += X[i] * Y[j0] - X[j0] * Y[i]; }
    var HS = area > 0 ? 1 : -1, VS = -HS;
    function wallOf(q2, side) { return side > 0 ? geo.wallL[q2] : geo.wallR[q2]; }
    function P(q2, side, o, y) { return W(X[q2] + geo.nx[q2] * side * o, Y[q2] + geo.ny[q2] * side * o, y); }
    function inTunnel(q2) { var s = geo.s[q2]; return s >= CN.tunnel[0] && s <= CN.tunnel[1]; }
    // smooth wobble along the lap (0..1), from a few sines
    function wob(q2, seed) { var t = q2 / n * Math.PI * 2; return 0.5 + 0.22 * Math.sin(t * 3 + seed) + 0.17 * Math.sin(t * 7 + seed * 2.3) + 0.11 * Math.sin(t * 17 + seed * 4.1); }
    // the columns: every other point of the track (~6 m)
    var cols = []; for (i = 0; i < n; i += 2) cols.push(i);
    // how far back from the road the ground can reach on a side before it
    // comes near another part of the track (then it stops, 6 m short)
    function reach(q2, side, max) {
      var w = wallOf(q2, side), d;
      for (d = w + 8; d <= w + max; d += 4) { var p = k.pt(q2, side * d); if (!k.clear(p[0], p[1], 6)) return Math.max(w + 2, d - 10); }
      return w + max;
    }
    var backH = cols.map(function (q2) { return reach(q2, HS, 130); }), backV = cols.map(function (q2) { return reach(q2, VS, 90); });
    // (smoothed: the least of the neighbours, so it never pokes out)
    function smoothMin(a) { return a.map(function (v, ci) { var m = v; for (var d2 = -2; d2 <= 2; d2++) m = Math.min(m, a[(ci + d2 + a.length) % a.length]); return m; }); }
    backH = smoothMin(backH); backV = smoothMin(backV);
    // ---- the cross-sections: [offset from the middle of the road, height]
    // on the mountain side and on the valley side
    // rough rock: a little noise per column (-0.5..0.5), smoothed over its
    // neighbours so it makes buttresses and recesses, not a saw
    function hash(q2, sd) { var v = Math.sin(q2 * 12.9898 + sd * 78.233) * 43758.5453; return v - Math.floor(v); }
    function jit(q2, sd) { return hash(q2, sd) * 0.5 + hash(q2 - 2, sd) * 0.25 + hash(q2 + 2, sd) * 0.25 - 0.5; }
    // the scree at the cliff's foot: [how far back it reaches, its height]
    function talus(q2) { q2 -= q2 % 2; return [1.5 + 0.8 * Math.abs(jit(q2, 14)), 0.45 + 0.4 * Math.abs(jit(q2, 15))]; }
    function hillProfile(ci) {
      var q2 = cols[ci], w = wallOf(q2, HS), hA = 18 + 27 * clamp(wob(q2, 1.3), 0, 1), J = function (sd) { return jit(q2, sd); };
      // (by the tunnel the cliff rises to the spur's height, so they meet)
      var sq = geo.s[q2], dT = sq < CN.tunnel[0] ? CN.tunnel[0] - sq : sq > CN.tunnel[1] ? sq - CN.tunnel[1] : 0;
      if (dT < 90) hA = Math.max(hA, CN.spur - 2 - dT * 0.12);
      // (a scree shelf at the foot, where fallen boulders lie: drive3dlandmarks.js)
      var pr = [[0, 0], talus(q2), [0.3 + 2.4 * Math.abs(J(1)), hA * 0.28 + 2 * J(2)], [0.6 + 3.2 * Math.abs(J(3)), hA * 0.52 + 2 * J(4)], [2.4 + 1.5 * J(5), hA * 0.56 + 1.5 * J(6)],
        [2.8 + 3.6 * Math.abs(J(7)), hA * 0.84 + 2 * J(8)], [4.4 + 2 * J(9), hA + 2 * J(10)], [12 + 6 * J(11), hA + 5 + 3 * J(12)], [22 + 8 * J(13), hA + 14],
        [55, hA + 30], [125, hA + 62]];
      var out = [], prev = -1;
      pr.forEach(function (p) { var o = Math.max(prev + 0.2, p[0]); prev = o; out.push([Math.min(w + o, backH[ci]), p[1]]); });
      return out;
    }
    function valleyY(o, w) { var d = o - w; return d <= 0.8 ? 0 : d <= 3 ? -2.5 * (d - 0.8) / 2.2 : d <= 10 ? -2.5 - 11.5 * (d - 3) / 7 : d <= 22 ? -14 - 18 * (d - 10) / 12 : d <= 40 ? -32 - 20 * (d - 22) / 18 : d <= 65 ? -52 - 8 * (d - 40) / 25 : VAL; }
    function valleyProfile(ci) {
      var q2 = cols[ci], w = wallOf(q2, VS), mx = backV[ci];
      return [w, w + 0.8, w + 3, w + 10, w + 22, w + 40, w + 65, w + 90].map(function (o) { var oo = Math.min(o, mx); return [oo, valleyY(oo, w)]; });
    }
    // rock in bands (layers), the top of the mountain darker
    var BAND = ['#a8927a', '#7c6c5a', '#b8a286', '#8c7a65', '#9a866f'], TOPC = ['#5f5a4c', '#686252', '#57524a'];
    function rockCol(y, ci, top) { if (top) return C(TOPC[(ci >> 2) % 3]); var b = Math.floor((y + 3 * wob(cols[ci], 2.2)) / 3.2); return C(BAND[((b % 5) + 5) % 5]); }
    var DIRT = [C('#1f2619'), C('#232b1c'), C('#1b2116')], OUTC = C('#3c372f');
    // ---- the mountain and the drop, column to column (not through the tunnel)
    for (ci = 0; ci < cols.length; ci++) {
      var cj = (ci + 1) % cols.length, a = cols[ci], b = cols[cj];
      if (inTunnel(a) && inTunnel(b)) continue;
      var ha = hillProfile(ci), hb = hillProfile(cj);
      for (q = 0; q < ha.length - 1; q++) {
        var ym = (ha[q][1] + ha[q + 1][1] + hb[q][1] + hb[q + 1][1]) / 4;
        pile.quad(P(a, HS, ha[q][0], ha[q][1]), P(b, HS, hb[q][0], hb[q][1]), P(b, HS, hb[q + 1][0], hb[q + 1][1]), P(a, HS, ha[q + 1][0], ha[q + 1][1]), rockCol(ym, ci, q >= 7));   // (q >= 7: the mountain's top, past the cliff's edge)
      }
      var va = valleyProfile(ci), vb = valleyProfile(cj);
      for (q = 0; q < va.length - 1; q++) {
        var col = q >= 2 && q <= 4 && ((ci * 7 + q * 3) % 11 === 0) ? OUTC : DIRT[(ci + q) % 3];
        pile.quad(P(a, VS, va[q][0], va[q][1]), P(b, VS, vb[q][0], vb[q][1]), P(b, VS, vb[q + 1][0], vb[q + 1][1]), P(a, VS, va[q + 1][0], va[q + 1][1]), col);
      }
    }
    // ---- the tunnel: the rock spur over the road (its outside), the bore
    // (lit by the lamps: unlit colours, brighter by each lamp) and the two
    // portals, each a rock face round the arch
    var tc = []; for (ci = 0; ci < cols.length; ci++) if (inTunnel(cols[ci])) tc.push(ci);
    function boreProfile(q2) {
      var wl = wallOf(q2, HS), wr = wallOf(q2, VS), pts = [[HS, wl, 0], [HS, wl, CN.spring]];
      for (var t = 1; t < 10; t++) { var u = t / 10, x = (1 - u) * wl - u * wr, yA = CN.spring + (CN.crown - CN.spring) * Math.sin(Math.PI * u); pts.push([HS, x, yA]); }
      pts.push([VS, wr, CN.spring], [VS, wr, 0]);
      return pts;   // [side, offset, y] (an offset < 0 on HS is over on the valley side)
    }
    function shellProfile(ci) {
      var q2 = cols[ci], h = hillProfile(ci), top = CN.spur, wr = wallOf(q2, VS);
      var J = function (sd) { return jit(q2, sd + 20); };
      var pts = [[HS, h[10][0], h[10][1]], [HS, h[9][0], h[9][1]], [HS, h[8][0], Math.max(h[8][1], top)],   // (the top of the mountain: the profile's last three points)
        [HS, 4, top + 2 + 2 * J(1)], [HS, 0, top + 3 + 2 * J(2)], [VS, 4, top + 2 + 2 * J(3)],
        [VS, wr + 6 + 2 * J(4), top - 4 + 3 * J(5)], [VS, wr + 14 + 3 * J(6), top - 12 + 3 * J(7)], [VS, wr + 24 + 3 * J(8), top - 24 + 4 * J(9)], [VS, wr + 34 + 4 * J(10), -22 + 5 * J(11)],
        [VS, wr + 55, -52], [VS, Math.min(wr + 75, backV[ci]), VAL]];
      return pts;
    }
    function TP(q2, p) { return P(q2, p[0], p[1], p[2]); }
    var LAMP = 4, SOD = '#ff9a3c';
    if (tc.length > 1) {
      for (var t2 = 0; t2 < tc.length - 1; t2++) {
        var ca = tc[t2], cb = tc[t2 + 1], qa = cols[ca], qb = cols[cb];
        var sa = shellProfile(ca), sb = shellProfile(cb);
        for (q = 0; q < sa.length - 1; q++) pile.quad(TP(qa, sa[q]), TP(qb, sb[q]), TP(qb, sb[q + 1]), TP(qa, sa[q + 1]), q >= 2 && q <= 4 ? C(TOPC[(q + ca) % 3]) : rockCol((sa[q][2] + sa[q + 1][2]) / 2, ca, false));
        var ba = boreProfile(qa), bb = boreProfile(qb), dl = Math.min(t2 % LAMP, LAMP - (t2 % LAMP)) / (LAMP / 2), lamp = 1 - 0.4 * dl;
        for (q = 0; q < ba.length - 1; q++) {
          var arch = q >= 1 && q < ba.length - 2, base = arch ? [0.46, 0.40, 0.34] : [0.56, 0.50, 0.42], kL = lamp * (arch ? 1 - 0.25 * Math.abs((q - ba.length / 2) / (ba.length / 2)) : 1);
          var colU = new (globalThis.THREE.Color)(); colU.setRGB(Math.min(1, base[0] * kL), Math.min(1, base[1] * kL * 0.82), Math.min(1, base[2] * kL * 0.62), globalThis.THREE.SRGBColorSpace);
          unlit.quad(TP(qa, ba[q]), TP(qb, bb[q]), TP(qb, bb[q + 1]), TP(qa, ba[q + 1]), colU);
        }
        // a lamp every ~24 m: a light at the crown, its pool on the road
        if (t2 % LAMP === 0) {
          var lp = k.pt(qa, 0);
          k.box(unlit, lp[0], lp[1], k.ang(qa), 1.4, 0.35, 0.2, '#ffd9a0', CN.crown - 0.35);
          k.glow('m', lp[0], lp[1], CN.crown - 0.5, SOD, 0.85);
          k.pool(lp[0], lp[1], 7, SOD, 0.42);
        }
      }
      // the portals: a rock face round the arch, up to the spur's crest;
      // below the road on the valley side the spur slopes down into the
      // valley (its skirt) instead of ending in a wall
      [[tc[0], -6], [tc[tc.length - 1], 6]].forEach(function (pe) {
        var ci2 = pe[0], q2 = cols[ci2], wl = wallOf(q2, HS), wr = wallOf(q2, VS), top = CN.spur, N = 24;
        var outer = [[HS, wl, 0], [HS, wl + 1.2, top * 0.5], [HS, wl + 4, top], [HS, 4, top + 2], [HS, 0, top + 3], [VS, 4, top + 2], [VS, wr + 6, top - 4], [VS, wr + 6, 0]];
        function resample(pts) {
          var P3 = pts.map(function (p) { return TP(q2, p); }), L = [0], tot = 0, out = [];
          for (var e = 1; e < P3.length; e++) { tot += Math.hypot(P3[e][0] - P3[e - 1][0], P3[e][1] - P3[e - 1][1], P3[e][2] - P3[e - 1][2]); L.push(tot); }
          for (var s2 = 0; s2 <= N; s2++) { var tt = s2 / N * tot, e2 = 1; while (e2 < L.length - 1 && L[e2] < tt) e2++; var f = (tt - L[e2 - 1]) / Math.max(1e-6, L[e2] - L[e2 - 1]); out.push([P3[e2 - 1][0] + (P3[e2][0] - P3[e2 - 1][0]) * f, P3[e2 - 1][1] + (P3[e2][1] - P3[e2 - 1][1]) * f, P3[e2 - 1][2] + (P3[e2][2] - P3[e2 - 1][2]) * f]); }
          return out;
        }
        var A = resample(outer), B = resample(boreProfile(q2));
        for (var s3 = 0; s3 < N; s3++) pile.quad(A[s3], A[s3 + 1], B[s3 + 1], B[s3], rockCol((A[s3][1] + A[s3 + 1][1]) / 2, ci2 + s3, false));
        // a concrete lip round the arch
        var inner = boreProfile(q2);
        for (s3 = 1; s3 < inner.length - 2; s3++) {
          var i1 = TP(q2, inner[s3]), i2 = TP(q2, inner[s3 + 1]);
          pile.quad(i1, i2, [i2[0], i2[1] + 0.6, i2[2]], [i1[0], i1[1] + 0.6, i1[2]], C('#8e8a82'));
        }
        // the skirt: the spur's valley side (from its crest down) to the
        // valley's slope a few columns on, outside the tunnel
        var cO = (ci2 + pe[1] + cols.length) % cols.length, qO = cols[cO], sh = shellProfile(ci2).slice(6), vp = valleyProfile(cO);
        var vpts = vp.map(function (p) { return [VS, p[0], p[1]]; }), m = Math.min(sh.length, vpts.length);
        sh = [[VS, wr + 6, 0]].concat(sh);
        for (s3 = 0; s3 < sh.length - 1; s3++) {
          var v1 = vpts[Math.min(s3, vpts.length - 1)], v2 = vpts[Math.min(s3 + 1, vpts.length - 1)];
          pile.quad(TP(q2, sh[s3]), TP(q2, sh[s3 + 1]), TP(qO, v2), TP(qO, v1), rockCol((sh[s3][2] + sh[s3 + 1][2]) / 2, ci2 + s3 * 3, false));
        }
      });
    }
    // ---- pines down the slope and on the valley floor
    for (var tq = 0; tq < 520; tq++) {
      ci = Math.floor(r() * cols.length); var q3 = cols[ci];
      if (inTunnel(q3)) continue;
      var w3 = wallOf(q3, VS), o3 = w3 + 4 + Math.pow(r(), 0.8) * 110;
      if (o3 > backV[ci] - 2) continue;
      var p3 = k.pt(q3, VS * o3);
      if (!k.clear(p3[0], p3[1], 3)) continue;
      var y3 = valleyY(o3, w3), hg = 6 + r() * 9, rad = 1.6 + r() * 1.5, top3 = W(p3[0], p3[1], y3 + hg), tcol = C(r() < 0.5 ? '#13261a' : '#18301f');
      for (var s4 = 0; s4 < 5; s4++) { var b1 = s4 / 5 * Math.PI * 2, b2 = (s4 + 1) / 5 * Math.PI * 2; pile.tri(W(p3[0] + Math.cos(b1) * rad, p3[1] + Math.sin(b1) * rad, y3 + 1.2), W(p3[0] + Math.cos(b2) * rad, p3[1] + Math.sin(b2) * rad, y3 + 1.2), top3, tcol); }
    }
    // ---- the valley's lights, far below
    for (tq = 0; tq < 170; tq++) { var va2 = r() * Math.PI * 2, vd = k.R * (1.1 + r() * 1.3), vx = k.cx + Math.cos(va2) * vd, vy = k.cy + Math.sin(va2) * vd; if (!k.clear(vx, vy, 60)) continue; k.glow('s', vx, vy, VAL + 0.6, r() < 0.7 ? '#ffcf7a' : '#ffffff', 0.8); }
    return { hill: HS, valley: VS, inTunnel: inTunnel, slope: valleyY, talus: talus };
  };
})();
