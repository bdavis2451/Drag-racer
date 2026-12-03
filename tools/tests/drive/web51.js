// difficulty: the entry screen for the Night Series and a team race, and the King wording
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(1500);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.state.money = 999999; G.save(); });
  await p.reload(); await p.waitForTimeout(1500);
  const modalTxt = () => p.evaluate(() => { const m = document.querySelector('.modal'); return m ? [...m.querySelectorAll('.gsmall')].map(x => x.textContent).filter(t => /Where you stand|Prize|Win |prizes|title/i.test(t)).join('\n') : 'no modal'; });
  const closeM = () => p.evaluate(() => { const m = document.querySelector('.modal'); const x = m && [...m.querySelectorAll('button')].find(b => /Cancel|Close|✕|Back/.test(b.textContent)); if (x) x.click(); else document.querySelectorAll('.modalbg,.modal').forEach(n => n.remove()); });
  await p.evaluate(() => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(n => n.remove()); const G = DR.Game, T = DR.Team; G.state.settings.difficulty = 'easy';
    const c2 = JSON.parse(JSON.stringify(G.car())); c2.uid = 'u_team2'; G.state.cars.push(c2); T.hire && T.state().drivers.length < 1 && null;
    T.state().invite = { cls: 'D', track: 'pixel', team: 'Kerbside', exp: T.state().done + 4 }; G.save(); DR.UI.circuitTab = 'races'; DR.UI.show(DR.UI.RaceMenu, 'circuit'); });
  await p.waitForTimeout(600);
  console.log('-- series (easy):', await p.evaluate(() => { const e = [...document.querySelectorAll('button')].find(x => x.textContent === 'Start a season'); if (!e) return 'none'; e.click(); return 'ok'; }));
  await p.waitForTimeout(900); console.log(await modalTxt()); await closeM(); await p.waitForTimeout(400);
  await p.evaluate(() => { DR.UI.circuitTab = 'races'; DR.UI.show(DR.UI.RaceMenu, 'circuit'); }); await p.waitForTimeout(600);
  console.log('-- team (easy):', await p.evaluate(() => { const e = [...document.querySelectorAll('button')].find(x => x.textContent === 'Accept'); if (!e) return 'none'; e.click(); return 'ok'; }));
  await p.waitForTimeout(900);
  console.log(await p.evaluate(() => [...document.querySelectorAll('.entrow')].map(x => (x.classList.contains('on') ? '*' : '') + x.textContent.slice(0, 30)).join(' | ')));
  console.log(await modalTxt()); await closeM(); await p.waitForTimeout(400);
  // the King wording
  await p.evaluate(() => { const G = DR.Game, T = DR.Team; const cl = G.careerState().cl; T.state().drivers.forEach(d => d.lic = 'full'); cl.cls = 5; DR.CSTAGES.forEach(st => st.events.forEach(e => cl.won[e.id] = true)); cl.won[DR.CSTAGES[4].champ.id] = true; G.state.settings.difficulty = 'normal'; G.save();
    DR.UI.show(DR.UI.RaceMenu, 'career'); });
  await p.waitForTimeout(400);
  // (the refinement pass, Round 2: the Circuit King is under Race > Circuit)
  await p.evaluate(() => { DR.UI.careerSub = 'cking'; DR.UI.show(DR.UI.RaceMenu, 'career'); }); await p.waitForTimeout(400);
  await p.evaluate(() => { [...document.querySelectorAll('.kings button')].find(x => /Circuit King|for their car/.test(x.textContent)).click(); }); await p.waitForTimeout(900);
  console.log('-- king (normal):'); console.log(await modalTxt());
  await p.evaluate(() => { const m = document.querySelector('.modal'); [m, ...m.querySelectorAll('*')].forEach(x => { if (x.scrollHeight > x.clientHeight + 4) x.scrollTop = 1e5; }); }); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/diff_king.png' });
  console.log('errors:', errs.join(' | ') || 'none'); await b.close();
})();
