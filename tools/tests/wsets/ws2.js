// Two sets of wheels and tires on screen: the shop's switch and the swap button, the build sheet, a circuit
// entry with the drag set on (the line, the swap offered: the wheels are on both sets, so the tires are
// remounted, 1 h 30 min (owner, Dec 6); yourself, entered), a drag pass with the circuit set
// on (offered, swapped back), the load-up's offer.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [], shots = {};
  const txt = (sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\n+/g, ' | ') : ''; }, sel);
  const click = async (re, scope) => { const ok = await p.evaluate((a) => { const b = [...document.querySelectorAll((a[1] || '') + ' button')].filter(x => new RegExp(a[0]).test(x.textContent.trim()))[0]; if (b) { b.click(); return true; } return false; }, [re, scope]); await p.waitForTimeout(600); return ok; };
  await p.evaluate(() => {
    const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true }; G.state.tutorial = 'done'; DR.SCHED_OFF = true; G.state.money = 1e6;
    const inst = G.car(), iw = G.buyPart('wheels', 'street15x7'); G.installPart(inst, iw.uid); G.state.cal.jobs = [];
    const id = G.buyPart('rtires', 'dr_225'); G.installPart(inst, id.uid); G.state.cal.jobs = []; G.save();
    DR.UI.show(DR.UI.Parts);
  });
  await p.waitForTimeout(700);
  // the shop as you'd open it, then the Rear Wheels row
  await p.evaluate(() => { const it = [...document.querySelectorAll('.bay-list .item')].filter(x => /^(Rear|Drive) Wheels/i.test(x.innerText.trim()))[0]; if (it) it.click(); });
  await p.waitForTimeout(700);
  shots.bar0 = await txt('.wsetbar');
  if (!/WHEELS & TIRES FOR/.test(shots.bar0) || !/Both sets are the same/.test(shots.bar0)) bad.push('bar ' + shots.bar0);
  // the circuit set: picked, a track tire fitted to it
  await click('Circuit set', '.wsetbar');
  await p.evaluate(() => { const it = [...document.querySelectorAll('.bay-list .item')].filter(x => /^(Rear|Drive) Tires/i.test(x.innerText.trim()))[0]; if (it) it.click(); });
  await p.waitForTimeout(700);
  await p.evaluate(() => { const G = DR.Game, inst = G.car(), it = G.buyPart('rtires', 'tr_205'), r = G.installPart(inst, it.uid); if (!r.ok) console.error('FIT ' + r.msg); G.state.cal.jobs = []; DR.UI.refresh(); });
  await p.waitForTimeout(700);
  shots.bar1 = await txt('.wsetbar'); shots.slot1 = (await txt('.right .slot')).slice(0, 120);
  await p.screenshot({ path: SH + 'ws_shop_circuit.png' });
  if (!/In the garage/.test(shots.bar1) || !/Swap sets/i.test(shots.bar1) || !/Track Tire/.test(shots.slot1)) bad.push('circuit set in the shop ' + shots.bar1 + ' / ' + shots.slot1);
  await click('Drag set', '.wsetbar');
  shots.slot2 = (await txt('.right .slot')).slice(0, 120);
  if (!/Drag Radial/.test(shots.slot2)) bad.push('drag set in the shop ' + shots.slot2);
  // the build sheet
  await p.evaluate(() => DR.UI.show(DR.UI.BuildSheet));
  await p.waitForTimeout(600);
  shots.sheet = ((await txt('.screen')).match(/WHEELS & TIRES.{0,260}/) || [''])[0];
  if (!/On the car \| The drag set/.test(shots.sheet) || !/In the garage \| The circuit set: Track Tire/.test(shots.sheet)) bad.push('sheet ' + shots.sheet);
  // ---- a circuit entry with the drag set on: Danny, the offer, yourself, entered
  await p.evaluate(() => { DR.UI.careerSub = 'circuit'; DR.UI.show(DR.UI.RaceMenu, 'career'); DR.UI.circuitEntry(DR.CSTAGES[0].events[1]); });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const r = [...document.querySelectorAll('.modal .entrow')].filter(x => /Danny/.test(x.innerText))[0]; if (r) r.click(); });
  await p.waitForTimeout(800);
  shots.entry = ((await txt('.modal .panel')).match(/drag set of wheels.{0,120}/) || [''])[0];
  await p.screenshot({ path: SH + 'ws_entry.png' });
  if (!/swap to the circuit set first/.test(shots.entry)) bad.push('entry line ' + shots.entry);
  await click('^Send to the track$', '.modal');
  shots.offer = await p.evaluate(() => { const m = [...document.querySelectorAll('.modal .panel')].pop(); return m ? m.innerText.replace(/\n+/g, ' | ') : ''; });
  await p.screenshot({ path: SH + 'ws_offer.png' });
  if (!/WHEELS AND TIRES/.test(shots.offer) || !/Swap them myself/i.test(shots.offer) || !/\$170/.test(shots.offer) || !/1 h 30 min/.test(shots.offer) || !/rear tires are remounted/.test(shots.offer)) bad.push('offer ' + shots.offer);
  const t0 = await p.evaluate(() => DR.Game.now());
  await click('^Swap them myself');
  await p.waitForTimeout(800);
  shots.after = await p.evaluate((t0) => { const G = DR.Game, inst = G.car(); return { on: DR.WSet.on(inst), tire: inst.parts.rtires, min: Math.round((G.now() - t0) * 60), races: DR.Team.active().length }; }, t0);
  if (shots.after.on !== 'circuit' || shots.after.races !== 1 || shots.after.min !== 90) bad.push('entered ' + JSON.stringify(shots.after));
  await p.evaluate(() => { DR.Team.state().races = []; });
  // ---- a drag pass with the circuit set on: offered, swapped back
  await p.evaluate(() => { DR.UI.show(DR.UI.RaceMenu, 'practice'); DR.Race.start({ mode: 'test', dist: DR.QUARTER, theme: 'strip', grip: 1 }); });
  await p.waitForTimeout(700);
  shots.dragOffer = await p.evaluate(() => { const m = [...document.querySelectorAll('.modal .panel')].pop(); return m ? m.innerText.replace(/\n+/g, ' | ') : ''; });
  await p.screenshot({ path: SH + 'ws_dragoffer.png' });
  if (!/circuit set on/.test(shots.dragOffer) || !/Drag racing needs the drag set/.test(shots.dragOffer)) bad.push('drag offer ' + shots.dragOffer);
  await click('^Cancel$', '.modal');
  // the load-up offers it too
  await p.evaluate(() => { DR.UI.loadUp(DR.STAGES[0].events[0], function () {}); });
  await p.waitForTimeout(600);
  shots.loadOffer = await p.evaluate(() => { const m = [...document.querySelectorAll('.modal .panel')].pop(); return m ? m.innerText.replace(/\n+/g, ' | ').slice(0, 160) : ''; });
  if (!/WHEELS AND TIRES/.test(shots.loadOffer)) bad.push('load-up offer ' + shots.loadOffer);
  await click('^Swap them myself');
  await p.waitForTimeout(800);
  shots.loadUp = await p.evaluate(() => { const m = [...document.querySelectorAll('.modal .panel')].pop(); return (m ? m.innerText.replace(/\n+/g, ' | ').slice(0, 80) : '') + ' | on ' + DR.WSet.on(DR.Game.car()); });
  if (!/LOAD UP/.test(shots.loadUp) || !/on drag$/.test(shots.loadUp)) bad.push('load-up after ' + shots.loadUp);
  console.log('SCREENS', JSON.stringify(shots, null, 1));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
