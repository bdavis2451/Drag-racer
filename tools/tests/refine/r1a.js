// The refinement pass, Round 1a: what a win opens arrives by Ray's text (drag, circuit, the street start) and
// the shop marks it NEW (the street start's first levels too); no unlock lists on the cards; event cards as
// posters (chips, a gift, a short lock, the rest behind Details).
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const texts = () => p.evaluate(() => (DR.Game.state.phone.queue || []).concat(DR.Game.state.phone.msgs || []).filter(m => /New at the shop/.test(m.text)).map(m => m.text));
  // ---- the street start: night 1 won: Ray's text, NEW on the engine groups
  const ss = await p.evaluate(() => {
    const G = DR.Game, SS = DR.StreetStart, o = {};
    localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); SS.begin(); G.state.tips = { done: true }; DR.SCHED_OFF = true;
    const eng = DR.PART_GROUPS.filter(g => g.id === 'engine')[0], top = DR.PART_GROUPS.filter(g => g.id === 'top')[0];
    o.newBefore = G.groupHasNew(eng) + ' ' + G.isNewPart('intake', 1);
    const D1 = SS.ev('SS.D1'); DR.Ladder.enter(D1);
    [true, true, true].forEach(w => { const r = DR.Ladder.run(); if (r) DR.Ladder.after(DR.Ladder.cfg(D1, r), { win: w, et: 8.6 }); });
    o.newAfter = G.groupHasNew(eng) + ' ' + G.groupHasNew(top) + ' ' + G.isNewPart('intake', 1) + ' ' + G.isNewPart('nitrous', 1);
    G.markGroupSeen(eng); o.newSeen = G.groupHasNew(eng) + ' ' + G.groupHasNew(top);
    return o;
  });
  const t1 = await texts();
  console.log('STREET', JSON.stringify(ss), JSON.stringify(t1));
  if (ss.newBefore !== 'false false' || ss.newAfter !== 'true true true false' || ss.newSeen !== 'false true') bad.push('NEW ' + JSON.stringify(ss));
  if (!t1.some(t => /engine bolt-ons/.test(t))) bad.push('street text ' + JSON.stringify(t1));
  // ---- the drag career: a class 1 Test & Tune won: its pack by text
  const dr = await p.evaluate(() => {
    const G = DR.Game, o = {};
    localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true }; DR.SCHED_OFF = true; G.syncUnlocks();
    const ev = DR.STAGES[0].events[0]; o.unl = JSON.stringify(G.nextUnlocks(ev));
    DR.Ladder.enter(ev); const r = DR.Ladder.run(); DR.Ladder.after(DR.Ladder.cfg(ev, r), { win: false, et: r.target - 0.2 });
    o.won = G.eventWon(ev);
    return o;
  });
  const t2 = await texts();
  console.log('DRAG', JSON.stringify(dr), JSON.stringify(t2));
  if (!dr.won || !t2.length || !/\(drag\)|at the body shop|at the dealer/.test(t2[0])) bad.push('drag text ' + JSON.stringify(t2));
  // ---- the circuit career: a Club Sprint won: its pack by text
  const ci = await p.evaluate(() => {
    const G = DR.Game, o = {};
    localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true }; DR.SCHED_OFF = true; G.syncUnlocks();
    const ev = DR.CSTAGES[0].events[1]; o.unl = JSON.stringify(G.cupUnlocks(ev));
    const f = G.cupFinish(ev.id, 1, null); o.f = JSON.stringify(f);
    const f2 = G.cupFinish(ev.id, 1, null); o.again = f2.note;
    return o;
  });
  const t3 = await texts();
  console.log('CIRCUIT', JSON.stringify(ci), JSON.stringify(t3));
  if (t3.length !== 1 || !/\(circuit\)/.test(t3[0])) bad.push('circuit text ' + JSON.stringify(t3));
  // ---- the posters: chips, the gift, a short lock, Details on a tap
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); DR.StreetStart.begin(); G.state.tips = { done: true }; G.state.tutorial = 'done'; DR.SCHED_OFF = true; G.save(); document.querySelectorAll('.phonenote').forEach(x => x.remove()); DR.UI.show(DR.UI.RaceMenu, 'career'); });
  await p.waitForTimeout(800);
  const po = await p.evaluate(() => { const c = document.querySelectorAll('.poster'); const w = [...c].map(x => x.innerText.split(/\s+/).filter(Boolean).length); return { n: c.length, words: w, gifts: document.querySelectorAll('.pchip.gift').length, unl: /First upgrades/.test(document.body.innerText) || [...c].some(x => { const y = x.cloneNode(true); y.querySelectorAll('.pchip.gift').forEach(g => g.remove()); return /🔓/.test(y.textContent); }) }; });
  await p.screenshot({ path: SH + 'r1a_street.png' });
  await p.evaluate(() => { const m = document.querySelector('.poster .pmore'); if (m) m.click(); });
  await p.waitForTimeout(300);
  const open = await p.evaluate(() => { const c = document.querySelector('.poster.open'); return c ? c.innerText.split(/\s+/).filter(Boolean).length : 0; });
  await p.screenshot({ path: SH + 'r1a_street_open.png' });
  console.log('POSTERS', JSON.stringify(po), 'open words', open);
  if (po.n !== 4 || po.words.some(w => w > 40) || po.gifts !== 4 || po.unl || !(open > po.words[0])) bad.push('posters ' + JSON.stringify(po) + ' open ' + open);
  // the strip and the circuit, mid-game
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true }; G.state.tutorial = 'done'; DR.SCHED_OFF = true; G.save(); DR.UI.careerSub = 'days'; DR.UI.show(DR.UI.RaceMenu, 'career'); });
  await p.waitForTimeout(700);
  await p.evaluate(() => { const ns = document.querySelectorAll('.lcard.ev'); if (ns[0]) ns[0].click(); });
  await p.waitForTimeout(400);
  const strip = await p.evaluate(() => { const c = document.querySelector('.rdetail .poster'); return c ? c.innerText.replace(/\n+/g, ' | ') : 'none'; });
  await p.screenshot({ path: SH + 'r1a_strip.png' });
  await p.evaluate(() => { DR.UI.careerSub = 'circuit'; DR.UI.show(DR.UI.RaceMenu, 'career'); });
  await p.waitForTimeout(700);
  const circ = await p.evaluate(() => { const c = document.querySelector('.poster.clcard'); return c ? c.innerText.replace(/\n+/g, ' | ') : 'none'; });
  await p.screenshot({ path: SH + 'r1a_circuit.png' });
  console.log('STRIP', strip); console.log('CIRCUIT CARD', circ);
  if (strip === 'none' || strip.split(/\s+/).length > 45 || !/Details/.test(strip)) bad.push('strip poster');
  if (circ === 'none' || circ.split(/\s+/).length > 45) bad.push('circuit poster');
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
