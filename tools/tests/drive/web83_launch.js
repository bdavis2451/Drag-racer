// the launch off the grid (owner, Dec 16): the green zone on the tach on
// the grid; leave the line in it for a clean start, above it the tires spin,
// below it it bogs (less drive at the tires for about a second); the
// speed 2 s after the green: clean > spin > bog
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:' + (process.env.PORT || 8150) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.save(); });
  await p.reload(); await p.waitForTimeout(2000);
  const v = {};
  for (const lvl of [0, 0.42, 1]) {
    await p.evaluate(() => { DR.SCHED_OFF = true; const r = DR.Team.testRace(DR.Game.car(), 'pixel', 6, 1); DR.Drive.race(r.race); });
    for (let k = 0; k < 60; k++) { await p.waitForTimeout(100); if (await p.evaluate(() => DR.Drive.debug && DR.Drive.debug.phase && DR.Drive.debug.phase() === 'grid')) break; }
    await p.evaluate((l) => { DR.Drive.debug.held.gas = l; }, lvl);
    let zone = null;
    for (let k = 0; k < 80; k++) { await p.waitForTimeout(100); if (!zone) zone = await p.evaluate(() => { const b = document.querySelector('.drvrpm b'); return b && b.style.display !== 'none' ? b.style.left + '+' + b.style.width : null; }); if (await p.evaluate(() => DR.Drive.debug.phase() === 'race')) break; }
    const at = await p.evaluate(() => { const st = DR.Drive.debug.run().st; return { k0: st.lchK0, T: st.lchT, spin: st.lchSpin, msg: (document.querySelector('.drvmsg') || {}).textContent }; });
    await p.evaluate(() => { DR.Drive.debug.held.gas = 1; });
    await p.waitForTimeout(2000);
    const after = await p.evaluate(() => { const st = DR.Drive.debug.run().st; return { v: +(Math.hypot(st.vx, st.vy) * 2.237).toFixed(1), age: +(st.lchAge || 0).toFixed(2) }; });
    console.log('gas', lvl, 'zone', zone, JSON.stringify(at), '2 s later', JSON.stringify(after));
    v[lvl] = after.v;
    await p.evaluate(() => DR.Drive.close()); await p.waitForTimeout(800);
  }
  console.log('clean > spin > bog:', v[0.42] > v[1] && v[1] > v[0] ? 'yes' : 'NO', JSON.stringify(v));
  console.log('errors:', errs.length ? JSON.stringify(errs.slice(0, 5)) : 'none'); await b.close();
})();
