// The ladder as picture cards (owner, Dec 4: docs/features/ladder-presentation.md), drag and circuit: the races
// you can enter, soonest first; a section done folds to one card (tap: its races); the next section face down
// (nothing of the sections after it); the King's / the Championship rival's car as the last card (dark until the
// sections are done); one progress line; the class as a badge (only classes reached, a teaser for the next); a new
// section's cards NEW (and flipping in) till you look; a new class's name once; the drag tabs Road, Test & tune,
// Clubs & series, Track Kings with Season (sponsors, standings) by the badge; the old ways in (King, Standings);
// The field (the circuit's regulars) in a card; an old save sees no NEW.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const fresh = (car) => p.evaluate((car) => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame(car); G.state.tips = { done: true }; G.state.tutorial = 'done'; G.state.money = 50000; DR.SCHED_OFF = true; G.save(); }, car);
  const tab = async (t) => { await p.evaluate((t) => { document.querySelectorAll('.modal, .phonenote').forEach(x => x.remove()); DR.UI.show(DR.UI.RaceMenu); const x = [...document.querySelectorAll('.srail-i')].find(y => y.innerText.trim() === t); if (x) x.click(); }, t); await p.waitForTimeout(500); };
  const board = () => p.evaluate(() => {
    const cards = [...document.querySelectorAll('.lrow > .lcard')].map(c => ({ cls: c.className, g: (c.querySelector('.rglyph') || {}).textContent || '', t: c.innerText.replace(/\s+/g, ' ') }));
    return { cards, prog: (document.querySelector('.lprog') || {}).innerText, badge: (document.querySelector('.lbadge') || {}).innerText, teaser: (document.querySelector('.lnextcls') || {}).innerText || '',
      tabs: [...document.querySelectorAll('.schips .chip')].map(x => x.innerText.trim()), banner: !!document.querySelector('.lbanner'), detail: (document.querySelector('.rdetail') || {}).innerText || '' };
  });
  // ---- drag, a new game
  await fresh('fox'); await tab('Drag');
  let d = await board();
  const order = await p.evaluate(() => { const st = DR.STAGES[0]; return st.events.filter(e => e.sec === 0).map(e => ({ g: e.type, t: DR.Game.slotWindow(DR.evSlot(e)) })).map(x => x.g + ':' + (x.t.open ? 0 : x.t.start)); });
  console.log('DRAG NEW', JSON.stringify({ cards: d.cards.map(c => c.g || c.t.slice(0, 20)), prog: d.prog, badge: d.badge, teaser: d.teaser, tabs: d.tabs }), JSON.stringify(order));
  const ev = d.cards.filter(c => /\bev\b/.test(c.cls) && !/king/.test(c.cls)), times = await p.evaluate(() => [...document.querySelectorAll('.lrow > .lcard.ev:not(.king)')].map(c => c.querySelector('.gsmall.dim').textContent));
  if (ev.length !== 4) bad.push('drag: 4 section-1 cards ' + ev.length);
  if (!d.cards.some(c => /down/.test(c.cls) && /SECTION 2/.test(c.t)) || d.cards.some(c => /SECTION 3/.test(c.t))) bad.push('drag: face-down section 2 only');
  const last = d.cards[d.cards.length - 1]; if (!/king/.test(last.cls) || !/shadow/.test(last.cls) || !/The King/.test(last.t)) bad.push('drag: the King last, dark ' + JSON.stringify(last));
  if (!/S1/.test(d.prog) || !/KING/.test(d.prog)) bad.push('drag: progress ' + d.prog);
  if (!/CLASS 1/.test(d.badge) || /▶/.test(d.badge) || !/Class 2/.test(d.teaser)) bad.push('drag: badge/teaser ' + d.badge + ' | ' + d.teaser);
  if (d.tabs.join('|') !== 'ROAD|TEST & TUNE|CLUBS & SERIES|TRACK KINGS' && d.tabs.join('|').toUpperCase() !== 'ROAD|TEST & TUNE|CLUBS & SERIES|TRACK KINGS') bad.push('drag: tabs ' + d.tabs.join('|'));
  if (d.cards.some(c => /NEW/.test(c.t))) bad.push('drag: NEW on a new game');
  // soonest first: the dates on the cards don't go backwards
  const soon = await p.evaluate(() => { const ws = [...document.querySelectorAll('.lrow > .lcard.ev:not(.king) .rglyph')].map(g => g.textContent); return ws; });
  const keys = await p.evaluate(() => { const st = DR.STAGES[0]; const by = {}; st.events.filter(e => e.sec === 0).forEach(e => { const w = DR.Game.slotWindow(DR.evSlot(e)); by[{ testtune: 'TT', grudge: 'GR', shootout: 'SO', street: 'ST' }[e.type]] = w.open ? 0 : w.start; }); return by; });
  const seq = soon.map(g => keys[g]); if (!seq.every((v, i) => i === 0 || v >= seq[i - 1])) bad.push('drag: soonest first ' + JSON.stringify([soon, seq]));
  // the King's card: King nights beside it; Season: sponsors and standings; the old ways in
  await p.evaluate(() => document.querySelector('.lrow .lcard.king').click()); await p.waitForTimeout(300);
  d = await board(); if (!/KING NIGHTS/.test(d.detail)) bad.push('drag: King nights ' + d.detail.slice(0, 80));
  await p.evaluate(() => [...document.querySelectorAll('.lbadge button')].find(x => /Season/i.test(x.textContent)).click()); await p.waitForTimeout(300);
  const season = await p.evaluate(() => document.body.innerText); if (!/STANDINGS/.test(season) || !/SPONSOR/i.test(season)) bad.push('drag: Season');
  await p.evaluate(() => { DR.UI.careerSub = 'king'; DR.UI.show(DR.UI.RaceMenu, 'career'); }); await p.waitForTimeout(400);
  d = await board(); if (!/KING NIGHTS/.test(d.detail)) bad.push('drag: the old King way in');
  await p.evaluate(() => { DR.UI.careerSub = 'stand'; DR.UI.show(DR.UI.RaceMenu, 'career'); }); await p.waitForTimeout(400);
  if (!/STANDINGS/.test(await p.evaluate(() => document.body.innerText))) bad.push('drag: the old Standings way in');
  // ---- section 1 done: section 2's cards arrive NEW (flipping in), the fold, NEW goes once looked at
  await p.evaluate(() => { const G = DR.Game, c = G.careerState(); DR.STAGES[0].events.filter(e => e.sec === 0).slice(0, 3).forEach(e => { c.won[e.id] = true; }); G.save(); });
  await tab('Drag'); d = await board();
  const news = d.cards.filter(c => /NEW/.test(c.t)), flips = d.cards.filter(c => /flip/.test(c.cls)), fold = d.cards.filter(c => /fold/.test(c.cls));
  console.log('DRAG S2', JSON.stringify({ cards: d.cards.map(c => (c.g || c.t.slice(0, 14)) + (/NEW/.test(c.t) ? '*' : '')), prog: d.prog }));
  if (news.length < 3 || flips.length < 3) bad.push('drag: new section NEW/flip ' + news.length + '/' + flips.length);
  if (fold.length !== 1 || !/SECTION 1 ✓/.test(fold[0].t)) bad.push('drag: fold ' + JSON.stringify(fold));
  if (!/S1 ✓/.test(d.prog)) bad.push('drag: progress after S1 ' + d.prog);
  const tapped = await p.evaluate(() => { const c = [...document.querySelectorAll('.lrow > .lcard.ev')].find(x => /NEW/.test(x.innerText)); const g = c.querySelector('.rglyph').textContent, t = c.querySelector('.ename').textContent; c.click(); return g + '|' + t; });
  await p.waitForTimeout(300);
  const still = await p.evaluate((k) => [...document.querySelectorAll('.lrow > .lcard.ev')].filter(x => x.querySelector('.rglyph').textContent + '|' + x.querySelector('.ename').textContent === k).some(x => /NEW/.test(x.innerText)), tapped);
  if (still) bad.push('drag: NEW stays after a look ' + tapped);
  await p.evaluate(() => document.querySelector('.lrow .lcard.fold').click()); await p.waitForTimeout(300);
  const opened = await p.evaluate(() => [...document.querySelectorAll('.lrow > .lcard.ev.won')].length); if (opened < 3) bad.push('drag: fold opens ' + opened);
  // ---- a new class: its name once
  await p.evaluate(() => { const G = DR.Game; G.careerState().stage = 1; G.save(); }); await tab('Drag');
  const b1 = (await board()).banner; await p.waitForTimeout(6500); await tab('Drag'); const b2 = (await board()).banner;  // (it stays up 6 s, through a redraw)
  d = await board();
  if (!b1 || b2) bad.push('drag: the new class banner once ' + b1 + '/' + b2);
  if (!/CLASS 2/.test(d.badge) || !/◀/.test(d.badge)) bad.push('drag: class 2 badge ' + d.badge);
  // ---- an old save (no record of what's been seen): nothing NEW
  await p.evaluate(() => { const G = DR.Game, c = G.careerState(); delete c.lseen; delete c.lseenC; G.save(); }); await tab('Drag');
  if ((await board()).cards.some(c => /NEW/.test(c.t))) bad.push('drag: NEW on an old save');
  // ---- circuit, a new game
  await fresh('mira'); await tab('Circuit');
  const cb = await board();
  console.log('CIRC NEW', JSON.stringify({ cards: cb.cards.map(c => c.g || c.t.slice(0, 20)), prog: cb.prog, badge: cb.badge, teaser: cb.teaser }));
  const cev = cb.cards.filter(c => /\bev\b/.test(c.cls) && !/king/.test(c.cls)), clast = cb.cards[cb.cards.length - 1];
  if (cev.length < 3) bad.push('circuit: section-1 cards ' + cev.length);
  if (!cb.cards.some(c => /down/.test(c.cls) && /SECTION 2/.test(c.t)) || cb.cards.some(c => /SECTION 3/.test(c.t))) bad.push('circuit: face-down section 2 only');
  if (!/king/.test(clast.cls) || !/Championship/.test(clast.t) || !/shadow/.test(clast.cls)) bad.push('circuit: the Championship last ' + JSON.stringify(clast));
  if (!/CIRCUIT 1/.test(cb.badge) || !/Circuit 2/.test(cb.teaser) || !/CHAMP/.test(cb.prog)) bad.push('circuit: badge/teaser/progress');
  const cdates = await p.evaluate(() => [...document.querySelectorAll('.lrow > .lcard.ev:not(.king)')].map(c => c.querySelector('.rglyph').textContent));
  const ckeys = await p.evaluate(() => { const CLD = DR.CL, out = {}; DR.CSTAGES[0].events.filter(e => e.sec === 0).forEach(e => { const w = DR.Game.slotWindow(CLD.slotFor(e)); out[e.theme] = w ? (w.open ? 0 : w.start) : 1e9; }); return out; });
  const G2T = { HOT: 'hot', SPR: 'sprint', NGT: 'night', FEAT: 'feature', SPEC: 'spec', END: 'endur' }, cseq = cdates.map(g => ckeys[G2T[g]]);
  if (!cseq.every((v, i) => i === 0 || v >= cseq[i - 1])) bad.push('circuit: soonest first ' + JSON.stringify([cdates, cseq]));
  await p.evaluate(() => [...document.querySelectorAll('button')].find(x => /The field/i.test(x.textContent)).click()); await p.waitForTimeout(300);
  if (!/THE REGULARS/.test(await p.evaluate(() => (document.querySelector('.modal') || {}).innerText || ''))) bad.push('circuit: The field');
  await p.evaluate(() => document.querySelectorAll('.modal').forEach(x => x.remove()));
  await p.evaluate(() => document.querySelector('.lrow .lcard.king').click()); await p.waitForTimeout(300);
  if (!/Championship/.test((await board()).detail)) bad.push('circuit: the Championship poster');
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
