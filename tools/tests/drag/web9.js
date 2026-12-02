const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const G = DR.Game, P = DR.Pit, L = DR.Legal; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tips = { done: true };
    DR.SCHED_OFF = true; G.state.money = 500000;
    const mk = id => { const c = G.newCar ? G.newCar(id) : null; return c; };
    const out = {};
    // add a Lightning and a Ram as tow trucks, and a Pro Mod as the race car
    ['lightning', 'diesel', 'promod'].forEach(id => { const c = { uid: G.state.uid++, carId: id, engine: DR.CARS[id].engine, parts: {}, tune: {}, vis: {}, spent: DR.CARS[id].price, best: {}, damage: null }; G.state.cars.push(c); });
    const [lt, ram, pm] = G.state.cars.slice(-3);
    lt.parts.hitch = 'hc4'; ram.parts.hitch = 'hc4';
    P.buy('trailer', 't18o'); P.buy('trailer', 't24s'); P.buy('tools', 1); P.buy('tools', 2); P.buy('tools', 3);
    G.state.cur = G.state.cars.indexOf(pm); if (G.selectCar) G.selectCar(pm.uid);
    const inst = pm;
    out.cur = G.car().carId;
    out.ways = P.ways(inst).map(w => w.label + ' | room ' + P.roomFor(inst, w) + ' | ' + (P.towIssue(inst, w, 700) || 'ok'));
    out.haulFor = L.haulFor(inst); out.canTow = L.canTow(inst); out.carLb = P.carLb(inst);
    // a C1500-class check: the Lightning with the steel enclosed trailer
    return out;
  });
  console.log(JSON.stringify(r, null, 1)); console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close();
})();
