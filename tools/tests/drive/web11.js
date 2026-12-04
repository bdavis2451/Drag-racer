// step 2 flows: tap-through entry, retire, reload mid-race, reload on results
const { chromium } = require('playwright');
const SH = __dirname + '/shots/', URL = 'http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(URL); await p.waitForTimeout(2000);
  await p.evaluate(() => {
    const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.state.money = 50000; G.save();
  });
  await p.reload(); await p.waitForTimeout(2000);
  const setup = () => p.evaluate(() => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(n => n.remove()); });
  await setup();
  // ---- 1: the event card and the entry modal, by taps
  const card = await p.evaluate(() => {
    const UI = DR.UI; UI.careerSub = 'circuit'; UI.show(UI.RaceMenu, 'career');
    // (career rework Build 2: Club's road opens on its Hot Lap; tap the Sprint stop)
    return new Promise(res => setTimeout(() => {
      const sp = document.querySelector('.lcard.ev.t-csprint'); if (sp) sp.click();
      setTimeout(() => {
        const tabs = [...document.querySelectorAll('button.chip')].map(x => x.textContent);
        const cards = [...document.querySelectorAll('.clcard.t-csprint')];
        res({ tabs, n: cards.length, txt: cards[0] ? cards[0].textContent.slice(0, 400) : 'no sprint card' });
      }, 400);
    }, 400));
  });
  console.log('tabs:', card.tabs.join(' | ')); console.log('sprint cards:', card.n, '\n', card.txt);
  await p.screenshot({ path: SH + 's2_card.png' });
  const opened = await p.evaluate(() => { const c = document.querySelector('.clcard.t-csprint'); const bt = [...c.querySelectorAll('button')].find(x => /Enter|Race again/.test(x.textContent)); bt.click(); return bt.textContent; });
  await p.waitForTimeout(800);
  await p.evaluate(() => [...document.querySelectorAll('.entrow')].find(r => /You: drive it yourself/.test(r.textContent)).click());
  await p.waitForTimeout(300);
  const modal = await p.evaluate(() => ({ rows: [...document.querySelectorAll('.entrow')].map(r => (r.classList.contains('on') ? '*' : '') + r.textContent).join(' || '), go: [...document.querySelectorAll('button')].map(x => x.textContent).filter(t => /Drive the race|Send to the track/.test(t)), sum: (document.querySelector('.entsum') || {}).textContent }));
  console.log('modal:', JSON.stringify(modal));
  await p.screenshot({ path: SH + 's2_modal.png' });
  const m0 = await p.evaluate(() => DR.Game.state.money);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent === 'Drive the race ▶').click());
  await p.waitForTimeout(4000);
  const live = await p.evaluate(() => { const r = DR.Game.state.team.races.slice(-1)[0]; return { drv: r.drv, self: r.self, live: DR.Drive.liveRace === r.id, busy: DR.Team.driverBusy('you'), phase: DR.Drive.debug.phase(), cost: r.cost }; });
  console.log('after Drive the race:', JSON.stringify(live), 'paid', m0 - (await p.evaluate(() => DR.Game.state.money)));
  // ---- 2: retire from the menu
  await p.evaluate(() => { DR.Drive.debugAuto = true; DR.Drive.debugSpeed = 4; });
  await p.waitForTimeout(6000);
  await p.evaluate(() => { DR.Drive.debug.openMenu(); });
  await p.waitForTimeout(300);
  await p.screenshot({ path: SH + 's2_menu.png' });
  await p.evaluate(() => [...document.querySelectorAll('.drvmenu button')].find(x => x.textContent === 'Retire').click());
  await p.waitForTimeout(400);
  await p.screenshot({ path: SH + 's2_retire_confirm.png' });
  await p.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(x => x.textContent === 'Retire'); bs[bs.length - 1].click(); });
  await p.waitForTimeout(1500);
  const ret = await p.evaluate(() => { const r = DR.Game.state.team.races.slice(-1)[0]; const hh = DR.Game.state.team.history[0]; return { done: r.done, last: r.field[r.field.length - 1].you, drv: hh && hh.drv, pos: hh && hh.pos, open: !!document.querySelector('.drv'), live: DR.Drive.liveRace, busy: DR.Team.driverBusy('you'), away: DR.Team.carAway(DR.Game.car().uid), toast: (document.querySelector('.toast') || {}).textContent }; });
  console.log('retired:', JSON.stringify(ret));
  // ---- 3: reload mid-race
  const ent = () => p.evaluate(() => { const ev = DR.CSTAGES[0].events.find(e => e.theme === 'sprint'); const res = DR.Team.enter(ev.cls, DR.Game.car().uid, 'you', 'pixel', { ev: ev, self: true }); if (!res.race) return res.msg; DR.Drive.race(res.race); return res.race.id; });
  const id3 = await ent(); console.log('race 3', id3);
  await p.waitForTimeout(3000);
  await p.reload(); await p.waitForTimeout(4500); await setup();
  const r3 = await p.evaluate((id) => { const r = DR.Game.state.team.races.find(x => x.id === id); const hh = DR.Game.state.team.history[0]; return { done: r && r.done, last: r && r.field[r.field.length - 1].you, dnf: r && r.result && r.result.dnf, hist: hh && hh.pos + ' ' + hh.drv, busy: DR.Team.driverBusy('you') }; }, id3);
  console.log('after reload mid-race:', JSON.stringify(r3));
  // ---- 4: finish, reload on the results screen: the result stays
  const id4 = await ent(); console.log('race 4', id4);
  await p.waitForTimeout(5500);
  await p.evaluate(() => { DR.Drive.debugAuto = true; DR.Drive.debugSpeed = 6; });
  for (let k = 0; k < 200; k++) { await p.waitForTimeout(1000); if (await p.evaluate(() => DR.Drive.debug.phase()) === 'done') break; }
  await p.waitForTimeout(4000);
  const pre = await p.evaluate((id) => { const r = DR.Game.state.team.races.find(x => x.id === id); const pos = r.field.findIndex(e => e.you) + 1; return { done: r.done, result: r.result, pos, shown: DR.Drive.debug.results().findIndex(x => x.you) + 1, money: DR.Game.state.money }; }, id4);
  console.log('on results (4 s):', JSON.stringify(pre));
  await p.reload(); await p.waitForTimeout(4500); await setup();
  const r4 = await p.evaluate((id) => { const r = DR.Game.state.team.races.find(x => x.id === id); const hh = DR.Game.state.team.history[0]; return { done: r.done, pos: r.field.findIndex(e => e.you) + 1, hist: hh.pos + ' ' + hh.drv + ' ' + hh.prize, money: DR.Game.state.money }; }, id4);
  console.log('after reload on results:', JSON.stringify(r4));
  console.log('errors:', errs.join(' | ') || 'none');
  await b.close();
})();
