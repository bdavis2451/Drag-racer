// Street spots, measured (Dec 3): the opponents a street spot offers each starter, and simulated passes (RT +
// ET, 40 each) for your car with drivers of skill .6 / .75 / .9 against theirs. PORT: a server serving www/.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const out = await p.evaluate(() => {
    const G = DR.Game, rows = [], N = 40;
    const spot = DR.CITY.filter(x => x.id === 'downtown')[0];
    ['hachi', 'mira', 'camaro6', 'fox23'].forEach(car => {
      localStorage.clear(); G.state = G.defaults(); G.newGame(car); G.state.tips = { done: true };
      const inst = G.car(), dist = DR.EIGHTH, cfg = { mode: 'street', dist: dist, theme: 'street', grip: spot.grip }, cond = DR.Race.cond(cfg);
      const est = G.estimate(inst, dist, spot.grip).et;
      const opps = G.streetOpponents(est, dist, spot.grip);
      const line = [car + ' est ' + est.toFixed(2)];
      // your passes, as drivers of three skills; their passes with their own skill
      const mine = {}; [0.6, 0.75, 0.9].forEach(sk => { mine[sk] = []; for (let i = 0; i < N; i++) { const ai = new DR.AIDriver(sk); mine[sk].push(DR.Race.trial(inst, sk, cfg, cond) + ai.react); } });
      opps.forEach(o => {
        const oi = G.oppInst(o), th = [];
        for (let i = 0; i < N; i++) { const ai = new DR.AIDriver(o.skill); th.push(DR.Race.trial(oi, o.skill, cfg, cond) + ai.react); }
        const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
        const wins = sk => { let w = 0; for (let i = 0; i < N; i++) if (mine[sk][i] < th[(i * 7) % N]) w++; return Math.round(w / N * 100) + '%'; };
        line.push(DR.CARS[o.carId].name + ' sk ' + o.skill.toFixed(2) + ' est ' + G.estimate(oi, dist, spot.grip).et.toFixed(2) + ' real RT+ET ' + avg(th).toFixed(2) + ' | you(.6/.75/.9) ' + avg(mine[0.6]).toFixed(2) + '/' + avg(mine[0.75]).toFixed(2) + '/' + avg(mine[0.9]).toFixed(2) + ' win ' + wins(0.6) + '/' + wins(0.75) + '/' + wins(0.9));
      });
      rows.push(line.join('\n   '));
    });
    return rows.join('\n');
  });
  console.log(out);
  await b.close();
})();
