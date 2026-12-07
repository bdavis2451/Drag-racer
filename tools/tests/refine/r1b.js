// The refinement pass, Round 1b: the results (WIN or LOSE, the margin, one line, the money; the rest behind
// Details), raced for real on street night 1 with a hired driver.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error' && !/^(HIRE|ENTER) /.test(m.text())) errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  // ---- the results: street night 1, race by race (a hired driver at the wheel)
  const slips = []; let drvId = null;
  for (const SK of [90]) {
  await p.evaluate((sk) => {
    const G = DR.Game, T = DR.Team; localStorage.clear(); G.state = G.defaults(); G.newGame('hachi'); DR.StreetStart.begin();
    G.state.tips = { done: true }; G.state.tutorial = 'done'; DR.SCHED_OFF = true;
    T.state(); const s = G.state.team; const dd = s.dboard[s.dboard.length - 1]; dd.rt = sk; dd.lau = sk; dd.con = sk; const m = G.state.money; G.state.money += 1e6; T.hireFrom('drag', s.dboard.length - 1); G.state.money = m;
    G.save(); DR.Ladder.enter(DR.StreetStart.ev('SS.D1'));
  }, SK);
  drvId = await p.evaluate(() => DR.Team.dragDrivers()[0].id);
  for (let k = 0; k < 4; k++) {
    const st = await p.evaluate(() => !!DR.Ladder.runFor(DR.StreetStart.ev('SS.D1')));
    if (!st) break;
    await p.evaluate((d) => { const ev = DR.StreetStart.ev('SS.D1'), run = DR.Ladder.runFor(ev), cfg = DR.Ladder.cfg(ev, run); cfg.driver = d; DR.Race.raceDay(cfg); }, drvId);
    await p.waitForTimeout(400);
    await p.evaluate((d) => { const sel = document.querySelector('.modal select'); if (sel) { sel.value = d; sel.dispatchEvent(new Event('change')); } const b = [...document.querySelectorAll('.modal button')].filter(x => /To the lanes/.test(x.textContent))[0]; if (b) b.click(); }, drvId);
    await p.waitForTimeout(600);
    await p.evaluate(() => { const b = [...document.querySelectorAll('.modal button')].filter(x => /Keep what/.test(x.textContent))[0]; if (b) b.click(); });
    for (let t = 0; t < 120; t++) { const has = await p.evaluate(() => !!document.querySelector('.slip')); if (has) break; await p.waitForTimeout(500); }
    await p.waitForTimeout(600);
    const s = await p.evaluate(() => {
      const side = document.querySelector('.slip .slipside'); if (!side) return null;
      const words = t => t.split(/\s+/).filter(Boolean).length;
      const shut = side.innerText, btns = [...side.querySelectorAll('button')].map(b => b.innerText).join(' ');
      const more = side.querySelector('.slipmore'); if (more) more.click();
      const det = side.querySelector('.slipdet'), pan = document.querySelector('.slip .panel');
      return { head: side.querySelector('.pix.big').innerText, shut: shut.replace(/\n+/g, ' | '), words: words(shut) - words(btns), open: side.innerText.length > shut.length, det: more ? det.innerText.replace(/\n+/g, ' | ') : '',
        box: det ? Math.round(det.getBoundingClientRect().height) + ' [' + [...det.children].map(c => Math.round(c.getBoundingClientRect().height)).join(',') + '] panel ' + pan.scrollHeight + '/' + pan.clientHeight : '' };
    });
    await p.screenshot({ path: SH + 'r1b_slip' + SK + '_' + k + '.png' });
    if (k === 0 && SK === 90) { await p.evaluate(() => { const pan = document.querySelector('.slip .panel'); pan.scrollTop = pan.scrollHeight; }); await p.screenshot({ path: SH + 'r1b_slip0_end.png' }); }
    console.log('SLIP', k, JSON.stringify(s));
    slips.push(s);
    if (!s) { bad.push('no slip ' + k); break; }
    if (s.words > 30) bad.push('slip ' + k + ' words ' + s.words);
    if (!/YOU WIN|YOU LOSE/.test(s.head)) bad.push('slip head ' + s.head);
    if (!s.open || !/\$/.test(s.det)) bad.push('slip details ' + k);
    // a loss leads with a tip
    if (/LOSE/.test(s.head) && !/quicker|Red light|wheelspin|launch/.test(s.shut)) bad.push('loss without a tip ' + k);
  }
  }
  // ---- a loss: a street spot race (the spots' regulars outrun a stock car), a hired driver
  for (let k = 0; k < 3 && !slips.some(s => s && /LOSE/.test(s.head)); k++) {
    await p.evaluate((d) => {
      document.querySelectorAll('.slip, .modal').forEach(x => x.remove());
      const G = DR.Game, sp = DR.CITY.filter(x => x.id === 'downtown')[0], inst = G.car(); G.state.money += 1000;
      const opp = G.streetOpponents(G.estimate(inst, DR.EIGHTH, sp.grip).et, DR.EIGHTH, sp.grip).slice(-1)[0];
      DR.Race.raceDay({ mode: 'street', opp: opp, dist: DR.EIGHTH, theme: 'street', grip: sp.grip, bet: 250, driver: d }, sp.name + ' • $250 bet');
    }, drvId);
    await p.waitForTimeout(400);
    await p.evaluate((d) => { const sel = document.querySelector('.modal select'); if (sel) { sel.value = d; sel.dispatchEvent(new Event('change')); } const b = [...document.querySelectorAll('.modal button')].filter(x => /To the lanes/.test(x.textContent))[0]; if (b) b.click(); }, drvId);
    await p.waitForTimeout(600);
    await p.evaluate(() => { const b = [...document.querySelectorAll('.modal button')].filter(x => /Keep what/.test(x.textContent))[0]; if (b) b.click(); });
    for (let t = 0; t < 120; t++) { const has = await p.evaluate(() => !!document.querySelector('.slip')); if (has) break; await p.waitForTimeout(500); }
    await p.waitForTimeout(600);
    const s = await p.evaluate(() => { const side = document.querySelector('.slip .slipside'); if (!side) return null; return { head: side.querySelector('.pix.big').innerText, shut: side.innerText.replace(/\n+/g, ' | ') }; });
    console.log('STREET', k, JSON.stringify(s));
    await p.screenshot({ path: SH + 'r1b_slip_street' + k + '.png' });
    if (s) { slips.push(s); if (/LOSE/.test(s.head) && !/quicker|Red light|wheelspin|launch/.test(s.shut)) bad.push('street loss without a tip'); }
  }
  if (!slips.some(s => s && /LOSE/.test(s.head))) bad.push('no loss raced');

  // ---- the tour: 4 pointers; the first-time cards: one sentence each
  await p.evaluate(() => { document.querySelectorAll('.slip, .modal, .tut-layer').forEach(x => x.remove()); const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('hachi'); DR.StreetStart.begin(); G.state.tips = { done: true }; G.save(); DR.UI.show(DR.UI.Garage); });
  await p.waitForTimeout(900);
  const tour = await p.evaluate(() => { const c = document.querySelector('.tut-card'); return c ? c.innerText.replace(/\n+/g, ' | ') : 'none'; });
  await p.screenshot({ path: SH + 'r1b_tour.png' });
  const steps = await p.evaluate(() => DR.Tutorial.STEPS.length);
  const cards = await p.evaluate(() => Object.keys(DR.First.CARDS).filter(k => DR.First.CARDS[k][1].length !== 1 || DR.First.CARDS[k][1][0].split(/\s+/).length > 25));
  console.log('TOUR', steps, tour, 'long cards', JSON.stringify(cards));
  if (steps !== 4 || !/1 \/ 4/.test(tour) || !/WELCOME TO THE STREET/.test(tour)) bad.push('tour ' + steps + ' ' + tour);
  if (cards.length) bad.push('first-time cards ' + cards.join(','));
  await p.evaluate(() => { const b = [...document.querySelectorAll('.tut-card button')].filter(x => /Skip/.test(x.textContent))[0]; if (b) b.click(); });

  // ---- the load-up: the sheet the first time, then your last choice; the card's "Drive it ▾" chip opens it
  const clickRace = async (i) => { await p.evaluate((i) => { document.querySelectorAll('.modal').forEach(x => x.remove()); DR.UI.careerSub = 'days'; DR.UI.show(DR.UI.RaceMenu, 'career'); }, i); await p.waitForTimeout(500);
    // (the cards go soonest first, Dec 4: pick one by its kind)
    await p.evaluate((i) => { const c = [...document.querySelectorAll('.lcard.ev')].find(x => x.querySelector('.rglyph').textContent === i); if (c) c.click(); }, i); await p.waitForTimeout(300); };
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true }; G.state.tutorial = 'done'; DR.SCHED_OFF = true; G.save(); });
  await clickRace('TT');
  await p.evaluate(() => { const b = document.querySelector('.rdetail .poster .erace'); if (b) b.click(); });
  await p.waitForTimeout(400);
  const lu1 = await p.evaluate(() => { const m = document.querySelector('.modal'); const t = m ? m.innerText : ''; const go = m && [...m.querySelectorAll('button')].filter(x => /^(Go|Enter)/.test(x.textContent))[0]; if (go) go.click(); return /LOAD UP/.test(t); });
  await p.waitForTimeout(500);
  const pit = await p.evaluate(() => { const c = document.querySelector('.pitcar'); return { car: c ? c.innerText.replace(/\n+/g, ' | ') : 'none', work: !!document.querySelector('.pitwork'), all: (document.querySelector('.content.pit') || {}).innerText || '' }; });
  await p.screenshot({ path: SH + 'r1b_pit.png' });
  await p.evaluate(() => DR.Ladder.withdraw(DR.STAGES[0].events[0]));
  await clickRace('GR');
  // (owner, Dec 8) the "Getting there" line on the card, with the last way
  const hasChange = await p.evaluate(() => { const w = document.querySelector('.rdetail .poster .waychip'); return !!w && /Drive it|Flatbed|Tow it|trailer|Pick how/.test(w.textContent) && /Getting there/.test(w.title); });
  await p.evaluate(() => { const b = document.querySelector('.rdetail .poster .erace'); if (b) b.click(); });
  await p.waitForTimeout(400);
  const lu2 = await p.evaluate(() => ({ modal: !!document.querySelector('.modal') && /LOAD UP/.test(document.querySelector('.modal').innerText), pit: !!document.querySelector('.pitcar') }));
  await p.evaluate(() => DR.Ladder.withdraw(DR.STAGES[0].events[1]));
  await clickRace('SO');
  await p.evaluate(() => { const b = document.querySelector('.rdetail .poster .waychip'); if (b) b.click(); });
  await p.waitForTimeout(400);
  const lu3 = await p.evaluate(() => !!document.querySelector('.modal') && /LOAD UP/.test(document.querySelector('.modal').innerText));
  console.log('LOADUP first sheet', lu1, 'then straight in', JSON.stringify(lu2), 'change link', hasChange, 'change opens the sheet', lu3);
  console.log('PIT', JSON.stringify({ car: pit.car, work: pit.work }));
  if (!lu1 || lu2.modal || !lu2.pit || !hasChange || !lu3) bad.push('load-up ' + JSON.stringify({ lu1, lu2, hasChange, lu3 }));
  if (!/Ready to race|Engine \d+°F/.test(pit.car) || /No damage|Brought:|Cooling with|% worn/.test(pit.all) || pit.work) bad.push('pit ' + JSON.stringify(pit.car));

  // ---- sponsors: the contract as a bar, the terms on a tap
  await p.evaluate(() => { document.querySelectorAll('.modal').forEach(x => x.remove()); const G = DR.Game; const o = G.sponsorOffers(0)[0]; G.signSponsor(0, o); G.save(); DR.UI.careerSub = 'spons'; DR.UI.show(DR.UI.RaceMenu, 'career'); });
  await p.waitForTimeout(600);
  const sp = await p.evaluate(() => { const c = document.querySelector('.spcard'); if (!c) return null; const shut = c.innerText; const t = [...c.querySelectorAll('button')].filter(x => /Terms/.test(x.textContent))[0]; if (t) t.click(); return { bar: !!c.querySelector('.spbar span'), shut: shut.replace(/\n+/g, ' | '), open: c.innerText.length > shut.length && /Contract: /.test(c.innerText) }; });
  await p.screenshot({ path: SH + 'r1b_sponsors.png' });
  console.log('SPONSOR', JSON.stringify(sp));
  if (!sp || !sp.bar || /Contract: /.test(sp.shut) || !sp.open) bad.push('sponsor card ' + JSON.stringify(sp));

  // ---- Where you stand: a bar in the circuit entry
  await p.evaluate(() => { document.querySelectorAll('.modal').forEach(x => x.remove()); DR.UI.circuitEntry(DR.CSTAGES[0].events[1]); });
  await p.waitForTimeout(1500);
  const ws = await p.evaluate(() => { const b = document.querySelector('.standbar'); const you = document.querySelector('.modal .entrow.on'); return { bar: !!b, field: !!(b && b.querySelector('.sb-field')), you: !!(b && b.querySelector('.sb-you')), key: (document.querySelector('.sb-key') || {}).innerText || '', youRow: you ? you.getBoundingClientRect().height : 0 }; });
  await p.screenshot({ path: SH + 'r1b_entry.png' });
  console.log('STAND', JSON.stringify(ws));
  if (!ws.bar || !ws.field || !ws.you || ws.youRow > 40) bad.push('where you stand ' + JSON.stringify(ws));

  // ---- the clock: This Week's Go is one tap unless the jump passes the 1st with bills or leaves garage work
  const go = await p.evaluate(() => { document.querySelectorAll('.modal').forEach(x => x.remove()); DR.SCHED_OFF = false; const G = DR.Game; let went = false; const t0 = G.now(); DR.UI.goThere(t0 + 5, 'test', () => { went = true; }); const modal = !!document.querySelector('.modal'); DR.SCHED_OFF = true; return { went, modal, moved: Math.round((G.now() - t0) * 10) / 10 }; });
  console.log('GO', JSON.stringify(go));
  if (!go.went || go.modal || go.moved !== 5) bad.push('go one tap ' + JSON.stringify(go));

  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
