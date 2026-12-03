// The refinement pass, Round 3: each street spot's crew of three and its boss (fixed builds from the class above),
// the first wins' rewards (a purse, an early part, a purse; the boss an early part and a purse), the boss's callout by
// text, an early part opening that one part (NEW in the shop, Ray's text), the purse when there's no part to give,
// once a night, and a crew race through the real race (a hired driver).
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  // ---- the spot's page: the crew, the boss locked, the card's pips
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true }; G.state.tutorial = 'done'; G.state.money = 20000; DR.SCHED_OFF = true; G.save(); document.querySelectorAll('.phonenote').forEach(x => x.remove()); DR.UI.openSpot(null); DR.UI.show(DR.UI.RaceMenu, 'street'); });
  await p.waitForTimeout(900);
  const card = await p.evaluate(() => (document.querySelector('.spotcard') || {}).innerText || '');
  await p.evaluate(() => { DR.UI.openSpot('downtown'); DR.UI.refresh(); });
  await p.waitForTimeout(1200);
  const page = await p.evaluate(() => ({ rows: [...document.querySelectorAll('.crewrow')].map(r => r.innerText.replace(/\n+/g, ' | ')), cars: [0, 1, 2, 3].map(k => { const o = DR.Street.crewOpp(DR.CITY[0], k); return DR.CARS[o.carId].name + ' ' + DR.Game.estimate(DR.Game.oppInst(o), DR.QUARTER).et.toFixed(2) + ' sk' + o.skill.toFixed(2); }) }));
  await p.screenshot({ path: SH + 'r3_spot.png', fullPage: true });
  console.log('CARD', card.replace(/\n+/g, ' | ')); console.log('CREW', JSON.stringify(page, null, 1));
  if (!/CREW ○○○/.test(card)) bad.push('card pips ' + card);
  if (page.rows.length !== 4 || !/Beat the crew/.test(page.rows[3]) || !/Call out \$250/i.test(page.rows[0]) || !/\$300/.test(page.rows[0]) || !/🎁/.test(page.rows[1])) bad.push('crew rows ' + JSON.stringify(page.rows));
  // ---- the rewards, in order
  const rw = await p.evaluate(() => {
    const G = DR.Game, ST = DR.Street, out = {};
    const m0 = G.state.money;
    out.r0 = ST.crewResult({ spot: 'downtown', k: 0 }, true);
    out.again = ST.crewResult({ spot: 'downtown', k: 0 }, true);   // a second win pays nothing more
    out.r1 = ST.crewResult({ spot: 'downtown', k: 1 }, true);
    const e = G.careerState().early, k1 = Object.keys(e)[0];
    out.early = k1; out.unlocked = k1 ? G.partUnlocked(k1.split(':')[0], e[k1].lvl, k1.split(':')[1]) : false;
    out.newNow = k1 ? G.isNewPart(k1.split(':')[0], e[k1].lvl) : false;
    out.otherLocked = k1 ? DR.partOptions(k1.split(':')[0], G.car()).filter(o => (o.lvl || 0) === e[k1].lvl && o.id !== k1.split(':')[1] && o.price && DR.partDisc(k1.split(':')[0], o.id) !== 'circuit').map(o => o.id + ':' + G.partUnlocked(k1.split(':')[0], e[k1].lvl, o.id)).join(',') : '';
    out.bossBefore = ST.bossOpen('downtown');
    out.r2 = ST.crewResult({ spot: 'downtown', k: 2 }, true);
    out.bossAfter = ST.bossOpen('downtown');
    out.r3 = ST.crewResult({ spot: 'downtown', k: 3 }, true);
    out.early2 = Object.keys(G.careerState().early);
    const ph = G.state.phone; out.texts = (ph.queue || []).concat(ph.msgs || []).map(m => m.from + ': ' + m.text.slice(0, 80));
    return out;
  });
  console.log('REWARDS', JSON.stringify(rw, null, 1));
  if (rw.r0.money[0][1] !== 300 || rw.again.money.length) bad.push('regular 1 purse ' + JSON.stringify(rw.r0) + JSON.stringify(rw.again));
  if (!/^rtires:/.test(rw.early || '') || !rw.unlocked || !rw.newNow || /:true/.test(rw.otherLocked) || !/EARLY PART/.test(rw.r1.news.join(' '))) bad.push('regular 2 early part ' + JSON.stringify({ early: rw.early, u: rw.unlocked, n: rw.newNow, o: rw.otherLocked }));
  if (rw.bossBefore || !rw.bossAfter || !/wants you/.test(rw.r2.news.join(' '))) bad.push('boss opens ' + JSON.stringify(rw.r2));
  if (rw.r3.money[0][1] !== 600 || rw.early2.length !== 2 || !/IS YOURS/.test(rw.r3.news.join(' '))) bad.push('boss reward ' + JSON.stringify(rw.r3));
  if (!rw.texts.some(t => /^boss_downtown: Heard you went through my crew/.test(t)) || !rw.texts.some(t => /opened early/.test(t))) bad.push('texts ' + JSON.stringify(rw.texts));
  // ---- no part to give: the purse instead (the group at its top level)
  const maxed = await p.evaluate(() => { const G = DR.Game, c = G.careerState(); Object.keys(c.perf).forEach(g => c.perf[g] = 5); c.early = {}; G.state.crews = {}; const r = DR.Street.crewResult({ spot: 'downtown', k: 1 }, true); return r; });
  console.log('MAXED', JSON.stringify(maxed));
  if (!maxed.money.length || maxed.money[0][1] !== 300) bad.push('purse when no part ' + JSON.stringify(maxed));
  // ---- a crew race through the real race: a hired driver calls out regular 1
  await p.evaluate(() => { const G = DR.Game, T = DR.Team; localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true }; G.state.tutorial = 'done'; G.state.money = 20000; DR.SCHED_OFF = true;
    T.state(); const s = G.state.team; const dd = s.dboard[s.dboard.length - 1]; dd.rt = 95; dd.lau = 95; dd.con = 95; G.state.money += 1e6; T.hireFrom('drag', s.dboard.length - 1); G.state.money = 20000; G.save();
    document.querySelectorAll('.phonenote').forEach(x => x.remove()); DR.UI.openSpot('downtown'); DR.UI.show(DR.UI.RaceMenu, 'street'); });
  await p.waitForTimeout(1200);
  const drvId = await p.evaluate(() => DR.Team.dragDrivers()[0].id);
  const m0 = await p.evaluate(() => DR.Game.state.money);
  await p.evaluate(() => { const b = [...document.querySelectorAll('.crewrow')][0].querySelector('.btn'); if (b) b.click(); });
  await p.waitForTimeout(500);
  await p.evaluate((d) => { const sel = document.querySelector('.modal select'); if (sel) { sel.value = d; sel.dispatchEvent(new Event('change')); } const b = [...document.querySelectorAll('.modal button')].filter(x => /To the lanes/.test(x.textContent))[0]; if (b) b.click(); }, drvId);
  await p.waitForTimeout(600);
  await p.evaluate(() => { const b = [...document.querySelectorAll('.modal button')].filter(x => /Keep what/.test(x.textContent))[0]; if (b) b.click(); });
  for (let t = 0; t < 120; t++) { const has = await p.evaluate(() => !!document.querySelector('.slip')); if (has) break; await p.waitForTimeout(500); }
  await p.waitForTimeout(600);
  const race = await p.evaluate(() => { const side = document.querySelector('.slip .slipside'), more = side && side.querySelector('.slipmore'); if (more) more.click(); return side ? side.innerText.replace(/\n+/g, ' | ') : 'no slip'; });
  await p.screenshot({ path: SH + 'r3_race.png' });
  const after = await p.evaluate(() => ({ b: DR.Game.state.crews.downtown.b.join(''), tonight: DR.Street.racedTonight('crew:downtown:0') }));
  console.log('RACE', race); console.log('AFTER', JSON.stringify(after));
  if (!after.tonight) bad.push('crew race not marked tonight');
  if (/WIN/.test(race) && (!/purse/i.test(race) || after.b[0] !== '1')) bad.push('crew win ' + race);
  if (/LOSE/.test(race) && after.b[0] !== '0') bad.push('crew loss marked beaten');
  await p.evaluate(() => { document.querySelectorAll('.slip, .modal').forEach(x => x.remove()); DR.UI.openSpot('downtown'); DR.UI.show(DR.UI.RaceMenu, 'street'); });
  await p.waitForTimeout(800);
  const row0 = await p.evaluate(() => [...document.querySelectorAll('.crewrow')][0].innerText.replace(/\n+/g, ' | '));
  console.log('ROW AFTER', row0);
  if (/Call out/i.test(row0)) bad.push('once a night ' + row0);
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
