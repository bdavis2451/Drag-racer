// the surfaces (docs/features/maps-polish.md, phase B): every track's road
// is the textured asphalt (race at Pixel Raceway, worn on the street
// circuits), rubber laid in the braking zones; Pixel Raceway's grass mown in
// stripes and its gravel traps, where the dash says GRAVEL (grass elsewhere)
const { chromium } = require('playwright');
const URL = 'http://localhost:' + (process.env.PORT || 8150) + '/index.html?noframe=1';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(URL); await p.waitForTimeout(2000);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.save(); });
  await p.reload(); await p.waitForTimeout(2000);
  for (const trk of ['pixel', 'airfield', 'highway', 'canyon', 'downtown']) {
    await p.evaluate((t) => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(n => n.remove()); DR.Drive.open(DR.Game.car(), t); }, trk);
    await p.waitForTimeout(5500);
    const st = await p.evaluate(() => {
      const d = DR.Drive.debug3d, out = {};
      d.scene.traverse(o => { const k = o.userData && o.userData.surface; if (k) out[k] = (out[k] || 0) + 1; });
      return out;
    });
    if (trk === 'pixel') {
      // a wheel in a gravel trap: the dash says GRAVEL; on the grass, GRASS
      st.words = await p.evaluate(async () => {
        const D = DR.Drive, geo = D.trackGeo(DR.TRACKS.pixel), gv = D.gravelOf(geo), out = [];
        let gi = -1; for (let i = 0; i < geo.n; i++) if (gv[i] && gv[(i + 3) % geo.n] === gv[i] && gv[(i - 3 + geo.n) % geo.n] === gv[i]) { gi = i; break; }
        let ni = -1; for (let i = 0; i < geo.n; i++) if (!gv[i] && !geo.zone[i] && !gv[(i + 8) % geo.n] && !gv[(i - 8 + geo.n) % geo.n]) { ni = i; break; }
        for (const [i, sd] of [[gi, gv[gi]], [ni, 1]]) {
          const st = D.debug.run().st, off = geo.half + 4;
          st.x = geo.X[i] + geo.nx[i] * sd * off; st.y = geo.Y[i] + geo.ny[i] * sd * off; st.psi = Math.atan2(geo.ty[i], geo.tx[i]); st.vx = 0.5; st.vy = 0; st.r = 0; st.idx = i;
          await new Promise(r => setTimeout(r, 700));
          out.push((document.querySelector('.drvaid') || {}).textContent);
        }
        return out.join(' / ');
      });
    }
    console.log(trk, JSON.stringify(st));
    await p.evaluate(() => DR.Drive.close()); await p.waitForTimeout(1000);
  }
  console.log('errors:', errs.length ? JSON.stringify(errs.slice(0, 5)) : 'none');
  await b.close();
})();
