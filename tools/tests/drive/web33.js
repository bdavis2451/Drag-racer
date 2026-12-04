// step 4c: an Endurance race by taps: you start, press PIT, the stop, your co-driver to the flag (16x, skip); the payout; rivals' stops
const { chromium } = require('playwright');
const SH = __dirname + '/shots/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.state.money = 99999; G.save(); });
  await p.reload(); await p.waitForTimeout(2000);
  // (career rework Build 2: the first endurance race is Touring's section 5: the class and its sections open, drivers licensed)
  await p.evaluate(() => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(n => n.remove());
    const cl = DR.CL.state(); cl.cls = 1; cl.open[1] = 4; DR.Team.state().drivers.forEach(d => { d.lic = 'full'; }); DR.Game.save(); });
  const swap = process.env.SWAP === '1';
  const m = await p.evaluate((swap) => new Promise(res => { DR.UI.careerSub = 'circuit'; DR.UI.show(DR.UI.RaceMenu, 'career');
    setTimeout(() => { document.querySelector('.lcard.ev.t-cendur').click(); setTimeout(() => { const card = document.querySelector('.clcard.t-cendur'); const drv = [...card.querySelectorAll('.gst')].map(x => x.textContent).find(t => /^DRIVERS/.test(t));
      [...card.querySelectorAll('button')].find(x => /Enter|Race again/.test(x.textContent)).click();
      setTimeout(() => { if (swap) { const sw = [...document.querySelectorAll('.modal button')].find(x => /Swap who starts/.test(x.textContent)); if (sw) sw.click(); }
        setTimeout(() => res({ drv, rows: [...document.querySelectorAll('.entrow')].map(x => (x.classList.contains('on') ? '*' : '') + x.textContent.slice(0, 40)).join(' || '), go: [...document.querySelectorAll('.modal button')].map(x => x.textContent).filter(t => /Drive|Send/.test(t)).join('') }), 300); }, 900); }, 400); }, 500); }), swap);
  console.log('endurance entry:', JSON.stringify(m, null, 1));
  await p.evaluate(() => [...document.querySelectorAll('.modal button')].find(x => x.textContent === 'Drive the race ▶').click());
  await p.waitForTimeout(5000);
  const st0 = await p.evaluate(() => { const en = DR.Drive.debug.en(), r = DR.Game.state.team.races.slice(-1)[0], y = r.field.find(e => e.you); return { who: en.who, laps: r.selfLaps, stop: y.stop, stopT: y.stopT, base: y.base, base2: y.base2, pitBtn: [...document.querySelectorAll('.drvbtn')].map(x => x.textContent).join(' ') }; });
  console.log('race:', JSON.stringify(st0));
  await p.screenshot({ path: SH + 'e_start.png' });
  await p.evaluate(() => { DR.Drive.debugAuto = true; DR.Drive.debugSpeed = 8; });
  if (!swap) {
    // drive 3 laps, then PIT
    for (let k = 0; k < 200; k++) { await p.waitForTimeout(500); if (await p.evaluate(() => DR.Drive.debug.tm().lap >= 3)) break; }
    await p.evaluate(() => [...document.querySelectorAll('.drvbtn')].find(x => x.textContent === 'PIT').click());
    console.log('PIT pressed:', await p.evaluate(() => [...document.querySelectorAll('.drvbtn')].map(x => x.textContent).join(' ') + ' | ' + document.querySelector('.drvmsg').textContent));
  }
  // wait for the pit lane, then shoot the stop
  let shotLane = false, shotStop = false;
  for (let k = 0; k < 1200; k++) {
    await p.waitForTimeout(250);
    const ph = await p.evaluate(() => DR.Drive.debug.run().st.pitPh || 0);
    if (ph === 1 && !shotLane) { await p.evaluate(() => { DR.Drive.debugSpeed = 1; }); await p.waitForTimeout(1500); await p.screenshot({ path: SH + 'e_lane.png' }); shotLane = true; await p.evaluate(() => { DR.Drive.debugSpeed = 4; }); }
    if (ph === 2 && !shotStop) { await p.evaluate(() => { DR.Drive.debugSpeed = 1; }); await p.waitForTimeout(800); await p.screenshot({ path: SH + 'e_stop.png' }); shotStop = true; console.log('stop panel:', await p.evaluate(() => document.querySelector('.drvpitbox').textContent)); await p.evaluate(() => { DR.Drive.debugSpeed = 8; }); }
    if (shotStop && ph === 0) break;
  }
  await p.waitForTimeout(1500);
  const after = await p.evaluate(() => { const en = DR.Drive.debug.en(); return { stint: en.stint, pitted: en.pitted, youDrive: en.who[en.stint - 1], co: getComputedStyle(document.querySelector('.drvco')).display, coText: document.querySelector('.drvco').textContent, pads: [...document.querySelectorAll('.drvpad')].filter(x => getComputedStyle(x).display !== 'none').length }; });
  console.log('after the stop:', JSON.stringify(after));
  await p.screenshot({ path: SH + 'e_after.png' });
  if (!swap) {
    await p.evaluate(() => [...document.querySelectorAll('.drvco button')].find(x => x.textContent === '16x').click()); await p.waitForTimeout(3000);
    await p.evaluate(() => [...document.querySelectorAll('.drvco button')].find(x => /Skip/.test(x.textContent)).click());
  } else {
    console.log('your stint now (after the co-driver):', await p.evaluate(() => DR.Drive.debug.en().who[DR.Drive.debug.en().stint - 1]));
  }
  for (let k = 0; k < 400; k++) { await p.waitForTimeout(500); if (await p.evaluate(() => DR.Drive.debug.phase()) === 'done') break; }
  await p.waitForTimeout(800); await p.screenshot({ path: SH + 'e_results.png' });
  const pit = await p.evaluate(() => DR.Drive.debug.others().map(o => o.name.split(' ')[0] + (o.pitted ? ' stopped' : ' NO STOP') + (o.e.stop ? ' (lap ' + o.e.stop + ')' : '')).join(', '));
  console.log('rivals:', pit);
  const m1 = await p.evaluate(() => DR.Game.state.money);
  await p.evaluate(() => { DR.Drive.debugAuto = false; DR.Drive.debugSpeed = 1; [...document.querySelectorAll('.drvres button')].find(x => x.textContent === 'Continue').click(); });
  await p.waitForTimeout(2500);
  console.log('paid:', await p.evaluate(() => { const x = DR.Game.state.team.history[0]; return x.pos + ' ' + x.drv + ' $' + x.prize + ' ' + (x.note || ''); }), 'money', (await p.evaluate(() => DR.Game.state.money)) - m1, '| toast', await p.evaluate(() => (document.getElementById('toast') || {}).textContent));
  console.log('errors:', errs.slice(0, 5).join(' | ') || 'none');
  await b.close();
})();
