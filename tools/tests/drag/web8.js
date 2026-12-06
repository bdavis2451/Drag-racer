const { chromium, devices } = require('playwright');
const SH = '/tmp/claude-0/-home-user-Drag-racer/240f0e68-130e-5e94-b06a-b0c900779aba/scratchpad/shots/';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13 landscape'] }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); 
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  await p.evaluate(() => {
    const G = DR.Game, P = DR.Pit; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tips = { done: true }; G.careerState().stage = 2; // (career rework Build 3: class 3's Heads-Up; class 1 has none)
    DR.SCHED_OFF = true; G.state.money = 100000; const inst = G.car(); inst.parts.nitrous = 'n75'; inst.parts.hitch = 'hc2';
    ['tools:1', 'tools:2', 'gear:chiller', 'gear:canopy', 'axle', 'set', 'bottle', 'bottle', 'trailer:t48e'].forEach(x => { const a = x.split(':'); P.buy(a[0], a[1] ? (isNaN(+a[1]) ? a[1] : +a[1]) : undefined); });
    DR.Team.state(); DR.Team.hireFrom('mech', 1); G.save();
    DR.UI.show(DR.UI.RaceMenu, 'career');
  });
  await p.waitForTimeout(800);
  await p.evaluate(() => { const hc = document.querySelector('.lcard.ev.t-headsup'); if (hc) hc.click(); const b = [...document.querySelectorAll('button')].filter(x => /^Enter \$/.test(x.textContent))[0]; b.click(); });
  await p.waitForTimeout(500); await p.screenshot({ path: SH + 'ph_loadup.png' });
  await p.evaluate(() => { const b = [...document.querySelectorAll('.modal button')].filter(x => /^Enter/.test(x.textContent))[0]; b.click(); });
  await p.waitForTimeout(600); await p.screenshot({ path: SH + 'ph_pit.png', fullPage: true });
  await p.evaluate(() => DR.UI.show(DR.UI.PitShop)); await p.waitForTimeout(500); await p.screenshot({ path: SH + 'ph_shop.png' });
  await p.evaluate(() => { DR.UI.show(DR.UI.TeamScreen); }); await p.waitForTimeout(600);
  await p.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(x => /^Mechanics$/.test(x.textContent))[0]; if (b) { b.click(); } const m = [...document.querySelectorAll('.plvl')].filter(x => /MECHANIC/.test(x.textContent))[0]; if (m) m.scrollIntoView(); });
  await p.waitForTimeout(400); await p.screenshot({ path: SH + 'ph_team.png' });
  console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close();
})();
