// step 4a: drive an open race (by taps), a Championship, a Night Series round (by taps), a team race; results and payouts
const { chromium } = require('playwright');
const SH = __dirname + '/shots/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.state.money = 200000; G.save(); });
  await p.reload(); await p.waitForTimeout(2000);
  const setup = () => p.evaluate(() => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(n => n.remove()); });
  await setup();
  async function runToEnd(tag) {
    await p.waitForTimeout(4500);
    await p.evaluate(() => { DR.Drive.debugAuto = true; DR.Drive.debugSpeed = 8; });
    let shot = false;
    for (let k = 0; k < 300; k++) {
      await p.waitForTimeout(1000);
      const ph = await p.evaluate(() => DR.Drive.debug && DR.Drive.debug.phase());
      if (!shot && k === 3) { await p.evaluate(() => { DR.Drive.debugSpeed = 1; }); await p.waitForTimeout(1200); await p.screenshot({ path: SH + 's4_' + tag + '.png' }); await p.evaluate(() => { DR.Drive.debugSpeed = 8; }); shot = true; }
      if (ph === 'done') break;
    }
    const res = await p.evaluate(() => (DR.Drive.debug.results() || []).map(r => r.name + (r.fin ? '' : ' dnf')).join(', '));
    const m0 = await p.evaluate(() => DR.Game.state.money);
    await p.evaluate(() => { DR.Drive.debugAuto = false; DR.Drive.debugSpeed = 1; [...document.querySelectorAll('.drvres button')].find(x => x.textContent === 'Continue').click(); });
    await p.waitForTimeout(2500);
    const h = await p.evaluate(() => { const x = DR.Game.state.team.history[0]; return x && (x.pos + ' ' + x.drv + ' $' + x.prize + (x.note ? ' ' + x.note : '')); });
    const toast = await p.evaluate(() => (document.getElementById('toast') || {}).textContent);
    console.log(tag + ': order ' + res + '\n   history ' + h + ' | money ' + (await p.evaluate(() => DR.Game.state.money) - m0) + ' | toast ' + (toast || '').slice(0, 160));
  }
  if (process.env.ONLY === 'team') { await teamPart(); await b.close(); return; }
  // ---- A. an open class race at Downtown, by taps
  const a = await p.evaluate(() => new Promise(res => { DR.UI.circuitTab = 'races'; DR.UI.show(DR.UI.RaceMenu, 'circuit');
    setTimeout(() => { const v = [...document.querySelectorAll('button.chip')].find(x => /Downtown/.test(x.textContent)); v.click();
      setTimeout(() => { const bt = [...document.querySelectorAll('button')].find(x => x.textContent === 'Enter'); bt.click();
        setTimeout(() => res({ rows: [...document.querySelectorAll('.entrow')].map(x => (x.classList.contains('on') ? '*' : '') + x.textContent.slice(0, 40)).join(' | '), go: [...document.querySelectorAll('.modal button')].map(x => x.textContent).join(' | ') }), 700); }, 400); }, 400); }));
  console.log('open race modal:', JSON.stringify(a));
  await p.evaluate(() => [...document.querySelectorAll('.modal button')].find(x => x.textContent === 'Drive the race ▶').click());
  await runToEnd('open');
  // ---- B. the Championship (sections won), entered directly
  await setup();
  const bR = await p.evaluate(() => { const G = DR.Game; G.cevWon(DR.CSTAGES[0].events[0]); const cl = G.careerState().cl; DR.CSTAGES[0].events.forEach(e => { cl.won[e.id] = true; }); G.save();
    const ev = DR.CSTAGES[0].champ, lock = G.cupLock(ev); const r = DR.Team.enter(ev.cls, G.car().uid, 'you', ev.track, { ev: ev, self: true }); if (!r.race) return 'fail ' + r.msg + ' lock ' + lock; DR.Drive.race(r.race); return ev.name + ' laps ' + r.race.selfLaps + ' lock ' + (lock || 'none'); });
  console.log('champ:', bR);
  await runToEnd('champ');
  // ---- C. the Night Series, by taps: start a season with You, drive round 1
  await setup();
  const c = await p.evaluate(() => new Promise(res => { DR.UI.circuitTab = 'series'; DR.UI.show(DR.UI.RaceMenu, 'circuit');
    setTimeout(() => { const tabs = [...document.querySelectorAll('button.chip')].map(x => x.textContent); const st = [...document.querySelectorAll('button')].find(x => x.textContent === 'Start a season');
      if (!st) return res('no start button; chips: ' + tabs.join(','));
      st.click(); setTimeout(() => res({ rows: [...document.querySelectorAll('.entrow')].map(x => (x.classList.contains('on') ? '*' : '') + x.textContent.slice(0, 30)).join(' | '), go: [...document.querySelectorAll('.modal button')].map(x => x.textContent).join(' | ') }), 900); }, 500); }));
  console.log('series modal:', JSON.stringify(c));
  await p.evaluate(() => { const g = [...document.querySelectorAll('.modal button')].find(x => x.textContent === 'Drive the race ▶'); if (g) g.click(); });
  await runToEnd('series1');
  await setup();
  const tbl = await p.evaluate(() => new Promise(res => { DR.UI.circuitTab = 'series'; DR.UI.show(DR.UI.RaceMenu, 'circuit'); setTimeout(() => res({ table: DR.Team.seriesTable().map(r => r.name + ' ' + r.pts).join(', '), btn: [...document.querySelectorAll('button')].map(x => x.textContent).filter(t => /round/.test(t)).join(' | ') }), 500); }));
  console.log('series after round 1:', JSON.stringify(tbl));
  await p.screenshot({ path: SH + 's4_series_card.png' });
  await teamPart(); console.log('errors:', errs.slice(0, 5).join(' | ') || 'none'); await b.close(); return;
  async function teamPart() {
  // ---- D. a team race: a second car, a hired driver, you in one car
  await setup();
  const d = await p.evaluate(() => { const G = DR.Game, T = DR.Team; const c2 = JSON.parse(JSON.stringify(G.car())); c2.uid = 'u_team2'; c2.color = '#3a7bd5'; G.state.cars.push(c2); G.save(); const cars = G.state.cars.filter(c => !T.carAway(c.uid)); const dr = T.state().drivers[0];
    const r = T.enter('club', cars[0].uid, dr.id, 'pixel', { mate: { uid: cars[1].uid, drv: 'you' }, self: true });
    if (!r.race) return 'fail ' + r.msg; DR.Drive.race(r.race); return 'team race: ' + r.race.field.map(e => e.name + (e.you ? '*' : '') + (e.drv === 'you' ? '(you)' : '')).join(', ') + ' | your car ' + DR.CARS[r.race.field.find(e => e.drv === 'you').car].name; });
  console.log(d);
  await runToEnd('team');
  console.log('errors:', errs.slice(0, 5).join(' | ') || 'none');
  }
})();
