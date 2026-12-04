// career rework Build 4: the street start on screen. A new game through the car pick (Choose), the
// garage's status line, Career > The street (the four cards), the shop's lock tags, the first-time cards
// (the pit's, a sprint's entry, then its entry screen), This Week, the phone, the Guide topic
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [], shots = {};
  const txt = (sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\n+/g, ' | ') : ''; }, sel);
  const click = async (re, scope) => { const ok = await p.evaluate((a) => { const b = [...document.querySelectorAll((a[1] || '') + ' button, ' + (a[1] || '') + ' .btn')].filter(x => new RegExp(a[0]).test(x.textContent))[0]; if (b) { b.click(); return true; } return false; }, [re, scope]); await p.waitForTimeout(500); return ok; };
  // ---- a new game through the car pick
  await p.evaluate(() => { localStorage.clear(); DR.Game.state = DR.Game.defaults(); DR.SCHED_OFF = false; DR.UI.show(DR.UI.Starter); });
  await p.waitForTimeout(1500);
  shots.pick = await txt('.content') || await txt('body');
  await click('^Choose$');
  await p.waitForTimeout(800);
  shots.toast = await txt('#toast');
  await p.screenshot({ path: SH + 'b4_garage_tour.png' });
  shots.tour = await txt('.tut-card');
  await click('Skip tour');
  shots.status = await txt('.gstatus.gcareer');
  shots.state = await p.evaluate(() => JSON.stringify({ ss: DR.Game.careerState().ss && { on: DR.Game.careerState().ss.on, fit: !!DR.Game.careerState().ss.fit }, ft: DR.Game.state.ft, tut: DR.Game.state.tutorial }));
  await p.screenshot({ path: SH + 'b4_garage.png' });
  if (!/Welcome to the street/.test(shots.toast)) bad.push('toast ' + shots.toast);
  if (!/WELCOME TO THE STREET/.test(shots.tour)) bad.push('tour ' + shots.tour);
  if (!/The street: 0 of 4 won/.test(shots.status) || !/The strip: after the street nights/.test(shots.status)) bad.push('status ' + shots.status);
  // ---- Race > Street (the street start)
  await p.evaluate(() => DR.UI.show(DR.UI.RaceMenu, 'career'));
  await p.waitForTimeout(900);
  shots.street = (await txt('.screen')).slice(0, 4000);
  await p.screenshot({ path: SH + 'b4_street.png', fullPage: true });
  if (!/THE STREET/.test(shots.street) || (shots.street.match(/🔓/g) || []).length !== 4) bad.push('street tab');
  if (!/Win Street night 1/.test(shots.street) || !/\$50 a win/.test(shots.street) || !/Win \$80/.test(shots.street) || /First upgrades/.test(shots.street)) bad.push('street cards');
  // the strip (Race > Drag since the refinement pass, Round 2): locked
  await p.evaluate(() => DR.UI.show(DR.UI.RaceMenu, 'drag'));
  await p.waitForTimeout(600);
  shots.strip = (await txt('.screen')).slice(0, 500);
  await p.evaluate(() => { const ns = document.querySelectorAll('.lcard.ev'); if (ns[0]) ns[0].click(); });
  await p.waitForTimeout(400);
  shots.stripCard = await txt('.rdetail .ecard');
  if (!/Win both street nights/.test(shots.stripCard)) bad.push('strip card lock ' + shots.stripCard);
  // ---- the shop: stock parts, the lock tags say where
  await p.evaluate(() => DR.UI.show(DR.UI.Shop, 'intake'));
  await p.waitForTimeout(1200);
  shots.shop = ((await txt('.screen')).match(/FOR SALE.{0,400}/) || [''])[0];
  await p.screenshot({ path: SH + 'b4_shop.png' });
  // (the idea sweep, Dec 3: the part cards' locks are short)
  if (!/Street night 1/.test(shots.shop) || /The street: Street night 1/.test(shots.shop)) bad.push('shop tag');
  // ---- street night 1: the pit and its first-time cards
  // through the card's own button: the load-up, then the pit
  await p.evaluate(() => { const G = DR.Game, w = G.slotWindow('fri'); G.advanceTo(w.start + 0.3); DR.UI.careerSub = 'street'; DR.UI.show(DR.UI.RaceMenu, 'career'); });
  await p.waitForTimeout(800);
  await p.evaluate(() => { const c = [...document.querySelectorAll('.sscard')].filter(c => /Street night 1/.test(c.innerText))[0]; const x = c && [...c.querySelectorAll('button')].filter(y => /^Race$/i.test(y.textContent.trim()))[0]; if (x) x.click(); });
  await p.waitForTimeout(700);
  shots.loadup = (await txt('.modal .panel')).slice(0, 400);
  await p.screenshot({ path: SH + 'b4_loadup.png' });
  if (!/LOAD UP: STREET NIGHT 1/.test(shots.loadup)) bad.push('load-up ' + shots.loadup);
  await click('^Go ', '.modal');
  await p.waitForTimeout(900);
  shots.card1 = await txt('.ftcard');
  await p.screenshot({ path: SH + 'b4_ftcard_pit.png' });
  await click('^Next$', '.ftcard');
  shots.card2 = await txt('.ftcard');
  await click('^Got it$', '.ftcard');
  shots.pit = (await txt('.content.pit')).slice(0, 500);
  await p.screenshot({ path: SH + 'b4_pit.png' });
  if (!/YOUR PIT/.test(shots.card1) || !/A LIST NIGHT/.test(shots.card2) || /\.ftcard/.test(await p.evaluate(() => document.querySelector('.ftcard') ? '.ftcard' : ''))) bad.push('pit cards ' + shots.card1 + ' / ' + shots.card2);
  if (!/Street night 1/.test(shots.pit) || !/The street/.test(shots.pit)) bad.push('pit ' + shots.pit);
  // the pit again: no cards
  await p.evaluate(() => DR.UI.show(DR.UI.Pit, DR.StreetStart.ev('SS.D1')));
  await p.waitForTimeout(800);
  if (await p.evaluate(() => !!document.querySelector('.ftcard'))) bad.push('cards again');
  await p.evaluate(() => DR.Ladder.withdraw(DR.StreetStart.ev('SS.D1')));
  // ---- night sprint 1: the cards, then the entry
  await p.evaluate(() => { const G = DR.Game, w = G.slotWindow('cnight'); G.advanceTo(w.start + 0.3); DR.UI.careerSub = 'street'; DR.UI.show(DR.UI.RaceMenu, 'career'); });
  await p.waitForTimeout(800);
  await p.evaluate(() => { const b = [...document.querySelectorAll('.sscard')].filter(c => /Night sprint 1/.test(c.innerText))[0]; const x = b && [...b.querySelectorAll('button')].filter(y => /Enter/.test(y.textContent))[0]; if (x) x.click(); });
  await p.waitForTimeout(900);
  shots.ccard1 = await txt('.ftcard');
  await p.screenshot({ path: SH + 'b4_ftcard_team.png' });
  await click('^Next$', '.ftcard');
  shots.ccard2 = await txt('.ftcard');
  await click('^Got it$', '.ftcard');
  await p.waitForTimeout(1500);
  shots.entry = (await txt('.modal .panel')).slice(0, 900);
  await p.screenshot({ path: SH + 'b4_entry.png' });
  if (!/YOUR TEAM/.test(shots.ccard1) || !/HANDICAP START/.test(shots.ccard2)) bad.push('sprint cards ' + shots.ccard1 + ' / ' + shots.ccard2);
  if (!/Night sprint 1/.test(shots.entry) || !/The street/.test(shots.entry) || !/2 laps • 6 cars/.test(shots.entry)) bad.push('entry ' + shots.entry);
  await p.evaluate(() => { const b = [...document.querySelectorAll('.modal button')].filter(x => /Cancel/.test(x.textContent))[0]; if (b) b.click(); });
  // ---- This Week
  await p.evaluate(() => DR.UI.show(DR.UI.RaceMenu, 'week'));
  await p.waitForTimeout(900);
  shots.week = (await txt('.screen')).slice(0, 900);
  await p.screenshot({ path: SH + 'b4_week.png' });
  if (!/The street: Night sprint 1|The street: Street night 1/.test(shots.week)) bad.push('week');
  // ---- the phone and the Guide
  shots.phone = await p.evaluate(() => (DR.Game.state.phone.queue || []).concat(DR.Game.state.phone.msgs || []).map(m => m.text).join(' || '));
  if (!/start where everybody starts: the street/.test(shots.phone) || /go find out how barely: the strip/.test(shots.phone) || !/drive the night sprints when you don't/.test(shots.phone)) bad.push('phone ' + shots.phone);
  await p.evaluate(() => DR.UI.openGuide('streetstart'));
  await p.waitForTimeout(700);
  shots.guide = (await txt('.screen')).slice(0, 900);
  await p.screenshot({ path: SH + 'b4_guide.png' });
  if (!/The street start/.test(shots.guide)) bad.push('guide');
  console.log('SCREENS', JSON.stringify(shots, null, 1));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
