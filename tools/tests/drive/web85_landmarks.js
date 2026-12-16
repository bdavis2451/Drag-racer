// the landmarks (docs/features/maps-polish.md, phase C): each track builds
// its own (Pixel Raceway: the grandstand's roof, boards, marshal posts, the
// footbridge, light towers; the airfield: its runway numbers, a windsock,
// parked planes; Route 99: writing on the signs, overpasses, billboards;
// the canyon: boulders; downtown: traffic lights, banners, water tanks), and
// nothing a car can reach stands inside the walls: every part below 4.2 m
// is outside them (paint on the road aside); above that only the bridges,
// the overpasses, the gantries' signs and the traffic lights' arms
const { chromium } = require('playwright');
const URL = 'http://localhost:' + (process.env.PORT || 8150) + '/index.html?noframe=1';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(URL); await p.waitForTimeout(2000);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.save(); });
  await p.reload(); await p.waitForTimeout(2000);
  // record every triangle the landmarks put on a pile while they're built
  await p.evaluate(() => {
    const D = DR.Drive;
    ['landmarksDay', 'landmarks'].forEach(fn => {
      const orig = D[fn];
      D[fn] = function () {
        const P = D.G3.Pile.prototype, tri = P.tri, verts = [];
        P.tri = function (a, b2, c) { verts.push(a, b2, c); return tri.apply(this, arguments); };
        try { return orig.apply(this, arguments); } finally { P.tri = tri; D._lmVerts = verts; }
      };
    });
  });
  const want = {
    pixel: { roof: 10, boards: 100, posts: 6, bridge: 1, towers: 5 },
    airfield: { windsock: 1, planes: 3 },
    highway: { signs: 6, overpasses: 1, billboards: 3 },
    canyon: { boulders: 40 },
    downtown: { trafficLights: 4, banners: 100, waterTanks: 10 }
  };
  const bad = [];
  for (const trk of Object.keys(want)) {
    await p.evaluate((t) => { DR.SCHED_OFF = true; DR.Drive._lmVerts = null; document.querySelectorAll('.phonenote').forEach(n => n.remove()); DR.Drive.open(DR.Game.car(), t); }, trk);
    await p.waitForTimeout(5500);
    const st = await p.evaluate(() => {
      const D = DR.Drive, d = D.debug3d, lm = D.lastLandmarks, geo = D.trackGeo(DR.TRACKS[lm.track]), meshes = [];
      d.scene.traverse(o => { if (o.userData && o.userData.landmark) meshes.push(o); });
      // every vertex: the piles' and the boards' (world [x, up, -y])
      const pts = (D._lmVerts || []).slice();
      meshes.forEach(m => { const pa = m.geometry.getAttribute('position'); for (let i = 0; i < pa.count; i++) pts.push([pa.getX(i), pa.getY(i), pa.getZ(i)]); });
      let inside = 0, low = 0, ex = null, ni;
      pts.forEach(v => {
        const x = v[0], up = v[1], y = -v[2];
        if (up < 0.05 || up >= 4.2) return;          // (paint on the road; overhead: the signs hang from 4.3 m)
        low++;
        ni = D.nearest(geo, x, y);   // (a full search: a local one can lock onto the wrong stretch)
        const off = D.offsetAt(geo, x, y, ni).d, wall = off > 0 ? geo.wallL[ni] : geo.wallR[ni];
        if (Math.abs(off) < wall - 0.02) { inside++; if (!ex) ex = [+x.toFixed(1), +y.toFixed(1), +up.toFixed(2), +off.toFixed(2), +wall.toFixed(2)]; }
      });
      return { items: lm.items, meshes: meshes.map(m => m.userData.landmark), verts: pts.length, low, inside, ex, over: lm.over };
    });
    const w = want[trk];
    Object.keys(w).forEach(k => { if (!(st.items[k] >= w[k])) bad.push(trk + ' ' + k + ' ' + st.items[k] + ' < ' + w[k]); });
    if (st.over) bad.push(trk + ': the writing ran off its texture (a cell past the canvas)');
    if (st.inside) bad.push(trk + ': ' + st.inside + ' landmark points inside the walls, e.g. ' + JSON.stringify(st.ex));
    if (['pixel', 'highway', 'downtown'].includes(trk) && !st.meshes.length) bad.push(trk + ': no boards or signs');   // (the textured ones)
    if (trk === 'airfield') { const nm = st.items.numbers || []; if (nm.length !== 2 || Math.abs(nm[0] - nm[1]) !== 18) bad.push('runway numbers ' + JSON.stringify(nm)); }
    console.log(trk, JSON.stringify(st));
    await p.evaluate(() => DR.Drive.close()); await p.waitForTimeout(1000);
  }
  const all = errs.concat(bad);
  console.log('errors:', all.length ? JSON.stringify(all.slice(0, 8)) : 'none');
  await b.close();
  process.exit(all.length ? 1 : 0);
})();
