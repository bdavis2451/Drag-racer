// ===========================================================================
// DRIVE 3D WORLD - the four street circuits at night (drivable circuits,
// step 3): the night sky and fog, the lights, lamps with pools of light on
// the road, every car's headlights and tail lights, and each circuit's
// scenery, built by code like Pixel Raceway (drive3d.js buildTrack).
// Phone-friendly: the only real lights are the sky and the moon; lamps are
// glowing points, light pools are painted on the road, lit windows are a
// texture. The walls are where drive.js puts them (D.SIDES).
// ===========================================================================
(function () {
  var DR = globalThis.DR, D = DR.Drive;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  // each circuit's palette; lamp: the street-lamp colour (owner: orange
  // sodium on the freeway; white floodlights downtown, like a night GP)
  var TH = {
    airfield: { ground: '#2a3039', shoulder: '#353b46', road: ['#3b3e45', '#383b42'], fog: 0x0b1222, skyTop: '#03050c', skyLow: '#1a2440', glow: '#3d3038', glowAt: 0.6 },
    highway: { ground: '#15181e', shoulder: '#2f3137', road: ['#47494f', '#43454b'], fog: 0x0a0e1a, skyTop: '#03040a', skyLow: '#1c2036', glow: '#4d3524', glowAt: 2.2 },
    canyon: { ground: '#12170f', shoulder: '#463f35', road: ['#404145', '#3c3d41'], fog: 0x070a10, skyTop: '#02030a', skyLow: '#101830', glow: null },
    downtown: { ground: '#16181e', shoulder: '#3a3c42', road: ['#46484e', '#42444a'], fog: 0x0c0a1a, skyTop: '#04030c', skyLow: '#261c3c', glow: '#4d2b44', glowAt: 4.1 }
  };
  var SODIUM = '#ff9a3c', WHITE = '#fff4dc', FLOOD = '#e8f0ff';

  D.world = function (scene, geo, track, opt) {
    var THREE = globalThis.THREE, G3 = D.G3, Pile = G3.Pile, W = G3.W, C = G3.C, shade = G3.shade;
    var th = TH[track.theme] || TH.downtown, n = geo.n, X = geo.X, Y = geo.Y, half = geo.half, r = rng(97 + n), i, j, k;
    var pile = new Pile(), unlit = new Pile(), pools = new Pile(), glows = { s: [], m: [], l: [], x: [] }, tex = { p: [], u: [], c: [] };
    function at(q, off, up) { return W(X[q] + geo.nx[q] * off, Y[q] + geo.ny[q] * off, up); }
    function pt(q, off) { return [X[q] + geo.nx[q] * off, Y[q] + geo.ny[q] * off]; }
    function ang(q) { return Math.atan2(geo.ty[q], geo.tx[q]); }
    function wallAt(q, side) { return side > 0 ? geo.wallL[q] : geo.wallR[q]; }
    // a box (w along the angle a, d across, hh tall)
    function box(pl, px, py, a, w, d, hh, col, up) {
      var ca = Math.cos(a), sa = Math.sin(a), z0 = up || 0;
      function P(u, v, z) { return W(px + ca * u - sa * v, py + sa * u + ca * v, z); }
      var a1 = P(-w / 2, -d / 2, z0), b1 = P(w / 2, -d / 2, z0), c1 = P(w / 2, d / 2, z0), d1 = P(-w / 2, d / 2, z0);
      var a2 = P(-w / 2, -d / 2, z0 + hh), b2 = P(w / 2, -d / 2, z0 + hh), c2 = P(w / 2, d / 2, z0 + hh), d2 = P(-w / 2, d / 2, z0 + hh);
      pl.quad(a1, b1, b2, a2, shade(col, 0.85)); pl.quad(b1, c1, c2, b2, col); pl.quad(c1, d1, d2, c2, shade(col, 0.85)); pl.quad(d1, a1, a2, d2, col);
      pl.quad(a2, b2, c2, d2, shade(col, 1.12));
    }
    function glow(size, px, py, z, hex, k2) { var c = C(hex), m2 = k2 == null ? 1 : k2; glows[size].push(px, z, -py, c.r * m2, c.g * m2, c.b * m2); }
    // a pool of light on the ground: bright in the middle, nothing at the rim
    function pool(px, py, rad, hex, k2) {
      var c = C(hex), mid = new THREE.Color(c.r * k2, c.g * k2, c.b * k2), rim = new THREE.Color(0, 0, 0), ring = new THREE.Color(c.r * k2 * 0.45, c.g * k2 * 0.45, c.b * k2 * 0.45);
      for (var s2 = 0; s2 < 12; s2++) {
        var a1 = s2 / 12 * Math.PI * 2, a2 = (s2 + 1) / 12 * Math.PI * 2;
        var p1 = W(px + Math.cos(a1) * rad * 0.5, py + Math.sin(a1) * rad * 0.5, 0.05), p2 = W(px + Math.cos(a2) * rad * 0.5, py + Math.sin(a2) * rad * 0.5, 0.05);
        var q1 = W(px + Math.cos(a1) * rad, py + Math.sin(a1) * rad, 0.05), q2 = W(px + Math.cos(a2) * rad, py + Math.sin(a2) * rad, 0.05);
        pools.p.push.apply(pools.p, W(px, py, 0.05).concat(p1, p2)); pools.c.push(mid.r, mid.g, mid.b, ring.r, ring.g, ring.b, ring.r, ring.g, ring.b);
        pools.p.push.apply(pools.p, p1.concat(q1, q2)); pools.c.push(ring.r, ring.g, ring.b, rim.r, rim.g, rim.b, rim.r, rim.g, rim.b);
        pools.p.push.apply(pools.p, p1.concat(q2, p2)); pools.c.push(ring.r, ring.g, ring.b, rim.r, rim.g, rim.b, ring.r, ring.g, ring.b);
      }
    }
    // a building: walls with lit windows (a texture), a dark roof
    var blds = [], skyline = false;   // every building, for the sky's rooftop lights and reflections
    function building(px, py, a, w, d, hh, tint) {
      // (owner, Dec 16: no half windows, no slivers on top) whole windows
      // only: the window texture repeats every 24 m across (a window every
      // 3 m) and 28 m up (every 3.5 m), so each wall is a whole number of
      // windows wide (never wider than asked: it was placed clear of the
      // road) and the building a whole number of floors tall
      w = Math.max(3, Math.floor(w / 3) * 3); d = Math.max(3, Math.floor(d / 3) * 3); hh = Math.max(3.5, Math.round(hh / 3.5) * 3.5);
      blds.push({ x: px, y: py, w: w, d: d, h: hh, a: a, sky: skyline });
      var ca = Math.cos(a), sa = Math.sin(a), tc = C(tint || '#ffffff'), u0 = Math.floor(r() * 8) / 8;
      function P(u, v, z) { return W(px + ca * u - sa * v, py + sa * u + ca * v, z); }
      var cs = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], run2 = 0;
      for (var e = 0; e < 4; e++) {
        var c1 = cs[e], c2 = cs[(e + 1) % 4], len = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]), uA = u0 + run2 / 24, uB = u0 + (run2 + len) / 24, vT = hh / 28;
        var A1 = P(c1[0], c1[1], 0), B1 = P(c2[0], c2[1], 0), B2 = P(c2[0], c2[1], hh), A2 = P(c1[0], c1[1], hh), f = e & 1 ? 0.8 : 1;
        tex.p.push.apply(tex.p, A1.concat(B1, B2, A1, B2, A2)); tex.u.push(uA, 0, uB, 0, uB, vT, uA, 0, uB, vT, uA, vT);
        for (var q = 0; q < 6; q++) tex.c.push(tc.r * f, tc.g * f, tc.b * f);
        run2 += len;
      }
      pile.quad(P(-w / 2, -d / 2, hh), P(w / 2, -d / 2, hh), P(w / 2, d / 2, hh), P(-w / 2, d / 2, hh), C('#101218'));
    }
    // is (px, py) at least m clear of the walls of every part of the track?
    function clear(px, py, m) { var ni = D.nearest(geo, px, py); return Math.hypot(px - X[ni], py - Y[ni]) > Math.max(geo.wallL[ni], geo.wallR[ni]) + m; }
    // the longest straight (the runway, the docks avenue): its centreline span
    function straight() {
      var turn = new Float64Array(n), best = [0, 0], s0 = -1;
      for (i = 0; i < n; i++) { var a1 = ang(i), a2 = ang((i + 1) % n), d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; turn[i] = Math.abs(d); }
      for (i = 0; i < 2 * n; i++) { var ok = turn[i % n] < 0.012; if (ok && s0 < 0) s0 = i; if (!ok && s0 >= 0) { if (i - s0 > best[1] - best[0]) best = [s0, i]; s0 = -1; } }
      return { a: best[0] % n, b: best[1] % n, len: best[1] - best[0], has: function (q) { var x = ((q - best[0]) % n + n) % n; return x <= best[1] - best[0]; } };
    }

    // ---- sky: a dark dome with a glow over the city, stars, the moon
    var bounds = [1e9, -1e9, 1e9, -1e9];
    for (i = 0; i < n; i++) { bounds[0] = Math.min(bounds[0], X[i]); bounds[1] = Math.max(bounds[1], X[i]); bounds[2] = Math.min(bounds[2], Y[i]); bounds[3] = Math.max(bounds[3], Y[i]); }
    var cx = (bounds[0] + bounds[1]) / 2, cy = (bounds[2] + bounds[3]) / 2, R = Math.max(bounds[1] - bounds[0], bounds[3] - bounds[2]) / 2 + 200;
    scene.background = new THREE.Color(th.fog);
    var fog = scene.fog = new THREE.Fog(th.fog, 30, 520);
    // the sky (drive3dsky.js: the dome, stars, the moon, clouds, the far
    // ridges); the old one if it isn't there
    var T = track.theme, skyN = D.skyNight ? D.skyNight(scene, geo, th, T, { cx: cx, cy: cy, R: R }) : null, dome;
    if (skyN) dome = skyN.dome;
    else {
    var domeG = new THREE.SphereGeometry(3000, 32, 14), dp = domeG.getAttribute('position'), dc = [], top = C(th.skyTop), low = C(th.skyLow), gl = th.glow ? C(th.glow) : null;
    for (i = 0; i < dp.count; i++) {
      var vx = dp.getX(i), vy = dp.getY(i), vz = dp.getZ(i), t = clamp(vy / 3000, 0, 1), col = low.clone().lerp(top, Math.pow(t, 0.45));
      if (gl) { var da = Math.atan2(vz, vx) - th.glowAt; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; var gk = Math.max(0, 1 - Math.abs(da) / 1.3) * Math.max(0, 1 - t * 4); col.lerp(gl, gk * 0.8); }
      dc.push(col.r, col.g, col.b);
    }
    domeG.setAttribute('color', new THREE.Float32BufferAttribute(dc, 3));
    dome = new THREE.Mesh(domeG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    dome.position.set(cx, 0, -cy); dome.renderOrder = -1; scene.add(dome);
    var sp = [];
    for (i = 0; i < 700; i++) { var sa2 = r() * Math.PI * 2, el = 0.12 + Math.pow(r(), 0.7) * 1.3; sp.push(cx + Math.cos(sa2) * Math.cos(el) * 2800, Math.sin(el) * 2800, -cy + Math.sin(sa2) * Math.cos(el) * 2800); }
    var starG = new THREE.BufferGeometry(); starG.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    var stars = new THREE.Points(starG, new THREE.PointsMaterial({ color: 0xdfe6ff, size: 1.3, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85, depthWrite: false }));
    scene.add(stars);
    var moonM = new THREE.Mesh(new THREE.CircleGeometry(55, 18), new THREE.MeshBasicMaterial({ color: 0xeeeadb, fog: false }));
    moonM.position.set(cx + 1500, 1300, -cy - 1700); moonM.lookAt(cx, 0, -cy); scene.add(moonM);
    }
    var hemi = new THREE.HemisphereLight(0x7080b0, 0x16161e, 1.0), moon = new THREE.DirectionalLight(0x9aaedd, 0.6);
    moon.position.set(1500, 1300, -1700); scene.add(hemi); scene.add(moon);

    // ---- the ground, the road, the shoulders, the start
    var g0 = new Pile(), gc = C(th.ground), gc2 = shade(th.ground, 0.92), gz = T === 'canyon' && D.canyonWorld ? D.CANYON.valley : -0.02;   // (the canyon: the valley floor, far below)
    for (var gx = -6; gx < 6; gx++) for (var gy = -6; gy < 6; gy++) {
      var x0 = cx + gx * R / 3, y0 = cy + gy * R / 3, s3 = R / 3;
      g0.quad(W(x0, y0, gz), W(x0 + s3, y0, gz), W(x0 + s3, y0 + s3, gz), W(x0, y0 + s3, gz), (gx + gy) & 1 ? gc : gc2);
    }
    scene.add(g0.mesh());
    var asA = C(th.road[0]), asB = C(th.road[1]), white = C('#e6e6de'), sh = C(th.shoulder);
    // (drive3dsurface.js: worn pixel asphalt, rubber in the braking zones)
    if (D.roadMesh) { scene.add(D.roadMesh(THREE, geo, th.road[0], true)); var sk = opt.lap && D.skidMarks(THREE, geo, track, opt.lap); if (sk) scene.add(sk); }
    for (i = 0; i < n; i++) {
      j = (i + 1) % n;
      if (!D.roadMesh) pile.quad(at(i, half, 0.01), at(j, half, 0.01), at(j, -half, 0.01), at(i, -half, 0.01), Math.floor(i / 4) & 1 ? asA : asB);
      var kb = geo.kerb[i] ? 1.2 : 0;
      // shoulders (run-off) out to the walls
      pile.quad(at(i, geo.wallL[i], 0.005), at(j, geo.wallL[j], 0.005), at(j, half + kb, 0.005), at(i, half + kb, 0.005), sh);
      pile.quad(at(i, -half - kb, 0.005), at(j, -half - kb, 0.005), at(j, -geo.wallR[j], 0.005), at(i, -geo.wallR[i], 0.005), sh);
      if (kb) {
        var kc = i & 1 ? C('#c8352e') : C('#ececec');
        pile.quad(at(i, half + 1.2, 0.03), at(j, half + 1.2, 0.03), at(j, half, 0.03), at(i, half, 0.03), kc);
        pile.quad(at(i, -half, 0.03), at(j, -half, 0.03), at(j, -half - 1.2, 0.03), at(i, -half - 1.2, 0.03), kc);
      } else {
        pile.quad(at(i, half - 0.15, 0.02), at(j, half - 0.15, 0.02), at(j, half - 0.4, 0.02), at(i, half - 0.4, 0.02), white);
        pile.quad(at(i, -half + 0.4, 0.02), at(j, -half + 0.4, 0.02), at(j, -half + 0.15, 0.02), at(i, -half + 0.15, 0.02), white);
      }
    }
    var tx0 = geo.tx[0], ty0 = geo.ty[0], nx0 = geo.nx[0], ny0 = geo.ny[0], sq = (2 * half) / 12;
    for (var rr = 0; rr < 2; rr++) for (var cc = 0; cc < 12; cc++) {
      var o0 = -half + cc * sq, a0 = rr * sq - sq;
      var sP = function (o, a) { return W(X[0] + nx0 * o + tx0 * a, Y[0] + ny0 * o + ty0 * a, 0.025); };
      pile.quad(sP(o0, a0), sP(o0 + sq, a0), sP(o0 + sq, a0 + sq), sP(o0, a0 + sq), (rr + cc) & 1 ? C('#f4f4f4') : C('#18181c'));
    }
    // the start gantry over the road, lit
    var hd0 = ang(0), gw = Math.max(geo.wallL[0], geo.wallR[0]) + 0.8;
    box(pile, X[0] + nx0 * gw, Y[0] + ny0 * gw, hd0, 0.6, 0.6, 7, '#7a808a');
    box(pile, X[0] - nx0 * gw, Y[0] - ny0 * gw, hd0, 0.6, 0.6, 7, '#7a808a');
    box(unlit, X[0], Y[0], hd0, 1.0, 2 * gw + 0.6, 1.3, '#2b3f9f', 6.6);
    glow('l', X[0] + nx0 * half * 0.5, Y[0] + ny0 * half * 0.5, 6.4, WHITE, 0.6); glow('l', X[0] - nx0 * half * 0.5, Y[0] - ny0 * half * 0.5, 6.4, WHITE, 0.6);
    pool(X[0], Y[0], half + 6, WHITE, 0.2);

    // (for drive3dlandmarks.js: the gantries and their signs, the runway,
    // the hangars and the tower)
    var gantryAt = [], signs = [], runway = null, occ = [];
    // ---- walls (where drive.js has them)
    function wallLine(side, from, to, fn) { for (var q = from; q < to; q++) { var a1 = q % n, b1 = (q + 1) % n; fn(a1, b1, side * wallAt(a1, side), side * wallAt(b1, side)); } }
    function face(a1, b1, oa, ob, z0, z1, col, sidePush) { pile.quad(at(a1, oa + (sidePush || 0), z0), at(b1, ob + (sidePush || 0), z0), at(b1, ob, z1), at(a1, oa, z1), col); }
    function topCap(a1, b1, oa, ob, z, wdt, side, col) { pile.quad(at(a1, oa, z), at(b1, ob, z), at(b1, ob + side * wdt, z), at(a1, oa + side * wdt, z), col); }

    if (T === 'highway') {
      // concrete safety barriers (0.81 m), reflectors on top; three lanes
      var conc = C('#9a9ea4'), concT = C('#b4b8bc');
      [1, -1].forEach(function (sd) {
        wallLine(sd, 0, n, function (a1, b1, oa, ob) { face(a1, b1, oa, ob, 0, 0.25, conc, 0); face(a1, b1, oa + sd * 0.12, ob + sd * 0.12, 0.25, 0.81, shade('#9a9ea4', 0.9)); topCap(a1, b1, oa + sd * 0.12, ob + sd * 0.12, 0.81, 0.2, sd, concT); });
        for (i = 0; i < n; i += 5) { var p3 = pt(i, sd * (wallAt(i, sd) + 0.2)); glow('s', p3[0], p3[1], 0.85, sd > 0 ? '#ffb000' : '#ffffff', 0.7); }
      });
      for (i = 0; i < n; i++) { j = (i + 1) % n; if ((i >> 2) & 1) continue; [-half / 3, half / 3].forEach(function (o) { pile.quad(at(i, o + 0.08, 0.02), at(j, o + 0.08, 0.02), at(j, o - 0.08, 0.02), at(i, o - 0.08, 0.02), white); }); }
      for (i = 0; i < n; i += 4) [-half / 3, half / 3].forEach(function (o) { var p4 = pt(i, o); glow('s', p4[0], p4[1], 0.05, '#ffffff', 0.35); });
      // tall sodium lamps, alternating sides; pools on the road
      for (i = 0; i < n; i += 15) {
        var sd2 = (i / 15) & 1 ? 1 : -1, wo = wallAt(i, sd2) + 1.2, hp = pt(i, sd2 * (half - 1.5)), bp = pt(i, sd2 * wo);
        box(pile, bp[0], bp[1], ang(i), 0.3, 0.3, 11, '#5a5f66');
        var ap2 = pt(i, sd2 * ((wo + half - 1.5) / 2));
        box(pile, ap2[0], ap2[1], ang(i) + Math.PI / 2, wo - half + 1.5, 0.18, 0.18, '#5a5f66', 10.8);
        box(unlit, hp[0], hp[1], ang(i), 0.9, 0.5, 0.18, SODIUM, 10.6);
        glow('m', hp[0], hp[1], 10.5, SODIUM, 0.9); pool(hp[0], hp[1], 13, SODIUM, 0.42);
      }
      // overhead sign gantries over the long straights
      var st2 = straight();
      [0.2, 0.55, 0.85].forEach(function (f, g) {
        var q = (st2.a + Math.round(st2.len * f)) % n, gw2 = Math.max(geo.wallL[q], geo.wallR[q]) + 0.6;
        gantryAt.push(q);
        box(pile, X[q] + geo.nx[q] * gw2, Y[q] + geo.ny[q] * gw2, ang(q), 0.5, 0.5, 7.2, '#6a6f77');
        box(pile, X[q] - geo.nx[q] * gw2, Y[q] - geo.ny[q] * gw2, ang(q), 0.5, 0.5, 7.2, '#6a6f77');
        box(pile, X[q], Y[q], ang(q), 0.6, 2 * gw2, 0.5, '#6a6f77', 6.7);
        [-half / 2, half / 2].forEach(function (o, e) {
          var sp2 = pt(q, o); box(unlit, sp2[0] - geo.tx[q] * 0.4, sp2[1] - geo.ty[q] * 0.4, ang(q), 0.12, half - 1, 2.4, '#0e5c32', 4.3);
          // (drive3dlandmarks.js writes on the sign's face; without it, two white bars)
          signs.push({ x: sp2[0], y: sp2[1], a: ang(q), u: -0.475, w: half - 1, z0: 4.3, z1: 6.7, g: g, e: e });
          if (D.landmarks) return;
          box(unlit, sp2[0] - geo.tx[q] * 0.47, sp2[1] - geo.ty[q] * 0.47, ang(q), 0.02, half - 2.5, 0.35, '#e8efe8', 5.6 - e * 0.1);
          box(unlit, sp2[0] - geo.tx[q] * 0.47, sp2[1] - geo.ty[q] * 0.47, ang(q), 0.02, half - 3.5, 0.3, '#e8efe8', 4.9);
        });
      });
    }
    if (T === 'canyon') {
      // (owner, Dec 16: drive3dcanyon.js) a mountain road: the mountain on
      // the inside of the lap, the drop on the other side, a tunnel; the
      // guard rail on the drop side (not in the tunnel). Without the module:
      // the valley side is the outside of each corner, rock on the inside
      var cyn = D.canyonWorld ? D.canyonWorld({ geo: geo, pile: pile, unlit: unlit, W: W, C: C, pt: pt, at: at, ang: ang, clear: clear, box: box, glow: glow, pool: pool, R: R, cx: cx, cy: cy }) : null;
      var valley = new Int8Array(n), last = -1;
      if (cyn) for (i = 0; i < n; i++) valley[i] = cyn.valley;
      else for (k = 0; k < 2 * n; k++) { i = k % n; if (geo.zone[i]) last = -geo.zone[i]; valley[i] = last; }
      var steel = C('#a4a9b0'), post = C('#6b6f75'), rock = ['#5b5147', '#544a41', '#62574c'];
      for (i = 0; i < n; i++) {
        j = (i + 1) % n;
        var vs = valley[i], oa = vs * wallAt(i, vs), ob = vs * wallAt(j, vs);
        if (!(cyn && (cyn.inTunnel(i) || cyn.inTunnel(j)))) {
          face(i, j, oa, ob, 0.45, 0.78, steel); topCap(i, j, oa, ob, 0.78, 0.08, vs, steel);
          var pp = pt(i, oa + vs * 0.15); box(pile, pp[0], pp[1], ang(i), 0.14, 0.14, 0.75, '#6b6f75');
        }
        if (!cyn) {
          var hs = -vs, ra = hs * wallAt(i, hs), rb = hs * wallAt(j, hs), hA = 3 + 7 * Math.abs(Math.sin(i * 0.071) * Math.sin(i * 0.023 + 1)), hB = 3 + 7 * Math.abs(Math.sin(j * 0.071) * Math.sin(j * 0.023 + 1));
          pile.quad(at(i, ra, 0), at(j, rb, 0), at(j, rb + hs * 2.4, hB), at(i, ra + hs * 2.4, hA), C(rock[i % 3]));
        }
        if (i % 8 === 0) [1, -1].forEach(function (sd) { var dp2 = pt(i, sd * (half + 0.6)); box(pile, dp2[0], dp2[1], ang(i), 0.1, 0.1, 1.0, '#d8d8d0'); glow('s', dp2[0], dp2[1], 0.9, sd > 0 ? '#ffb000' : '#ffffff', 0.55); });
      }
      // centre line: double yellow
      for (i = 0; i < n; i++) { j = (i + 1) % n; [-0.18, 0.18].forEach(function (o) { pile.quad(at(i, o + 0.07, 0.02), at(j, o + 0.07, 0.02), at(j, o - 0.07, 0.02), at(i, o - 0.07, 0.02), C('#e3b23c')); }); }
      // pines on the valley side, the valley's lights far below (the module
      // has its own, down the slope)
      if (!cyn) for (k = 0; k < 420; k++) {
        var tq = Math.floor(r() * n), vsd = valley[tq], dist = wallAt(tq, vsd) + 4 + r() * 70, tp = pt(tq, vsd * dist);
        if (!clear(tp[0], tp[1], 3)) continue;
        var hgt = 6 + r() * 8, rad = 1.6 + r() * 1.4, top2 = W(tp[0], tp[1], hgt);
        for (var s4 = 0; s4 < 5; s4++) { var b1 = s4 / 5 * Math.PI * 2, b2 = (s4 + 1) / 5 * Math.PI * 2; pile.tri(W(tp[0] + Math.cos(b1) * rad, tp[1] + Math.sin(b1) * rad, 1.2), W(tp[0] + Math.cos(b2) * rad, tp[1] + Math.sin(b2) * rad, 1.2), top2, C(r() < 0.5 ? '#13261a' : '#18301f')); }
      }
      if (!cyn) for (k = 0; k < 160; k++) { var va = r() * Math.PI * 2, vd = R * (1.1 + r() * 1.2); glow('s', cx + Math.cos(va) * vd, cy + Math.sin(va) * vd, 0.5, r() < 0.7 ? '#ffcf7a' : '#ffffff', 0.8); }
    }
    if (T === 'downtown') {
      // concrete walls with debris fences; tyre walls on the corners' run-off
      var cw = C('#8d9096'), cwT = C('#a8abb0'), fence = C('#2a2c31');
      [1, -1].forEach(function (sd) {
        wallLine(sd, 0, n, function (a1, b1, oa, ob) {
          var corner = geo.zone[a1] && wallAt(a1, sd) > half + 2;
          if (corner) { face(a1, b1, oa, ob, 0, 1.0, (a1 >> 1) & 1 ? C('#c9302c') : C('#e6e6e6')); topCap(a1, b1, oa, ob, 1.0, 0.5, sd, C('#1e1e22')); }
          else { face(a1, b1, oa, ob, 0, 1.2, cw); topCap(a1, b1, oa, ob, 1.2, 0.25, sd, cwT); }
          if (a1 % 2 === 0) { var fp = pt(a1, oa + sd * 0.12); box(pile, fp[0], fp[1], ang(a1), 0.08, 0.08, 3.6, '#2a2c31', 1.0); }
          face(a1, b1, oa + sd * 0.12, ob + sd * 0.12, 3.5, 3.62, fence); face(a1, b1, oa + sd * 0.12, ob + sd * 0.12, 2.3, 2.38, fence);
        });
      });
      // zebra crossings before the corners
      for (i = 0; i < n; i++) { if (!geo.zone[i] || geo.zone[(i - 1 + n) % n]) continue; var zq = (i - 4 + n) % n, zj = (zq + 1) % n; for (var zw = -half + 0.6; zw < half - 0.6; zw += 1.6) pile.quad(at(zq, zw + 0.8, 0.022), at(zj, zw + 0.8, 0.022), at(zj, zw, 0.022), at(zq, zw, 0.022), white); }
      // white floodlights like a night Grand Prix, alternating sides
      for (i = 0; i < n; i += 13) {
        var fs = (i / 13) & 1 ? 1 : -1, fo = wallAt(i, fs) + 1.5, fb = pt(i, fs * fo), fh = pt(i, fs * (fo - 1.2));
        box(pile, fb[0], fb[1], ang(i), 0.35, 0.35, 12, '#4f545b');
        box(unlit, fh[0], fh[1], ang(i), 1.6, 0.4, 0.8, FLOOD, 11.6);
        glow('l', fh[0], fh[1], 12, FLOOD, 0.8); var fp2 = pt(i, fs * (half * 0.3)); pool(fp2[0], fp2[1], 17, FLOOD, 0.38);
      }
      // the docks avenue: water and cranes along the longest straight; towers elsewhere
      var av = straight(), dockSide = 1;
      for (i = 0; i <= av.len; i += 2) {
        var aq = (av.a + i) % n, aj = (aq + 2) % n, wo2 = wallAt(aq, dockSide) + 6;
        pile.quad(at(aq, dockSide * wo2, 0.0), at(aj, dockSide * wo2, 0.0), at(aj, dockSide * (wo2 + 160), 0.0), at(aq, dockSide * (wo2 + 160), 0.0), C('#0b1830'));
        if (i % 30 === 0) { var cp = pt(aq, dockSide * (wo2 + 25)); box(pile, cp[0], cp[1], ang(aq), 2, 2, 34, '#9a4a2a'); box(pile, cp[0] - geo.nx[aq] * dockSide * 12, cp[1] - geo.ny[aq] * dockSide * 12, ang(aq) + Math.PI / 2, 40, 1.6, 1.6, '#9a4a2a', 32); glow('m', cp[0], cp[1], 35.5, '#ff2a1e', 0.9); }
        if (i % 6 === 0) { var rp = pt(aq, dockSide * (wo2 + 2 + (i % 12) * 0.6)); glow('s', rp[0], rp[1], 0.05, FLOOD, 0.35); }
      }
      for (k = 0; k < 900; k++) {
        var bq = Math.floor(r() * n), bs = r() < 0.5 ? 1 : -1;
        if (bs === dockSide && av.has(bq)) continue;
        var bw = 14 + r() * 22, bd = 12 + r() * 18, bo = wallAt(bq, bs) + 4 + bd / 2 + r() * 50, bp2 = pt(bq, bs * bo);
        if (!clear(bp2[0], bp2[1], Math.max(bw, bd) / 2 + 2)) continue;
        var bh = (bo < wallAt(bq, bs) + 30 ? 18 : 30) + r() * r() * 90;
        building(bp2[0], bp2[1], ang(bq), bw, bd, bh, ['#ffffff', '#e6ecff', '#fff0e0', '#e0e8f0'][k % 4]);
        if (bo - bd / 2 < wallAt(bq, bs) + 12 && r() < 0.45) {
          // (owner, Dec 16: neon kept, very basic) a glowing frame round the
          // doorway and a thin trim line along the front at a floor line,
          // in place of the flat sign bars
          var ns = ['#ff2bd6', '#2bf0ff', '#ffe02b', '#7cff4a', '#ff6a2b'][Math.floor(r() * 5)], nf = pt(bq, bs * (bo - bd / 2 - 0.15)), na = ang(bq);
          var ux = Math.cos(na), uy = Math.sin(na), trimH = r() < 0.5 ? 3.5 : 7, tw = Math.max(3, Math.floor(bw / 3) * 3) - 0.6;
          [-0.85, 0.85].forEach(function (e) { box(unlit, nf[0] + ux * e, nf[1] + uy * e, na, 0.14, 0.08, 2.5, ns, 0); });
          box(unlit, nf[0], nf[1], na, 1.84, 0.08, 0.14, ns, 2.5);
          box(unlit, nf[0], nf[1], na, tw, 0.06, 0.12, ns, trimH);
          glow('s', nf[0], nf[1], 2.5, ns, 0.6);
          [-0.33, 0.33].forEach(function (e) { glow('s', nf[0] + ux * tw * e, nf[1] + uy * tw * e, trimH, ns, 0.45); });
          pool(nf[0] - geo.nx[bq] * bs * 1.2, nf[1] - geo.ny[bq] * bs * 1.2, 2.6, ns, 0.18);
        }
      }
    }
    if (T === 'highway') {
      // the two city blocks: towers round the tight corners
      for (k = 0; k < 600; k++) {
        var hq = Math.floor(r() * n), tight = Math.abs(track.k[geo.toLine[hq]]) > 0.011;
        if (!tight && r() > 0.12) continue;
        var hs2 = r() < 0.5 ? 1 : -1, hw2 = 14 + r() * 20, hd2 = 12 + r() * 16, ho = wallAt(hq, hs2) + 8 + hd2 / 2 + r() * (tight ? 40 : 120), hp2 = pt(hq, hs2 * ho);
        if (!clear(hp2[0], hp2[1], Math.max(hw2, hd2) / 2 + 3)) continue;
        building(hp2[0], hp2[1], ang(hq), hw2, hd2, (tight ? 16 : 10) + r() * r() * (tight ? 70 : 30), ['#ffffff', '#f0e8ff', '#fff2e2'][k % 3]);
      }
      // traffic lights at the tight corners
      for (i = 0; i < n; i += 3) {
        if (!geo.zone[i] || geo.zone[(i - 3 + n) % n] || Math.abs(track.k[geo.toLine[i]]) < 0.009) continue;
        [1, -1].forEach(function (sd) { var lp = pt(i, sd * (wallAt(i, sd) + 0.8)); box(pile, lp[0], lp[1], ang(i), 0.15, 0.15, 4.2, '#3a3d42'); box(pile, lp[0], lp[1], ang(i), 0.35, 0.3, 1.0, '#1a1b1e', 4.0); glow('s', lp[0], lp[1], 4.2, '#40ff70', 1); });
      }
    }
    if (T === 'airfield') {
      // the runway (the longest straight): centre dashes, piano keys at
      // both ends, white edge lights, red and green end lights; the
      // taxiways: blue edge lights. Cones and tyre stacks in the corners,
      // red and white water barriers along the straights.
      var rw = straight(); runway = rw;
      for (i = 0; i <= rw.len; i++) {
        var q2 = (rw.a + i) % n, q3 = (q2 + 1) % n;
        var numZone = D.landmarks && rw.len > 40 && ((i >= 10 && i < 18) || (i > rw.len - 18 && i <= rw.len - 10));   // (the runway's numbers: drive3dlandmarks.js)
        if ((i % 6) < 3 && !numZone) pile.quad(at(q2, 0.3, 0.02), at(q3, 0.3, 0.02), at(q3, -0.3, 0.02), at(q2, -0.3, 0.02), white);
        if (i < 10 || i > rw.len - 10) for (var pk = -half + 1; pk < half - 1; pk += 1.8) pile.quad(at(q2, pk + 0.9, 0.022), at(q3, pk + 0.9, 0.022), at(q3, pk, 0.022), at(q2, pk, 0.022), white);
      }
      [rw.a, (rw.a + rw.len) % n].forEach(function (q4, e) { for (var o = -half; o <= half; o += 2) { var ep = pt(q4, o); glow('s', ep[0], ep[1], 0.4, e ? '#ff3020' : '#30ff60', 1); } });
      for (i = 0; i < n; i += 5) [1, -1].forEach(function (sd) { var lp2 = pt(i, sd * (half + 1.2)); glow('s', lp2[0], lp2[1], 0.35, rw.has(i) ? '#fff6d8' : '#3070ff', 1); });
      [1, -1].forEach(function (sd) {
        wallLine(sd, 0, n, function (a1, b1, oa, ob) {
          if (geo.zone[a1]) { face(a1, b1, oa, ob, 0, 0.95, C('#1a1a1d')); face(a1, b1, oa, ob, 0.6, 0.75, C('#d8d8d8')); topCap(a1, b1, oa, ob, 0.95, 0.9, sd, C('#121214')); }
          else { face(a1, b1, oa, ob, 0, 0.8, (a1 >> 1) & 1 ? C('#c9302c') : C('#e8e8e8')); topCap(a1, b1, oa, ob, 0.8, 0.5, sd, C('#d0d0d0')); }
        });
        for (i = 0; i < n; i += 2) { if (!geo.zone[i]) continue; var cn = pt(i, sd * (half + 0.6)), a2 = ang(i);
          // a cone: four sides to a point, a white band
          var b0 = 0.22; [[b0, b0], [b0, -b0], [-b0, -b0], [-b0, b0]].forEach(function (c0, e) { var c1 = [[b0, b0], [b0, -b0], [-b0, -b0], [-b0, b0]][(e + 1) % 4]; pile.tri(W(cn[0] + c0[0], cn[1] + c0[1], 0), W(cn[0] + c1[0], cn[1] + c1[1], 0), W(cn[0], cn[1], 0.7), C(e & 1 ? '#ff6a10' : '#e85a08')); });
          box(pile, cn[0], cn[1], a2, 0.3, 0.3, 0.1, '#f0f0f0', 0.35);
        }
      });
      // hangars with lit doors, the tower, floodlight masts on the apron
      var placed = 0;
      for (k = 0; k < 400 && placed < 3; k++) {
        var hq2 = Math.floor(r() * n), hs3 = r() < 0.5 ? 1 : -1, ho2 = wallAt(hq2, hs3) + 30, hp3 = pt(hq2, hs3 * ho2);
        if (geo.zone[hq2] || !clear(hp3[0], hp3[1], 34)) continue;
        var ha = ang(hq2);
        box(pile, hp3[0], hp3[1], ha, 46, 34, 14, '#5c6470'); occ.push([hp3[0], hp3[1], 29]);
        var rf = W(hp3[0], hp3[1], 18);
        box(pile, hp3[0], hp3[1], ha, 46, 26, 3.5, '#4c535e', 14);
        var df = pt(hq2, hs3 * (ho2 - 17.05));
        box(unlit, df[0], df[1], ha, 30, 0.1, 10, '#ffd88a', 0);
        pool(df[0], df[1], 20, '#ffd88a', 0.3);
        placed++;
      }
      for (k = 0; k < 300; k++) {
        var tq2 = Math.floor(r() * n), ts = r() < 0.5 ? 1 : -1, tp2 = pt(tq2, ts * (wallAt(tq2, ts) + 45));
        if (!clear(tp2[0], tp2[1], 30)) continue;
        box(pile, tp2[0], tp2[1], 0, 6, 6, 26, '#6a717c'); occ.push([tp2[0], tp2[1], 8]); box(unlit, tp2[0], tp2[1], 0.785, 9, 9, 4, '#5fb8c8', 26); box(pile, tp2[0], tp2[1], 0.785, 10, 10, 0.8, '#3a3f47', 30);
        glow('m', tp2[0], tp2[1], 31.5, '#ff2a1e', 1); break;
      }
      for (i = 0; i < n; i += 30) {
        var ms = (i / 30) & 1 ? 1 : -1, mb = pt(i, ms * (wallAt(i, ms) + 8)), mh = pt(i, ms * (wallAt(i, ms) + 6));
        if (!clear(mb[0], mb[1], 6)) continue;
        box(pile, mb[0], mb[1], ang(i), 0.5, 0.5, 18, '#5a5f66'); box(unlit, mh[0], mh[1], ang(i), 2.4, 0.6, 1.2, '#fff0d0', 17.4);
        glow('l', mh[0], mh[1], 18, '#fff0d0', 0.9); var mp = pt(i, ms * half * 0.2); pool(mp[0], mp[1], 22, '#ffe8c0', 0.14);   // (owner, Dec 15: toned down so the road and its lines read)
      }
      // grass strips on the field, away from the course
      for (k = 0; k < 40; k++) { var gq = [cx + (r() * 2 - 1) * R, cy + (r() * 2 - 1) * R]; if (!clear(gq[0], gq[1], 25)) continue; var ga = r() * Math.PI; box(pile, gq[0], gq[1], ga, 60 + r() * 80, 14 + r() * 10, 0.03, '#17261a'); }
    }
    // the skyline on the horizon (not the canyon): towers past the fog, lit
    if (T !== 'canyon') {
      var sky2 = { p: [], u: [], c: [] }, keep = tex; tex = sky2; skyline = true;
      for (k = 0; k < 70; k++) {
        var sa3 = (T === 'airfield' ? th.glowAt - 0.9 + r() * 1.8 : r() * Math.PI * 2), sd3 = R * 2.2 + r() * 300;
        building(cx + Math.cos(sa3) * sd3, cy - Math.sin(sa3) * sd3, sa3, 30 + r() * 40, 30, 40 + r() * r() * 160, '#c8c8d8');
      }
      tex = keep; skyline = false;
    }
    if (skyN) skyN.addScenery(blds);
    // ---- landmarks (drive3dlandmarks.js): its own random numbers, so
    // nothing above moves
    if (D.landmarks) D.landmarks(THREE, scene, geo, track, { T: T, pile: pile, unlit: unlit, glow: glow, pool: pool, straight: straight, blds: blds, signs: signs, gantryAt: gantryAt, rw: runway, occ: occ, cyn: cyn || null });

    // ---- meshes: the scenery, the unlit lamps and signs, the light pools,
    // the lit windows, the glows
    scene.add(pile.mesh());
    scene.add(unlit.mesh(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
    var pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pools.p, 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute(pools.c, 3));
    var poolMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
    scene.add(new THREE.Mesh(pg, poolMat));
    var winTex = windowTexture(THREE, r);
    function texMesh(tp, fogOn) {
      if (!tp.p.length) return;
      var g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(tp.p, 3)); g2.setAttribute('uv', new THREE.Float32BufferAttribute(tp.u, 2)); g2.setAttribute('color', new THREE.Float32BufferAttribute(tp.c, 3));
      scene.add(new THREE.Mesh(g2, new THREE.MeshBasicMaterial({ map: winTex, vertexColors: true, fog: fogOn, side: THREE.DoubleSide })));
    }
    texMesh(tex, true); if (sky2) texMesh(sky2, false);
    var glowTex = glowTexture(THREE), SIZES = { s: 0.9, m: 3, l: 7, x: 14 };
    function points(arr, size, dyn) {
      var g3 = new THREE.BufferGeometry(), pos = [], col = [];
      for (var q = 0; q < arr.length; q += 6) { pos.push(arr[q], arr[q + 1], arr[q + 2]); col.push(arr[q + 3], arr[q + 4], arr[q + 5]); }
      g3.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g3.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      var p5 = new THREE.Points(g3, new THREE.PointsMaterial({ size: size, map: glowTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, fog: false }));
      if (dyn) { g3.getAttribute('position').setUsage(THREE.DynamicDrawUsage); g3.getAttribute('color').setUsage(THREE.DynamicDrawUsage); p5.frustumCulled = false; }
      scene.add(p5); return p5;
    }
    Object.keys(glows).forEach(function (s5) { if (glows[s5].length) points(glows[s5], SIZES[s5]); });

    // ---- the cars' lights: a beam on the road ahead of each, head and tail lamps
    var cars = [], lampPts = null, v3 = new THREE.Vector3();
    // (beams take the brightest light where they overlap, so a pack of cars
    // doesn't wash the road out to white)
    var beamMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, depthWrite: false, fog: false, side: THREE.DoubleSide });
    // a soft beam: fades in from the bumper, brightest a few metres ahead,
    // gone by ~50 m, and fading to nothing at its sides
    function beam(front, mine) {
      var rows = [[0.3, 0.9, 0], [4, 2.2, 0.17], [10, 4, 0.21], [20, 6.5, 0.14], [34, 9.5, 0.06], [50, 12, 0]], pos = [], col = [], warm = [1, 0.95, 0.82], kk = (mine ? 1 : 0.75) * (T === 'airfield' ? 0.6 : 1);   // (the airfield's wide pale road: softer, so the asphalt and its lines read)
      function V(rw, side) { return [front + rw[0], 0.06, side * rw[1]]; }
      function Cc(rw, side) { var k2 = side ? 0 : rw[2] * kk; return [warm[0] * k2, warm[1] * k2, warm[2] * k2]; }
      for (var q = 0; q < rows.length - 1; q++) {
        var a1 = rows[q], b1 = rows[q + 1];
        [[-1, 0], [0, 1]].forEach(function (sd) {
          var A1 = V(a1, sd[0]), A2 = V(a1, sd[1]), B1 = V(b1, sd[0]), B2 = V(b1, sd[1]);
          pos.push.apply(pos, A1.concat(B1, B2, A1, B2, A2));
          col.push.apply(col, Cc(a1, sd[0]).concat(Cc(b1, sd[0]), Cc(b1, sd[1]), Cc(a1, sd[0]), Cc(b1, sd[1]), Cc(a1, sd[1])));
        });
      }
      var g4 = new THREE.BufferGeometry(); g4.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g4.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      return new THREE.Mesh(g4, beamMat);
    }
    var api = {
      sky: skyN,
      addCar: function (m, mine) { var b2 = beam(m.lamps ? m.lamps.front : 2.2, mine); scene.add(b2); cars.push({ m: m, beam: b2 }); if (lampPts) { scene.remove(lampPts); lampPts = null; } },
      // brakes: each car's brake (0..1), in the order they were added (yours
      // first); cockpit: your own lamps aren't drawn (they'd fill the view)
      update: function (dt, brakes, cockpit) {
        if (!lampPts) {
          var arr = []; cars.forEach(function () { for (var q = 0; q < 4; q++) arr.push(0, 0, 0, 1, 1, 1); });
          lampPts = points(arr, 1.1, true);
        }
        var pa = lampPts.geometry.getAttribute('position'), ca = lampPts.geometry.getAttribute('color');
        cars.forEach(function (c, ci) {
          var g5 = c.m.grp; c.beam.position.set(g5.position.x, 0, g5.position.z); c.beam.rotation.set(0, g5.rotation.y, 0); c.beam.visible = g5.visible;
          g5.updateMatrixWorld();
          var L = c.m.lamps || { head: [], tail: [] }, brk = (brakes && brakes[ci]) > 0.05;
          [L.head[0], L.head[1], L.tail[0], L.tail[1]].forEach(function (lp, q) {
            var idx = ci * 4 + q;
            if (!lp || (cockpit && ci === 0)) { pa.setXYZ(idx, 0, -50, 0); return; }
            v3.set(lp[0], lp[1], lp[2]).applyMatrix4(g5.matrixWorld); pa.setXYZ(idx, v3.x, v3.y, v3.z);
            if (q < 2) ca.setXYZ(idx, 1, 0.95, 0.8); else ca.setXYZ(idx, brk ? 1 : 0.6, brk ? 0.12 : 0.05, brk ? 0.08 : 0.03);
          });
        });
        pa.needsUpdate = true; ca.needsUpdate = true;
      },
      setBright: function (b) {
        hemi.intensity = b ? 3.2 : 1.0; moon.intensity = b ? 1.8 : 0.6; dome.material.color.setScalar(b ? 2 : 1);
        fog.near = b ? 60 : 30; fog.far = b ? 850 : 520;
        var fc = new THREE.Color(th.fog); if (b) fc.lerp(new THREE.Color(0x2a3450), 0.6);
        fog.color.copy(fc); scene.background = fc.clone();
      }
    };
    api.setBright(!!opt.bright);
    return api;
  };

  // lit windows: a grid of windows, some lit warm, some cool, most dark
  var winCache = null;
  function windowTexture(THREE, r) {
    if (winCache) return winCache;
    var cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
    var c = cv.getContext('2d'); c.fillStyle = '#171a24'; c.fillRect(0, 0, 64, 64);
    for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) {
      var lit = r() < 0.32;
      c.fillStyle = lit ? (r() < 0.75 ? '#ffd27a' : '#a6dcff') : '#0c0e15';
      c.fillRect(x * 8 + 2, y * 8 + 2, 4, 5);
    }
    var t = new THREE.CanvasTexture(cv);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = false;
    if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    return (winCache = t);
  }
  // a soft round glow
  var glowCache = null;
  function glowTexture(THREE) {
    if (glowCache) return glowCache;
    var cv = document.createElement('canvas'); cv.width = 32; cv.height = 32;
    var c = cv.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 32, 32);
    return (glowCache = new THREE.CanvasTexture(cv));
  }
})();
