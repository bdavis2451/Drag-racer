// Voxel cars, the play test (owner, Dec 15; docs/features/voxel-playtest.md):
// every car in a 3D race is drawn as the voxel AE86 (tools/voxel/build_m.py,
// packed by pack.py into www/models/) in its own paint, glossy like the spin
// page: 66 cubes per metre near, the 22 copy far away (the race screen's
// readout switches far cars between the two to compare). drive3d.js asks
// for a car with DR.Voxcar.make() once DR.Voxcar.load() has run.
(function () {
  var DR = window.DR;
  var VX = DR.Voxcar = {
    ON: true,             // owner: on for everyone in this play-test build
    far: 'lod',           // far cars: 'lod' (the 22 copy past FAR_M) or 'full' (66 everywhere)
    FAR_M: 35,
    stats: null           // the last race's frame rate, for the bug report
  };
  var FILES = { near: 'models/ae86_66.json', far: 'models/ae86_22.json' };
  var sets = {}, status = 'idle', waiting = [], THREE = null;
  var AOK = [0.42, 0.62, 0.82, 1];
  // ---------------------------------------------------------------- loading
  VX.ready = function () { return VX.ON && status === 'ready'; };
  VX.load = function (cb) {
    if (!VX.ON || status === 'ready' || status === 'failed') return cb();
    waiting.push(cb);
    if (status === 'loading') return;
    status = 'loading';
    var got = 0, bad = false, inline = DR.VOXMODELS || null;
    function done() {
      if (++got < 2) return;
      status = bad ? 'failed' : 'ready';
      var w = waiting; waiting = [];
      w.forEach(function (f) { f(); });
    }
    ['near', 'far'].forEach(function (k) {
      if (inline && inline[k]) { sets[k] = prep(inline[k]); return done(); }
      fetch(FILES[k]).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (j) { sets[k] = prep(j); done(); }, function (e) { console.error('voxel car', k, e); bad = true; done(); });
    });
  };
  // a packed car: its cubes into a grid padded by one cube all round (so a
  // neighbour is always inside it)
  function prep(j) {
    var S = { j: j, nx: j.nx, ny: j.ny, nz: j.nz, vpm: j.vpm, c: j.c, names: j.names, pal: j.pal, geo: {} };
    var PY = S.ny + 2, PZ = S.nz + 2, G = new Uint8Array((S.nx + 2) * PY * PZ), r = j.body, i = 0;
    var nyz = S.ny * S.nz;
    for (var k = 0; k < r.length; k += 2) {
      var c = r[k], n = r[k + 1];
      if (c) for (var m = 0; m < n; m++) {
        var p = i + m, x = Math.floor(p / nyz), y = Math.floor(p / S.nz) % S.ny, z = p % S.nz;
        G[(x + 1) * PY * PZ + (y + 1) * PZ + z + 1] = c;
      }
      i += n;
    }
    S.G = G;
    S.glass = 0;
    Object.keys(S.names).forEach(function (ci) { if (S.names[ci] === 'glass') S.glass = +ci; });
    return S;
  }
  // the grid with the pop-ups up (night)
  function gridOpen(S) {
    var G = new Uint8Array(S.G), PY = S.ny + 2, PZ = S.nz + 2;
    S.j.open.forEach(function (q) { G[(q[0] + 1) * PY * PZ + (q[1] + 1) * PZ + q[2] + 1] = q[3]; });
    return G;
  }
  // ---------------------------------------------------------------- the mesher
  // greedy faces with corner shadows (after 0fps): faces merge when colour and
  // all four corner shadows match; glass doesn't hide what's behind it.
  // Out: one geometry per colour, in car metres (x forward from the middle of
  // the wheelbase, y up, z to the right)
  function ao(s1, s2, c) { return s1 && s2 ? 0 : 3 - (s1 + s2 + c); }
  function mesh(S, G) {
    var dims = [S.nx, S.ny, S.nz], PY = S.ny + 2, PZ = S.nz + 2, st = [PY * PZ, PZ, 1], GL = S.glass;
    var occ = new Uint8Array(G.length);
    for (var q = 0; q < G.length; q++) occ[q] = G[q] && G[q] !== GL ? 1 : 0;
    var out = {}, tris = 0, inv = 1 / S.vpm, mid = (S.j.wheels[0] + S.j.wheels[1]) / 2;
    function grp(c) { return out[c] || (out[c] = { pos: [], nor: [], col: [], idx: [] }); }
    for (var d = 0; d < 3; d++) {
      var u = (d + 1) % 3, v = (d + 2) % 3, W = dims[u], H = dims[v], sd = st[d], su = st[u], sv = st[v];
      var mask = new Int32Array(W * H);
      for (var s = -1; s <= 1; s += 2) {
        var nrm = [0, 0, 0]; nrm[d] = s;
        // grid (x along, y across with the right low, z up) -> car (x, z, -y)
        var N3 = [nrm[0], nrm[2], -nrm[1]];
        for (var k = 0; k < dims[d]; k++) {
          var any = false, base0 = (k + 1) * sd;
          for (var j = 0; j < H; j++) for (var i = 0; i < W; i++) {
            var p = base0 + (i + 1) * su + (j + 1) * sv, c = G[p], key = 0;
            if (c) {
              var qn = p + s * sd, cn = G[qn];
              if (!cn || (cn === GL && c !== GL)) {
                var a1 = occ[qn - su], a2 = occ[qn + su], b1 = occ[qn - sv], b2 = occ[qn + sv];
                key = c | (1 << 20) | (ao(a1, b1, occ[qn - su - sv]) << 8) | (ao(a2, b1, occ[qn + su - sv]) << 10) |
                  (ao(a2, b2, occ[qn + su + sv]) << 12) | (ao(a1, b2, occ[qn - su + sv]) << 14);
                any = true;
              }
            }
            mask[j * W + i] = key;
          }
          if (!any) continue;
          var plane = s > 0 ? k + 1 : k;
          for (j = 0; j < H; j++) for (i = 0; i < W;) {
            key = mask[j * W + i];
            if (!key) { i++; continue; }
            var w = 1; while (i + w < W && mask[j * W + i + w] === key) w++;
            var h = 1, stop = false;
            while (j + h < H && !stop) { for (var t = 0; t < w; t++) if (mask[(j + h) * W + i + t] !== key) { stop = true; break; } if (!stop) h++; }
            for (var a = 0; a < h; a++) for (t = 0; t < w; t++) mask[(j + a) * W + i + t] = 0;
            var col = key & 255, A = [(key >> 8) & 3, (key >> 10) & 3, (key >> 12) & 3, (key >> 14) & 3];
            var g = grp(col), b0 = g.pos.length / 3, cr = [[i, j], [i + w, j], [i + w, j + h], [i, j + h]];
            for (var n = 0; n < 4; n++) {
              var P = [0, 0, 0]; P[d] = plane; P[u] = cr[n][0]; P[v] = cr[n][1];
              g.pos.push(P[0] * inv - mid * inv, P[2] * inv, -(P[1] - S.c) * inv);
              g.nor.push(N3[0], N3[1], N3[2]);
              var sh = AOK[A[n]]; g.col.push(sh, sh, sh);
            }
            var tri = A[0] + A[2] > A[1] + A[3] ? [1, 2, 3, 1, 3, 0] : [0, 1, 2, 0, 2, 3];
            if (s < 0) tri = [tri[0], tri[2], tri[1], tri[3], tri[5], tri[4]];
            for (n = 0; n < 6; n++) g.idx.push(b0 + tri[n]);
            tris += 2; i += w;
          }
        }
      }
    }
    var geos = {};
    Object.keys(out).forEach(function (ci) {
      var o = out[ci], geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(o.pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(o.nor, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(o.col, 3));
      geo.setIndex(o.idx);
      geo.computeBoundingSphere();
      geos[ci] = geo;
    });
    return { geos: geos, tris: tris };
  }
  // the geometries for a size and a state, built once (they're shared by
  // every car and kept between races)
  function geometry(S, night) {
    var k = night ? 'up' : 'down';
    if (!S.geo[k]) {
      var t0 = performance.now();
      S.geo[k] = mesh(S, night ? gridOpen(S) : S.G);
      S.geo[k].ms = performance.now() - t0;
    }
    return S.geo[k];
  }
  // ---------------------------------------------------------------- materials
  var KIND = { paint: 'paint', seam: 'paint', gblack: 'gloss', glass: 'glass', red: 'lamp', smoked: 'lamp', amber: 'lamp', clear: 'lamp',
    head: 'lamp', lens: 'lamp', chrome: 'metal', rim: 'metal', int: 'int', seat: 'int', dash: 'int', plate: 'int', tire: 'tire' };
  var DIM = { smoked: 1, lens: 1 };
  var shared = {}, paints = {}, env = null, envNight = false, night = false;
  function matFor(name, hex) {
    var k = KIND[name], c = new THREE.Color(hex), m;
    if (k === 'paint' || k === 'gloss') m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06 });
    else if (k === 'glass') m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.62 });
    else if (k === 'lamp') m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.12, clearcoat: 1, emissive: c, emissiveIntensity: 0.18 });
    else if (k === 'metal') m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0.4 });
    else m = new THREE.MeshStandardMaterial({ color: c, roughness: k === 'int' || k === 'tire' ? 0.85 : 0.6 });
    m.vertexColors = true; m.userData.vx = name;
    return m;
  }
  function tune(m) {
    var n = m.userData.vx;
    m.envMap = env; m.envMapIntensity = night ? 0.3 : (n === 'glass' ? 1.4 : 1);
    if (KIND[n] === 'lamp') m.emissiveIntensity = night ? ({ head: 3, red: 1.6, smoked: 0.6, amber: 0.5, lens: 0.05 }[n] || 0.4) : (DIM[n] ? 0.05 : 0.18);
    m.needsUpdate = true;
  }
  // a car's materials, by colour index: paint and its shut lines are the
  // car's own, the rest shared
  function materials(S, paintHex) {
    var pm = paints[paintHex];
    if (!pm) {
      var pc = new THREE.Color(paintHex);
      pm = paints[paintHex] = { paint: matFor('paint', '#' + pc.getHexString()), seam: matFor('seam', '#' + pc.clone().multiplyScalar(0.8).getHexString()) };
      tune(pm.paint); tune(pm.seam);
    }
    var out = {};
    Object.keys(S.names).forEach(function (ci) {
      var n = S.names[ci];
      if (n === 'paint' || n === 'seam') out[ci] = pm[n];
      else out[ci] = shared[n] || (shared[n] = (function () { var m = matFor(n, '#' + S.pal[ci]); tune(m); return m; })());
    });
    return out;
  }
  // a reflection map for the race (day: sky and a bright sun; night: dark,
  // with a few warm street lamps), made on the race's renderer
  function envMap(renderer, nt) {
    var sc = new THREE.Scene();
    var dome = new THREE.Mesh(new THREE.SphereGeometry(100, 24, 12), new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true }));
    var pos = dome.geometry.getAttribute('position'), cols = [];
    var top = new THREE.Color(nt ? 0x0b1020 : 0x6fa8e0), hor = new THREE.Color(nt ? 0x1c2236 : 0xdfeaf5), gnd = new THREE.Color(nt ? 0x08090c : 0x4a5a3a);
    for (var i = 0; i < pos.count; i++) {
      var y = pos.getY(i) / 100, c = y > 0 ? hor.clone().lerp(top, Math.min(1, y * 1.6)) : hor.clone().lerp(gnd, Math.min(1, -y * 4));
      cols.push(c.r, c.g, c.b);
    }
    dome.geometry.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    sc.add(dome);
    function panel(w, h, x, y, z, col) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m);
    }
    if (nt) { panel(8, 3, 40, 30, 20, 0xffc070); panel(8, 3, -30, 28, -35, 0xffc070); panel(8, 3, 10, 32, -45, 0xffd8a0); }
    else { panel(30, 30, -40, 70, 30, 0xffffff); panel(80, 14, 0, 50, -70, 0xf4f8ff); }
    var pm = new THREE.PMREMGenerator(renderer), tex = pm.fromScene(sc, 0.02).texture;
    pm.dispose();
    sc.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    return tex;
  }
  // ---------------------------------------------------------------- the race
  var live = [], fps = null;
  // before a race's cars are made: its renderer and whether it's night
  VX.prepare = function (renderer, nt, T) {
    THREE = T || window.THREE;
    if (env) env.dispose();
    env = envMap(renderer, nt); night = !!nt; live = [];
    Object.keys(shared).forEach(function (k) { tune(shared[k]); });
    Object.keys(paints).forEach(function (k) { tune(paints[k].paint); tune(paints[k].seam); });
    fps = { t: 0, n: 0, shown: 0, sum: 0, frames: 0, worst: 999 };
  };
  // a car: the body (66 near, 22 far, on a level of detail), where its
  // wheels go, its lamps (car metres, x forward from the middle of the
  // wheelbase, z to the right) and its height
  VX.make = function (paintHex) {
    var lod = new THREE.LOD(), tris = 0;
    [['near', 0], ['far', 1]].forEach(function (lv) {
      var S = sets[lv[0]], g = geometry(S, night), mats = materials(S, paintHex), grp = new THREE.Group();
      Object.keys(g.geos).forEach(function (ci) {
        var m = new THREE.Mesh(g.geos[ci], mats[ci]);
        if (S.names[ci] === 'glass') m.renderOrder = 2;
        grp.add(m);
      });
      lod.addLevel(grp, lv[1] ? (VX.far === 'full' ? 1e9 : VX.FAR_M) : 0);
      if (!lv[1]) tris = g.tris;
    });
    live.push(lod);
    var J = sets.near.j, v = J.vpm, mid = (J.wheels[0] + J.wheels[1]) / 2 / v;
    return {
      obj: lod, tris: tris,
      axles: [{ x: J.wheels[0] / v - mid, r: J.wz / v, w: 0.185, z: J.track / v }, { x: J.wheels[1] / v - mid, r: J.wz / v, w: 0.185, z: J.track / v }],
      lamps: {
        head: night ? [[4.17 - mid, 0.78, -0.56], [4.17 - mid, 0.78, 0.56]] : [[4.2 - mid, 0.61, -0.72], [4.2 - mid, 0.61, 0.72]],
        tail: [[0.05 - mid, 0.74, -0.6], [0.05 - mid, 0.74, 0.6]],
        front: J.nx / v - mid
      },
      height: 1.335
    };
  };
  // far cars: the 22 copy past FAR_M, or 66 everywhere
  VX.setFar = function (mode) {
    VX.far = mode;
    live.forEach(function (l) { if (l.levels[1]) l.levels[1].distance = mode === 'full' ? 1e9 : VX.FAR_M; });
  };
  // the readout: frames a second over the last half second, the worst one
  // seen, and which far cars; tap to switch
  VX.readout = function (h) {
    var el = h('button', { class: 'drvvx', onclick: function () { VX.setFar(VX.far === 'full' ? 'lod' : 'full'); show(); } }, '');
    function show() { el.textContent = (fps && fps.shown ? fps.shown + ' fps' : '… fps') + ' · far cars: ' + (VX.far === 'full' ? '66 (full)' : '22 copy'); }
    show();
    return { el: el, tick: function (dt) {
      if (!fps) return;
      fps.t += dt; fps.n++;
      if (fps.t >= 0.5) {
        var f = Math.round(fps.n / fps.t);
        fps.shown = f; fps.t = 0; fps.n = 0; fps.sum += f; fps.frames++;
        if (fps.frames > 4) fps.worst = Math.min(fps.worst, f);    // (not the first seconds, while it warms up)
        VX.stats = { avg: Math.round(fps.sum / fps.frames), worst: fps.worst === 999 ? f : fps.worst, cars: live.length, far: VX.far, night: night,
          tris: sets.near && sets.near.geo[night ? 'up' : 'down'] ? sets.near.geo[night ? 'up' : 'down'].tris : 0 };
        show();
      }
    } };
  };
  // for the bug report
  VX.report = function () {
    if (!VX.ON) return 'Voxel cars: off';
    var s = VX.stats, near = sets.near && (sets.near.geo.down || sets.near.geo.up);
    return 'Voxel cars: ' + status + (near ? ' (built in ' + Math.round(near.ms) + ' ms)' : '') +
      (s ? '; last race ' + s.cars + ' cars, ' + (s.night ? 'night' : 'day') + ', far cars ' + s.far + ': ' + s.avg + ' fps average, ' + s.worst + ' at worst' : '; no race yet');
  };
})();
