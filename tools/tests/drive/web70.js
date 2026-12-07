// (owner, Dec 8: docs/features/watch-3d.md) watching your hired driver race in 3D:
// A. an open race by taps: the Watch in 3D choice, the 3D screen (who's
//    driving, 1x/4x/8x, Push/Normal/Save it, no pedals), the menu (no Restart,
//    Skip to the flag), the results ("Watched in 3D"), the payout line
// B. the calibration: watched races at Normal / Push / Save it against the
//    plan (your car's race time over its planned time, against the rivals')
// C. a Night Series round watched (by taps), then the series card's buttons
// D. an endurance race with two hired drivers, watched: both stints, the stop
// E. a watched race the 3D screen never ran (the app closed): the plan's result
// F. the track map's speed: 4x / 8x chips, the clock at 8x
const { chromium } = require('playwright');
const SH = __dirname + '/shots/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.state.money = 500000; G.save(); });
  await p.reload(); await p.waitForTimeout(2000);
  const setup = () => p.evaluate(() => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(n => n.remove()); });
  await setup();
  const drv0 = await p.evaluate(() => { const T = DR.Team, s = T.state(); for (let k = 0; k < 3 && s.drivers.length < 2; k++) { if (T.hire(0)) break; } s.drivers.forEach(d => { d.lic = 'full'; }); DR.Game.save(); return s.drivers.map(d => d.name + ' B' + Math.floor(d.brk) + ' C' + Math.floor(d.cor) + ' K' + Math.floor(d.con)); });
  console.log('drivers:', drv0.join(', '));
  async function waitDone(maxS) { for (let k = 0; k < (maxS || 300); k++) { await p.waitForTimeout(500); if (await p.evaluate(() => DR.Drive.debug && DR.Drive.debug.phase()) === 'done') return true; } return false; }
  async function cont() { await p.evaluate(() => { const c = [...document.querySelectorAll('.drvres button')].find(x => x.textContent === 'Continue'); if (c) c.click(); }); await p.waitForTimeout(2000); }

  if (process.env.ONLY === 'cal') { await calib(); console.log('errors:', errs.slice(0, 5).join(' | ') || 'none'); await b.close(); return; }
  // ---- A. an open race, by taps
  const a = await p.evaluate(() => new Promise(res => { DR.UI.circuitTab = 'races'; DR.UI.show(DR.UI.RaceMenu, 'circuit');
    setTimeout(() => { const bt = [...document.querySelectorAll('button')].find(x => x.textContent === 'Enter'); bt.click();
      setTimeout(() => {
        const out = { first: { go: [...document.querySelectorAll('.modal button')].map(x => x.textContent).filter(t => /▶|track/.test(t)).join(' | '), watch: !!document.querySelector('.watchrow') } };
        // pick the hired driver: the choice shows
        const hired = [...document.querySelectorAll('.entrow')].find(x => !/You: drive/.test(x.textContent) && /B\d+ C\d+/.test(x.textContent)); hired.click();
        setTimeout(() => {
          out.hired = { row: (document.querySelector('.watchrow') || {}).textContent, go: [...document.querySelectorAll('.modal button')].map(x => x.textContent).filter(t => /▶|track/.test(t)).join(' | ') };
          [...document.querySelectorAll('.watchrow button')].find(x => /Watch in 3D/.test(x.textContent)).click();
          setTimeout(() => { out.on = { row: (document.querySelector('.watchrow') || {}).textContent, go: [...document.querySelectorAll('.modal button')].map(x => x.textContent).filter(t => /▶|track/.test(t)).join(' | '), prizes: [...document.querySelectorAll('.entsum .gsmall')].map(x => x.textContent).filter(t => /Prizes/.test(t)).join('') }; res(out); }, 300);
        }, 300);
      }, 900); }, 400); }));
  console.log('A entry:', JSON.stringify(a, null, 1));
  await p.screenshot({ path: SH + 'w_entry.png' });
  const m0 = await p.evaluate(() => DR.Game.state.money);
  await p.evaluate(() => [...document.querySelectorAll('.modal button')].find(x => x.textContent === 'Watch in 3D ▶').click());
  await p.waitForTimeout(6000);
  const s0 = await p.evaluate(() => { const D = DR.Drive.debug, en = D.en(), r = DR.Game.state.team.races.slice(-1)[0];
    return { watch: r.watch, self: r.self, diff: r.diff, who: en && en.who, co: getComputedStyle(document.querySelector('.drvco')).display, bar: [...document.querySelectorAll('.drvco > *')].map(x => x.textContent).join(' | '), calls: [...document.querySelectorAll('.drvcmd button')].map(x => x.textContent).join(' | ') + ' ' + getComputedStyle(document.querySelector('.drvcmd')).display,
      pedals: [...document.querySelectorAll('.drvpad')].filter(x => getComputedStyle(x).display !== 'none').length, top: [...document.querySelectorAll('.drvtop button, .drvtop .drvpad')].filter(x => getComputedStyle(x).display !== 'none').map(x => x.textContent).join(' '),
      mk: (r.field.find(e => e.you).mk || []).length, base: en && en.base }; });
  console.log('A 3D:', JSON.stringify(s0));
  await p.waitForTimeout(3000); await p.screenshot({ path: SH + 'w_3d.png' });
  // a call: Push (the car rescaled), then 8x
  const pk = await p.evaluate(() => { const D = DR.Drive.debug, P0 = D.run().P.pk; [...document.querySelectorAll('.drvcmd button')].find(x => x.textContent === 'Push').click(); return { pk0: +P0.toFixed(4), pk1: +D.run().P.pk.toFixed(4), cmd: D.en().cmd, msg: document.querySelector('.drvmsg').textContent, on: [...document.querySelectorAll('.drvco button.on, .drvcmd button.on')].map(x => x.textContent).join(',') }; });
  console.log('A push:', JSON.stringify(pk));
  await p.evaluate(() => [...document.querySelectorAll('.drvco button')].find(x => x.textContent === '8x').click());
  await p.waitForTimeout(4000);
  console.log('A at 8x: lap', await p.evaluate(() => DR.Drive.debug.tm().lap), 'mistakes so far', await p.evaluate(() => DR.Drive.debug.me().errN));
  // the menu: no Restart, leaving skips to the flag
  await p.evaluate(() => [...document.querySelectorAll('.drvtop button')].find(x => x.textContent === '❚❚').click()); await p.waitForTimeout(300);
  console.log('A menu:', await p.evaluate(() => [...document.querySelectorAll('.drvmenu .drvmtop button')].map(x => x.textContent).join(' | ')));
  await p.screenshot({ path: SH + 'w_menu.png' });
  await p.evaluate(() => [...document.querySelectorAll('.drvmenu .drvmtop button')].find(x => x.textContent === 'Skip to the flag').click());
  console.log('A finished:', await waitDone(120));
  await p.waitForTimeout(600); await p.screenshot({ path: SH + 'w_results.png' });
  console.log('A results:', await p.evaluate(() => [...document.querySelectorAll('.drvres .drvmhead, .drvres .gsmall')].map(x => x.textContent).join(' / ') + ' || ' + [...document.querySelectorAll('.drvres tr')].map(x => x.textContent.slice(0, 40)).join(' | ')));
  const mz = await p.evaluate(() => DR.Game.state.money);
  await cont();
  console.log('A paid:', await p.evaluate(() => { const x = DR.Game.state.team.history[0]; return x.pos + ' ' + x.drv + ' $' + x.prize; }), '| money +', (await p.evaluate(() => DR.Game.state.money)) - mz, '| entry cost', m0 - mz, '| toast', await p.evaluate(() => (document.getElementById('toast') || {}).textContent.slice(0, 200)));

  // ---- B. the calibration: watched races skipped to the flag at Normal, Push, Save it
  await calib();
  async function calib() {
  const N = +(process.env.NCAL || 4);
  for (const cmd of (process.env.CMDS || 'normal,push,save').split(',')) {
    const rows = [];
    for (let i = 0; i < N; i++) {
      await setup();
      const r0 = await p.evaluate((trk) => { const G = DR.Game, T = DR.Team, s = T.state(), d = s.drivers[0]; G.car().damage = 0; let r;
        if (trk === 'endur') { const cl = DR.CL.state(); cl.cls = 1; cl.open[1] = 4; const ev = DR.CSTAGES.reduce((a, st) => a.concat(st.events), []).find(e => e.theme === 'endur' && e.track === 'pixel'); r = T.enter(ev.cls, G.car().uid, s.drivers[0].id, ev.track, { ev: ev, endur: { drv2: s.drivers[1].id, stop: Math.round(ev.laps / 2), tires: false }, watch: true }); }
        else r = T.enter('club', G.car().uid, d.id, trk, { watch: true });
        if (!r.race) return { msg: r.msg }; const you = r.race.field.find(e => e.you);
        DR.Drive.race(r.race); return { id: r.race.id, plan: you.cum[you.cum.length - 1], planPos: r.race.field.indexOf(you) + 1, rivals: r.race.field.filter(e => !e.you).map(e => ({ name: e.name, plan: e.cum[e.cum.length - 1] })) }; }, process.env.TRK || 'pixel');
      if (r0.msg) { console.log('B enter failed:', r0.msg); break; }
      await p.waitForTimeout(4500);
      await p.evaluate((cmd) => { const D = DR.Drive.debug; D.setCmd(cmd); D.en().skip = true; }, cmd);
      await waitDone(200);
      const out = await p.evaluate(() => { const D = DR.Drive.debug, res = D.results(), yi = res.findIndex(r => r.you); const you = res[yi]; return { pos: yi + 1, t: you.fin, err: D.me().errN, rivals: res.filter(r => !r.you).map(r => ({ name: r.name, t: r.fin })) }; });
      // the rivals' 3D times against their plan (taken at the entry), by name
      const rr = r0.rivals;
      await cont();
      const ratioRiv = out.rivals.filter(x => x.t).map(x => { const pl = (rr.find(y => y.name === x.name) || {}).plan; return pl ? x.t / pl : null; }).filter(Boolean);
      rows.push({ planPos: r0.planPos, pos: out.pos, you: out.t / r0.plan, riv: ratioRiv.reduce((s, x) => s + x, 0) / ratioRiv.length, err: out.err });
      if (process.env.DBG) console.log('   ', cmd, 'P' + r0.planPos + '>P' + out.pos, 'you', (out.t / r0.plan).toFixed(4), 'rivals', ratioRiv.map(x => x.toFixed(3)).join(' '));
    }
    const avg = (k) => (rows.reduce((s, x) => s + x[k], 0) / rows.length);
    console.log('B ' + cmd + (process.env.TRK ? ' ' + process.env.TRK : '') + ': planned P ' + avg('planPos').toFixed(2) + ' 3D P ' + avg('pos').toFixed(2) + ' | your time/plan ' + avg('you').toFixed(4) + ' rivals ' + avg('riv').toFixed(4) + ' | mistakes ' + avg('err').toFixed(2) + ' | ' + rows.map(x => 'P' + x.planPos + '>P' + x.pos).join(' '));
  }
  }

  // ---- C. a Night Series round, watched (by taps)
  await setup();
  const c = await p.evaluate(() => new Promise(res => { DR.UI.circuitTab = 'series'; DR.UI.show(DR.UI.RaceMenu, 'circuit');
    setTimeout(() => { const st = [...document.querySelectorAll('button')].find(x => x.textContent === 'Start a season'); st.click();
      setTimeout(() => { const hired = [...document.querySelectorAll('.entrow')].find(x => !/You: drive/.test(x.textContent) && /B\d+ C\d+/.test(x.textContent)); hired.click();
        setTimeout(() => { const w = [...document.querySelectorAll('.watchrow button')].find(x => /Watch in 3D/.test(x.textContent)); if (w) w.click();
          setTimeout(() => res({ row: (document.querySelector('.watchrow') || {}).textContent, go: [...document.querySelectorAll('.modal button')].map(x => x.textContent).filter(t => /▶|track/.test(t)).join(' | ') }), 300); }, 300); }, 900); }, 500); }));
  console.log('C series entry:', JSON.stringify(c));
  await p.evaluate(() => { const g = [...document.querySelectorAll('.modal button')].find(x => x.textContent === 'Watch in 3D ▶'); if (g) g.click(); });
  await p.waitForTimeout(7000);
  console.log('C round 1:', await p.evaluate(() => { const r = DR.Game.state.team.races.slice(-1)[0]; return r.track + ' watch ' + r.watch + ' series ' + r.series + ' | ' + DR.Drive.debug.en().who.join(','); }));
  await p.screenshot({ path: SH + 'w_night.png' });
  await p.evaluate(() => { DR.Drive.debug.en().skip = true; });
  await waitDone(200); await cont();
  await setup();
  const c2 = await p.evaluate(() => new Promise(res => { DR.UI.circuitTab = 'series'; DR.UI.show(DR.UI.RaceMenu, 'circuit'); setTimeout(() => res({ table: DR.Team.seriesTable().map(r => r.name + ' ' + r.pts).join(', '), btn: [...document.querySelectorAll('.efoot button')].map(x => x.textContent).join(' | ') }), 600); }));
  console.log('C after round 1:', JSON.stringify(c2));
  await p.screenshot({ path: SH + 'w_series_card.png' });
  // round 2 by the series card's Watch it in 3D button
  await p.evaluate(() => [...document.querySelectorAll('.efoot button')].find(x => /Watch it in 3D/.test(x.textContent)).click());
  await p.waitForTimeout(7000);
  console.log('C round 2:', await p.evaluate(() => { const r = DR.Game.state.team.races.slice(-1)[0]; return r.track + ' watch ' + r.watch + ' series ' + r.series + ' live ' + (DR.Drive.liveRace === r.id); }));
  await p.evaluate(() => { DR.Drive.debug.en().skip = true; }); await waitDone(200); await cont();

  // ---- D. endurance, two hired drivers, watched
  await setup();
  const dR = await p.evaluate(() => { const G = DR.Game, T = DR.Team, s = T.state(), cl = DR.CL.state(); cl.cls = 1; cl.open[1] = 4; G.save();
    const ev = DR.CSTAGES.reduce((a, st) => a.concat(st.events), []).find(e => e.theme === 'endur' && e.track === 'pixel'); if (!ev) return 'no endurance event';
    const ds = s.drivers.filter(d => !T.driverBusy(d.id)); if (ds.length < 2) return 'not two drivers';
    const r = T.enter(ev.cls, G.car().uid, ds[0].id, ev.track, { ev: ev, endur: { drv2: ds[1].id, stop: Math.round(ev.laps / 2), tires: false }, watch: true });
    if (!r.race) return 'fail ' + r.msg; DR.Drive.race(r.race); return ev.name + ' laps ' + r.race.selfLaps + ', planned P' + (r.race.field.findIndex(e => e.you) + 1) + ' of ' + r.race.field.length; });
  console.log('D endurance:', dR);
  if (!/^fail|^no|^not/.test(dR)) {
    await p.waitForTimeout(6000);
    console.log('D who:', await p.evaluate(() => JSON.stringify({ who: DR.Drive.debug.en().who, bar: [...document.querySelectorAll('.drvco > *')].map(x => x.textContent).join(' | '), pitBtn: [...document.querySelectorAll('.drvtop button')].some(x => /PIT/.test(x.textContent)) })));
    await p.evaluate(() => { DR.Drive.debug.en().ff = 8; });
    let stint2 = false;
    for (let k = 0; k < 600; k++) { await p.waitForTimeout(250); const e = await p.evaluate(() => [DR.Drive.debug.en().stint, DR.Drive.debug.run().st.pitPh || 0, DR.Drive.debug.phase()]); if (e[0] === 2 && !stint2) { stint2 = true; console.log('D the stop: stint 2, driver', await p.evaluate(() => DR.Drive.debug.en().who[1])); await p.evaluate(() => { DR.Drive.debug.en().skip = true; }); } if (e[2] === 'done') break; if (k === 590) await p.evaluate(() => { DR.Drive.debug.en().skip = true; }); }
    await waitDone(200); await p.waitForTimeout(500); await p.screenshot({ path: SH + 'w_endur.png' });
    console.log('D results:', await p.evaluate(() => [...document.querySelectorAll('.drvres .drvmhead, .drvres .gsmall')].map(x => x.textContent).join(' / ')));
    await cont();
    console.log('D paid:', await p.evaluate(() => { const x = DR.Game.state.team.history[0]; return x.pos + ' ' + x.drv + ' $' + x.prize; }));
  }

  // ---- E. a watched race the 3D screen never ran: the plan's result
  await setup();
  const e = await p.evaluate(() => { const G = DR.Game, T = DR.Team, d = T.state().drivers.find(x => !T.driverBusy(x.id)); const r = T.enter('club', G.car().uid, d.id, 'pixel', { watch: true }); if (!r.race) return 'fail ' + r.msg;
    const planned = r.race.field.map(x => x.name).join(','), you = r.race.field.findIndex(x => x.you) + 1; const msgs = T.tick();
    return { planned: you, result: r.race.result, done: r.race.done, line: (msgs[0] || {}).text, sameOrder: r.race.field.map(x => x.name).join(',') === planned }; });
  console.log('E not run:', JSON.stringify(e));

  // ---- G. a Hot Lap, watched: one flying lap, no calls
  await setup();
  const g = await p.evaluate(() => { const G = DR.Game, T = DR.Team, s = T.state(), cl = DR.CL.state(); cl.cls = 0; G.save();
    const ev = DR.CSTAGES.reduce((a, st) => a.concat(st.events), []).find(e => e.theme === 'hot'); if (!ev) return 'no hot lap';
    const d = s.drivers.find(x => !T.driverBusy(x.id)); const r = T.enter(ev.cls, G.car().uid, d.id, ev.track, { ev: ev, watch: true }); if (!r.race) return 'fail ' + r.msg;
    DR.Drive.race(r.race); return ev.name + ' hot ' + r.race.hot + ' base ' + r.race.field.find(e => e.you).base; });
  console.log('G hot lap:', g);
  if (!/^fail|^no/.test(g)) {
    await p.waitForTimeout(6000);
    console.log('G bar:', await p.evaluate(() => [...document.querySelectorAll('.drvco *')].filter(x => !x.children.length).map(x => x.textContent).join(' | ') + ' | calls ' + document.querySelector('.drvcmd').children.length + ' ' + getComputedStyle(document.querySelector('.drvcmd')).display));
    await p.evaluate(() => { DR.Drive.debug.en().ff = 8; });
    await waitDone(200); await p.waitForTimeout(500); await p.screenshot({ path: SH + 'w_hot.png' });
    console.log('G results:', await p.evaluate(() => [...document.querySelectorAll('.drvres .drvmhead, .drvres .gsmall')].map(x => x.textContent).join(' / ')));
    await cont();
    console.log('G paid:', await p.evaluate(() => { const x = DR.Game.state.team.history[0]; return x.pos + ' ' + x.drv + ' $' + x.prize; }));
  }
  // ---- H. a team race, both your cars on the autopilot: the first car picked is followed
  await setup();
  const hh = await p.evaluate(() => { const G = DR.Game, T = DR.Team; if (!G.state.cars.some(c => c.uid === 'u_team2')) { const c2 = JSON.parse(JSON.stringify(G.car())); c2.uid = 'u_team2'; c2.color = '#3a7bd5'; G.state.cars.push(c2); }
    G.state.cars.forEach(c => { c.damage = 0; }); G.save(); const ds = T.state().drivers.filter(d => !T.driverBusy(d.id));
    const r = T.enter('club', G.state.cars[0].uid, ds[0].id, 'pixel', { mate: { uid: 'u_team2', drv: ds[1].id }, watch: true }); if (!r.race) return 'fail ' + r.msg;
    DR.Drive.race(r.race); return 'team: ' + r.race.field.map(e => e.name + (e.you ? '*' : '')).join(', ') + ' | followed car ' + r.race.car; });
  console.log('H team:', hh);
  if (!/^fail/.test(hh)) {
    await p.waitForTimeout(6000);
    console.log('H followed:', await p.evaluate(() => { const D = DR.Drive.debug, r = DR.Game.state.team.races.slice(-1)[0]; return D.en().who.join(',') + ' | rivals incl. your 2nd car: ' + D.others().filter(o => o.e.you).map(o => o.name).join(',') + ' | others ' + D.others().length + ' of field ' + r.field.length; }));
    await p.evaluate(() => { DR.Drive.debug.en().skip = true; }); await waitDone(200); await p.waitForTimeout(500);
    console.log('H results:', await p.evaluate(() => [...document.querySelectorAll('.drvres .drvmhead, .drvres .gsmall')].map(x => x.textContent).join(' / ')));
    await cont();
    console.log('H paid:', await p.evaluate(() => (document.getElementById('toast') || {}).textContent.slice(0, 220)));
  }

  // ---- F. the track map: 4x / 8x
  await setup();
  const f = await p.evaluate(() => new Promise(res => { const G = DR.Game, T = DR.Team, d = T.state().drivers.find(x => !T.driverBusy(x.id)); const r = T.enter('club', G.car().uid, d.id, 'pixel', {}); if (!r.race) return res('fail ' + r.msg);
    DR.UI.circuitTab = 'races'; DR.UI.show(DR.UI.RaceMenu, 'circuit');
    setTimeout(() => { const card = document.querySelector('.livecard'); const chips = card ? [...card.querySelectorAll('.spdchips > *')].map(x => x.textContent + (x.classList.contains('on') ? '*' : '')).join(' ') : 'no card';
      const rate0 = T.rate(r.race); [...card.querySelectorAll('.spdchips button')].find(x => x.textContent === '8x').click();
      setTimeout(() => { const card2 = document.querySelector('.livecard'); const chips2 = [...card2.querySelectorAll('.spdchips > *')].map(x => x.textContent + (x.classList.contains('on') ? '*' : '')).join(' ');
        DR.UI.watchRace = r.race.id; DR.UI.refresh();
        setTimeout(() => res({ chips: chips, rate0: rate0, chips8: chips2, rate8: T.rate(r.race), note: (document.querySelector('.trknote') || {}).textContent, head: [...document.querySelectorAll('.stagehead .spdchips > *')].map(x => x.textContent + (x.classList.contains('on') ? '*' : '')).join(' ') }), 700); }, 400); }, 600); }));
  console.log('F speed:', JSON.stringify(f));
  await p.screenshot({ path: SH + 'w_map.png' });
  console.log('errors:', errs.slice(0, 5).join(' | ') || 'none');
  await b.close();
})();
