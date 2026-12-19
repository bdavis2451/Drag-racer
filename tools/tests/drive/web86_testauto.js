// the test race on the autopilot (owner, Dec 19: a phone heat test with the
// whole field and no one at the controls): the pick box's Driver row, a
// 12-car race where your car drives itself off the grid and round to the
// finish with no input (the dash says AUTOPILOT), the choice kept for
// Again; Driver: You still leaves the car to you (no progress with no input)
const { chromium } = require('playwright');
const URL = 'http://localhost:' + (process.env.PORT || 8150) + '/index.html?noframe=1';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(URL); await p.waitForTimeout(2000);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.save(); });
  await p.reload(); await p.waitForTimeout(2000);
  await p.evaluate(() => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(n => n.remove()); });
  const bad = [];
  await p.click('.tpanel button:has-text("Test race")'); await p.waitForTimeout(500);
  await p.click('.modal button:has-text("Pixel")'); await p.click('.modal button:text-is("12")'); await p.click('.modal .row button:text-is("1")');
  await p.click('.modal button:has-text("Autopilot")');
  const picked = await p.evaluate(() => [...document.querySelectorAll('.modal .chip.on')].map(x => x.textContent).join(', '));
  console.log('picked:', picked); if (!/Autopilot/.test(picked)) bad.push('Autopilot not picked');
  await p.click('.modal button.go');
  // no input at all from here: the race runs at 4x to the finish
  for (let k = 0; k < 60; k++) { await p.waitForTimeout(150); if (await p.evaluate(() => DR.Drive.debug && DR.Drive.debug.phase && DR.Drive.debug.phase() === 'grid')) break; }
  await p.evaluate(() => { DR.Drive.debugSpeed = 4; });
  let mid = null;
  for (let i = 0; i < 90; i++) {
    await p.waitForTimeout(2000);
    const s = await p.evaluate(() => { const d = DR.Drive.debug, st = d.run().st; return { phase: d.phase(), v: Math.round(Math.hypot(st.vx, st.vy)), idx: st.idx, aid: (document.querySelector('.drvaid') || {}).textContent || '', cars: d.others().length + 1, res: !!document.querySelector('.drvres') }; });
    if (!mid && s.phase === 'race' && s.v > 10) mid = s;
    if (s.res) break;
  }
  console.log('mid race:', JSON.stringify(mid));
  if (!mid) bad.push('your car never got going'); else { if (!/AUTOPILOT/.test(mid.aid)) bad.push('no AUTOPILOT on the dash'); if (mid.cars !== 12) bad.push('field ' + mid.cars); }
  const res = await p.evaluate(() => (document.querySelector('.drvres .drvmhead') || {}).textContent || '');
  console.log('results:', res); if (!res) bad.push('the race didn\'t finish');
  // Again keeps the autopilot
  await p.click('.drvres button:has-text("Again")'); await p.waitForTimeout(9000);
  const again = await p.evaluate(() => { const d = DR.Drive.debug, st = d.run().st; return { v: Math.round(Math.hypot(st.vx, st.vy)), aid: (document.querySelector('.drvaid') || {}).textContent || '' }; });
  console.log('again:', JSON.stringify(again)); if (!(again.v > 5)) bad.push('Again: not driving itself');
  await p.evaluate(() => { DR.Drive.debugSpeed = 1; DR.Drive.close(); }); await p.waitForTimeout(1500);
  // Driver: You: nothing pressed, the car sits on the grid
  await p.click('.tpanel button:has-text("Test race")'); await p.waitForTimeout(500);
  await p.click('.modal button:text-is("You")'); await p.click('.modal button.go');
  await p.waitForTimeout(12000);
  // (the field can shove a car that's sitting still: what counts is no
  // autopilot and no progress round the lap)
  const you = await p.evaluate(() => { const d = DR.Drive.debug, st = d.run().st; return { phase: d.phase(), idx: st.idx, aid: (document.querySelector('.drvaid') || {}).textContent || '' }; });
  console.log('driver you:', JSON.stringify(you)); if (you.idx > 40 || /AUTOPILOT/.test(you.aid)) bad.push('Driver: You drove itself');
  const all = errs.concat(bad);
  console.log('errors:', all.length ? JSON.stringify(all.slice(0, 6)) : 'none');
  await b.close();
  process.exit(all.length ? 1 : 0);
})();
