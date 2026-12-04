// load the game, start a new career, open Race > Career; screenshots
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 860, height: 420 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1');
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('hachi');
    G.state.tips = { done: true }; DR.SCHED_OFF = false;
    DR.UI.raceTab = 'career'; DR.UI.show(DR.UI.RaceMenu, 'career');
    return { stage: G.careerState().stage, ev: DR.STAGES[0].events.length, line: G.ladderLine(0) };
  });
  console.log(JSON.stringify(r));
  await p.waitForTimeout(1200);
  await p.screenshot({ path: '../shots/career1.png' });
  // the King's card (King nights beside it) and Season (sponsors, standings) (Dec 4: the ladder's cards)
  await p.evaluate(() => { document.querySelector('.lcard.king').click(); }); await p.waitForTimeout(600); await p.screenshot({ path: '../shots/career_King.png' });
  const kn = await p.evaluate(() => !!document.querySelector('.kingcard .ladder'));
  await p.evaluate(() => { [...document.querySelectorAll('.lbadge button')].find(x => /Season/i.test(x.textContent)).click(); }); await p.waitForTimeout(600); await p.screenshot({ path: '../shots/career_Standings.png' });
  const se = await p.evaluate(() => /STANDINGS/.test(document.body.innerText));
  if (!kn || !se) errs.push('PAGEERROR king nights ' + kn + ' season ' + se);
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
