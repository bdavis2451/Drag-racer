// ===========================================================================
// DRIVE 3D SURFACE - the ground the cars run on (the maps polish, phase B:
// docs/features/maps-polish.md). Asphalt in pixel art (grain; on the street
// circuits patches and cracks too), rubber laid into every braking zone
// along the racing line, Pixel Raceway's grass mown in stripes and gravel
// traps on the outside of its big corners. Small textures: crisp pixels up
// close, worked down to their average colour far away (mipmaps), so the
// distance doesn't shimmer.
// ===========================================================================
(function () {
  var DR = globalThis.DR, D = DR.Drive;
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  var cache = {};
  // a canvas texture: pixels close up, their average far away
  function tex(THREE, key, N, draw) {
    if (cache[key]) return cache[key];
    var cv = document.createElement('canvas'); cv.width = N; cv.height = N;
    var c = cv.getContext('2d'), img = c.createImageData(N, N);
    draw(img.data, N);
    c.putImageData(img, 0, 0);
    var t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
    if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    return (cache[key] = t);
  }
  function put(d, N, x, y, v) { x = ((x % N) + N) % N; y = ((y % N) + N) % N; var o = (y * N + x) * 4; d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255; }
  // asphalt, as a brightness the road's own colour is multiplied by (about
  // 0.88 on average); 'street': worn, with patches and a crack or two
  D.ASPH_AVG = 0.88;
  function asphalt(THREE, street) {
    return tex(THREE, street ? 'asph-street' : 'asph-race', 64, function (d, N) {
      var r = rng(street ? 777 : 555), x, y, k;
      function g(v) { var c = Math.round(255 * v); return [c, c, c]; }
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
        var q = r(), v = q < 0.14 ? 0.8 : q < 0.26 ? 0.95 : q < 0.285 ? 1 : 0.88;
        put(d, N, x, y, g(v));
      }
      if (!street) return;
      // patches: squares of newer, darker asphalt with a lighter seam
      for (k = 0; k < 3; k++) {
        var px = Math.floor(r() * N), py = Math.floor(r() * N), w = 8 + Math.floor(r() * 12), h = 6 + Math.floor(r() * 10);
        for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var edge = x === 0 || y === 0 || x === w - 1 || y === h - 1; put(d, N, px + x, py + y, g(edge ? 0.93 : r() < 0.1 ? 0.84 : 0.78)); }
      }
      // a crack: a wandering dark line
      for (k = 0; k < 2; k++) {
        var cx = Math.floor(r() * N), cy = Math.floor(r() * N), len = 14 + Math.floor(r() * 18), dir = r() < 0.5 ? 1 : -1;
        for (var s = 0; s < len; s++) { put(d, N, cx, cy, g(0.66)); cx += r() < 0.7 ? 1 : 0; cy += r() < 0.45 ? dir : 0; }
      }
    });
  }
  // the road: a textured strip on the centreline's distance (one tile every
  // 5 m), the circuit's colour on it, lit like the rest; tint: the road's
  // colour (hex) as it was, before the texture
  D.roadMesh = function (THREE, geo, tint, street) {
    var n = geo.n, X = geo.X, Y = geo.Y, half = geo.half, TILE = 5, p = [], uv = [], c = [], i;
    var t = new THREE.Color(tint); t.multiplyScalar(1 / D.ASPH_AVG);
    function P(q, o) { return [X[q] + geo.nx[q] * o, 0.01, -(Y[q] + geo.ny[q] * o)]; }
    for (i = 0; i < n; i++) {
      var j = (i + 1) % n, sa = geo.s[i] / TILE, sb = geo.s[i + 1] / TILE;
      var A = P(i, half), B = P(j, half), Cc = P(j, -half), Dd = P(i, -half);
      p.push.apply(p, A.concat(B, Cc, A, Cc, Dd));
      uv.push(sa, 2 * half / TILE, sb, 2 * half / TILE, sb, 0, sa, 2 * half / TILE, sb, 0, sa, 0);
      for (var q = 0; q < 6; q++) c.push(t.r, t.g, t.b);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    g.computeVertexNormals();
    var m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: asphalt(THREE, street), vertexColors: true, side: THREE.DoubleSide }));
    m.userData.surface = street ? 'road-street' : 'road-race';
    return m;
  };
  // rubber laid down where the cars brake (owner, Dec 16: "rubber that's
  // been laid down by many cars taking the corner hard", not one car's
  // marks): through every corner of the racing line, from where braking
  // starts to the exit, a worn groove (a broad faint band), many faint
  // streak pairs at slightly different lines, starts and lengths (cars
  // braking a little earlier, later, wider, tighter), darkest where they all
  // brake and round the apex, and lighter marks out of the corner where they
  // power away
  D.skidMarks = function (THREE, geo, track, lap) {
    if (!track.lx || !lap || !lap.state) return null;
    var n = track.lx.length, p = [], c = [], r = rng(31 + n), i, corners = [], s0 = -1;
    // a corner: a braking run (state 3) and the cornering after it (2), to
    // where it's flat out again (1)
    for (i = 0; i < n; i++) {
      if (lap.state[i] === 3 && s0 < 0) s0 = i;
      if (s0 >= 0 && lap.state[i] === 1) { if (i - s0 >= 4) corners.push([s0, i]); s0 = -1; }
    }
    if (s0 >= 0) { var e0 = 0; while (e0 < n && lap.state[e0] !== 1) e0++; if (n - s0 + e0 >= 4) corners.push([s0, n + e0]); }
    var RUB = new THREE.Color('#121214');
    function at(q) { return ((q % n) + n) % n; }
    // a strip along the line from a to e (track points), at lat (m) off the
    // line, w wide, its darkness k(f) along it (f 0..1)
    function strip(a, e, lat, w, k) {
      var L = Math.max(1, e - a);
      for (var q = a; q < e; q++) {
        var q0 = at(q), q1 = at(q + 1), dx = track.lx[q1] - track.lx[q0], dy = track.ly[q1] - track.ly[q0], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
        function V(qq, off) { return [track.lx[qq] + nx * off, 0.014, -(track.ly[qq] + ny * off)]; }
        var A = V(q0, lat - w / 2), B = V(q1, lat - w / 2), Cc = V(q1, lat + w / 2), Dd = V(q0, lat + w / 2), k0 = Math.max(0, k((q - a) / L)), k1 = Math.max(0, k((q + 1 - a) / L));
        p.push.apply(p, A.concat(B, Cc, A, Cc, Dd));
        [k0, k1, k1, k0, k1, k0].forEach(function (al) { c.push(RUB.r, RUB.g, RUB.b, al); });
      }
    }
    function bell(f, inn, out) { return Math.min(1, f / inn, (1 - f) / out); }
    corners.forEach(function (cn) {
      var a = cn[0], e = cn[1], L = e - a;
      // the groove: a wide faint band, darker in the braking zone
      // (two layers: the wide worn band and its darker middle)
      strip(a - 3, e + 4, 0, 3.2, function (f) { return 0.13 * bell(f, 0.12, 0.3); });
      strip(a - 1, e + 2, 0, 1.7, function (f) { return 0.13 * bell(f, 0.15, 0.35); });
      // the many cars: faint pairs a car's track apart, each its own line
      for (var k = 0; k < 12; k++) {
        var lat = (r() + r() - 1) * 0.9, a2 = a - 2 + Math.floor(r() * 6), e2 = a + Math.floor(L * (0.55 + r() * 0.5)), dark = 0.09 + r() * 0.11, wd = 0.17 + r() * 0.1;
        [-0.78, 0.78].forEach(function (wv) { strip(a2, e2, lat + wv, wd, function (f) { return dark * bell(f, 0.2, 0.4); }); });
      }
      // out of the corner: shorter, lighter marks where they power away
      for (k = 0; k < 4; k++) {
        var lat3 = (r() - 0.5) * 1.2, a3 = e - Math.floor(L * 0.25) + Math.floor(r() * 4), e3 = e + 6 + Math.floor(r() * 8), d3 = 0.06 + r() * 0.07;
        [-0.78, 0.78].forEach(function (wv) { strip(a3, e3, lat3 + wv, 0.18, function (f) { return d3 * bell(f, 0.15, 0.6); }); });
      }
    });
    if (!p.length) return null;
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
    var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    m.userData.surface = 'skid';
    return m;
  };
  // ---- Pixel Raceway: the grass, mown in stripes (8 m wide)
  D.grassMesh = function (THREE, cx, cy, R) {
    var t = tex(THREE, 'grass', 32, function (d, N) {
      var r = rng(99), A = [74, 154, 60], B = [64, 136, 52];
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
        var base = x < N / 2 ? A : B, q = r(), k = q < 0.12 ? 0.9 : q < 0.2 ? 1.08 : 1;
        put(d, N, x, y, [Math.round(base[0] * k), Math.round(base[1] * k), Math.round(base[2] * k)]);
      }
    });
    var S = 16, x0 = cx - 2 * R, x1 = cx + 2 * R, y0 = cy - 2 * R, y1 = cy + 2 * R, g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, 12, 12), uvA = g.getAttribute('uv'), pos = g.getAttribute('position');
    for (var i = 0; i < uvA.count; i++) uvA.setXY(i, (pos.getX(i) + (x1 - x0) / 2 + x0) / S, (pos.getY(i) + (y1 - y0) / 2 + y0) / S);
    // (laid flat, the plane's x is the track's x and its y the track's y)
    var m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t }));
    m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, -0.02, -(y0 + y1) / 2);
    m.userData.surface = 'grass';
    return m;
  };
  // ---- gravel traps: on the outside of Pixel Raceway's big corners (a
  // corner turning 35 degrees or more), from the kerb to near the wall, wide
  // through the corner and tapering at its ends. Which side of which stretch
  // is gravel (geo, cached): the dash says GRAVEL there (the same grip as the
  // grass)
  D.gravelOf = function (geo) {
    if (geo._gravel) return geo._gravel;
    var n = geo.n, out = new Int8Array(n), i, s0 = -1, zs = 0;
    function head(q) { return Math.atan2(geo.ty[q], geo.tx[q]); }
    for (i = 0; i <= n; i++) {
      var z = i < n ? geo.zone[i] : 0;
      if (z && s0 < 0) { s0 = i; zs = z; }
      if ((!z || z !== zs) && s0 >= 0) {
        var turn = head(i - 1) - head(s0); while (turn > Math.PI) turn -= 2 * Math.PI; while (turn < -Math.PI) turn += 2 * Math.PI;
        if (Math.abs(turn) >= 35 * Math.PI / 180) for (var q = s0 - 2; q < i + 10; q++) out[((q % n) + n) % n] = -zs;
        s0 = -1; if (z) { s0 = i; zs = z; }
      }
    }
    return (geo._gravel = out);
  };
  D.gravelMesh = function (THREE, geo) {
    var gv = D.gravelOf(geo), n = geo.n, X = geo.X, Y = geo.Y, half = geo.half, p = [], uv = [], i;
    var t = tex(THREE, 'gravel', 32, function (d, N) {
      var r = rng(4242);
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) { var q = r(), v = q < 0.18 ? [168, 150, 118] : q < 0.32 ? [222, 206, 172] : q < 0.36 ? [140, 124, 98] : [196, 178, 144]; put(d, N, x, y, v); }
    });
    // the trap's width along its run: tapering in and out
    for (i = 0; i < n; i++) {
      var j = (i + 1) % n, sd = gv[i];
      if (!sd || gv[j] !== sd) continue;
      var a = i, b = i, w2;
      while (gv[(a - 1 + n) % n] === sd && a > i - n) a--;
      while (gv[(b + 1) % n] === sd && b < i + n) b++;
      var L = b - a + 1, fi = (i - a) / L, fj = (j - a) / L;
      function wid(f, q) { var wl = (sd > 0 ? geo.wallL[q] : geo.wallR[q]) - 1.5, inner = half + 1.3; return inner + Math.max(0, wl - inner) * clamp(Math.min(f / 0.2, (1 - f) / 0.25), 0, 1); }
      var inI = half + 1.3, inJ = half + 1.3, oI = wid(fi, i), oJ = wid(fj, j);
      if (oI <= inI + 0.2 && oJ <= inJ + 0.2) continue;
      function P(q, o) { return [X[q] + geo.nx[q] * sd * o, 0.006, -(Y[q] + geo.ny[q] * sd * o)]; }
      var A = P(i, inI), B = P(j, inJ), Cc = P(j, oJ), Dd = P(i, oI);
      p.push.apply(p, A.concat(B, Cc, A, Cc, Dd));
      [A, B, Cc, A, Cc, Dd].forEach(function (v) { uv.push(v[0] / 3, v[2] / 3); });
    }
    if (!p.length) return null;
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    var m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }));
    m.userData.surface = 'gravel';
    return m;
  };
})();
