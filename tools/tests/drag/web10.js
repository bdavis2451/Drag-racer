// edge cases: odd cars, a build-1 run in progress, an old save without the new state
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const G = DR.Game, P = DR.Pit; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tips = { done: true };
    DR.SCHED_OFF = true; G.state.money = 900000;
    ['tools:1', 'tools:2', 'tools:3', 'gear:chiller', 'trailer:t48o', 'trailer:t24a'].forEach(x => { const a = x.split(':'); P.buy(a[0], isNaN(+a[1]) ? a[1] : +a[1]); });
    const out = {};
    ['rx7', 'diesel', 'rail', 'willys', 'beetle', 'promod', 'lambo', 'hauler'].forEach(id => {
      const c = { uid: G.state.uid++, carId: id, engine: DR.CARS[id].engine, parts: {}, tune: {}, vis: {}, spent: DR.CARS[id].price, best: {}, damage: null };
      if (id === 'diesel' || id === 'hauler') c.parts.hitch = 'hc4';
      G.state.cars.push(c);
    });
    G.state.cars.slice(1).forEach(c => {
      P.buy('set'); // a set for the current car only (fox): checks other cars don't take it
      const ways = P.ways(c);
      out[c.carId] = { cargo: P.cargo(c), ways: ways.map(w => w.label.replace(/Tow it: your /, '') + ':' + (P.towIssue(c, w, 0) ? 'OVER' : 'ok')).join(' / '), pack: P.packable(c).map(x => x.key).join(','), dims: P.setDims(c, P.setNow(c)).room, hitch: DR.partOptions('hitch', c).map(o => o.id).join(',') };
    });
    return out;
  });
  console.log(JSON.stringify(r, null, 1));
  // a build-1 run in progress (no schedule, no load)
  const r2 = await p.evaluate(() => {
    const G = DR.Game, L = DR.Ladder, ev = DR.STAGES[0].events[0];
    L.enter(ev); const run = L.runFor(ev); delete run.load; delete run.day0; delete run.trip; G.save();
    DR.UI.show(DR.UI.Pit, ev);
    const txt = document.querySelector('.content.pit').innerText.replace(/\n+/g, ' | ');
    const lanes = [...document.querySelectorAll('button')].filter(x => /To the lanes/.test(x.textContent)).length;
    return { txt: txt.slice(0, 300), lanes, hasGear: G.hasGear('chiller') };
  });
  console.log(JSON.stringify(r2));
  await p.evaluate(() => { [...document.querySelectorAll('button')].filter(x => /To the lanes/.test(x.textContent))[0].click(); });
  await p.waitForTimeout(600);
  const rd = await p.evaluate(() => { const m = document.querySelector('.modal'); return m ? m.innerText.replace(/\n+/g, ' | ').slice(0, 200) : 'NO RACE DAY MODAL'; });
  console.log('RACEDAY', rd);
  // an old save: no pit state, no mechanics
  const r3 = await p.evaluate(() => {
    const G = DR.Game; DR.Ladder.withdraw(DR.STAGES[0].events[0]);
    delete G.state.pit; delete G.state.team.mechs; delete G.state.team.mboard; G.save(); G.load();
    DR.UI.show(DR.UI.PitShop); const a = !!document.querySelector('.content');
    DR.UI.show(DR.UI.TeamScreen); const b = !!document.querySelector('.screen');
    return { a, b, pit: JSON.stringify(G.state.pit), mechs: DR.Team.state().mechs.length, mboard: DR.Team.state().mboard.length };
  });
  console.log(JSON.stringify(r3));
  console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close();
})();
