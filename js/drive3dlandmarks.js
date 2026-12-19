// ===========================================================================
// DRIVE 3D LANDMARKS - things to know each track by (the maps polish, phase
// C: docs/features/maps-polish.md).
//   Pixel Raceway: a roof on the grandstand, advertising boards along the
//     straights, marshal posts before the corners, a footbridge over the
//     back straight, light towers.
//   Bayview Airfield: parked planes, the runway's numbers, a windsock.
//   Route 99: overpasses, writing on the green signs, billboards.
//   Canyon Run: boulders at the foot of the cliff and down the drop.
//   Downtown: traffic lights at the crossings, banners on the fences, water
//     tanks on the roofs.
// Scenery only: the walls, the physics and the rivals are as they were. It
// has its own random numbers, so nothing else on a track moves. The writing
// is the game's 3x5 pixel font, the names the game's own sponsors.
// ===========================================================================
(function () {
  var DR = globalThis.DR, D = DR.Drive;
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }

  // ---- writing and pictures: one canvas per track, cut into cells
  function Atlas(THREE, w0, h0) {
    var cv = document.createElement('canvas'); cv.width = w0; cv.height = h0;
    var c = cv.getContext('2d'), x = 0, y = 0, rh = 0, P = [], U = [], K = [];
    // a w x h cell, painted by draw(ctx, w, h); returns where it is
    this.cell = function (w, h, draw) {
      if (x + w > w0) { x = 0; y += rh + 2; rh = 0; }
      if (y + h > h0) this.over = true;   // (too small a canvas: the tests check)
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); draw(c, w, h); c.restore();
      var e = 0.02, b = { u0: (x + e) / w0, u1: (x + w - e) / w0, v0: 1 - (y + h - e) / h0, v1: 1 - (y + e) / h0 };
      x += w + 2; rh = Math.max(rh, h);
      return b;
    };
    // a cell on a quad: bottom-left, bottom-right, top-right, top-left as
    // the one looking at it sees them; k: its brightness
    this.quad = function (b, A, B, C2, D2, k) {
      P.push.apply(P, A.concat(B, C2, A, C2, D2));
      U.push(b.u0, b.v0, b.u1, b.v0, b.u1, b.v1, b.u0, b.v0, b.u1, b.v1, b.u0, b.v1);
      k = k == null ? 1 : k; for (var i = 0; i < 6; i++) K.push(k, k, k);
    };
    // lit: shaded by the scene's lights (by day, the night's banners);
    // otherwise lit by its own lamps (signs and billboards at night)
    this.mesh = function (lit) {
      if (!P.length) return null;
      var t = new THREE.CanvasTexture(cv);
      t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
      if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
      g.computeVertexNormals();
      var opt = { map: t, vertexColors: true, side: THREE.DoubleSide };
      return new THREE.Mesh(g, lit ? new THREE.MeshLambertMaterial(opt) : new THREE.MeshBasicMaterial(opt));
    };
  }
  function lum(hex) { var v = parseInt(hex.slice(1), 16); return (0.299 * (v >> 16 & 255) + 0.587 * (v >> 8 & 255) + 0.114 * (v & 255)) / 255; }
  function ink(hex) { return lum(hex) > 0.55 ? '#141414' : '#ffffff'; }
  function darker(hex, k) { var v = parseInt(hex.slice(1), 16), f = function (s) { return Math.round((v >> s & 255) * k); }; return 'rgb(' + f(16) + ',' + f(8) + ',' + f(0) + ')'; }
  // a line of writing centred on cx: as big as fits (scale 3, 2 or 1)
  function say(c, s, cx, y, col, w, most) {
    if (!DR.pixText) return 0;
    var sc = most || 3; while (sc > 1 && DR.pixTextW(s, sc) > w) sc--;
    DR.pixText(c, s, Math.round(cx - DR.pixTextW(s, sc) / 2), y, col, sc);
    return sc;
  }
  // the sponsors on the boards: names short enough to read
  function sponsors() {
    var S = DR.SPONSORS || [], want = ['nitro', 'torque', 'slick', 'boost', 'redline', 'apex', 'octane', 'grip', 'pixel', 'volt', 'king', 'turbo'];
    var out = want.map(function (id) { for (var i = 0; i < S.length; i++) if (S[i].id === id) return S[i]; return null; }).filter(Boolean);
    return out.length ? out : [{ name: 'Pixel Raceway', col: '#2f3a8f' }];
  }
  // a board: the sponsor's colour, darker edges, the name
  function boardCell(at, s, w, h) {
    return at.cell(w, h, function (c) {
      c.fillStyle = s.col; c.fillRect(0, 0, w, h);
      c.fillStyle = darker(s.col, 0.7); c.fillRect(0, 0, w, 2); c.fillRect(0, h - 2, w, 2);
      var sc = Math.min(2, Math.max(1, Math.floor((h - 4) / 6)));
      say(c, s.name, w / 2, Math.round((h - 5 * sc) / 2), ink(s.col), w - 6, sc);
    });
  }

  // ---- shared builders on a pile (drive3d.js D.G3)
  function kit(geo) {
    var G3 = D.G3, W = G3.W, C = G3.C, shade = G3.shade, X = geo.X, Y = geo.Y;
    var k = {
      W: W, C: C, shade: shade,
      ang: function (q) { return Math.atan2(geo.ty[q], geo.tx[q]); },
      pt: function (q, off) { return [X[q] + geo.nx[q] * off, Y[q] + geo.ny[q] * off]; },
      wallAt: function (q, sd) { return sd > 0 ? geo.wallL[q] : geo.wallR[q]; },
      clear: function (px, py, m) { var ni = D.nearest(geo, px, py); return Math.hypot(px - X[ni], py - Y[ni]) > Math.max(geo.wallL[ni], geo.wallR[ni]) + m; },
      // a frame at (px, py) turned to a: u along a, v to its left, z up
      frame: function (px, py, a) { var ca = Math.cos(a), sa = Math.sin(a); return function (u, v, z) { return W(px + ca * u - sa * v, py + sa * u + ca * v, z); }; },
      // a box (w along a, d across, hh tall), lit from the top
      box: function (pl, px, py, a, w, d, hh, col, up) {
        var P = k.frame(px, py, a), z0 = up || 0;
        var a1 = P(-w / 2, -d / 2, z0), b1 = P(w / 2, -d / 2, z0), c1 = P(w / 2, d / 2, z0), d1 = P(-w / 2, d / 2, z0);
        var a2 = P(-w / 2, -d / 2, z0 + hh), b2 = P(w / 2, -d / 2, z0 + hh), c2 = P(w / 2, d / 2, z0 + hh), d2 = P(-w / 2, d / 2, z0 + hh);
        pl.quad(a1, b1, b2, a2, shade(col, 0.85)); pl.quad(b1, c1, c2, b2, C(col)); pl.quad(c1, d1, d2, c2, shade(col, 0.85)); pl.quad(d1, a1, a2, d2, C(col));
        pl.quad(a2, b2, c2, d2, shade(col, 1.12));
      },
      // the straights: how long the corner-free run through each point is
      runs: function () {
        var n = geo.n, len = new Int32Array(n), i, s0 = -1, first = -1;
        for (i = 0; i < n; i++) if (geo.zone[i]) { first = i; break; }
        if (first < 0) { len.fill(n); return len; }
        for (var m = 1; m <= n; m++) {
          i = (first + m) % n;
          if (!geo.zone[i] && s0 < 0) s0 = m;
          if ((geo.zone[i] || m === n) && s0 >= 0) { for (var q = s0; q < m; q++) len[(first + q) % n] = m - s0; s0 = -1; }
        }
        return len;
      },
      // how much the track turns from a to b (radians)
      turn: function (a, b) { var d = k.ang(b % geo.n) - k.ang(a % geo.n); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }
    };
    return k;
  }
  // a vertical board along the track at offset o on side sd, from point qa
  // to qb, z0 to z1, facing the road
  // (o: one offset, or [at qa, at qb])
  function sideBoard(at, k, cell, qa, qb, sd, o, z0, z1, kk) {
    var oa = o.length ? o[0] : o, ob = o.length ? o[1] : o, A = k.pt(qa, sd * oa), B = k.pt(qb, sd * ob), W = k.W;
    // (looking out at the left side, along the track is to your right; at the right side, to your left)
    var L = sd > 0 ? A : B, R = sd > 0 ? B : A;
    at.quad(cell, W(L[0], L[1], z0), W(R[0], R[1], z0), W(R[0], R[1], z1), W(L[0], L[1], z1), kk);
  }

  // ===================================================== Pixel Raceway (day)
  // o: { pile } from drive3d.js buildTrack
  D.landmarksDay = function (THREE, scene, geo, track, o) {
    var n = geo.n, X = geo.X, Y = geo.Y, half = geo.half, k = kit(geo), W = k.W, C = k.C, pile = o.pile, r = rng(2601), i, j, q;
    var at = new Atlas(THREE, 512, 256), SP = sponsors(), out = { roof: 0, boards: 0, posts: 0, bridge: 0, towers: 0 }, spots = [];   // (512 wide: three 128-wide cells a row; spots: where each is, for the tests' views)
    var nameCell = at.cell(128, 8, function (c, w, h) { c.fillStyle = '#2f3a8f'; c.fillRect(0, 0, w, h); say(c, 'PIXEL RACEWAY', w / 2, 2, '#ffffff', w - 4, 1); });
    var bCells = SP.map(function (s) { return boardCell(at, s, 128, 16); });
    var fCells = SP.map(function (s) { return at.cell(128, 8, function (c, w, h) { c.fillStyle = s.col; c.fillRect(0, 0, w, h); say(c, s.name.toUpperCase(), w / 2, 2, ink(s.col), w - 4, 1); }); });
    var runs = k.runs();

    // -- the grandstand's roof: from the top of its back wall out over the
    // front row, rising a little toward the track; the circuit's name and
    // the sponsors along its front edge (the stands: drive3d.js, every 6
    // points from 30 before the line to 30 after, 18 m each)
    var secs = [];
    for (i = n - 30; i < n + 30; i += 6) secs.push((i + n) % n);
    secs.forEach(function (q2, si) {
      var a = k.ang(q2), base = geo.wallL[q2] + 4, P = k.frame(X[q2], Y[q2], a), f = base - 1.8, b = base + 15.3, zf = 11.2, zb = 9.5, t = 0.35;
      pile.quad(P(-9, f, zf + t), P(9, f, zf + t), P(9, b, zb + t), P(-9, b, zb + t), C('#c3c7ce'));
      pile.quad(P(-9, f, zf), P(9, f, zf), P(9, b, zb), P(-9, b, zb), C('#4b4f57'));
      pile.quad(P(-9, b, zb), P(9, b, zb), P(9, b, zb + t), P(-9, b, zb + t), C('#8e939b'));
      if (si === 0) pile.quad(P(-9, f, zf), P(-9, b, zb), P(-9, b, zb + t), P(-9, f, zf + t), C('#8e939b'));
      if (si === secs.length - 1) pile.quad(P(9, f, zf), P(9, b, zb), P(9, b, zb + t), P(9, f, zf + t), C('#8e939b'));
      // the fascia (facing the track, so along it is to your right)
      var cl = si % 2 ? fCells[(si >> 1) % fCells.length] : nameCell;
      at.quad(cl, P(-9, f - 0.02, zf - 0.75), P(9, f - 0.02, zf - 0.75), P(9, f - 0.02, zf + t + 0.1), P(-9, f - 0.02, zf + t + 0.1));
      // two steel ties from the roof back down to the top of the wall
      [-6, 6].forEach(function (u) { k.box(pile, P(u, b - 1, 0)[0], -P(u, b - 1, 0)[2], a, 0.25, 0.25, 1.4, '#6f737c', zb - 0.2); });
      out.roof++;
    });

    // -- the footbridge: over the middle of the longest straight that isn't
    // the start's, towers each side, a covered deck 6.6 m up
    var best = -1, bestL = 0;
    for (i = 0; i < n; i++) if (runs[i] > bestL && !geo.zone[i]) {
      // (not the start's straight: its run reaches the line)
      var s0 = i; while (!geo.zone[(s0 - 1 + n) % n] && s0 !== (i + 1) % n) s0 = (s0 - 1 + n) % n;
      var hasStart = false; for (j = 0; j < runs[i]; j++) if ((s0 + j) % n === 0) hasStart = true;
      if (!hasStart) { best = (s0 + (runs[i] >> 1)) % n; bestL = runs[i]; }
      i += runs[i] - 1;
    }
    var bq = best;
    if (bq >= 0) {
      var ba = k.ang(bq), BP = k.frame(X[bq], Y[bq], ba), wv = Math.max(geo.wallL[bq], geo.wallR[bq]), span = wv + 1.2, tv = wv + 3.4;
      [1, -1].forEach(function (sd) {
        var tp = k.pt(bq, sd * tv);
        k.box(pile, tp[0], tp[1], ba, 4, 4, 9.2, '#d4d6da');
        k.box(pile, tp[0], tp[1], ba, 4.6, 4.6, 0.3, '#5a5f66', 9.2);
        // a window strip up the stair, toward the track
        var wp = k.pt(bq, sd * (tv - 2.02)); k.box(pile, wp[0], wp[1], ba, 1.2, 0.04, 6.8, '#38404c', 1.2);
      });
      k.box(pile, X[bq], Y[bq], ba, 3.0, 2 * span, 0.7, '#9aa0a8', 6.6);
      [-1.45, 1.45].forEach(function (u) {
        var c0 = BP(u, 0, 0); k.box(pile, c0[0], -c0[2], ba, 0.12, 2 * span, 1.3, '#e6e6e8', 7.3);
        // the panels' writing, both ways (facing the cars coming: along the
        // panel is to the right as you look at it)
        var segs = 4, L0 = -span, step = 2 * span / segs, uu = u + (u < 0 ? -0.07 : 0.07);
        for (var s2 = 0; s2 < segs; s2++) {
          var v0 = L0 + s2 * step, v1 = v0 + step, cl2 = (s2 & 1) ? fCells[1 % fCells.length] : nameCell;
          if (u < 0) at.quad(cl2, BP(uu, v1, 7.35), BP(uu, v0, 7.35), BP(uu, v0, 8.55), BP(uu, v1, 8.55));
          else at.quad(cl2, BP(uu, v0, 7.35), BP(uu, v1, 7.35), BP(uu, v1, 8.55), BP(uu, v0, 8.55));
        }
      });
      // the roof over the deck, on thin posts
      for (var pv = -span; pv <= span + 0.01; pv += span / 3) [-1.45, 1.45].forEach(function (u) { var c1 = BP(u, pv, 0); k.box(pile, c1[0], -c1[2], ba, 0.12, 0.12, 0.7, '#6f737c', 8.6); });
      k.box(pile, X[bq], Y[bq], ba, 3.5, 2 * span + 0.6, 0.22, '#5a5f66', 9.3);
      out.bridge = 1; spots.push(['bridge', bq, 0]);
    }
    function nearBridge(q2, m) { if (bq < 0) return false; var d = Math.abs(q2 - bq); return Math.min(d, n - d) <= m; }

    // -- advertising boards along the straights, behind the tyre walls on
    // both sides: 9 m each, three of a sponsor then the next
    var nb = 0;
    for (i = 0; i < n; i += 3) {
      j = (i + 3) % n;
      if (runs[i] < 20 || geo.zone[i] || geo.zone[j]) continue;
      if (i < 3 || i > n - 4 || nearBridge(i, 3)) continue;
      var cl3 = bCells[Math.floor(nb / 3) % bCells.length];
      [1, -1].forEach(function (sd) {
        var wo = Math.max(k.wallAt(i, sd), k.wallAt(j, sd)) + 0.85, m = k.pt(i, sd * (wo + 0.18)), m2 = k.pt(j, sd * (wo + 0.18));
        if (!k.clear(m[0], m[1], 0.4) || !k.clear(m2[0], m2[1], 0.4)) return;   // (not in another stretch's run-off, where the track loops back close)
        k.box(pile, (m[0] + m2[0]) / 2, (m[1] + m2[1]) / 2, Math.atan2(m2[1] - m[1], m2[0] - m[0]), Math.hypot(m2[0] - m[0], m2[1] - m[1]), 0.2, 1.5, '#5d6168');
        sideBoard(at, k, cl3, i, j, sd, wo, 0.35, 1.45);
      });
      nb++;
    }
    out.boards = nb * 2;

    // -- marshal posts: a raised hut where the cars brake for each corner
    // (the sim's lap: o.lap), on its outside, numbered round the lap
    var last = -1e9, num = 0, starts = [], st = o.lap && o.lap.state, nl = st ? st.length : 0;
    var postCells = [];
    if (st && track.lx) for (i = 0; i < nl; i++) if (st[i] === 3 && st[(i - 1 + nl) % nl] !== 3) starts.push(i);
    for (var si2 = 0; si2 < starts.length; si2++) {
      // (the line's point -> the nearest centreline point)
      var li = starts[si2], c0 = D.nearest(geo, track.lx[li], track.ly[li]), tq = k.turn(c0, (c0 + 35) % n);
      if (Math.abs(tq) < 0.3 || geo.s[c0] - last < 100) continue;
      q = (c0 - 3 + n) % n;
      var z = tq > 0 ? 1 : -1;
      if (nearBridge(q, 8)) continue;
      var sd = -z, po = k.wallAt(q, sd) + 2.7, pp = k.pt(q, sd * po), pa = k.ang(q);
      if (!k.clear(pp[0], pp[1], 2.1)) continue;   // (its roof's corners clear of every stretch's walls)
      num++; last = geo.s[c0]; spots.push(['post', q, sd]);
      var P2 = k.frame(pp[0], pp[1], pa), toward = -sd;   // (the track is this way across)
      [[-0.95, -0.85], [0.95, -0.85], [0.95, 0.85], [-0.95, 0.85]].forEach(function (lg) { var lp = P2(lg[0], lg[1], 0); k.box(pile, lp[0], -lp[2], pa, 0.15, 0.15, 1.4, '#7d828a'); });
      k.box(pile, pp[0], pp[1], pa, 2.4, 2.2, 0.15, '#8a8f96', 1.4);
      k.box(pile, pp[0], pp[1], pa, 2.2, 2.0, 2.0, '#e6e6e2', 1.55);
      var wn = P2(0, toward * 1.02, 0); k.box(pile, wn[0], -wn[2], pa, 1.9, 0.06, 0.7, '#2a3340', 2.55);
      k.box(pile, pp[0], pp[1], pa, 2.9, 2.7, 0.22, '#e2702a', 3.55);
      var label = String(num);
      var pc = at.cell(24, 16, function (c, w, h) { c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#141414'; c.fillRect(0, 0, w, 1); c.fillRect(0, h - 1, w, 1); say(c, label, w / 2, 3, '#141414', w - 4, 2); });
      postCells.push(pc);
      // (looking at it from the track: on the left of the road, along is your right)
      var vv = toward * 1.07, ul = sd > 0 ? -0.5 : 0.5;
      at.quad(pc, P2(ul, vv, 1.75), P2(-ul, vv, 1.75), P2(-ul, vv, 2.4), P2(ul, vv, 2.4));
    }
    out.posts = num;

    // -- light towers: eight round the lap, outside the walls, clear of the
    // stands, the pits and the bridge
    var tw = 0;
    for (var t8 = 0; t8 < 8; t8++) {
      var base0 = Math.round((t8 + 0.5) * n / 8);
      for (var tries = 0; tries < 12; tries++) {
        q = (base0 + tries * 4) % n;
        var tsd = (t8 + tries) & 1 ? 1 : -1, to = k.wallAt(q, tsd) + 7, tp2 = k.pt(q, tsd * to);
        if (q > n - 40 || q < 120 || nearBridge(q, 12) || !k.clear(tp2[0], tp2[1], 5)) continue;
        var ta = k.ang(q), TP = k.frame(tp2[0], tp2[1], ta), tow = -tsd;
        k.box(pile, tp2[0], tp2[1], ta, 0.7, 0.7, 26, '#9aa0a8');
        var hp = TP(0, tow * 0.4, 0); k.box(pile, hp[0], -hp[2], ta, 6, 0.5, 3.2, '#4f545b', 25.2);
        for (var lx = 0; lx < 4; lx++) for (var ly = 0; ly < 2; ly++) { var lpp = TP(-2.1 + lx * 1.4, tow * 0.7, 0); k.box(pile, lpp[0], -lpp[2], ta, 1.0, 0.12, 1.0, '#eeeadb', 25.5 + ly * 1.4); }
        tw++; spots.push(['tower', q, tsd]); break;
      }
    }
    out.towers = tw;

    var m = at.mesh(true);
    if (m) { m.userData.landmark = 'pixel'; scene.add(m); }
    D.lastLandmarks = { track: track.id, items: out, spots: spots, over: !!at.over };
    return out;
  };

  // ======================================================= the night tracks
  // o: drive3dworld.js D.world's builders: pile (lit), unlit, glow, pool,
  // the walls (wallAt), clear, straight, blds (the buildings), signs (the
  // gantries' sign faces), rw (the runway), occ (the hangars and the
  // tower), cyn (the canyon module), T (the track's theme)
  D.landmarks = function (THREE, scene, geo, track, o) {
    var n = geo.n, X = geo.X, Y = geo.Y, half = geo.half, k = kit(geo), W = k.W, C = k.C, T = o.T, r = rng(7001 + n), i, j, q;
    var pile = o.pile, unlit = o.unlit, glow = o.glow, pool = o.pool, out = {}, spots = [];
    var at = new Atlas(THREE, 256, 256), lit = new Atlas(THREE, 512, 256), SP = sponsors(), runs = k.runs();   // (lit: the signs and the billboards)
    function nearBld(px, py, m) { return (o.blds || []).some(function (b) { return !b.sky && Math.hypot(px - b.x, py - b.y) < Math.max(b.w, b.d) / 2 + m; }); }

    if (T === 'airfield') {
      // -- the runway's numbers: its heading in tens of degrees, painted
      // after the piano keys at each end, each read by the ones landing
      // that way (+y north, +x east)
      var rw = o.rw, hd = function (q2, back) { var a = Math.atan2(geo.tx[q2], geo.ty[q2]) * 180 / Math.PI + (back ? 180 : 0); var v = Math.round(((a % 360) + 360) % 360 / 10) % 36; return v === 0 ? 36 : v; };
      var G = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001001010010', '8': '111101111101111', '9': '111101111001111' };
      function paint(q0, back, num) {
        var s = (num < 10 ? '0' : '') + num, a = k.ang(q0) + (back ? Math.PI : 0), P = k.frame(X[q0], Y[q0], a), cw = 1.0, rl = 2.4, gap = 1.2, wTot = 2 * 3 * cw + gap;
        for (var d = 0; d < 2; d++) for (var p = 0; p < 15; p++) {
          if (G[s[d]][p] !== '1') continue;
          var col = p % 3, row = Math.floor(p / 3), xl = d * (3 * cw + gap) + col * cw, v1 = wTot / 2 - xl, v0 = v1 - cw, u1 = 12 - row * rl, u0 = u1 - rl;
          pile.quad(P(u0, v0, 0.023), P(u1, v0, 0.023), P(u1, v1, 0.023), P(u0, v1, 0.023), C('#e6e6de'));
        }
      }
      if (rw && rw.len > 40) {
        paint((rw.a + 12) % n, false, hd(rw.a, false));
        paint((rw.a + rw.len - 12) % n, true, hd(rw.a, true));
        out.numbers = [hd(rw.a, false), hd(rw.a, true)]; spots.push(['numbers', (rw.a + 12) % n, 0]);
      }
      // -- the windsock: by the middle of the runway, lit, a red light on top
      for (var w2 = 0; w2 < 40 && !out.windsock; w2++) {
        q = rw ? (rw.a + Math.round(rw.len * (0.45 + w2 * 0.01))) % n : Math.floor(r() * n);
        [1, -1].some(function (sd) {
          var wo = k.wallAt(q, sd) + 14, wp = k.pt(q, sd * wo);
          if (!k.clear(wp[0], wp[1], 8) || (o.occ || []).some(function (b) { return Math.hypot(wp[0] - b[0], wp[1] - b[1]) < b[2] + 6; })) return false;
          k.box(pile, wp[0], wp[1], 0, 0.18, 0.18, 6.6, '#d8d8d8');
          // the sock: five bands, orange and white, from the mast downwind
          var wa = k.ang(q) + 2.3, P = k.frame(wp[0], wp[1], wa), N8 = 8, L = 3.6;
          for (var b = 0; b < 5; b++) {
            var u0 = 0.2 + b * L / 5, u1 = u0 + L / 5, r0 = 0.45 - 0.27 * b / 5, r1 = 0.45 - 0.27 * (b + 1) / 5, z0 = 6.2 - 0.12 * b, z1 = 6.2 - 0.12 * (b + 1), col = b & 1 ? '#c8c8c0' : '#d8580c';
            for (var s3 = 0; s3 < N8; s3++) {
              var a1 = s3 / N8 * Math.PI * 2, a2 = (s3 + 1) / N8 * Math.PI * 2;
              unlit.quad(P(u0, Math.cos(a1) * r0, z0 + Math.sin(a1) * r0), P(u1, Math.cos(a1) * r1, z1 + Math.sin(a1) * r1), P(u1, Math.cos(a2) * r1, z1 + Math.sin(a2) * r1), P(u0, Math.cos(a2) * r0, z0 + Math.sin(a2) * r0), C(col));
            }
          }
          glow('s', wp[0], wp[1], 6.75, '#ff2a1e', 1);
          pool(wp[0], wp[1], 6, '#fff0d0', 0.12);
          out.windsock = 1; spots.push(['windsock', q, sd]);
          return true;
        });
      }
      // -- parked planes on the apron: a high-wing single, a twin, a small
      // jet; white with a stripe; navigation lights on (red left, green
      // right, white tail) and the red beacon on top
      var kinds = ['jet', 'twin', 'single', 'jet'], placed = 0;
      for (var p3 = 0; p3 < 600 && placed < kinds.length; p3++) {
        q = Math.floor(r() * n);
        if (geo.zone[q]) continue;
        var psd = r() < 0.5 ? 1 : -1, po = k.wallAt(q, psd) + 11 + r() * 12, pp = k.pt(q, psd * po), kind = kinds[placed], size = kind === 'jet' ? 11 : 8;
        if (!k.clear(pp[0], pp[1], size + 3)) continue;
        if ((o.occ || []).some(function (b) { return Math.hypot(pp[0] - b[0], pp[1] - b[1]) < b[2] + size + 4; })) continue;
        if ((o.planes || []).some(function (b) { return Math.hypot(pp[0] - b[0], pp[1] - b[1]) < 22; })) continue;
        (o.planes = o.planes || []).push(pp); spots.push(['plane', q, psd]);
        plane(kind, pp[0], pp[1], k.ang(q) + psd * (Math.PI / 2 + 0.6 * (r() - 0.5)) + Math.PI, ['#c8302c', '#2f5fb8', '#1f8a5a', '#d08a20'][placed]);
        placed++;
      }
      out.planes = placed;
    }
    // a plane, nose along a (track x/y), its stripe colour
    function plane(kind, px, py, a, stripe) {
      // (S: a midsize jet ~20 m long, a twin turboprop ~13 m, a single ~10 m)
      var S = kind === 'single' ? 1.15 : 1.3, P0 = k.frame(px, py, a), P = function (u, v, z) { return P0(u * S, v * S, z * S); }, body = '#e4e6ea', jet = kind === 'jet';
      // the fuselage: sections [u, half width, bottom, top] nose to tail
      var secs = jet ? [[7.6, 0.15, 1.55, 1.85], [6.8, 0.75, 1.05, 2.2], [5, 0.95, 0.85, 2.75], [-3.5, 0.95, 0.9, 2.8], [-6.2, 0.55, 1.55, 2.75], [-7.4, 0.2, 2.2, 2.6]]
        : [[4.2, 0.3, 0.95, 1.35], [3.6, 0.55, 0.7, 1.6], [1.5, 0.62, 0.6, 2.25], [-0.6, 0.6, 0.65, 2.2], [-3.4, 0.25, 1.2, 1.85], [-4.1, 0.12, 1.4, 1.75]];
      for (var s = 0; s < secs.length - 1; s++) {
        var A = secs[s], B = secs[s + 1];
        [1, -1].forEach(function (sd) {
          pile.quad(P(A[0], sd * A[1], A[2]), P(B[0], sd * B[1], B[2]), P(B[0], sd * B[1], B[3]), P(A[0], sd * A[1], A[3]), C(body));
          // the stripe: a band along each side
          var zs0 = A[2] + (A[3] - A[2]) * 0.42, zs1 = A[2] + (A[3] - A[2]) * 0.55, zt0 = B[2] + (B[3] - B[2]) * 0.42, zt1 = B[2] + (B[3] - B[2]) * 0.55;
          pile.quad(P(A[0], sd * (A[1] + 0.01), zs0), P(B[0], sd * (B[1] + 0.01), zt0), P(B[0], sd * (B[1] + 0.01), zt1), P(A[0], sd * (A[1] + 0.01), zs1), C(stripe));
        });
        pile.quad(P(A[0], -A[1], A[3]), P(B[0], -B[1], B[3]), P(B[0], B[1], B[3]), P(A[0], A[1], A[3]), C('#f0f2f4'));
        pile.quad(P(A[0], -A[1], A[2]), P(B[0], -B[1], B[2]), P(B[0], B[1], B[2]), P(A[0], A[1], A[2]), C('#9aa0a8'));
      }
      // the cockpit glass
      var g0 = secs[1], g1 = secs[2];
      [1, -1].forEach(function (sd) { pile.quad(P(g0[0] - 0.1, sd * (g0[1] + 0.02), g0[3] - 0.25), P(g1[0] + 0.3, sd * (g1[1] + 0.02), g1[3] - 0.45), P(g1[0] + 0.3, sd * (g1[1] + 0.02), g1[3] - 0.1), P(g0[0] - 0.1, sd * (g0[1] + 0.02), g0[3] - 0.05), C('#1c2430')); });
      // the wings (low on the jet and the twin, high on the single), the tail
      var span = jet ? 7.2 : kind === 'twin' ? 6.4 : 5.6, wz = kind === 'single' ? 2.25 : 1.05, wu0 = jet ? 0.6 : 1.2, wu1 = jet ? -2.4 : -0.4, tip = jet ? 1.1 : 0.4;
      [1, -1].forEach(function (sd) {
        pile.quad(P(wu0, 0, wz + 0.12), P(wu1, 0, wz + 0.12), P(wu1 - tip, sd * span, wz + 0.25), P(wu0 - tip * 0.4, sd * span, wz + 0.25), C('#eef0f2'));
        pile.quad(P(wu0, 0, wz), P(wu1, 0, wz), P(wu1 - tip, sd * span, wz + 0.15), P(wu0 - tip * 0.4, sd * span, wz + 0.15), C('#8a9098'));
        var tp = P(wu0 - tip * 0.7, sd * span, 0);
        glow('s', tp[0], -tp[2], (wz + 0.3) * S, sd > 0 ? '#ff2a1e' : '#30ff60', 1);
        // the single's strut, the twin's engines on the wings, the jet's on the tail
        if (kind === 'single') { var s1 = P(0.6, sd * 0.55, 0.8), s2 = P(0.4, sd * 2.6, wz); pile.quad([s1[0], s1[1], s1[2]], [s2[0], s2[1], s2[2]], [s2[0], s2[1] + 0.08, s2[2]], [s1[0], s1[1] + 0.08, s1[2]], C('#c0c4ca')); }
        if (kind === 'twin') { var ep = P(0.4, sd * 2.2, 0); k.box(pile, ep[0], -ep[2], a, 2.6 * S, 0.8 * S, 0.8 * S, '#d6d8dc', (wz - 0.35) * S); var pr = P(1.75, sd * 2.2, 0); k.box(pile, pr[0], -pr[2], a, 0.06 * S, 2.2 * S, 0.16 * S, '#26282c', (wz + 0.05) * S); }
        if (jet) { var jp = P(-4.6, sd * 1.35, 0); k.box(pile, jp[0], -jp[2], a, 2.6 * S, 0.9 * S, 0.9 * S, '#cfd2d6', 2.05 * S); }
      });
      var fu = secs[secs.length - 2][0], te = secs[secs.length - 1][0], ft = jet ? 4.6 : 3.1, top0 = secs[secs.length - 2][3];
      pile.tri(P(fu + 0.6, 0, top0), P(te, 0, top0 + 0.1), P(te - 0.5, 0, ft), C(stripe));
      pile.tri(P(fu + 0.6, 0, top0), P(te - 0.5, 0, ft), P(te + 0.6, 0, ft), C(stripe));
      var hz = jet ? ft - 0.1 : top0 - 0.2, hs = jet ? 2.6 : 1.7;
      [1, -1].forEach(function (sd) { pile.quad(P(te + 1.1, 0, hz), P(te - 0.3, 0, hz), P(te - 0.6, sd * hs, hz + 0.05), P(te + 0.4, sd * hs, hz + 0.05), C('#eef0f2')); });
      var tl = P(te - 0.3, 0, 0); glow('s', tl[0], -tl[2], (top0 + 0.2) * S, '#ffffff', 0.8);
      var bc = P((secs[2][0] + secs[3][0]) / 2, 0, 0); glow('s', bc[0], -bc[2], (secs[2][3] + 0.15) * S, '#ff2a1e', 1);
      // parked under the apron's lights
      pool(px, py, 16 * S, '#ffe8c0', 0.1);
      // wheels
      [[secs[1][0] - 0.3, 0], [-0.8, 0.9], [-0.8, -0.9]].forEach(function (w) { var wp = P(w[0], w[1], 0); k.box(pile, wp[0], -wp[2], a, 0.5 * S, 0.22 * S, 0.5 * S, '#1a1b1e'); });
    }

    if (T === 'highway') {
      // -- writing on the green signs over the freeway (drive3dworld.js
      // draws the gantries and the sign boards; o.signs: each board's face)
      var SIGN = [[['99', 'NORTH'], ['EXIT 12', 'HARBOR BLVD', '1 MILE']], [['99', 'NORTH', 'PIXEL CITY'], ['EXIT 14', 'DOWNTOWN', '1/2 MILE']], [['99', 'NORTH', 'CANYON RD'], ['EXIT 15', 'BAYVIEW', 'AIRFIELD']]];
      (o.signs || []).forEach(function (sg) {
        var lines = (SIGN[sg.g % SIGN.length] || SIGN[0])[sg.e ? 0 : 1];
        var cell = lit.cell(96, 40, function (c, w, h) {
          c.fillStyle = '#0e5c32'; c.fillRect(0, 0, w, h);
          c.fillStyle = '#e8efe8'; c.fillRect(2, 2, w - 4, 1); c.fillRect(2, h - 3, w - 4, 1); c.fillRect(2, 2, 1, h - 4); c.fillRect(w - 3, 2, 1, h - 4);
          var y = 6, rest = lines;
          if (lines[0] === '99') {
            // a route shield: white, a black edge, the number
            c.fillStyle = '#f4f4f4'; c.fillRect(6, 5, 21, 17); c.fillStyle = '#141414'; c.fillRect(7, 6, 19, 1); c.fillRect(7, 20, 19, 1); c.fillRect(7, 6, 1, 15); c.fillRect(25, 6, 1, 15);
            say(c, '99', 16.5, 9, '#141414', 17, 2);
            say(c, lines[1], 60, 9, '#e8efe8', 60, 2);
            y = 26; rest = lines.slice(2);
          }
          rest.forEach(function (s, li) { var sc = say(c, s, w / 2, y, '#e8efe8', w - 10, li < 2 ? 2 : 1); y += 5 * sc + 3; });
        });
        // (facing the cars coming: along the sign is to your right, which is the road's right)
        var P = k.frame(sg.x, sg.y, sg.a);
        lit.quad(cell, P(sg.u, sg.w / 2, sg.z0), P(sg.u, -sg.w / 2, sg.z0), P(sg.u, -sg.w / 2, sg.z1), P(sg.u, sg.w / 2, sg.z1), 0.9);
      });
      out.signs = (o.signs || []).length;
      // -- overpasses: a cross street over the freeway on two piers each
      // side, ramps down to the ground beyond (where there's room), lamps
      var st = o.straight ? o.straight() : null, ov = 0, lamps = [], gantries = o.gantryAt || [];
      function okAt(q2) { return !gantries.some(function (g) { var d = Math.abs(g - q2); return Math.min(d, n - d) < 12; }); }
      var cand = st ? [0.38, 0.7].map(function (f) { return (st.a + Math.round(st.len * f)) % n; }) : [];
      // (and the middle of the next longest straight)
      var b2 = -1, bl = 0; for (i = 0; i < n; i++) { if (runs[i] > bl && !(st && st.has(i))) { bl = runs[i]; b2 = i; } }
      if (b2 >= 0 && bl > 120) { var s0 = b2; while (!geo.zone[(s0 - 1 + n) % n] && runs[(s0 - 1 + n) % n] === bl && s0 !== (b2 + 1) % n) s0 = (s0 - 1 + n) % n; cand.push((s0 + (bl >> 1)) % n); }
      cand.forEach(function (q0) {
        q = q0 - (q0 % 15) + 7;   // (between the freeway's lamps, every 15 points)
        if (!okAt(q)) q += 15;
        q = q % n; if (!okAt(q)) return;
        var a = k.ang(q), P = k.frame(X[q], Y[q], a), wv = Math.max(geo.wallL[q], geo.wallR[q]), vd = wv + 4, z0 = 6.8, z1 = 8.0;
        // the ramps: as long as there's room (up to 60 m) before a building or another bit of the track
        var ramp = [1, -1].map(function (sd) {
          for (var L = 8; L <= 60; L += 4) { var p = P(0, sd * (vd + L), 0); if (!k.clear(p[0], -p[2], 3) || nearBld(p[0], -p[2], 8)) return L - 8; }
          return 60;
        });
        if (Math.min(ramp[0], ramp[1]) < 20) return;
        var conc = '#8c9096', top = '#3a3c42';
        k.box(pile, X[q], Y[q], a, 12, 2 * vd, z1 - z0, conc, z0);
        k.box(pile, X[q], Y[q], a, 12.2, 2 * vd, 0.08, top, z1);
        [-5.9, 5.9].forEach(function (u) { var c0 = P(u, 0, 0); k.box(pile, c0[0], -c0[2], a, 0.35, 2 * vd, 1.0, '#a4a8ae', z1); });
        // the piers: three columns and a cap beam each side, outside the walls
        [1, -1].forEach(function (sd, e) {
          var pv = sd * (wv + 1.7);
          [-4, 0, 4].forEach(function (u) { var c1 = P(u, pv, 0); k.box(pile, c1[0], -c1[2], a, 1.0, 1.0, z0 - 0.6, '#7e838a'); });
          var cb = P(0, pv, 0); k.box(pile, cb[0], -cb[2], a, 11, 1.6, 0.6, '#868a91', z0 - 0.6);
          // the ramp down: the deck's top falling to the ground, its sides walls
          var L = ramp[e], v0 = sd * vd, v1 = sd * (vd + L), n8 = 6;
          for (var s = 0; s < n8; s++) {
            var va = v0 + (v1 - v0) * s / n8, vb = v0 + (v1 - v0) * (s + 1) / n8, za = z1 * (1 - s / n8), zb = z1 * (1 - (s + 1) / n8);
            pile.quad(P(-6, va, za), P(6, va, za), P(6, vb, zb), P(-6, vb, zb), C(top));
            [-6, 6].forEach(function (u) { pile.quad(P(u, va, 0), P(u, vb, 0), P(u, vb, zb), P(u, va, za), C(conc)); pile.quad(P(u, va, za), P(u, vb, zb), P(u, vb, zb + 1.0), P(u, va, za + 1.0), C('#a4a8ae')); });
          }
          // a sodium lamp on each end of the bridge
          var lp = P(-5.9, sd * (vd - 2), 0);
          k.box(pile, lp[0], -lp[2], a, 0.2, 0.2, 5, '#5a5f66', z1 + 1);
          glow('m', lp[0], -lp[2], z1 + 6, '#ff9a3c', 0.9);
          lamps.push(lp);
        });
        // the cross street's centre line, dashed
        for (var dv = -vd; dv < vd; dv += 3) pile.quad(P(-0.08, dv, z1 + 0.09), P(0.08, dv, z1 + 0.09), P(0.08, dv + 1.5, z1 + 0.09), P(-0.08, dv + 1.5, z1 + 0.09), C('#e6e6de'));
        ov++; spots.push(['overpass', q, 0]);
      });
      out.overpasses = ov;
      // -- billboards beside the freeway, lit from below, turned to face the
      // cars coming
      var ADS = [['REDLINE RADIO', '99.1 FM'], ['NITRO COLA', 'ICE COLD'], ['TORQUE TIRES', 'NEXT EXIT'], ['KINGPIN CUSTOMS', 'PAINT  BODY  WHEELS'], ['OCTANE RACE FUEL', '110 OCTANE'], ['BOOSTHOUSE', 'TURBO KITS']];
      var colOf = function (nm) { for (var s5 = 0; s5 < SP.length; s5++) if (SP[s5].name.toUpperCase() === nm) return SP[s5].col; var all = DR.SPONSORS || []; for (s5 = 0; s5 < all.length; s5++) if (all[s5].name.toUpperCase() === nm) return all[s5].col; return '#3a7bd2'; };
      var bb = 0;
      for (var b3 = 0; b3 < 500 && bb < ADS.length; b3++) {
        q = Math.floor(r() * n);
        if (geo.zone[q] || runs[q] < 40 || !okAt(q)) continue;
        var bsd = r() < 0.5 ? 1 : -1, bo = k.wallAt(q, bsd) + 10 + r() * 8, bp = k.pt(q, bsd * bo);
        if (!k.clear(bp[0], bp[1], 7) || nearBld(bp[0], bp[1], 9) || (o.boards || []).some(function (p) { return Math.hypot(bp[0] - p[0], bp[1] - p[1]) < 140; })) continue;
        (o.boards = o.boards || []).push(bp); spots.push(['billboard', q, bsd]);
        var ad = ADS[bb], bg = colOf(ad[0]);
        // (132 x 44: every name fits at twice the font's size)
        var cell = lit.cell(132, 44, function (c, w, h) {
          c.fillStyle = bg; c.fillRect(0, 0, w, h);
          c.fillStyle = darker(bg, 0.6); c.fillRect(0, h - 10, w, 10);
          say(c, ad[0], w / 2, 9, ink(bg), w - 6, 3);
          say(c, ad[1], w / 2, h - 7, '#ffffff', w - 6, 1);
          c.fillStyle = '#1a1b1e'; c.fillRect(0, 0, w, 1); c.fillRect(0, h - 1, w, 1); c.fillRect(0, 0, 1, h); c.fillRect(w - 1, 0, 1, h);
        });
        // facing back down the road, turned 25 degrees toward it
        var ta = k.ang(q), tx = Math.cos(ta), ty = Math.sin(ta), nx = -ty, ny = tx, beta = 0.45;
        var fx = -tx * Math.cos(beta) - bsd * nx * Math.sin(beta), fy = -ty * Math.cos(beta) - bsd * ny * Math.sin(beta);
        var ex = fy, ey = -fx;   // (your right as you look at it)
        ex = -ex; ey = -ey;
        var bw = 12, z0 = 7, z1 = 11, cx = bp[0], cy = bp[1];
        lit.quad(cell, W(cx - ex * bw / 2, cy - ey * bw / 2, z0), W(cx + ex * bw / 2, cy + ey * bw / 2, z0), W(cx + ex * bw / 2, cy + ey * bw / 2, z1), W(cx - ex * bw / 2, cy - ey * bw / 2, z1), 0.85);
        var ea = Math.atan2(ey, ex);
        k.box(pile, cx - fx * 0.2, cy - fy * 0.2, ea, bw + 0.3, 0.3, z1 - z0 + 0.3, '#3a3d42', z0 - 0.15);
        [-1, 1].forEach(function (s6) { k.box(pile, cx - fx * 0.3 + ex * s6 * bw / 3.5, cy - fy * 0.3 + ey * s6 * bw / 3.5, ea, 0.5, 0.5, z0, '#4a4e55'); });
        k.box(pile, cx + fx * 0.5, cy + fy * 0.5, ea, bw, 0.9, 0.1, '#4a4e55', z0 - 0.4);
        [-1, 0, 1].forEach(function (s7) { glow('m', cx + fx * 1.1 + ex * s7 * bw / 3, cy + fy * 1.1 + ey * s7 * bw / 3, z0 - 0.2, '#fff4dc', 0.55); });
        bb++;
      }
      out.billboards = bb;
    }

    if (T === 'canyon' && o.cyn) {
      // -- boulders: fallen rock at the foot of the cliff (just past the
      // wall line, so nothing's on the road) and down the drop
      var cyn = o.cyn, BAND = ['#c2ad92', '#b09a7f', '#cbb89e', '#a8927a', '#bca486'], nb2 = 0;   // (fallen rock: paler than the weathered cliff)
      for (var b4 = 0; b4 < 400 && nb2 < 70; b4++) {
        q = Math.floor(r() * n);
        if (cyn.inTunnel(q) || cyn.inTunnel((q + 6) % n) || cyn.inTunnel((q - 6 + n) % n)) continue;
        // (on the mountain side they lie on the scree shelf, never past the wall line)
        var hill = r() < 0.7 && cyn.talus, sd = hill ? cyn.hill : cyn.valley, w = k.wallAt(q, sd), tl = hill ? cyn.talus(q) : null, R = hill ? Math.min(0.45 + r() * 0.9, tl[0] * 0.7) : 0.6 + r() * 1.5;
        var off = hill ? w + R * 1.2 + 0.05 : w + 1.6 + R * 1.2 + Math.pow(r(), 1.6) * 30, bp2 = k.pt(q, sd * off);   // (a rock's outline reaches 1.2 R)
        if (!k.clear(bp2[0], bp2[1], R * 1.25)) continue;
        var by = hill ? tl[1] * Math.min(1, (off - w) / tl[0]) * 0.8 : (cyn.slope ? cyn.slope(off, w) : 0);
        rock(bp2[0], bp2[1], by - R * 0.25, R, C(BAND[Math.floor(r() * BAND.length)]));
        if (nb2 % 10 === 0) spots.push(['boulder', q, sd]);
        nb2++;
      }
      out.boulders = nb2;
    }
    // a rock: two jittered rings between a flat-ish base and a top
    function rock(px, py, z, R, col) {
      var N = 6, a0 = r() * Math.PI, ring = function (h, k2) { var v = []; for (var s = 0; s < N; s++) { var a = a0 + s / N * Math.PI * 2, rr = R * k2 * (0.75 + r() * 0.45); v.push(W(px + Math.cos(a) * rr, py + Math.sin(a) * rr * (0.7 + r() * 0.3), z + h * R * (0.85 + r() * 0.3))); } return v; };
      var r0 = ring(0, 0.85), r1 = ring(0.55, 1.0), r2 = ring(1.15, 0.6), top = W(px + (r() - 0.5) * R * 0.3, py + (r() - 0.5) * R * 0.3, z + R * (1.45 + r() * 0.2));
      var dk = C('#000000').clone().copy(col).multiplyScalar(0.8);
      for (var s = 0; s < N; s++) {
        var t2 = (s + 1) % N;
        pile.quad(r0[s], r0[t2], r1[t2], r1[s], s & 1 ? col : dk);
        pile.quad(r1[s], r1[t2], r2[t2], r2[s], s & 1 ? dk : col);
        pile.tri(r2[s], r2[t2], top, col);
      }
    }

    if (T === 'downtown') {
      // -- traffic lights at the crossings before the corners: a pole
      // behind the wall, an arm out over the road, two signal heads facing
      // the cars coming (lit red or green)
      var tl = 0;
      for (i = 0; i < n; i++) {
        if (!geo.zone[i] || geo.zone[(i - 1 + n) % n]) continue;
        q = (i - 4 + n) % n;
        var sd = -1, wo = k.wallAt(q, sd) + 0.9;
        if (q % 13 === 0) q = (q + 1) % n;   // (not on a floodlight)
        var a = k.ang(q), P = k.frame(X[q], Y[q], a), red = r() < 0.5, base = P(0, sd * wo, 0);
        k.box(pile, base[0], -base[2], a, 0.25, 0.25, 6.3, '#3a3d42');
        var arm0 = sd * wo, arm1 = sd * (half * 0.15), am = P(0, (arm0 + arm1) / 2, 0);
        k.box(pile, am[0], -am[2], a, 0.16, Math.abs(arm0 - arm1), 0.16, '#3a3d42', 6.0);
        [half * 0.55, half * 0.1].forEach(function (vf) {
          var hp = P(0, sd * vf, 0); k.box(pile, hp[0], -hp[2], a, 0.32, 0.38, 1.05, '#16171a', 4.9);
          var lp = P(-0.2, sd * vf, 0);
          [5.7, 5.4, 5.1].forEach(function (lz, li) {
            var on = red ? li === 0 : li === 2, col = ['#ff2a1e', '#ffb020', '#30ff60'][li];
            if (on) { glow('s', lp[0], -lp[2], lz, col, 1); glow('m', lp[0], -lp[2], lz, col, 0.35); }
            else k.box(unlit, lp[0], -lp[2], a, 0.04, 0.2, 0.2, ['#3a0c0a', '#3a2a08', '#0a3a14'][li], lz - 0.1);
          });
        });
        tl++; spots.push(['lights', q, sd]);
      }
      out.trafficLights = tl;
      // -- banners on the fences along the straights, two of a sponsor then
      // the next
      var bCells2 = SP.map(function (s) { return boardCell(at, s, 96, 16); }), nb3 = 0;
      for (i = 0; i < n; i += 4) {
        j = (i + 2) % n;
        if (runs[i] < 16 || geo.zone[i] || geo.zone[j] || i < 4 || i > n - 6) continue;
        var cl = bCells2[Math.floor(nb3 / 2) % bCells2.length];
        [1, -1].forEach(function (s8) { sideBoard(at, k, cl, i, j, s8, [k.wallAt(i, s8) + 0.05, k.wallAt(j, s8) + 0.05], 2.45, 3.4); });
        nb3++;
      }
      out.banners = nb3 * 2;
      // -- water tanks on some roofs: wooden, on short legs, a cone roof
      var wt = 0;
      (o.blds || []).forEach(function (b) {
        if (b.sky || b.h < 14 || b.h > 70 || Math.min(b.w, b.d) < 9 || r() > 0.3 || wt >= 40) return;
        // (only the front row, facing the street, so they can be seen from it)
        var n0 = D.nearest(geo, b.x, b.y); if (Math.hypot(b.x - X[n0], b.y - Y[n0]) - Math.max(b.w, b.d) / 2 - Math.max(geo.wallL[n0], geo.wallR[n0]) > 14) return;
        // (near the roof's edge on the street side, so it stands against the sky)
        var ni = D.nearest(geo, b.x, b.y), side = ((X[ni] - b.x) * -Math.sin(b.a) + (Y[ni] - b.y) * Math.cos(b.a)) > 0 ? 1 : -1;
        var P = k.frame(b.x, b.y, b.a), u = (r() - 0.5) * (b.w - 6), v = side * (b.d / 2 - 2.6), c0 = P(u, v, 0), tx2 = c0[0], ty2 = -c0[2], z = b.h;
        // (downtown's blocks overlap: not where a taller one stands over the spot)
        if (o.blds.some(function (b2) { if (b2 === b || b2.sky || b2.h < z + 1) return false; var dx = tx2 - b2.x, dy = ty2 - b2.y, ca = Math.cos(b2.a), sa = Math.sin(b2.a); return Math.abs(dx * ca + dy * sa) < b2.w / 2 + 2.5 && Math.abs(-dx * sa + dy * ca) < b2.d / 2 + 2.5; })) return;
        if (wt % 5 === 0) spots.push(['tank', ni, side, tx2, ty2, z]);
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (lg) { k.box(pile, tx2 + lg[0] * 1.5, ty2 + lg[1] * 1.5, 0, 0.25, 0.25, 3.0, '#2c2e33', z); });
        k.box(pile, tx2, ty2, 0, 4.4, 4.4, 0.2, '#3a3226', z + 3.0);
        var N8 = 8, R = 2.0, z0 = z + 3.2, z1 = z0 + 4.2, wood = C('#8a6248'), wood2 = C('#74513b'), band = C('#232326');
        for (var s = 0; s < N8; s++) {
          var a1 = s / N8 * Math.PI * 2, a2 = (s + 1) / N8 * Math.PI * 2, A1 = [tx2 + Math.cos(a1) * R, ty2 + Math.sin(a1) * R], A2 = [tx2 + Math.cos(a2) * R, ty2 + Math.sin(a2) * R];
          pile.quad(W(A1[0], A1[1], z0), W(A2[0], A2[1], z0), W(A2[0], A2[1], z1), W(A1[0], A1[1], z1), s & 1 ? wood : wood2);
          [1.0, 3.0].forEach(function (bz) { pile.quad(W(A1[0] * 1.004 - tx2 * 0.004, A1[1] * 1.004 - ty2 * 0.004, z0 + bz), W(A2[0] * 1.004 - tx2 * 0.004, A2[1] * 1.004 - ty2 * 0.004, z0 + bz), W(A2[0] * 1.004 - tx2 * 0.004, A2[1] * 1.004 - ty2 * 0.004, z0 + bz + 0.12), W(A1[0] * 1.004 - tx2 * 0.004, A1[1] * 1.004 - ty2 * 0.004, z0 + bz + 0.12), band); });
          pile.tri(W(A1[0], A1[1], z1), W(A2[0], A2[1], z1), W(tx2, ty2, z1 + 1.3), C('#3f2e24'));
        }
        wt++;
      });
      out.waterTanks = wt;
    }

    var m1 = at.mesh(true); if (m1) { m1.userData.landmark = T; scene.add(m1); }
    var m2 = lit.mesh(false); if (m2) { m2.userData.landmark = T + '-lit'; scene.add(m2); }
    D.lastLandmarks = { track: track.id, items: out, spots: spots, over: !!(at.over || lit.over) };
    return out;
  };
})();
