// the voxel cars play test (docs/features/voxel-playtest.md): a 10-car
// Sprint by day and a night street race, every car the voxel AE86;
// the readout, the far-car switch, the lamps, the bug report line
const { chromium } = require('playwright');
const SH = __dirname + '/shots/', URL = 'http://localhost:' + (process.env.PORT || 8150) + '/index.html?noframe=1';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(URL); await p.waitForTimeout(2000);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.state.money = 50000; G.save(); });
  await p.reload(); await p.waitForTimeout(2000);
  await p.evaluate(() => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(n => n.remove()); });
  for (const theme of ['sprint', 'night']) {
    const id = await p.evaluate((th) => {
      const ev = DR.CSTAGES[0].events.find(e => e.theme === th);
      const res = DR.Team.enter(ev.cls, DR.Game.car().uid, 'you', ev.track, { ev: ev, self: true });
      if (!res.race) return 'no race: ' + res.msg;
      DR.Drive.race(res.race); return res.race.id + ' ' + ev.track + ' field ' + res.race.field.length;
    }, theme);
    console.log(theme, id);
    await p.waitForTimeout(9000);
    const st = await p.evaluate(() => {
      const d = DR.Drive.debug3d, others = DR.Drive.debug.others();
      let lods = 0, far = [];
      d.scene.traverse(o => { if (o.isLOD) { lods++; far.push(o.levels[1].distance); } });
      return { mine: !!d.car.vox, others: others.length, othersVox: others.filter(o => o.mesh.vox).length, lods, far: [...new Set(far)], readout: (document.querySelector('.drvvx') || {}).textContent, wheels: d.car.wheels.length, lamps: JSON.stringify(d.car.lamps.head[0]) };
    });
    console.log(' ', JSON.stringify(st));
    await p.evaluate(() => { DR.Drive.debugAuto = true; DR.Drive.debugSpeed = 1; });
    await p.waitForTimeout(7000);
    await p.screenshot({ path: SH + 'vx_' + theme + '.png' });
    await p.click('.drvvx'); await p.waitForTimeout(1500);
    const t2 = await p.evaluate(() => { let far = []; DR.Drive.debug3d.scene.traverse(o => { if (o.isLOD) far.push(o.levels[1].distance); }); return { readout: document.querySelector('.drvvx').textContent, far: [...new Set(far)], mode: DR.Voxcar.far }; });
    console.log('  after tap:', JSON.stringify(t2));
    await p.click('.drvvx'); await p.waitForTimeout(500);
    await p.evaluate(() => { DR.Drive.debug.cfg().cam; });
    console.log('  report:', await p.evaluate(() => DR.Voxcar.report()));
    await p.evaluate(() => DR.Drive.close()); await p.waitForTimeout(1500);
  }
  console.log('bug report has the line:', await p.evaluate(() => /Voxel cars: ready/.test(DR.UI.bugReport())));
  console.log('errors:', errs.length ? JSON.stringify(errs.slice(0, 5)) : 'none');
  await b.close();
})();
