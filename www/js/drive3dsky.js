// ===========================================================================
// DRIVE 3D SKY - the skies and the far distance of the 3D tracks (the maps
// polish, phase A: docs/features/maps-polish.md).
//   Day (Pixel Raceway): a pixel-art sky (a dithered gradient, the sun and
//   its glow), pixel clouds, mountains with snow on the far horizon, two
//   rings of hills paler with distance, a forest round the circuit and a
//   small town with a water tower.
//   Night (the four street circuits): a dithered night sky with the city's
//   glow, stars, a moon low over the main straight, dark clouds lit by the
//   city, a haze band at the foot of the skyline; the airfield's bay with
//   the city's lights on the water, hills behind Route 99, the canyon's
//   moonlit ridges, red lights on downtown's towers.
// Phone-friendly: unlit meshes, a few small textures, no new lights, a
// handful of draw calls. The sky itself (the dome, the sun or the moon, the
// clouds, the stars and the farthest ridge) moves with the camera, so it's
// always inside the far plane and never comes closer; it's drawn first,
// behind everything, back to front.
// ===========================================================================
(function () {
  var DR = globalThis.DR, D = DR.Drive;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  // colours as [r, g, b] 0..1 in sRGB (canvas space); lin(): for vertex colours
  function css(s) { var v = parseInt(s.slice(1), 16); return [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function lin(THREE, c) { var x = new THREE.Color(); x.setRGB(clamp(c[0], 0, 1), clamp(c[1], 0, 1), clamp(c[2], 0, 1), THREE.SRGBColorSpace); return [x.r, x.g, x.b]; }
  function texOf(THREE, cv) {
    var t = new THREE.CanvasTexture(cv);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
    if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  function canvas(w, h) { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; }
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // the order the sky is drawn in, first to last (none of it writes depth)
  var ORD = { dome: -6, stars: -5, disc: -4, clouds: -3, back: -2 };

  // ---- the dome: a sky texture worked out texel by texel (the direction
  // each texel looks in -> fn(dir) -> sRGB), dithered into pixel bands
  function dome(THREE, fn, step) {
    var Wt = 256, Ht = 256, cv = canvas(Wt, Ht), c = cv.getContext('2d'), img = c.createImageData(Wt, Ht), d = img.data;
    for (var j = 0; j < Ht; j++) {
      var v = 1 - (j + 0.5) / Ht, th = (1 - v) * Math.PI;
      for (var i = 0; i < Wt; i++) {
        var u = (i + 0.5) / Wt, ph = u * Math.PI * 2;
        var dir = [-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)];
        var col = fn(dir), b = (BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16 - 0.5, o = (j * Wt + i) * 4;
        for (var q = 0; q < 3; q++) d[o + q] = clamp(Math.round((col[q] * 255 + b * step) / step) * step, 0, 255);
        d[o + 3] = 255;
      }
    }
    c.putImageData(img, 0, 0);
    var m = new THREE.Mesh(new THREE.SphereGeometry(3000, 48, 32), new THREE.MeshBasicMaterial({ map: texOf(THREE, cv), side: THREE.BackSide, fog: false, depthWrite: false, depthTest: false }));
    m.renderOrder = ORD.dome; m.frustumCulled = false;
    return m;
  }
  function dirOf(az, el) { return [Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function azOf(dir) { return Math.atan2(dir[2], dir[0]); }
  function dAz(a, b) { var d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }

  // ---- billboards facing the camera (the sky moves with it): quads into
  // one mesh per texture; uv: [u0, v0, u1, v1] of the texture
  function Boards() { this.p = []; this.u = []; this.c = []; }
  Boards.prototype.add = function (az, el, dist, w, h, uv, col) {
    var dir = dirOf(az, el), ctr = mul(dir, dist), rt = [-Math.sin(az), 0, Math.cos(az)];
    var up = [rt[1] * dir[2] - rt[2] * dir[1], rt[2] * dir[0] - rt[0] * dir[2], rt[0] * dir[1] - rt[1] * dir[0]];
    var hw = w / 2, hh = h / 2, P = this.p, U = this.u, C = this.c;
    function V(sx, sy, uu, vv) { P.push(ctr[0] + rt[0] * sx * hw + up[0] * sy * hh, ctr[1] + rt[1] * sx * hw + up[1] * sy * hh, ctr[2] + rt[2] * sx * hw + up[2] * sy * hh); U.push(uu, vv); C.push(col[0], col[1], col[2]); }
    V(-1, -1, uv[0], uv[1]); V(1, -1, uv[2], uv[1]); V(1, 1, uv[2], uv[3]);
    V(-1, -1, uv[0], uv[1]); V(1, 1, uv[2], uv[3]); V(-1, 1, uv[0], uv[3]);
  };
  Boards.prototype.mesh = function (THREE, map, order) {
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: map, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide, fog: false, depthWrite: false, depthTest: false }));
    m.renderOrder = order; m.frustumCulled = false;
    return m;
  }

  // ---- pixel clouds: an atlas of 4 (64 x 24 each, stacked), white with a
  // lit top and a shaded belly (the mesh's colour tints them)
  var cloudCv = null;
  function cloudAtlas() {
    if (cloudCv) return cloudCv;
    var CW = 64, CH = 24, cv = canvas(CW, CH * 4), c = cv.getContext('2d'), r = rng(4242);
    for (var k = 0; k < 4; k++) {
      var mask = new Uint8Array(CW * CH), puffs = 4 + Math.floor(r() * 4);
      for (var p = 0; p < puffs; p++) {
        var px = 10 + r() * (CW - 20), rad = 4 + r() * 7, py = CH - 4 - rad * (0.5 + r() * 0.6);
        for (var y = 0; y < CH; y++) for (var x = 0; x < CW; x++) { var dx = (x - px) / (rad * 1.35), dy = (y - py) / rad; if (dx * dx + dy * dy <= 1 && y <= CH - 4) mask[y * CW + x] = 1; }
      }
      // a flat base
      for (var x2 = 0; x2 < CW; x2++) { var any = false; for (var y2 = 0; y2 < CH; y2++) if (mask[y2 * CW + x2]) any = true; if (any) for (var y3 = CH - 7; y3 <= CH - 4; y3++) if (mask[(y3 - 2) * CW + x2] || mask[y3 * CW + x2]) mask[y3 * CW + x2] = 1; }
      var img = c.createImageData(CW, CH), d = img.data;
      for (var y4 = 0; y4 < CH; y4++) for (var x4 = 0; x4 < CW; x4++) {
        var o = (y4 * CW + x4) * 4; if (!mask[y4 * CW + x4]) { d[o + 3] = 0; continue; }
        var topEdge = y4 < 2 || !mask[(y4 - 2) * CW + x4], belly = y4 >= CH - 6 || !mask[Math.min(CH - 1, y4 + 3) * CW + x4];
        var v = topEdge ? 255 : belly ? 168 : 222;
        d[o] = v; d[o + 1] = v; d[o + 2] = Math.min(255, v + 6); d[o + 3] = 255;
      }
      c.putImageData(img, 0, CH * k);
    }
    cloudCv = cv;
    return cv;
  }
  function clouds(THREE, r, n, tint, elMax) {
    var b = new Boards(), map = texOf(THREE, cloudAtlas());
    for (var k = 0; k < n; k++) {
      var az = r() * Math.PI * 2, el = (4 + Math.pow(r(), 1.6) * (elMax - 4)) * Math.PI / 180, w = 380 + r() * 520, q = Math.floor(r() * 4);
      b.add(az, el, 2500, w, w * 24 / 64, [0, 1 - (q + 1) / 4, 1, 1 - q / 4], lin(THREE, tint(az, el)));
    }
    return b.mesh(THREE, map, ORD.clouds);
  }

  // ---- a disc: the sun or the moon, pixel art
  function discTex(kind) {
    var N = 32, cv = canvas(N, N), c = cv.getContext('2d'), img = c.createImageData(N, N), d = img.data, r = rng(kind === 'moon' ? 77 : 55);
    var craters = kind === 'moon' ? [[11, 12, 4], [19, 18, 5], [20, 9, 2.5], [10, 21, 2.5], [15, 25, 2], [24, 13, 2]] : [];
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var dx = x + 0.5 - N / 2, dy = y + 0.5 - N / 2, rr = Math.sqrt(dx * dx + dy * dy), o = (y * N + x) * 4;
      if (rr > N / 2 - 1) { d[o + 3] = 0; continue; }
      var col;
      if (kind === 'moon') {
        col = [232, 230, 214];
        craters.forEach(function (cr) { var ex = x - cr[0], ey = y - cr[1]; if (ex * ex + ey * ey < cr[2] * cr[2]) col = [196, 198, 190]; });
        if (dx + dy > N * 0.42) col = [col[0] - 34, col[1] - 32, col[2] - 22];   // the shaded limb
      } else col = rr > N / 2 - 3.5 ? [255, 236, 170] : [255, 252, 232];
      d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    return cv;
  }

  // ---- ridges: a ring of hills round (cx, cz) (world), each column a
  // base (in the haze), a middle and a top; h(a): its height at angle a;
  // cols(a, h, top): [base, mid, top] sRGB colours
  function Ridge() { this.p = []; this.c = []; }
  Ridge.prototype.ring = function (THREE, cx, cz, RR, N, hFn, colFn, rWob) {
    var P = this.p, Cc = this.c, prev = null;
    for (var k = 0; k <= N; k++) {
      var a = k / N * Math.PI * 2, h = hFn(a), rad = RR * (1 + (rWob ? rWob(a) : 0)), x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad, cl = colFn(a, h);
      var col = { b: [x, -12, z], m: [x, h * 0.55, z], t: [x, h, z], cb: lin(THREE, cl[0]), cm: lin(THREE, cl[1]), ct: lin(THREE, cl[2]) };
      if (prev) {
        var q = function (A, B, Cv, Dv, ca, cb, cc, cd) { P.push.apply(P, A.concat(B, Cv, A, Cv, Dv)); Cc.push.apply(Cc, ca.concat(cb, cc, ca, cc, cd)); };
        q(prev.b, col.b, col.m, prev.m, prev.cb, col.cb, col.cm, prev.cm);
        q(prev.m, col.m, col.t, prev.t, prev.cm, col.cm, col.ct, prev.ct);
      }
      prev = col;
    }
  };
  Ridge.prototype.mesh = function (THREE, back) {
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, depthWrite: !back, depthTest: !back }));
    if (back) { m.renderOrder = ORD.back; m.frustumCulled = false; }
    return m;
  };
  // a ridge line: a few sines (seeded) and some roughness, 0..1
  function ridgeFn(r, rough) {
    var w = []; for (var k = 0; k < 5; k++) w.push({ f: [2, 3, 5, 8, 13][k] + Math.floor(r() * 3), p: r() * 6.283, a: [1, 0.7, 0.45, 0.3, 0.2][k] });
    var nz = []; for (k = 0; k < 720; k++) nz.push(r());
    return function (a) {
      var s = 0, t = 0; w.forEach(function (o) { s += o.a * (0.5 + 0.5 * Math.sin(a * o.f + o.p)); t += o.a; });
      var i = ((a / 6.2832 * 720) % 720 + 720) % 720, i0 = Math.floor(i), f = i - i0, n2 = nz[i0] * (1 - f) + nz[(i0 + 1) % 720] * f;
      return clamp(s / t * (1 - rough) + n2 * rough, 0, 1);
    };
  }

  // the track's reach from (cx, cy) (track coordinates) by angle (world
  // angle: x, z = -y), walls included: bins of 128, each the max of itself
  // and its neighbours
  function reach(geo, cx, cy) {
    var B = 128, out = new Float64Array(B), i;
    for (i = 0; i < geo.n; i++) {
      var off = Math.max(geo.wallL[i], geo.wallR[i]) + 4;
      [1, -1].forEach(function (sd) {
        var x = geo.X[i] + geo.nx[i] * off * sd - cx, y = geo.Y[i] + geo.ny[i] * off * sd - cy, a = Math.atan2(-y, x), b = ((Math.round(a / 6.2832 * B) % B) + B) % B;
        out[b] = Math.max(out[b], Math.hypot(x, y));
      });
    }
    var sm = new Float64Array(B);
    for (i = 0; i < B; i++) sm[i] = Math.max(out[(i - 2 + B) % B], out[(i - 1 + B) % B], out[i], out[(i + 1) % B], out[(i + 2) % B]);
    return function (a) { var f = ((a / 6.2832 * B) % B + B) % B, i0 = Math.floor(f), t = f - i0; return sm[i0] * (1 - t) + sm[(i0 + 1) % B] * t; };
  }
  // the longest straight's direction of travel (world angle)
  function mainStraight(geo) {
    var n = geo.n, best = [0, 0], s0 = -1, i;
    function ang(q) { return Math.atan2(geo.ty[q], geo.tx[q]); }
    for (i = 0; i < 2 * n; i++) {
      var d = ang((i + 1) % n) - ang(i % n); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      var ok = Math.abs(d) < 0.012; if (ok && s0 < 0) s0 = i; if (!ok && s0 >= 0) { if (i - s0 > best[1] - best[0]) best = [s0, i]; s0 = -1; }
    }
    var q = (best[0] + ((best[1] - best[0]) >> 1)) % n;
    return Math.atan2(-geo.ty[q], geo.tx[q]);
  }
  // the camera's sky: follows it across the ground
  function follower(THREE, scene) {
    var g = new THREE.Group(); scene.add(g);
    return { g: g, at: function (cam) { if (cam) { g.position.x = cam.position.x; g.position.z = cam.position.z; } } };
  }

  // ===================================================================== day
  // scene, geo, R / cx / cy (buildTrack's, track coordinates), sun: the
  // sunlight's position (world, from the track's centre)
  D.skyDay = function (scene, geo, o) {
    var THREE = globalThis.THREE, G3 = D.G3, r = rng(31337 + geo.n), R = o.R, cxw = o.cx, czw = -o.cy;
    var HAZE = css('#cfe0ea'), MID = css('#7fb2e6'), ZEN = css('#3470c8'), SUNC = css('#fff6dc');
    var sunAz = Math.atan2(o.sun[2], o.sun[0]), sunEl = 15 * Math.PI / 180, sunDir = dirOf(sunAz, sunEl);
    var F = follower(THREE, scene);
    // the sky: haze at the horizon, blue overhead, the sun's glow
    F.g.add(dome(THREE, function (dir) {
      var el = Math.asin(clamp(dir[1], -1, 1)), t = Math.max(0, el) / (Math.PI / 2);
      var col = t < 0.16 ? mix(HAZE, MID, Math.pow(t / 0.16, 0.8)) : mix(MID, ZEN, Math.pow((t - 0.16) / 0.84, 0.7));
      var cs = Math.max(0, dot(dir, sunDir)), g = Math.pow(cs, 90) * 0.95 + Math.pow(cs, 10) * 0.22 + (el < 0.25 ? Math.pow(cs, 3) * 0.12 * (1 - el / 0.25) : 0);
      return mix(col, SUNC, clamp(g, 0, 1));
    }, 10));
    // the sun
    var sb = new Boards(); sb.add(sunAz, sunEl, 2700, 150, 150, [0, 0, 1, 1], [1, 1, 1]);
    F.g.add(sb.mesh(THREE, texOf(THREE, discTex('sun')), ORD.disc));
    // clouds: white, warmer near the sun
    F.g.add(clouds(THREE, r, 16, function (az, el) { var k = Math.max(0, dot(dirOf(az, el), sunDir)); return mix([1, 1, 1], [1, 0.96, 0.86], Math.pow(k, 4)); }, 17));
    // the farthest mountains (part of the sky): snow on the peaks, pale with distance
    var mtn = ridgeFn(r, 0.18), back = new Ridge(), ROCK = css('#6d7e9c'), SNOW = css('#f3f7ff');
    back.ring(THREE, 0, 0, 2950, 240, function (a) { return 80 + 400 * Math.pow(mtn(a), 1.5); }, function (a, h) {
      var lit = 1 + 0.1 * Math.cos(a - sunAz), rock = mix(mul(ROCK, lit), HAZE, 0.3), top = h > 260 ? mix(mul(SNOW, lit), HAZE, 0.15) : mix(rock, mul(ROCK, lit * 1.1), 0.25);
      return [HAZE, mix(rock, HAZE, 0.25), top];
    });
    F.g.add(back.mesh(THREE, true));
    // two rings of hills on the ground, nearer and greener
    var hills = new Ridge(), h1 = ridgeFn(r, 0.1), h2 = ridgeFn(r, 0.06), wob = ridgeFn(r, 0);
    var far = Math.min(R * 3.3, 3700 - R * 1.05), near = Math.min(R * 2.5, far - 380);
    hills.ring(THREE, cxw, czw, far, 200, function (a) { return 50 + 130 * h1(a); }, function (a) {
      var lit = 1 + 0.12 * Math.cos(a - sunAz), c = mix(mul(css('#5a7f72'), lit), HAZE, 0.4); return [HAZE, mix(c, HAZE, 0.2), c];
    }, function (a) { return (wob(a) - 0.5) * 0.08; });
    hills.ring(THREE, cxw, czw, near, 180, function (a) { return 30 + 85 * h2(a); }, function (a) {
      var lit = 1 + 0.12 * Math.cos(a - sunAz), c = mix(mul(css('#4f7d45'), lit), HAZE, 0.26); return [HAZE, mix(c, HAZE, 0.25), c];
    }, function (a) { return (wob(a + 2) - 0.5) * 0.1; });
    scene.add(hills.mesh(THREE, false));
    // the forest round the circuit, clear of the track, with a gap for the town
    var rc = reach(geo, o.cx, o.cy), pile = new G3.Pile(), townAz = mainStraight(geo) + 0.35, gap = 0.09;
    var leaf = [G3.C('#2a5e2a'), G3.C('#326b2e'), G3.C('#3b7533')], fill = G3.C('#2a5a29');
    var step = 7, perim = 2 * Math.PI * R * 1.2, nT = Math.round(perim / step), lastTop = null;
    for (var k = 0; k <= nT; k++) {
      var a = k / nT * Math.PI * 2;
      if (Math.abs(dAz(a, townAz)) < gap) { lastTop = null; continue; }
      var rad = Math.min(R * 1.6, Math.max(R * 0.85, rc(a) + 110)) + (r() - 0.5) * 24, x = cxw + Math.cos(a) * rad, z = czw + Math.sin(a) * rad;
      var th2 = 11 + r() * 9, tw = 5 + r() * 4, ta = a + Math.PI / 2, ux = Math.cos(ta), uz = Math.sin(ta);
      pile.tri([x - ux * tw, 3, z - uz * tw], [x + ux * tw, 3, z + uz * tw], [x, th2, z], leaf[k % 3]);
      if (lastTop) pile.quad(lastTop[0], [x, 0, z], [x, th2 * 0.45, z], lastTop[1], fill);
      lastTop = [[x, 0, z], [x, th2 * 0.45, z]];
      // a second row behind, taller
      var x2 = cxw + Math.cos(a) * (rad + 14), z2 = czw + Math.sin(a) * (rad + 14), th3 = 14 + r() * 10;
      pile.tri([x2 - ux * tw * 1.1, 2, z2 - uz * tw * 1.1], [x2 + ux * tw * 1.1, 2, z2 + uz * tw * 1.1], [x2, th3, z2], leaf[(k + 1) % 3]);
    }
    // the town in the gap: houses with pitched roofs, a church, the water tower
    var tr0 = Math.min(R * 1.6, Math.max(R * 0.85, rc(townAz) + 110)) + 30;
    function house(a, rad, w, d, hh, wall, roof) {
      var x = cxw + Math.cos(a) * rad, z = czw + Math.sin(a) * rad, ca = Math.cos(a + 1.3), sa = Math.sin(a + 1.3);
      function P(u, v, y) { return [x + ca * u - sa * v, y, z + sa * u + ca * v]; }
      var A = P(-w / 2, -d / 2, 0), B = P(w / 2, -d / 2, 0), Cc = P(w / 2, d / 2, 0), Dd = P(-w / 2, d / 2, 0), A2 = P(-w / 2, -d / 2, hh), B2 = P(w / 2, -d / 2, hh), C2 = P(w / 2, d / 2, hh), D2 = P(-w / 2, d / 2, hh);
      var wc = G3.C(wall), wc2 = G3.shade(wall, 0.82), rf = G3.C(roof), rf2 = G3.shade(roof, 0.8), R1 = P(-w / 2, 0, hh + d * 0.45), R2 = P(w / 2, 0, hh + d * 0.45);
      pile.quad(A, B, B2, A2, wc); pile.quad(B, Cc, C2, B2, wc2); pile.quad(Cc, Dd, D2, C2, wc); pile.quad(Dd, A, A2, D2, wc2);
      pile.quad(A2, B2, R2, R1, rf); pile.quad(C2, D2, R1, R2, rf2); pile.tri(B2, C2, R2, wc2); pile.tri(D2, A2, R1, wc2);
    }
    var walls = ['#e9e2d0', '#d8cdb4', '#f1ece0', '#c9b89a', '#e3d6c0'], roofs = ['#9a3b2e', '#7a4a3a', '#5d6470', '#8c5a3c'];
    for (k = 0; k < 26; k++) {
      var ha = townAz + (r() * 2 - 1) * gap * 0.85, hr = tr0 + r() * 90;
      house(ha, hr, 7 + r() * 7, 6 + r() * 4, 3.5 + r() * 3, walls[k % 5], roofs[k % 4]);
    }
    // the church: a tall nave and a steeple
    house(townAz - gap * 0.3, tr0 + 60, 9, 16, 8, '#eeeae0', '#5d6470');
    var sx = cxw + Math.cos(townAz - gap * 0.3) * (tr0 + 52), sz = czw + Math.sin(townAz - gap * 0.3) * (tr0 + 52);
    pile.quad([sx - 2, 0, sz], [sx + 2, 0, sz], [sx + 2, 18, sz], [sx - 2, 18, sz], G3.C('#eeeae0')); pile.quad([sx, 0, sz - 2], [sx, 0, sz + 2], [sx, 18, sz + 2], [sx, 18, sz - 2], G3.shade('#eeeae0', 0.85));
    pile.tri([sx - 2.4, 18, sz], [sx + 2.4, 18, sz], [sx, 27, sz], G3.C('#5d6470')); pile.tri([sx, 18, sz - 2.4], [sx, 18, sz + 2.4], [sx, 27, sz], G3.shade('#5d6470', 0.8));
    // the water tower: four legs, a round tank, a cone roof
    var wa = townAz + gap * 0.35, wr = tr0 + 70, wx = cxw + Math.cos(wa) * wr, wz = czw + Math.sin(wa) * wr, TH = 24, TR = 6.5, legC = G3.C('#7c8794');
    [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(function (s) {
      var lx = wx + s[0] * TR * 0.62, lz = wz + s[1] * TR * 0.62, ix = wx + s[0] * 1.2, iz = wz + s[1] * 1.2;
      pile.quad([lx - 0.4, 0, lz], [lx + 0.4, 0, lz], [ix + 0.4, TH, iz], [ix - 0.4, TH, iz], legC); pile.quad([lx, 0, lz - 0.4], [lx, 0, lz + 0.4], [ix, TH, iz + 0.4], [ix, TH, iz - 0.4], legC);
    });
    for (k = 0; k < 10; k++) {
      var b1 = k / 10 * Math.PI * 2, b2 = (k + 1) / 10 * Math.PI * 2, p1 = [wx + Math.cos(b1) * TR, wz + Math.sin(b1) * TR], p2 = [wx + Math.cos(b2) * TR, wz + Math.sin(b2) * TR];
      var tc = G3.shade('#b9cfe0', 0.8 + 0.2 * Math.cos((b1 + b2) / 2 - sunAz));
      pile.quad([p1[0], TH, p1[1]], [p2[0], TH, p2[1]], [p2[0], TH + 8, p2[1]], [p1[0], TH + 8, p1[1]], tc);
      pile.tri([p1[0], TH + 8, p1[1]], [p2[0], TH + 8, p2[1]], [wx, TH + 12, wz], G3.shade('#8a99a8', 0.85 + 0.15 * Math.cos((b1 + b2) / 2 - sunAz)));
      pile.tri([p1[0], TH, p1[1]], [p2[0], TH, p2[1]], [wx, TH - 2, wz], G3.C('#6f7c88'));
    }
    scene.add(pile.mesh());
    return { update: function (dt, cam) { F.at(cam); }, town: [wx, wz] };
  };

  // =================================================================== night
  // th: the circuit's palette (drive3dworld.js TH); T: its theme;
  // o: { cx, cy, R } (track coordinates)
  D.skyNight = function (scene, geo, th, T, o) {
    var THREE = globalThis.THREE, G3 = D.G3, r = rng(9001 + geo.n), R = o.R, cxw = o.cx, czw = -o.cy, i, k;
    var FOG = css('#' + ('000000' + th.fog.toString(16)).slice(-6)), LOW = css(th.skyLow), TOP = css(th.skyTop), GLOW = th.glow ? css(th.glow) : null;
    var moonAz = mainStraight(geo) + 0.12, moonEl = 13 * Math.PI / 180, moonDir = dirOf(moonAz, moonEl), MOONG = css('#4a5a86');
    var F = follower(THREE, scene);
    var dm = dome(THREE, function (dir) {
      var el = Math.asin(clamp(dir[1], -1, 1)), t = Math.max(0, el) / (Math.PI / 2), H = 0.1;
      if (el <= 0) return FOG;
      var col = el < H ? mix(FOG, LOW, Math.pow(el / H, 0.8)) : mix(LOW, TOP, Math.pow((el - H) / (Math.PI / 2 - H), 0.45));
      if (GLOW) { var gk = Math.max(0, 1 - Math.abs(dAz(azOf(dir), th.glowAt)) / 1.3) * Math.max(0, 1 - t * 4); col = mix(col, GLOW, gk * 0.8); }
      var cm = Math.max(0, dot(dir, moonDir)); col = mix(col, MOONG, Math.pow(cm, 60) * 0.7 + Math.pow(cm, 12) * 0.18);
      return col;
    }, 6);
    F.g.add(dm);
    // stars, above the haze
    var sp = [];
    for (i = 0; i < 700; i++) { var sa = r() * Math.PI * 2, el = 0.12 + Math.pow(r(), 0.7) * 1.3, sd = dirOf(sa, el); if (dot(sd, moonDir) > 0.985) continue; sp.push(sd[0] * 2800, sd[1] * 2800, sd[2] * 2800); }
    var sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    var stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: new THREE.Color(0xc8d0e8), size: 1.3, sizeAttenuation: false, fog: false, depthWrite: false, depthTest: false }));
    stars.renderOrder = ORD.stars; stars.frustumCulled = false; F.g.add(stars);
    // the moon, low over the main straight
    var mb = new Boards(); mb.add(moonAz, moonEl, 2600, 135, 135, [0, 0, 1, 1], [1, 1, 1]);
    F.g.add(mb.mesh(THREE, texOf(THREE, discTex('moon')), ORD.disc));
    // dark clouds, lit from below by the city's glow, rimmed by the moon
    var CL = css('#1b2034');
    F.g.add(clouds(THREE, r, T === 'canyon' ? 7 : 10, function (az, el) {
      var c = CL;
      if (GLOW) c = mix(c, mix(GLOW, [1, 1, 1], 0.15), Math.max(0, 1 - Math.abs(dAz(az, th.glowAt)) / 1.1) * 0.75);
      return mix(c, css('#56658f'), Math.pow(Math.max(0, dot(dirOf(az, el), moonDir)), 6) * 0.6);
    }, 13));
    // the farthest ridge (part of the sky): Route 99's hills behind the
    // skyline, the canyon's last ridge; a low one elsewhere
    var back = new Ridge(), rf = ridgeFn(r, 0.15), hMax = T === 'canyon' ? 230 : T === 'highway' ? 170 : 70;
    var BK = T === 'canyon' ? css('#121a2c') : css('#0b0e18'), RIM = css('#3a4a70');
    back.ring(THREE, 0, 0, 2950, 200, function (a) { return 20 + hMax * Math.pow(rf(a), 1.4); }, function (a) {
      var mk = Math.max(0, Math.cos(dAz(a, moonAz))), top = mix(BK, RIM, mk * (T === 'canyon' ? 0.5 : 0.25));
      return [FOG, mix(BK, FOG, 0.35), top];
    });
    F.g.add(back.mesh(THREE, true));
    // the canyon: two nearer ridges, darker the nearer
    var rc = reach(geo, o.cx, o.cy);
    if (T === 'canyon') {
      var near = new Ridge(), c1 = ridgeFn(r, 0.2), c2 = ridgeFn(r, 0.2);
      [[Math.max(R * 2.2, 1250), c2, 150, css('#0d1322'), 0.42], [Math.max(R * 1.55, 880), c1, 110, css('#080b14'), 0.3]].forEach(function (L) {
        near.ring(THREE, cxw, czw, L[0], 180, function (a) { return 30 + L[2] * Math.pow(L[1](a), 1.3); }, function (a) {
          var mk = Math.max(0, Math.cos(dAz(a, moonAz))); return [FOG, mix(L[3], FOG, 0.2), mix(L[3], RIM, mk * L[4])];
        }, function (a) { return Math.max(0, (rc(a) + 160) / L[0] - 1); });
      });
      scene.add(near.mesh(THREE, false));
    }
    // a haze band at the foot of the skyline and the hills
    var hz = { p: [], c: [] }, HR = R * 2.08, HH = 70, fogL = lin(THREE, FOG);
    for (k = 0; k < 96; k++) {
      var a1 = k / 96 * Math.PI * 2, a2 = (k + 1) / 96 * Math.PI * 2;
      var A = [cxw + Math.cos(a1) * HR, -2, czw + Math.sin(a1) * HR], B = [cxw + Math.cos(a2) * HR, -2, czw + Math.sin(a2) * HR];
      var A2 = [A[0], HH, A[2]], B2 = [B[0], HH, B[2]];
      hz.p.push.apply(hz.p, A.concat(B, B2, A, B2, A2));
      for (var q = 0; q < 6; q++) hz.c.push(fogL[0], fogL[1], fogL[2], [1, 1, 0, 1, 0, 0][q]);
    }
    var hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(hz.p, 3)); hg.setAttribute('color', new THREE.Float32BufferAttribute(hz.c, 4));
    var haze = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, fog: false, depthWrite: false }));
    haze.frustumCulled = false; if (T !== 'canyon') scene.add(haze);
    // glows: the red tower lights blink in two sets; the bay's reflections
    var gtex = (function () {
      var N = 16, cv = canvas(N, N), c = cv.getContext('2d'), g = c.createRadialGradient(8, 8, 0, 8, 8, 8);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, N, N); var t = new THREE.CanvasTexture(cv); return t;
    })();
    var blink = [];
    function redLights(list) {
      [[], []].forEach(function (pos, s) {
        list.forEach(function (p, j) { if ((j & 1) === s) pos.push(p[0], p[1], p[2]); });
        if (!pos.length) return;
        var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        var pts = new THREE.Points(g, new THREE.PointsMaterial({ color: new THREE.Color(1, 0.12, 0.08), size: 9, map: gtex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, fog: false }));
        scene.add(pts); blink.push({ p: pts, off: s * 0.95 });
      });
    }
    var api = { dome: dm, t: 0 };
    // after the circuit's scenery: the buildings (each { x, y, w, d, h, a, sky })
    api.addScenery = function (blds) {
      var tops = blds.filter(function (b) { return b.h > 55; }).sort(function (a, b) { return b.h - a.h; }).slice(0, T === 'downtown' ? 40 : 18);
      var ant = new G3.Pile(), red = [];
      tops.forEach(function (b, j) {
        var x = b.x, y = b.y, hgt = b.h + 6 + (j % 3) * 4;
        if (T === 'downtown' || j % 2 === 0) { ant.quad(G3.W(x - 0.3, y, b.h), G3.W(x + 0.3, y, b.h), G3.W(x + 0.3, y, hgt), G3.W(x - 0.3, y, hgt), G3.C('#3a3d46')); ant.quad(G3.W(x, y - 0.3, b.h), G3.W(x, y + 0.3, b.h), G3.W(x, y + 0.3, hgt), G3.W(x, y - 0.3, hgt), G3.C('#2c2f36')); }
        else hgt = b.h + 0.6;
        red.push(G3.W(x, y, hgt + 0.4));
      });
      if (ant.p.length) scene.add(ant.mesh());
      redLights(red);
      // the airfield: the bay between the field and the city, the city's
      // lights on the water
      if (T === 'airfield') {
        var wp = [], wc = [], WATER = lin(THREE, css('#04070f')), rp = [], rcol = [];
        for (k = 0; k < 48; k++) {
          var b1 = th.glowAt - 1.15 + k / 48 * 2.3, b2 = th.glowAt - 1.15 + (k + 1) / 48 * 2.3, i1 = rc(b1) + 70, i2 = rc(b2) + 70, oR = R * 2.17;
          if (i1 >= oR || i2 >= oR) continue;
          var P1 = [cxw + Math.cos(b1) * i1, 0.06, czw + Math.sin(b1) * i1], P2 = [cxw + Math.cos(b2) * i2, 0.06, czw + Math.sin(b2) * i2], P3 = [cxw + Math.cos(b2) * oR, 0.06, czw + Math.sin(b2) * oR], P4 = [cxw + Math.cos(b1) * oR, 0.06, czw + Math.sin(b1) * oR];
          wp.push.apply(wp, P1.concat(P2, P3, P1, P3, P4)); for (q = 0; q < 6; q++) wc.push(WATER[0], WATER[1], WATER[2]);
        }
        var wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setAttribute('color', new THREE.Float32BufferAttribute(wc, 3));
        scene.add(new THREE.Mesh(wg, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })));
        // each skyline tower's lights, a shimmering column on the water toward the track
        blds.filter(function (b) { return b.sky; }).forEach(function (b) {
          var bx = b.x - o.cx, by = b.y - o.cy, dist = Math.hypot(bx, by), ux = bx / dist, uy = by / dist, len = 220 + b.h * 2, ww = b.w * 0.7;
          var shore = rc(Math.atan2(-by, bx)) + 70; if (dist - len < shore) len = Math.max(40, dist - shore);
          var warm = r() < 0.75, cc = warm ? [1, 0.72, 0.32] : [0.55, 0.8, 1];
          for (var s = 0; s < 5; s++) {
            var d0 = dist - 8 - s * len / 5, d1 = dist - 8 - (s + 1) * len / 5, w0 = ww * (1 - s * 0.12), a0 = 0.55 * (1 - s / 6), jit = (r() - 0.5) * ww * 0.6;
            var px = -uy, py = ux;
            var Q = [G3.W(o.cx + ux * d0 + px * (w0 + jit), o.cy + uy * d0 + py * (w0 + jit), 0.1), G3.W(o.cx + ux * d0 - px * w0, o.cy + uy * d0 - py * w0, 0.1), G3.W(o.cx + ux * d1 - px * w0 * 0.8, o.cy + uy * d1 - py * w0 * 0.8, 0.1), G3.W(o.cx + ux * d1 + px * w0 * 0.8, o.cy + uy * d1 + py * w0 * 0.8, 0.1)];
            rp.push.apply(rp, Q[0].concat(Q[1], Q[2], Q[0], Q[2], Q[3]));
            for (q = 0; q < 6; q++) rcol.push(cc[0] * a0, cc[1] * a0, cc[2] * a0);
          }
        });
        if (rp.length) {
          var rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); rg.setAttribute('color', new THREE.Float32BufferAttribute(rcol, 3));
          var refl = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
          scene.add(refl);
        }
      }
    };
    // FAA-style red obstruction lights: about 30 flashes a minute
    api.update = function (dt, cam) {
      F.at(cam); api.t += dt || 0;
      blink.forEach(function (b) { b.p.visible = ((api.t + b.off) % 2) < 0.7; });
    };
    return api;
  };
})();
