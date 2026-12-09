// The 25 Shot Dry Kit (owner, Dec 9: docs/features/rival-builder.md): a level-1 part at $450 beside the 50 shot,
// in every car's nitrous section; sprays half what the 50 shot does (the bottle's flow share applies to both); dry (through the injectors), a plate on a carburetor.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8200;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const o = await p.evaluate(() => {
    const G = DR.Game, out = [];
    ['beetle', 'pip', 'fox', 'hachi'].forEach(cid => {
      localStorage.clear(); G.state = G.defaults(); G.newGame(cid); const inst = G.car();
      const list = DR.partOptions('nitrous', inst), k = list.filter(x => x.id === 'n25')[0], i25 = list.findIndex(x => x.id === 'n25'), i50 = list.findIndex(x => x.id === 'n50');
      inst.parts.nitrous = 'n50'; const n50 = G.spec(inst).nosHp || 0; inst.parts.nitrous = 'n25'; const S1 = G.spec(inst);
      out.push({ cid, price: k && k.price, lvl: k && (k.lvl || DR.partLevel(k.price)), before50: i25 >= 0 && i25 < i50, nos: Math.round(S1.nosHp || 0), ratio: +((S1.nosHp || 0) / n50).toFixed(2), fuel: S1.nosFuel, unlocked: G.partUnlocked('nitrous', k ? (k.lvl || DR.partLevel(k.price)) : 9, 'n25'), carb: !!DR.ENGINES[inst.engine].carb });
    });
    return out;
  });
  o.forEach(x => {
    console.log('  ' + JSON.stringify(x));
    if (x.price !== 450 || x.lvl !== 1 || !x.before50 || Math.abs(x.ratio - 0.5) > 0.01 || !x.unlocked || (x.carb ? x.fuel !== 'pump' : x.fuel !== 'inj')) bad.push(x.cid);
  });
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? 'errors: ' + errs.slice(0, 5).join(' | ') : 'no errors');
  await b.close();
})();
