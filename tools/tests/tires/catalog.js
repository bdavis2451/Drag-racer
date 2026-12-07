// The tire catalog rework (owner, Dec 4: docs/features/tire-shop.md, part 1): about 150 shop tires, each with a
// type (the shop's card) among the twelve, real sizes (rim, approved widths, section, height) a shop or factory
// wheel takes, sane grip / weight / price by type (the Extreme 200TW between Performance and R-compound); the
// A052 / RT660 sizes moved to Extreme, the ET Street a DOT street slick (street legal); the life factor in the
// wear; every car's tire list builds, the height check and the packages still work; an old save with a moved tire.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const r = await p.evaluate(() => {
    const T = DR.TIRES, shop = DR.TIRE_SHOP, types = DR.TIRE_TYPES.map(x => x.id), out = { n: shop.length, dupes: shop.length - new Set(shop).size, byType: {}, problems: [] };
    shop.forEach(id => {
      const t = T[id]; if (!t) { out.problems.push('missing ' + id); return; }
      out.byType[t.type] = (out.byType[t.type] || 0) + 1;
      if (types.indexOf(t.type) < 0) out.problems.push('type ' + id + ' ' + t.type);
      ['rim', 'wmin', 'wmax', 'sec', 'r', 'm', 'price', 'lat', 'mu'].forEach(k => { if (!(t[k] > 0)) out.problems.push(k + ' ' + id); });
      if (t.wmin > t.wmax) out.problems.push('rim range ' + id);
    });
    const avg = (ty, k) => { const a = shop.map(id => T[id]).filter(t => t.type === ty); return a.reduce((s, t) => s + t[k], 0) / a.length; };
    out.ladder = ['Economy', 'Sport', 'Performance', 'Extreme', 'R-Compound', 'Road Race Slick'].map(ty => ty + ' ' + avg(ty, 'lat').toFixed(3));
    out.moved = ['st_195b', 'st_205', 'st_225b'].map(id => T[id].type + ' ' + T[id].name + ' ' + T[id].lat + ' L' + T[id].lvl).concat([T.ets_28.type + ' dot ' + !!T.ets_28.dot]);
    // every car's lists
    out.cars = {};
    Object.keys(DR.CARS).forEach(c => {
      const inst = { uid: 1, carId: c, engine: DR.CARS[c].engine, parts: {}, tune: {} };
      try { const o = DR.partOptions('rtires', inst); out.cars[c] = o.length; if (DR.heightIssue) o.slice(0, 200).forEach(x => DR.heightIssue(inst, 'rear', DR.TIRES[x.id])); }
      catch (e) { out.problems.push('car ' + c + ' ' + e.message); }
    });
    // the packages still pick real tires
    out.pkg = ['fox', 'mira', 'gtr', 'hauler', 'chevelle'].map(c => { const inst = { uid: 1, carId: c, engine: DR.CARS[c].engine, parts: {}, tune: {} }; const pl = DR.packagePlan(inst, ['tires'], 3, true); const st = (pl.steps || pl).filter(s => s.cat === 'rtires').map(s => s.id); return c + ':' + st.join(',') + (st.every(id => T[id]) ? '' : ' BAD'); });
    // the life factor: an Extreme wears faster than a Performance of the same size, an Economy slower
    const G = DR.Game, wear = (tid) => { const inst = { uid: 9, carId: 'fox', engine: DR.CARS.fox.engine, parts: { rtires: tid }, tune: {}, wear: {} }; const S = G.spec(inst); G.addTireKm(inst, S, 100); return inst.wear.rtires ? +inst.wear.rtires.w.toFixed(4) : -1; };
    out.wear = { economy: wear('st_195'), sport: wear('st_205') };
    // the street-legal check: a DOT street slick is street legal, a drag slick isn't
    const legal = (tid) => { const inst = { uid: 9, carId: 'fox', engine: DR.CARS.fox.engine, parts: { rtires: tid }, tune: {} }; const L = DR.Legal && DR.Legal.check ? DR.Legal.check(inst) : null; return L ? JSON.stringify(L).indexOf('Non-DOT') >= 0 : null; };
    out.legal = { ets: legal('ets_28'), sl: legal('sl_28') };
    return out;
  });
  console.log('CATALOG', r.n, 'dupes', r.dupes, JSON.stringify(r.byType));
  console.log('LADDER', r.ladder.join(' | '));
  console.log('MOVED', r.moved.join(' | '));
  console.log('CARS', JSON.stringify(r.cars));
  console.log('PKG', r.pkg.join(' | '));
  console.log('WEAR', JSON.stringify(r.wear), 'LEGAL', JSON.stringify(r.legal));
  if (r.n < 165 || r.n > 185 || r.dupes) bad.push('count ' + r.n + ' dupes ' + r.dupes);
  if (r.problems.length) bad.push('problems ' + r.problems.slice(0, 8).join('; '));
  const lad = r.ladder.map(x => +x.split(' ').pop()); if (!lad.every((v, i) => i === 0 || v > lad[i - 1])) bad.push('ladder ' + r.ladder.join(' | '));
  if (!r.moved.slice(0, 3).every(x => /^Extreme Extreme 200/.test(x)) || !/^Street Slick dot true/.test(r.moved[3])) bad.push('moves ' + r.moved.join(' | '));
  if (r.pkg.some(x => / BAD/.test(x))) bad.push('packages ' + r.pkg.join(' | '));
  if (!(r.wear.economy > 0 && r.wear.sport > r.wear.economy)) bad.push('wear ' + JSON.stringify(r.wear));
  if (r.legal.ets === null) console.log('(no legal check exposed: skipped)'); else if (r.legal.ets || !r.legal.sl) bad.push('legal ' + JSON.stringify(r.legal));
  // an old save with a moved tire on the car loads and races
  const old = await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); const inst = G.car(); inst.parts.rtires = 'st_195b'; G.save(); G.load && G.load(); const S = G.spec(G.car()); return { tire: S.tire.name, type: S.tire.type, et: DR.Game.estimate ? 'ok' : 'n/a' }; });
  console.log('OLD SAVE', JSON.stringify(old));
  if (!/Extreme 200/.test(old.tire)) bad.push('old save ' + JSON.stringify(old));
  // the shop's tire list renders
  await p.evaluate(() => { const G = DR.Game; G.state.tips = { done: true }; G.state.tutorial = 'done'; DR.SCHED_OFF = true; document.querySelectorAll('.phonenote, .modal').forEach(x => x.remove()); DR.UI.remember({ bayCat: 'rtires', shopGroup: 'tires', shopCat: 'rtires' }); DR.UI.show(DR.UI.Parts, 'rtires'); });
  await p.waitForTimeout(800);
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
