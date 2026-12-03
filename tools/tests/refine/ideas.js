// The idea sweep's picks (Dec 4): 1 the shop's short lock lines, 2 the Upgrade tabs fit a phone's width, 9 the
// next race on the garage, 5 rivals text you (crews, bosses, wanderers; once a night each), 3 the wall of names,
// 10 the timeslip and the dyno sheet as pictures to share.
const { chromium } = require('playwright');
const fs = require('fs');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const fresh = (car, ss) => p.evaluate(([car, ss]) => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame(car); if (ss) DR.StreetStart.begin(); G.state.tips = { done: true }; G.state.tutorial = 'done'; G.state.money = 20000; DR.SCHED_OFF = true; G.save(); document.querySelectorAll('.phonenote, .modal').forEach(x => x.remove()); }, [car, ss]);
  // ---- 1: short lock lines on the shop's cards
  const sw = await p.evaluate(() => ['The street: Street night 1', 'Class 1, section 2', 'Circuit 2, section 3', 'Circuit 3 Championship', 'Class 2 King'].map(DR.shortWhere));
  await fresh('hachi', true);
  await p.evaluate(() => { DR.UI.show(DR.UI.Parts); });
  await p.waitForTimeout(600);
  const locks = await p.evaluate(() => [...document.querySelectorAll('.tag')].map(t => t.innerText).filter(t => /🔒/.test(t)).slice(0, 4));
  console.log('SHORT', JSON.stringify(sw), JSON.stringify(locks));
  if (sw.join('|') !== 'Street night 1|Class 1 · S2|Circuit 2 · S3|Circuit 3 Champ|Class 2 King' || locks.some(l => /The street:|, section/.test(l))) bad.push('short locks ' + JSON.stringify([sw, locks]));
  // ---- 2: the Upgrade tabs fit at 844
  const tabs = await p.evaluate(() => { const t = document.querySelector('.stabs'); return { fit: t.scrollWidth <= t.clientWidth + 1, labels: t.innerText.replace(/\s+/g, ' ') }; });
  await p.screenshot({ path: SH + 'ideas_tabs.png' });
  console.log('TABS', JSON.stringify(tabs));
  if (!tabs.fit) bad.push('tabs ' + JSON.stringify(tabs));
  // ---- 9: the next race on the garage
  await p.evaluate(() => DR.UI.show(DR.UI.Garage)); await p.waitForTimeout(500);
  const nx = await p.evaluate(() => { const c = document.querySelector('.gnext'); return c ? { t: c.innerText.replace(/\n+/g, ' | '), go: !!c.querySelector('.btn') } : null; });
  await p.screenshot({ path: SH + 'ideas_garage.png' });
  console.log('NEXT', JSON.stringify(nx));
  if (!nx || !nx.go || !/Street night 1/.test(nx.t)) bad.push('next chip ' + JSON.stringify(nx));
  // ---- 5: rivals text you, once a night each
  const rv = await p.evaluate(() => {
    const G = DR.Game, ST = DR.Street, ph = () => (G.state.phone.queue || []).concat(G.state.phone.msgs || []);
    ST.crewResult({ spot: 'downtown', k: 0 }, false);
    ST.crewResult({ spot: 'downtown', k: 0 }, false);   // a second loss the same night: no second text
    ST.rivalText('w', 'taxi', 0, true);
    G.state.crews.downtown.b = [1, 1, 1, 0];
    ST.crewResult({ spot: 'downtown', k: 3 }, true);
    return ph().filter(m => /^rv_|^boss_/.test(m.from)).map(m => m.from + ' (' + (DR.Phone.FROM[m.from] || {}).name + '): ' + m.text);
  });
  console.log('RIVALS', JSON.stringify(rv, null, 1));
  if (rv.filter(t => /^rv_c_downtown_0/.test(t)).length !== 1 || !rv.some(t => /^rv_w_taxi \(The Night Cabbie\)/.test(t)) || !rv.some(t => /^boss_downtown .*Downtown Lights is yours/.test(t))) bad.push('rival texts ' + JSON.stringify(rv));
  // ---- 3: the wall of names
  await p.evaluate(() => { document.querySelectorAll('.phonenote, .modal').forEach(x => x.remove()); DR.UI.openSpot(null); DR.UI.show(DR.UI.RaceMenu, 'street'); });
  await p.waitForTimeout(800);
  const wl = await p.evaluate(() => { const w = DR.Street.wall(); return { n: w.length, want: 4 + DR.WANDERERS.length + Object.keys(DR.KINGS).length, top: w[0].name, bottom: w[w.length - 1].name, line: (document.querySelector('.wallline') || {}).innerText || 'none' }; });
  await p.evaluate(() => { const b = [...document.querySelectorAll('.wallline .btn')][0]; if (b) b.click(); });
  await p.waitForTimeout(800);
  const wm = await p.evaluate(() => ({ rows: document.querySelectorAll('.wallrow').length, unknown: [...document.querySelectorAll('.wallrow')].filter(r => /\?\?\?/.test(r.innerText)).length, first: (document.querySelector('.wallrow') || {}).innerText }));
  await p.screenshot({ path: SH + 'ideas_wall.png' });
  console.log('WALL', JSON.stringify(wl), JSON.stringify(wm));
  if (wl.n !== wl.want || !/Heads-Up King/.test(wl.top) || !new RegExp('1 of ' + wl.n + ' beaten').test(wl.line) || wm.rows !== wl.n || wm.unknown < 5) bad.push('wall ' + JSON.stringify([wl, wm]));
  // ---- 10: the timeslip and the dyno sheet as pictures
  const pics = await p.evaluate(() => {
    document.querySelectorAll('.modal').forEach(x => x.remove());
    const h = DR.UI.h, slip = h('div', { class: 'slip' }, h('div', { class: 'panel row' }, h('div', { class: 'grow paper' },
      h('div', { class: 'phead' }, h('div', { class: 'ptrack' }, 'BACKSTREET 1/8'), h('div', {}, '1/8 MILE • LIST NIGHT • RUN #1'), h('div', {}, 'STREET • NIGHT • AIR 64°F, TRACK 72°F')),
      h('table', {}, h('tr', {}, h('th', {}, ''), h('th', {}, 'YOU'), h('th', {}, 'Kit Navarro')), h('tr', {}, h('td', {}, 'Reaction'), h('td', {}, '0.437'), h('td', {}, '0.762')), h('tr', {}, h('td', {}, '1/8 ET'), h('td', {}, '10.261'), h('td', {}, '10.928')), h('tr', {}, h('td', {}, 'RT + ET'), h('td', {}, '10.698'), h('td', {}, '11.690'))),
      h('div', { class: 'stamp w' }, 'WIN'))));
    document.body.appendChild(slip);
    const c1 = DR.Share.slipCanvas(slip); slip.remove();
    const G = DR.Game, inst = G.car(), g = document.createElement('canvas'); g.width = 480; g.height = 200; g.getContext('2d').fillStyle = '#123'; g.getContext('2d').fillRect(0, 0, 480, 200);
    const c2 = DR.Share.dynoCanvas(g, inst, { peakHp: 112, nosHp: 0, peakHpRpm: 6600, peakTq: 98 });
    return { slip: c1 ? c1.width + 'x' + c1.height : 'none', slipUrl: c1 ? c1.toDataURL() : '', dyno: c2.width + 'x' + c2.height, dynoUrl: c2.toDataURL(), txt: DR.Share.txt('AIR 64°F • RT + ET: R&D') };
  });
  fs.writeFileSync(SH + 'ideas_slip.png', Buffer.from(pics.slipUrl.split(',')[1] || '', 'base64'));
  fs.writeFileSync(SH + 'ideas_dyno.png', Buffer.from(pics.dynoUrl.split(',')[1] || '', 'base64'));
  console.log('PICS', pics.slip, pics.dyno, pics.txt);
  if (pics.slip === 'none' || pics.txt !== 'AIR 64F - RT   ET. RANDD') bad.push('pictures ' + JSON.stringify({ s: pics.slip, t: pics.txt }));
  // the slip's Share button in a real race result, the dyno's on the dyno
  await p.evaluate(() => { DR.UI.show(DR.UI.Dyno); }); await p.waitForTimeout(600);
  await p.evaluate(() => { const b = [...document.querySelectorAll('.btn')].filter(x => /Pull/.test(x.textContent))[0]; if (b) b.click(); }); await p.waitForTimeout(4500);
  const dyShare = await p.evaluate(() => [...document.querySelectorAll('.btn')].some(x => /^Share$/i.test(x.textContent.trim())));
  console.log('DYNO SHARE BUTTON', dyShare);
  if (!dyShare) bad.push('dyno share button');
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
