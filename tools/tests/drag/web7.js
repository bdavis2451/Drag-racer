// build 2b: a qualifying breakage fixed in the pit, swaps, vendor row, refills
const { chromium } = require('playwright');
const SH = '/tmp/claude-0/-home-user-Drag-racer/240f0e68-130e-5e94-b06a-b0c900779aba/scratchpad/shots/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 860, height: 420 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const G = DR.Game, P = DR.Pit, L = DR.Ladder; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tips = { done: true }; G.careerState().stage = 2; // (career rework Build 3: class 3's Heads-Up; class 1 has none)
    DR.SCHED_OFF = true; G.state.money = 100000;
    const inst = G.car(); inst.parts.nitrous = 'n75';
    ['tools:1', 'tools:2', 'tools:3', 'axle', 'set', 'bottle', 'trailer:t48e'].forEach(x => { const a = x.split(':'); const w = P.buy(a[0], a[1] ? (isNaN(+a[1]) ? a[1] : +a[1]) : undefined); if (w) throw new Error(x + ' ' + w); });
    inst.parts.hitch = 'hc2';
    const T = DR.Team; T.state(); G.state.team.mboard[0].wr = 65; T.hireFrom('mech', 0);
    // a spare transmission like the fitted one
    const tr = DR.partId('trans', inst); G.state.inv.push({ uid: G.state.uid++, cat: 'trans', id: tr, price: 0, stock: true, car: inst.carId });
    inst.wear = { rtires: { w: 0.4, n: 30 } };
    const ev = DR.STAGES[2].events[0], ways = P.ways(inst), w = ways.filter(x => x.trailer)[0];
    const pick = P.autoLoad(inst, w);
    const why = L.enter(ev, { way: w, pick: pick, noMech: false });
    const run = L.runFor(ev), o = { why, load: P.loadLine(run.load), mech: run.load.mech, trip: run.trip.money };
    // qualifying 1: the transmission breaks -> fixable (spare box, roll cab, mechanic 65)
    const cfg = L.cfg(ev, run);
    o.firstTrip = !!cfg.trip && cfg.trip.money.length;
    const out = L.after(cfg, { win: false, red: false, et: 99, broke: true, dmg: { trans: true } });
    inst.damage = { trans: true };
    o.after = { news: out.news, next: out.next && out.next.label, choice: !!out.choice, phase: run.phase, q: run.q };
    o.jobs = P.jobs(ev, run, inst).map(j => j.label + (j.why ? ' [' + j.why + ']' : ' ' + j.hours.toFixed(2) + 'h'));
    // do the trans swap and the tire swap and the bottle
    const m0 = G.state.money;
    P.jobs(ev, run, inst).filter(j => !j.why).forEach(j => { G.advance(j.hours); o['done_' + j.id] = j.go(); });
    o.dmg = inst.damage; o.spent = m0 - G.state.money; o.tires = inst.wear.rtires || null; o.sets = P.state().sets.map(z => z.wear);
    o.nosP = run.heat && run.heat.nosP; o.empties = P.state().empties;
    o.big = P.bigEvent(ev) + ' / ' + P.bigEvent(DR.STAGES[2].events[16]);
    G.save();
    return o;
  });
  console.log(JSON.stringify(r, null, 1));
  // the vendor row on a section-5 Heads-Up
  const r2 = await p.evaluate(() => {
    const G = DR.Game, L = DR.Ladder, ev0 = DR.STAGES[2].events[0]; L.withdraw(ev0);
    const ev = DR.STAGES[2].events.filter(e => e.sec === 4 && e.type === 'headsup')[0];
    G.careerState().won = G.careerState().won || {}; DR.STAGES[2].events.forEach(e => { if (e.sec < 4) G.careerState().won[e.id] = true; });
    const m0 = G.state.money, why = L.enter(ev, null), run = L.runFor(ev);
    DR.UI.show(DR.UI.Pit, ev);
    return { why, ev: ev.id, refill: run && run.trip.money, money: m0 - G.state.money, empties: DR.Pit.state().empties, bottles: DR.Pit.state().bottles };
  });
  console.log(JSON.stringify(r2));
  await p.waitForTimeout(500);
  const hasV = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(x => /Vendor row/.test(x.textContent))[0]; if (b) b.click(); return !!b; });
  await p.waitForTimeout(400);
  await p.screenshot({ path: SH + 'b2_vendor.png' });
  const v = await p.evaluate(() => { const m = document.querySelector('.modal'); return m ? m.innerText.replace(/\n+/g, ' | ').slice(0, 500) : 'NO MODAL'; });
  console.log('VENDOR', hasV, v);
  console.log(errs.length ? errs.join('\n') : 'no errors');
  await b.close();
})();
