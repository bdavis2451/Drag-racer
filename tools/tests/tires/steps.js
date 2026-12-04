// The tire shop in steps (owner, Dec 4: docs/features/tire-shop.md, parts 2-3): type cards (grip / life / street
// bars, the set's group first), rim chips (your wheels marked), width chips (a width that won't fit greyed with
// why), then the heights as cards; the breadcrumb's Back; a size on another rim offers wheels to buy with it;
// Ray's pick (launch grip on the drag set, saying so when it isn't street legal and naming a street-legal one;
// cornering grip on the circuit set; the lightest front runner for a rear-drive car's fronts) and its "Show me"; every car's tires, both axles, both sets, build without errors.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const setup = (car) => p.evaluate((car) => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame(car); G.state.tips = { done: true }; G.state.tutorial = 'done'; G.state.money = 500000; DR.SCHED_OFF = true; G.save(); document.querySelectorAll('.phonenote, .modal').forEach(x => x.remove()); }, car);
  // (the slot's row in the parts list, tapped as a player would)
  const pick = (cat) => p.evaluate((cat) => { document.querySelectorAll('.modal').forEach(x => x.remove()); DR.UI.show(DR.UI.Parts); const nm = DR.catName(cat, DR.Game.car()); const it = [...document.querySelectorAll('.item')].find(x => x.innerText.split('\n')[0] === nm); if (it) it.click(); return !!it; }, cat);
  const open = (cat) => pick(cat).then(() => p.waitForTimeout(400));
  const view = () => p.evaluate(() => {
    const t = document.querySelector('.tsteps'); if (!t) return null;
    return {
      crumbs: [...t.querySelectorAll('.tcrumb')].map(x => x.innerText.replace(' ›', '')),
      groups: [...t.querySelectorAll('.tgroup')].map(x => x.innerText),
      types: [...t.querySelectorAll('.ttype .pname')].map(x => x.innerText),
      bars: t.querySelectorAll('.ttype .tbar').length,
      chips: [...t.querySelectorAll('.tchip')].map(x => (x.classList.contains('off') ? '-' : '') + (x.classList.contains('on') ? '*' : '') + x.innerText.replace(/\s+/g, ' ')),
      cards: [...t.querySelectorAll('.pcard:not(.ttype) .pname')].map(x => x.textContent),
      ray: t.querySelector('.traypick') ? t.querySelector('.traypick').innerText.replace(/\s+/g, ' ') : null
    };
  });
  const clickType = (re) => p.evaluate((re) => { const c = [...document.querySelectorAll('.ttype')].find(x => new RegExp(re, 'i').test(x.querySelector('.pname').innerText)); if (c) c.click(); return !!c; }, re).then(r => p.waitForTimeout(250).then(() => r));
  const clickChip = (re) => p.evaluate((re) => { const c = [...document.querySelectorAll('.tchip')].find(x => new RegExp(re, 'i').test(x.innerText)); if (c) c.click(); return c ? c.innerText.replace(/\s+/g, ' ') : null; }, re).then(r => p.waitForTimeout(250).then(() => r));
  const back = () => p.evaluate(() => { const c = [...document.querySelectorAll('.tcrumbs button')].find(x => /Back/i.test(x.innerText)); if (c) c.click(); return !!c; }).then(r => p.waitForTimeout(250).then(() => r));

  // ---- the Fox, drag set, rear tires: the steps
  await setup('fox'); await open('rtires');
  const v1 = await view();
  // (a new visit to the slot starts on the types)
  console.log('STEP1', JSON.stringify(v1 && { groups: v1.groups, types: v1.types, bars: v1.bars, ray: v1.ray }));
  if (!v1 || !/^DRAG/.test(v1.groups[0]) || v1.types.length < 8 || v1.bars !== v1.types.length * 3) bad.push('step 1 ' + JSON.stringify(v1));
  if (!v1 || !v1.ray || !/DRAG SET/i.test(v1.ray)) bad.push('ray drag ' + JSON.stringify(v1 && v1.ray));
  // (owner, Dec 4) Ray may pick a slick that isn't street legal: then he says so and names a street-legal one
  const legalChk = await p.evaluate(() => {
    // (everything open and full tubs, so a big drag slick fits)
    const pu = DR.Game.partUnlocked, inst = DR.Game.car(), tubs = inst.parts.tubs; DR.Game.partUnlocked = () => true; inst.parts.tubs = 'tub2';
    DR.UI.tireStep[inst.uid + ':rtires'] = {}; DR.UI.refresh();
    const r = document.querySelector('.traypick'), name = r ? r.querySelector('b').textContent : '', t = Object.values(DR.TIRES).find(x => x.name === name);
    const out = { name, illegal: !!t && /Slick/.test(t.kind) && !t.dot, tag: !!(r && r.querySelector('.tag.r')), said: !!(r && /not street legal/i.test(r.textContent)), alt: r ? (([...r.querySelectorAll('.gsmall')].map(x => x.textContent).find(x => /^Street legal: /.test(x)) || '').replace(/^Street legal: /, '').replace(/ \(on the car\)| ?Show me ›$/g, '')) : '' };
    const at = Object.values(DR.TIRES).find(x => x.name === out.alt.trim()); out.altLegal = !!at && !(/Slick/.test(at.kind) && !at.dot);
    DR.Game.partUnlocked = pu; if (tubs) inst.parts.tubs = tubs; else delete inst.parts.tubs; DR.UI.tireStep[inst.uid + ':rtires'] = {}; DR.UI.refresh(); return out;
  });
  console.log('RAY ALL OPEN', JSON.stringify(legalChk));
  if (!legalChk.illegal || !(legalChk.tag && legalChk.said && legalChk.altLegal)) bad.push('ray legal ' + JSON.stringify(legalChk));
  await p.screenshot({ path: SH + 'tires_steps1.png' });
  await clickType('^Drag Radial$'); const v2 = await view();
  console.log('STEP2', JSON.stringify(v2 && { crumbs: v2.crumbs, chips: v2.chips }));
  if (!v2 || v2.crumbs.join('>') !== 'Tires>Drag Radial' || !v2.chips.some(c => /^\*15 in your wheels/i.test(c))) bad.push('step 2 ' + JSON.stringify(v2));
  await clickChip('^15 in'); const v3 = await view();
  console.log('STEP3', JSON.stringify(v3 && { crumbs: v3.crumbs, chips: v3.chips }));
  if (!v3 || v3.crumbs.join('>') !== 'Tires>Drag Radial>15 in' || !v3.chips.some(c => /^-/.test(c) && /too wide|tubs|too tall|brakes/i.test(c)) || !v3.chips.some(c => !/^-/.test(c))) bad.push('step 3 ' + JSON.stringify(v3));
  // a greyed width doesn't open
  const off = await p.evaluate(() => { const c = document.querySelector('.tchip.off'); if (c) c.click(); return !!c; }); await p.waitForTimeout(250);
  const v3b = await view(); if (off && v3b.crumbs.length !== 3) bad.push('greyed width opened ' + JSON.stringify(v3b.crumbs));
  const wpick = await p.evaluate(() => { const c = document.querySelector('.tchip:not(.off)'); const t = c.querySelector('b').textContent; c.click(); return t; }); await p.waitForTimeout(250);
  const v4 = await view();
  console.log('STEP4', wpick, JSON.stringify(v4 && { crumbs: v4.crumbs, groups: v4.groups, cards: v4.cards }));
  if (!v4 || v4.cards.length < 1 || !v4.cards.every(n => n.indexOf('Drag Radial') >= 0 && n.indexOf(wpick) >= 0 && /R15/.test(n))) bad.push('step 4 ' + JSON.stringify(v4));
  await p.screenshot({ path: SH + 'tires_steps4.png' });
  // Back, one step at a time
  await back(); const b1 = (await view()).crumbs.length; await back(); const b2 = (await view()).crumbs.length; await back(); const b3 = await view();
  console.log('BACK', b1, b2, b3.crumbs.length, b3.types.length);
  if (b1 !== 3 || b2 !== 2 || b3.crumbs.length !== 1 || !b3.types.length) bad.push('back ' + JSON.stringify([b1, b2, b3.crumbs]));
  // another rim: the tire's window offers wheels to buy with it
  await clickType('^Drag Radial$'); const other = await clickChip('^1[78] in');
  if (other) {
    await p.evaluate(() => { const c = document.querySelector('.tchip:not(.off)'); if (c) c.click(); }); await p.waitForTimeout(250);
    // (everything open, so the wheels to go with it are offered)
    await p.evaluate(() => { window.__pu = DR.Game.partUnlocked; DR.Game.partUnlocked = () => true; const c = document.querySelector('.tsteps .pcard:not(.ttype)'); if (c) c.click(); }); await p.waitForTimeout(500);
    const win = await p.evaluate(() => { const m = document.querySelector('.modal'); DR.Game.partUnlocked = window.__pu; return m ? m.innerText.replace(/\s+/g, ' ') : null; });
    console.log('OTHER RIM', other, (win || '').slice(0, 120), '...', (win || '').slice(-200));
    if (!win || !/Doesn't go on your rear wheels/i.test(win) || !/for it \(bought and fitted together\)|Nothing you can buy yet fits/i.test(win)) bad.push('other rim ' + (win || 'no window').slice(0, 200));
    await p.evaluate(() => document.querySelectorAll('.modal').forEach(x => x.remove()));
  } else bad.push('no 17/18 in drag radial rim');
  // Ray's "Show me" lands on his size
  await p.evaluate(() => { DR.UI.tireStep[DR.Game.car().uid + ':rtires'] = {}; }); await open('rtires');
  const rayName = await p.evaluate(() => { const r = document.querySelector('.traypick b'); const s = [...document.querySelectorAll('.traypick button')].find(x => /Show me/i.test(x.innerText)); if (s) s.click(); return r ? r.textContent : null; }); await p.waitForTimeout(300);
  const v5 = await view();
  console.log('SHOW ME', rayName, JSON.stringify(v5 && { crumbs: v5.crumbs, cards: v5.cards }));
  if (!rayName || !v5 || v5.cards.indexOf(rayName) < 0) bad.push('show me ' + JSON.stringify([rayName, v5 && v5.cards]));
  // ---- the circuit set: Track first, the pick by cornering grip
  await p.evaluate(() => { const inst = DR.Game.car(); DR.UI.tireStep[inst.uid + ':rtires'] = {}; DR.WSet.ensure(inst); DR.WSet.exchange(inst); DR.Game.save(); }); await open('rtires');
  const v6 = await view();
  console.log('CIRCUIT', JSON.stringify(v6 && { groups: v6.groups, ray: v6.ray }));
  if (!v6 || !/^TRACK/.test(v6.groups[0]) || !v6.ray || !/CIRCUIT SET/i.test(v6.ray) || !/cornering/i.test(v6.ray)) bad.push('circuit set ' + JSON.stringify(v6));
  await p.screenshot({ path: SH + 'tires_circuit.png' });
  // ---- the fronts of a rear-drive car on the drag set: a front runner, if any is open
  await p.evaluate(() => { const inst = DR.Game.car(); DR.WSet.exchange(inst); DR.Game.save(); }); await open('ftires');
  const v7 = await view();
  console.log('FRONTS', JSON.stringify(v7 && { types: v7.types, ray: v7.ray }));
  if (!v7 || (v7.ray && !/front runner/i.test(v7.ray))) bad.push('fronts ' + JSON.stringify(v7));
  // ---- every car: both tires, both sets, each step, no errors
  const cars = await p.evaluate(() => Object.keys(DR.CARS));
  const fails = [];
  for (const c of cars) {
    await setup(c);
    for (const set of ['drag', 'circuit']) {
      if (set === 'circuit') await p.evaluate(() => { const inst = DR.Game.car(); DR.WSet.ensure(inst); DR.WSet.exchange(inst); });
      for (const cat of ['rtires', 'ftires']) {
        await p.evaluate(() => document.querySelectorAll('.modal').forEach(x => x.remove()));
        if (!(await pick(cat))) continue;
        const r = await p.evaluate(() => {
          const t = document.querySelector('.tsteps'); if (!t) return { none: 1 };
          const ty = t.querySelector('.ttype'); if (!ty) return { types: 0 };
          ty.click(); const rim = document.querySelector('.tsteps .tchip:not(.off)'); if (!rim) return { rims: 0 };
          rim.click(); const w = document.querySelector('.tsteps .tchip:not(.off)'); if (!w) return { ok: 1, allOff: 1 };
          w.click(); return { ok: 1, cards: document.querySelectorAll('.tsteps .pcard').length };
        });
        if (!r.ok && !r.none) fails.push(c + ' ' + set + ' ' + cat + ' ' + JSON.stringify(r));
      }
    }
  }
  console.log('CARS', cars.length, 'fails', fails.length, fails.slice(0, 6).join(' | '));
  if (fails.length) bad.push('cars ' + fails.slice(0, 6).join(' | '));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
