// the skies and the far distance (docs/features/maps-polish.md, phase A):
// on every 3D track the new sky is there (the dome, the sun or the moon,
// clouds, the far ridge, drawn first and not writing depth), it follows
// the camera; by day the hills, the forest and the town, the old hills
// gone; by night the old dome and moon gone, the red tower lights blinking
// (downtown), the bay (airfield); the bright-night switch still works;
// the canyon as a mountain road (drive3dcanyon.js)
const { chromium } = require('playwright');
const URL = 'http://localhost:' + (process.env.PORT || 8150) + '/index.html?noframe=1';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(URL); await p.waitForTimeout(2000);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.save(); });
  await p.reload(); await p.waitForTimeout(2000);
  for (const trk of ['pixel', 'airfield', 'highway', 'canyon', 'downtown']) {
    // (the airfield with the bright-night setting on)
    await p.evaluate((t) => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(n => n.remove()); const s = DR.Game.state.settings; s.drive = s.drive || {}; s.drive.brightNight = t === 'airfield'; DR.Drive.open(DR.Game.car(), t); }, trk);
    await p.waitForTimeout(6000);
    await p.evaluate(() => { DR.Drive.debugAuto = true; DR.Drive.debugSpeed = 4; });
    await p.waitForTimeout(3000);
    const st = await p.evaluate(() => {
      const d = DR.Drive.debug3d, cam = d.cam; let fol = null, n = { sky: 0, depthW: 0, spheres: 0, oldMoon: 0, points: 0, blink: 0 };
      d.scene.traverse(o => {
        if (o.isGroup && o.children.some(c => c.geometry && c.geometry.type === 'SphereGeometry')) fol = o;
        if (o.geometry && o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius === 3000) n.spheres++;
        if (o.geometry && o.geometry.type === 'CircleGeometry' && o.geometry.parameters.radius === 55) n.oldMoon++;
        if (o.renderOrder < 0 && o.material) { n.sky++; if (o.material.depthWrite) n.depthW++; }
      });
      const sky = fol ? fol.children.map(c => c.type + ':' + c.renderOrder).join(',') : 'none';
      const off = fol ? Math.hypot(fol.position.x - cam.position.x, fol.position.z - cam.position.z) : -1;
      return { sky, n, follows: off >= 0 && off < 30, fog: d.scene.fog.color.getHexString(), bright: null };
    });
    // downtown: the red lights blink (sets switch over two seconds)
    if (trk === 'downtown') {
      const vis = [];
      for (let k = 0; k < 6; k++) { vis.push(await p.evaluate(() => { const out = []; DR.Drive.debug3d.scene.traverse(o => { if (o.isPoints && o.material.color && o.material.color.r > 0.9 && o.material.color.g < 0.2) out.push(o.visible ? 1 : 0); }); return out.join(''); })); await p.waitForTimeout(400); }
      st.blink = vis.join(' ');
    }
    // the canyon (owner, Dec 16): a mountain road, the valley 60 m below,
    // the mountain rising past 70 m, a tunnel lit by sodium lamps
    if (trk === 'canyon') st.canyon = await p.evaluate(() => {
      const d = DR.Drive.debug3d; let lo = 1e9, hi = -1e9, fol = null;
      d.scene.traverse(o => { if (o.isGroup && o.children.some(c => c.geometry && c.geometry.type === 'SphereGeometry')) fol = o; });
      d.scene.traverse(o => { let x = o; while (x) { if (x === fol) return; x = x.parent; } if (o.isMesh && o.geometry && o.geometry.getAttribute('position')) { o.geometry.computeBoundingBox(); lo = Math.min(lo, o.geometry.boundingBox.min.y); hi = Math.max(hi, o.geometry.boundingBox.max.y); } });
      return { module: !!DR.Drive.canyonWorld, tunnel: DR.Drive.CANYON && DR.Drive.CANYON.tunnel.join('-'), valley: Math.round(lo), mountain: Math.round(hi) };
    });
    st.bright = await p.evaluate(() => { let d = null; DR.Drive.debug3d.scene.traverse(o => { if (o.geometry && o.geometry.type === 'SphereGeometry') d = o; }); return d ? d.material.color.r : 'no dome'; });
    console.log(trk, JSON.stringify(st));
    await p.evaluate(() => { DR.Drive.debug.cfg().brightNight = false; DR.Game.state.settings.drive.brightNight = false; DR.Drive.debugAuto = false; DR.Drive.debugSpeed = 1; DR.Drive.close(); });
    await p.waitForTimeout(1200);
  }
  console.log('errors:', errs.length ? JSON.stringify(errs.slice(0, 5)) : 'none');
  await b.close();
})();
