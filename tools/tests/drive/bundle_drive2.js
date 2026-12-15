const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const html = '<!doctype html><html><head><meta charset="utf-8"></head><body>' + require('fs').readFileSync(process.argv[2], 'utf8') + '</body></html>';
  await p.setContent(html, { waitUntil: 'load' }); await p.waitForTimeout(3000);
  await p.evaluate((trk) => { const G = DR.Game; G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; DR.SCHED_OFF = true; DR.Drive.open(G.car(), trk); }, process.env.TRK || 'pixel');
  await p.waitForTimeout(3000);
  const r = await p.evaluate(() => ({ three: typeof THREE !== 'undefined' && THREE.REVISION, overlay: !!document.querySelector('.drv canvas'), t: DR.Drive.debug && DR.Drive.debug.run().st.t.toFixed(2), voxel: !!(DR.Drive.debug3d && DR.Drive.debug3d.car.vox) }));
  console.log(JSON.stringify(r), errs.length ? errs.slice(0, 5) : 'no errors'); await b.close();
})();
