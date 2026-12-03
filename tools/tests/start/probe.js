// the street start's balance: every starter car's fitted racers, and Danny's wins in each sprint over N races
// (argv[2], default 12). PORT: a server serving www/.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const N = +(process.argv[2] || 12);
  const out = await p.evaluate((N) => {
    const G = DR.Game, SS = DR.StreetStart, T = DR.Team, rows = [];
    const C1 = SS.ev('SS.C1'), C2 = SS.ev('SS.C2');
    G.starters.forEach(id => {
      const t0 = performance.now();
      localStorage.clear(); G.state = G.defaults(); G.newGame(id); SS.begin(); DR.SCHED_OFF = true; G.state.tips = { done: true }; G.syncUnlocks();
      const ms = performance.now() - t0, f = SS.fit(), inst = G.car();
      const d = T.state().drivers[0]; let w = [0, 0], pos = [[], []];
      for (let k = 0; k < N; k++) {
        [[C1, 'airfield'], [C2, 'downtown']].forEach(([ev, tid], j) => {
          DR.CL.state().entered = {}; G.careerState().ss.won = j ? { 'SS.C1': true } : {};
          const r = T.enter('club', inst.uid, d.id, tid, { ev: ev });
          if (!r.race) { pos[j].push('X'); return; }
          const fin = r.race.field.slice().sort((a, b) => a.cum[a.cum.length - 1] - b.cum[b.cum.length - 1]);
          const ps = fin.findIndex(e => e.you) + 1; pos[j].push(ps); if (ps === 1) w[j]++;
          const s = T.state(); s.races = s.races.filter(x => x !== r.race); G.state.money += 1000;
        });
      }
      const fp1 = T.fieldPace(T.classById('club'), inst, 'airfield', SS.field(C1), C1), fp2 = T.fieldPace(T.classById('club'), inst, 'downtown', SS.field(C2), C2);
      rows.push(id + ' (' + f.et + ', fit ' + ms.toFixed(0) + ' ms) N1: ' + f.D1.map(x => x.car + (x.skill < 0.3 ? '*' : '')).join(',') + ' [' + SS.card(SS.ev('SS.D1')).map(o => G.estimate(G.oppInst(o), DR.EIGHTH, 1, DR.conditions('street', true)).et.toFixed(2)).join(' ') + '] N2: ' + f.D2.map(x => x.car).join(',') + ' [' + SS.card(SS.ev('SS.D2')).map(o => G.estimate(G.oppInst(o), DR.EIGHTH, 1, DR.conditions('street', true)).et.toFixed(2)).join(' ') + ']'
        + '\n   S1 ideal ' + T.idealLap(inst, 'airfield').toFixed(1) + ' field ' + fp1.all.map(t => t.toFixed(1)).join('/') + ' (' + f.C1.map(e => e.car).join(',') + ') Danny ' + w[0] + '/' + N + ' [' + pos[0].join('') + ']'
        + ' | S2 ideal ' + T.idealLap(inst, 'downtown').toFixed(1) + ' field ' + fp2.all.map(t => t.toFixed(1)).join('/') + ' Danny ' + w[1] + '/' + N + ' [' + pos[1].join('') + ']');
    });
    return rows;
  }, N);
  console.log(out.join('\n'));
  await b.close();
})();
