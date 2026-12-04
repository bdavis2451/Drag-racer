// Carb engines' rev limit (owner, Dec 4): a stock carbureted V8 has no rev limiter (it revs to where its valves
// float), the Beetle keeps its factory rev-limiting rotor, a $200 Adjustable Rev Limiter in Fuel & Spark (carb
// engines only, not after an EFI conversion) opens the tuner's Rev Limiter like the CDI box; rivals unchanged;
// the logbook says "Floated the valves" on a car with no limiter; the shop lists the slot with its icon; a fuel-
// injected car's locked Rev Limiter names the ECU only (the boxes are for carbs).
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const r = await p.evaluate(() => {
    const S = (car, parts, ai) => { const inst = { uid: 1, carId: car, engine: DR.CARS[car].engine, parts: parts || {}, tune: {}, ai: !!ai }; const s = DR.buildSpec(inst); return { red: s.red, no: !!s.noLimiter, adj: !!s.revAdj, mech: s.mech, f: s.factoryRed, app: DR.partApplies('revlim', inst) }; };
    const rows = DR.TUNE_KEYS || null;
    return { monte: S('monte'), monteBox: S('monte', { revlim: 'rl1' }), monteCdi: S('monte', { ignition: 'ig2' }), beetle: S('beetle'), beetleBox: S('beetle', { revlim: 'rl1' }),
      monteMpi: S('monte', { intake: 'mpi' }), monteTbi: S('monte', { carb: 'tbi' }), fox: S('fox'), aiMonte: S('monte', {}, true), aiChevelle: S('chevelle', {}, true),
      beetleStock: DR.partOptions('revlim', { uid: 1, carId: 'beetle', engine: DR.CARS.beetle.engine, parts: {}, tune: {} })[0].name,
      box: DR.PART_CATS.revlim.options.map(o => o.name + ' $' + o.price).join(', '), cdi: DR.PART_CATS.ignition.options.find(o => o.id === 'ig2').desc };
  });
  console.log('LIMITS', JSON.stringify(r, null, 1));
  if (!(r.monte.no && r.monte.red === Math.max(r.monte.f, r.monte.mech) && r.monte.red > r.monte.f)) bad.push('monte stock ' + JSON.stringify(r.monte));
  if (!(r.monteBox.adj && !r.monteBox.no && r.monteCdi.adj)) bad.push('box/cdi ' + JSON.stringify([r.monteBox, r.monteCdi]));
  if (!(r.beetle.red === r.beetle.f && !r.beetle.no && r.beetleStock === 'Factory Rev-Limiting Rotor' && r.beetleBox.adj)) bad.push('beetle ' + JSON.stringify([r.beetle, r.beetleStock]));
  if (r.monteMpi.app || r.monteTbi.app || r.fox.app || r.monteMpi.no || r.fox.no) bad.push('efi ' + JSON.stringify([r.monteMpi, r.monteTbi, r.fox]));
  if (r.aiMonte.red !== r.aiMonte.f || r.aiMonte.no || r.aiChevelle.red !== r.aiChevelle.f) bad.push('rivals ' + JSON.stringify([r.aiMonte, r.aiChevelle]));
  if (r.box !== 'No Rev Limiter $0, Adjustable Rev Limiter $200' || !/rev limiter built in/.test(r.cdi)) bad.push('texts ' + r.box + ' | ' + r.cdi);
  // the shop: the slot in Fuel & Spark on the Monte, bought and fitted; the tuner's Rev Limiter row
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('monte'); G.state.tips = { done: true }; G.state.tutorial = 'done'; G.state.money = 50000; DR.SCHED_OFF = true; G.save(); document.querySelectorAll('.phonenote, .modal').forEach(x => x.remove()); DR.UI.show(DR.UI.Parts, 'revlim'); });
  await p.waitForTimeout(700);
  await p.screenshot({ path: SH + 'carb_shop.png' });
  const shop = await p.evaluate(() => ({ title: [...document.querySelectorAll('h2, .ptitle, .sechead')].map(x => x.innerText).join(' | ').slice(0, 120), rail: [...document.querySelectorAll('.srail-i, .bayi')].map(x => x.innerText.split('\n')[0]).filter(t => /Rev Limiter|Ignition/.test(t)), cards: [...document.querySelectorAll('.pcard, .card')].map(x => x.innerText.replace(/\s+/g, ' ')).filter(t => /Rev Limiter/.test(t)).slice(0, 3) }));
  console.log('SHOP', JSON.stringify(shop));
  if (!/Rev Limiter/.test(shop.title) || !shop.cards.length) bad.push('shop ' + JSON.stringify(shop));
  const fit = await p.evaluate(() => { const G = DR.Game, inst = G.car(); const it = G.buyPart('revlim', 'rl1'); if (!it) return 'no buy'; const r = G.installPart(inst, it.uid); const S = G.spec(inst); return { ok: r.ok, adj: S.revAdj, red: S.red, money: G.state.money }; });
  console.log('FIT', JSON.stringify(fit));
  if (!fit.ok || !fit.adj) bad.push('fit ' + JSON.stringify(fit));
  // the logbook's line on a car with no limiter
  const lb = await p.evaluate(() => { const inst = { uid: 9, carId: 'monte', engine: 'v8_305', parts: {}, tune: {} }, S = DR.buildSpec(inst); return S.noLimiter; });
  if (!lb) bad.push('noLimiter flag');
  // the tuner's locked Rev Limiter row: the boxes on a carb engine, the ECU alone on a fuel-injected one
  const hint = {};
  for (const car of ['fox', 'monte']) hint[car] = await p.evaluate((car) => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame(car); G.state.tips = { done: true }; G.state.tutorial = 'done'; DR.SCHED_OFF = true; document.querySelectorAll('.modal').forEach(x => x.remove()); DR.UI.show(DR.UI.Tune); const r = [...document.querySelectorAll('.tune-row.locked')].find(x => /Rev Limiter/.test(x.innerText)); return r ? r.querySelector('.help').innerText : ''; }, car);
  console.log('HINT', JSON.stringify(hint));
  if (/box/.test(hint.fox) || !/rev limiter box/.test(hint.monte)) bad.push('hint ' + JSON.stringify(hint));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
