// The refinement pass, Round 2: the Race menu's rail (This Week | Drag | Circuit | Street | Events), the old ways
// in still landing in the right place, the Street tab (the street start, Midnight Madness, the spots as cards, a
// spot's page with Easy / Even / Tough measured in the night's conditions, the bets, a win paying by tier, each
// challenger once a night), the Events tab (shows, your events).
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const words = () => p.evaluate(() => { const m = document.querySelector('.smain'); return m ? m.innerText.split(/\s+/).filter(Boolean).length : 0; });
  // ---- a new game: the rail, the street start in Street
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('hachi'); DR.StreetStart.begin(); G.state.tips = { done: true }; G.state.tutorial = 'done'; DR.SCHED_OFF = true; G.save(); document.querySelectorAll('.phonenote').forEach(x => x.remove()); DR.UI.show(DR.UI.RaceMenu, 'career'); });
  await p.waitForTimeout(900);
  const rail = await p.evaluate(() => [...document.querySelectorAll('.srail-i')].map(x => x.innerText.replace(/\s+/g, ' ').trim()).join(' | '));
  const first = await p.evaluate(() => ({ tab: DR.UI.raceTab, ss: !!document.querySelector('.sscard, .poster.sscard'), spots: document.querySelectorAll('.spotcard').length, mm: /MIDNIGHT MADNESS/.test(document.body.innerText) }));
  await p.screenshot({ path: SH + 'r2_street_new.png' });
  console.log('RAIL', rail, 'FIRST', JSON.stringify(first), 'words', await words());
  if (!/This Week/.test(rail) || !/Drag/.test(rail) || !/Circuit/.test(rail) || !/Street/.test(rail) || !/Events/.test(rail) || /Practice|Promoter|Career/.test(rail)) bad.push('rail ' + rail);
  if (first.tab !== 'street' || !first.ss || first.spots !== 4 || !first.mm) bad.push('street first ' + JSON.stringify(first));
  // ---- each tab and the old ways in
  const tabs = {};
  for (const [name, fn] of [['drag', () => DR.UI.show(DR.UI.RaceMenu, 'drag')], ['circ', () => DR.UI.show(DR.UI.RaceMenu, 'circ')], ['events', () => DR.UI.show(DR.UI.RaceMenu, 'events')], ['week', () => DR.UI.show(DR.UI.RaceMenu, 'week')]]) {
    await p.evaluate(fn); await p.waitForTimeout(600);
    tabs[name] = await p.evaluate(() => ({ tab: DR.UI.raceTab, chips: [...document.querySelectorAll('.smain .schips')].slice(0, 1).map(x => x.innerText.replace(/\s+/g, ' ')).join('') }));
    await p.screenshot({ path: SH + 'r2_' + name + '.png' });
  }
  console.log('TABS', JSON.stringify(tabs));
  if (tabs.drag.tab !== 'drag' || !/ROAD/i.test(tabs.drag.chips) || !/TEST & TUNE/i.test(tabs.drag.chips)) bad.push('drag tab ' + JSON.stringify(tabs.drag));
  if (tabs.circ.tab !== 'circ' || !/OPEN RACES/i.test(tabs.circ.chips)) bad.push('circuit tab ' + JSON.stringify(tabs.circ));
  const ways = await p.evaluate(() => {
    const U = DR.UI, out = {};
    const go = (tab, pre) => { if (pre) pre(); U.show(U.RaceMenu, tab); return U.raceTab; };
    out.careerCircuit = go('career', () => { U.careerSub = 'circuit'; });
    U.refresh(); out.afterRefresh = U.raceTab;   // a redraw stays where it is
    out.careerSpons = go('career', () => { U.careerSub = 'spons'; });
    out.careerStreet = go('career', () => { U.careerSub = 'street'; });
    out.map = go('map'); out.practice = go('practice'); out.test = go('test'); out.promo = go('promo');
    out.circuitRaces = go('circuit', () => { U.circuitTab = 'races'; });
    return out;
  });
  console.log('WAYS IN', JSON.stringify(ways));
  if (ways.careerCircuit !== 'circ' || ways.afterRefresh !== 'circ' || ways.careerSpons !== 'drag' || ways.careerStreet !== 'street' || ways.map !== 'street' || ways.practice !== 'drag' || ways.test !== 'drag' || ways.promo !== 'events' || ways.circuitRaces !== 'circ') bad.push('ways in ' + JSON.stringify(ways));
  // ---- a spot's page: tonight's three in the night's conditions
  await p.evaluate(() => { DR.UI.openSpot('downtown'); DR.UI.show(DR.UI.RaceMenu, 'street'); });
  await p.waitForTimeout(1500);
  const spot = await p.evaluate(() => {
    const G = DR.Game, ST = DR.Street, sp = DR.CITY.filter(x => x.id === 'downtown')[0], ch = ST.challengers(G.car(), 'downtown', ST.cfgFor(sp));
    return { cards: [...document.querySelectorAll('.stchal')].map(c => c.innerText.replace(/\n+/g, ' | ')), my: ch.my.toFixed(2), ets: ch.list.map(c => c.tier.id + ' ' + c.et.toFixed(2) + ' ' + c.o.name), bets: [...document.querySelectorAll('.smain .schips .btn')].map(x => x.innerText).join(' ') };
  });
  await p.screenshot({ path: SH + 'r2_spot.png' });
  console.log('SPOT', JSON.stringify(spot));
  if (spot.cards.length !== 3 || !/EASY/.test(spot.cards[0]) || !/TOUGH/.test(spot.cards[2])) bad.push('spot cards ' + JSON.stringify(spot.cards));
  if (spot.bets.replace(/\s/g, '') !== '$100$250$500') bad.push('downtown bets ' + spot.bets);
  // ---- mid-game: the spots open by drag class, Midnight Madness's three
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true }; G.state.tutorial = 'done'; G.state.money = 25000; const c = G.careerState(); c.stage = 1; G.syncUnlocks(); G.save(); document.querySelectorAll('.phonenote').forEach(x => x.remove()); DR.UI.openSpot(null); DR.UI.show(DR.UI.RaceMenu, 'street'); });
  await p.waitForTimeout(900);
  await p.evaluate(() => { const b = [...document.querySelectorAll('.grudgehead .btn')].filter(x => /Open/i.test(x.textContent))[0]; if (b) b.click(); });
  await p.waitForTimeout(1500);
  const mid = await p.evaluate(() => ({ open: [...document.querySelectorAll('.spotcard')].map(c => c.classList.contains('locked') ? 'L' : 'O').join(''), mm: [...document.querySelectorAll('.grudge .stchal')].map(c => c.innerText.split('\n')[0]).join(' ') }));
  await p.screenshot({ path: SH + 'r2_street_mid.png', fullPage: true });
  await p.evaluate(() => { const s = document.querySelector('.spotrow'); if (s) s.scrollIntoView(); });
  await p.screenshot({ path: SH + 'r2_spots_mid.png' });
  console.log('MID', JSON.stringify(mid));
  if (mid.open !== 'OOLL' || !/EASY.*EVEN.*TOUGH/.test(mid.mm)) bad.push('mid street ' + JSON.stringify(mid));
  // ---- a race against the Easy challenger (a hired driver): a win pays half the bet; once a night
  await p.evaluate(() => { const G = DR.Game, T = DR.Team; T.state(); const s = G.state.team; const dd = s.dboard[s.dboard.length - 1]; dd.rt = 95; dd.lau = 95; dd.con = 95; G.state.money += 1e6; T.hireFrom('drag', s.dboard.length - 1); G.state.money = 25000; DR.SCHED_OFF = true; G.save(); DR.UI.openSpot('downtown'); DR.UI.show(DR.UI.RaceMenu, 'street'); });
  await p.waitForTimeout(1500);
  const drvId = await p.evaluate(() => DR.Team.dragDrivers()[0].id);
  let race = null;
  for (let k = 0; k < 2 && !(race && race.win); k++) {
    const m0 = await p.evaluate(() => { document.querySelectorAll('.slip, .modal').forEach(x => x.remove()); DR.Game.state.stNight = null; DR.UI.openSpot('downtown'); DR.UI.show(DR.UI.RaceMenu, 'street'); return DR.Game.state.money; });
    await p.waitForTimeout(800);
    await p.evaluate(() => { const c = document.querySelectorAll('.stchal')[0]; const b = c && [...c.querySelectorAll('.btn')].filter(x => /Race/i.test(x.textContent))[0]; if (b) b.click(); });
    await p.waitForTimeout(500);
    await p.evaluate((d) => { const sel = document.querySelector('.modal select'); if (sel) { sel.value = d; sel.dispatchEvent(new Event('change')); } const b = [...document.querySelectorAll('.modal button')].filter(x => /To the lanes/.test(x.textContent))[0]; if (b) b.click(); }, drvId);
    await p.waitForTimeout(600);
    await p.evaluate(() => { const b = [...document.querySelectorAll('.modal button')].filter(x => /Keep what/.test(x.textContent))[0]; if (b) b.click(); });
    for (let t = 0; t < 120; t++) { const has = await p.evaluate(() => !!document.querySelector('.slip')); if (has) break; await p.waitForTimeout(500); }
    await p.waitForTimeout(600);
    race = await p.evaluate((m0) => { const side = document.querySelector('.slip .slipside'), d = side ? side.querySelector('.slipmore') : null; if (d) d.click();
      return { head: side ? side.querySelector('.pix.big').innerText : 'none', win: side ? /WIN/.test(side.querySelector('.pix.big').innerText) : false, bet: (side ? side.innerText : '').match(/Bet (won|lost)\s*\n?\s*([+−-]?\$[\d,]+)/), tonight: DR.Street.racedTonight('downtown:easy'), wage: DR.Team.dragDrivers()[0].wage }; }, m0);
    console.log('RACE', k, JSON.stringify(race));
  }
  await p.screenshot({ path: SH + 'r2_race.png' });
  if (!race || !race.tonight) bad.push('raced tonight ' + JSON.stringify(race));
  if (race && race.win && !(race.bet && /\+\$250/.test(race.bet[2]))) bad.push('easy win pays half the $500 bet ' + JSON.stringify(race));
  await p.evaluate(() => { document.querySelectorAll('.slip, .modal').forEach(x => x.remove()); DR.UI.openSpot('downtown'); DR.UI.show(DR.UI.RaceMenu, 'street'); });
  await p.waitForTimeout(800);
  const after = await p.evaluate(() => { const c = document.querySelectorAll('.stchal')[0]; return c ? { text: c.innerText.replace(/\n+/g, ' | '), race: [...c.querySelectorAll('.btn')].some(x => /Race/i.test(x.textContent)) } : null; });
  console.log('AFTER', JSON.stringify(after));
  if (!after || after.race || !/tonight/.test(after.text)) bad.push('once a night ' + JSON.stringify(after));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
