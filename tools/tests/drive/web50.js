// difficulty: the entry screen (where you stand, prizes at your difficulty) for
// an open race, a career event, a spec rental race, the King, a team race
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(1500);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.state.money = 999999; G.save(); });
  await p.reload(); await p.waitForTimeout(1500);
  const modalTxt = () => p.evaluate(() => { const m = document.querySelector('.modal'); return m ? [...m.querySelectorAll('.gsmall')].map(x => x.textContent).filter(t => /Where you stand|Prize|Win |prizes|King|rental/i.test(t)).join('\n') : 'no modal'; });
  const closeM = () => p.evaluate(() => { const m = document.querySelector('.modal'); const x = m && [...m.querySelectorAll('button')].find(b => /Cancel|Close|✕|Back/.test(b.textContent)); if (x) x.click(); else document.querySelectorAll('.modalbg,.modal').forEach(n => n.remove()); });
  for (const diff of ['normal', 'easy', 'hard']) {
    await p.evaluate(d => { DR.SCHED_OFF = true; document.querySelectorAll('.phonenote').forEach(n => n.remove()); DR.Game.state.settings.difficulty = d; DR.Game.save(); }, diff);
    console.log('==== ' + diff);
    // an open race (the races tab, first Enter)
    await p.evaluate(() => { DR.UI.circuitTab = 'races'; DR.UI.show(DR.UI.RaceMenu, 'circuit'); });
    await p.waitForTimeout(500);
    const ok = await p.evaluate(() => { const e = [...document.querySelectorAll('button')].find(x => x.textContent === 'Enter'); if (!e) return 'no Enter'; e.click(); return 'ok'; });
    await p.waitForTimeout(900);
    console.log('-- open race:', ok); console.log(await modalTxt());
    // tap You off: the stand line and the difficulty prizes go
    await p.evaluate(() => { const y = [...document.querySelectorAll('.entrow')].find(x => /You: drive/.test(x.textContent)); if (y && y.classList.contains('on')) { const o = [...document.querySelectorAll('.entrow')].find(x => !/You: drive/.test(x.textContent) && /\$|wage/.test(x.textContent) && !x.classList.contains('off') && x.closest('.modal') && /drv|driver/i.test(x.parentNode.className + x.parentNode.previousSibling?.textContent)); (o || y).click(); } });
    await p.waitForTimeout(400);
    console.log('-- open race, hired:'); console.log(await modalTxt());
    await closeM(); await p.waitForTimeout(300);
  }
  // a career event and the King, at Hard, via the modal function path
  await p.evaluate(() => { DR.Game.state.settings.difficulty = 'hard'; DR.Game.save(); });
  await p.evaluate(() => { const G = DR.Game, T = DR.Team; const cl = G.careerState().cl; T.state().drivers.forEach(d => d.lic = 'full'); G.cevWon(DR.CSTAGES[0].events[0]); cl.cls = 5; DR.CSTAGES.forEach(st => st.events.forEach(e => cl.won[e.id] = true)); cl.won[DR.CSTAGES[4].champ.id] = true; G.save(); });
  for (const [stage, theme] of [[0, 'sprint'], [1, 'spec'], [2, 'endur'], [4, 'champ'], [4, 'king']]) {
    await p.evaluate(() => { document.querySelectorAll('.phonenote').forEach(n => n.remove()); DR.UI.show(DR.UI.RaceMenu, 'career'); });
    await p.waitForTimeout(400);
    await p.evaluate(() => { const c = [...document.querySelectorAll('.chip')].find(x => x.textContent === 'Circuit'); c && c.click(); });
    await p.waitForTimeout(400);
    const r = await p.evaluate(([si, th]) => { const ch = [...document.querySelectorAll('.chip')].filter(x => /^(✔ )?C\d/.test(x.textContent)); if (ch[si]) ch[si].click(); return new Promise(res => setTimeout(() => {
      if (th === 'king') { const kc = [...document.querySelectorAll('.chip')].find(x => /Kings/i.test(x.textContent)); kc && kc.click(); }
      if (th === 'king') return setTimeout(() => { const kb = [...document.querySelectorAll('button')].find(x => /Circuit King|for their car/.test(x.textContent)); if (!kb) return res('no King button'); kb.click(); res('king'); }, 400);
      const nodes = [...document.querySelectorAll('.lcard.ev')]; const n = th === 'champ' ? nodes[nodes.length - 1] : nodes.find(x => x.className.indexOf('t-c' + th) >= 0 && !/locked|soon/.test(x.className)); if (!n) return res('no node ' + th + ': ' + nodes.map(x => x.className).join(','));
      n.click(); setTimeout(() => { const e = [...document.querySelectorAll('button')].find(x => /^(Enter|Race again)$/.test(x.textContent)); if (!e) return res('no Enter for ' + n.title + ': ' + ([...document.querySelectorAll('.ecard .efoot')].map(x => x.textContent).join(';'))); e.click(); res(n.title); }, 300); }, 400)); }, [stage, theme]);
    await p.waitForTimeout(1000);
    // a spec event: pick the rental
    if (theme === 'spec') { await p.evaluate(() => { const rr = [...document.querySelectorAll('.entrow')].find(x => /rent/i.test(x.textContent)); rr && rr.click(); }); await p.waitForTimeout(400); }
    console.log('-- C' + (stage + 1) + ' ' + theme + ' (hard): ' + r); console.log(await modalTxt());
    await closeM(); await p.waitForTimeout(300);
  }
  console.log('errors:', errs.join(' | ') || 'none'); await b.close();
})();
