// racing line fix, before/after: Route 99's long straight; at each spot the
// car is brought to the ideal lap's speed there (DR.lapSim), then a frame
const { chromium } = require('playwright');
const SH = __dirname + '/shots/line2/', PORT = process.env.PORT || 8131, TAG = process.env.TAG || 'new';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; DR.SCHED_OFF = true; G.save(); document.querySelectorAll('.phonenote').forEach(n => n.remove()); DR.Drive.open(G.car(), 'highway'); });
  await p.waitForTimeout(4000);
  await p.evaluate(() => { DR.Drive.debugAuto = true; DR.Drive.debugSpeed = 4; window.__lap = DR.lapSim(DR.Game.car(), DR.TRACKS.highway); DR.Drive.debug.cfg().cam = 'cockpit'; });
  const spots = [1000, 1100, 1200, 1300]; let si = 0;
  for (let k = 0; k < 300 && si < spots.length; k++) {
    await p.waitForTimeout(150);
    const s = await p.evaluate(() => { const r = DR.Drive.debug.run().st; return { a: Math.round(r.sAlong || 0), lap: DR.Drive.debug.tm().lap }; });
    if (s.lap >= 1 && s.a >= spots[si] - 60 && s.a < spots[si] + 200) {
      const info = await p.evaluate(() => { DR.Drive.debugSpeed = 1; const run = DR.Drive.debug.run(), st = run.st, L = window.__lap, tr = DR.TRACKS.highway, n = L.v.length, li = Math.round(((st.sAlong || 0) / tr.len) * n) % n, v = Math.hypot(st.vx, st.vy), want = L.v[li] * 0.995, k = want / v; st.vx *= k; st.vy *= k; return { li, v: (v * 2.237).toFixed(0), want: (want * 2.237).toFixed(0), state: L.state[li] }; });
      await p.waitForTimeout(120);
      await p.screenshot({ path: SH + 'cock_' + TAG + '_' + spots[si] + 'm.png' });
      console.log(TAG, spots[si], JSON.stringify(info)); si++;
      await p.evaluate(() => { DR.Drive.debugSpeed = 4; });
    }
  }
  console.log('errors:', errs.slice(0, 3).join(' | ') || 'none'); await b.close();
})();
