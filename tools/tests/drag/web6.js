// build 2b: gear, load-up, pit jobs, shop tab, mechanic, rig refund
const { chromium } = require('playwright');
const SH = '/tmp/claude-0/-home-user-Drag-racer/240f0e68-130e-5e94-b06a-b0c900779aba/scratchpad/shots/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 860, height: 420 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const r1 = await p.evaluate(() => {
    const G = DR.Game, P = DR.Pit; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tips = { done: true }; G.careerState().stage = 2; // (career rework Build 3: class 3's Heads-Up; class 1 has none)
    DR.SCHED_OFF = true; G.state.money = 100000;
    const out = {};
    out.buys = [P.buy('tools', 1), P.buy('tools', 2), P.buy('gear', 'chiller'), P.buy('axle'), P.buy('set'), P.buy('trailer', 't48e')];
    const inst = G.car(); inst.parts.hitch = 'hc2';
    const T = DR.Team; T.state(); const s = G.state.team; s.mboard[2].wr = 75; out.hire = T.hireFrom('mech', 2); out.mech = T.mechanic() && [T.mechanic().name, T.mechanic().wr, T.mechanic().wage];
    out.ways = P.ways(inst).map(w => w.label + ' room ' + P.roomFor(inst, w));
    out.pack = P.packable(inst).map(x => x.key + ':' + x.room);
    const w = P.ways(inst)[1]; out.auto = Object.keys(P.autoLoad(inst, w)); out.auto0 = Object.keys(P.autoLoad(inst, P.ways(inst)[0]));
    out.cargo = P.cargo(inst); out.setPrice = P.setPrice(inst); out.axlePrice = P.axlePrice(inst);
    G.save();
    return out;
  });
  console.log(JSON.stringify(r1, null, 1));
  // the career card: Enter -> the load-up
  await p.evaluate(() => DR.UI.show(DR.UI.RaceMenu, 'career')); await p.waitForTimeout(800);
  const clicked = await p.evaluate(() => { const hc = document.querySelector('.lcard.ev.t-headsup'); if (hc) hc.click(); const b = [...document.querySelectorAll('button')].filter(x => /^Enter \$/.test(x.textContent))[0]; if (!b) return 'no enter'; b.click(); return b.textContent; });
  console.log('clicked', clicked); await p.waitForTimeout(600);
  await p.screenshot({ path: SH + 'b2_loadup.png' });
  const lu = await p.evaluate(() => { const m = document.querySelector('.modal'); return m ? m.innerText.replace(/\n+/g, ' | ').slice(0, 700) : 'NO MODAL'; });
  console.log('LOADUP', lu);
  // pick the trailer way
  await p.evaluate(() => { const sel = document.querySelector('.modal select'); sel.value = '1'; sel.dispatchEvent(new Event('change')); });
  await p.waitForTimeout(300);
  const lu2 = await p.evaluate(() => document.querySelector('.modal').innerText.replace(/\n+/g, ' | ').slice(0, 700));
  console.log('LOADUP2', lu2);
  await p.screenshot({ path: SH + 'b2_loadup2.png' });
  await p.evaluate(() => { const b = [...document.querySelectorAll('.modal button')].filter(x => /^Enter/.test(x.textContent))[0]; b.click(); });
  await p.waitForTimeout(800);
  await p.screenshot({ path: SH + 'b2_pit.png' });
  const pit = await p.evaluate(() => { const c = document.querySelector('.content.pit'); return c ? c.innerText.replace(/\n+/g, ' | ').slice(0, 900) : 'NO PIT ' + document.body.innerText.slice(0, 300); });
  console.log('PIT', pit);
  const r2 = await p.evaluate(() => {
    const G = DR.Game, run = DR.Ladder.run(), inst = G.car();
    const o = { load: run.load && DR.Pit.loadLine(run.load), way: run.load && run.load.way, trip: run.trip, money: G.state.money, chiller: G.hasGear('chiller'), cool: DR.Ladder.coolTau(inst).how };
    inst.damage = { axle: true }; G.save();
    return o;
  });
  console.log(JSON.stringify(r2));
  await p.evaluate(() => DR.UI.refresh()); await p.waitForTimeout(400);
  const pit2 = await p.evaluate(() => document.querySelector('.pitwork').innerText.replace(/\n+/g, ' | '));
  console.log('PITWORK', pit2);
  await p.screenshot({ path: SH + 'b2_pit_axle.png' });
  const t0 = await p.evaluate(() => DR.Game.now());
  await p.evaluate(() => { const b = [...document.querySelectorAll('.pitjob button')][0]; b.click(); });
  await p.waitForTimeout(400);
  await p.evaluate(() => { const b = [...document.querySelectorAll('.modal button')].filter(x => /Do it/.test(x.textContent))[0]; if (b) b.click(); });
  await p.waitForTimeout(400);
  const r3 = await p.evaluate((t0) => ({ dt: DR.Game.now() - t0, dmg: DR.Game.car().damage, axles: DR.Pit.state().axles, mechJobs: DR.Team.mechanic().jobs }), t0);
  console.log('AFTER AXLE', JSON.stringify(r3));
  // the shop tab and the team screen
  await p.evaluate(() => DR.UI.show(DR.UI.PitShop)); await p.waitForTimeout(500);
  await p.screenshot({ path: SH + 'b2_shop.png', fullPage: true });
  const shop = await p.evaluate(() => document.querySelector('.content').innerText.replace(/\n+/g, ' | ').slice(0, 1500));
  console.log('SHOP', shop);
  // rig refund
  const r4 = await p.evaluate(() => { const G = DR.Game; G.state.rig = true; G.car().haul = 'rig'; G.save(); const m0 = G.state.money; G.load(); return { d: G.state.money - m0, rig: G.state.rig, haul: G.car().haul }; });
  console.log('RIG', JSON.stringify(r4));
  console.log(errs.length ? errs.join('\n') : 'no errors');
  await b.close();
})();
