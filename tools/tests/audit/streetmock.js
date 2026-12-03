// Mockups for the owner (Dec 3, the refinement talk): the new Street screen two ways, in the game's own look,
// at phone size: (A) spot cards and a spot's page (the crew, the boss, tonight's three challengers), (B) the
// map redone to fit the screen (no panning, big pins, the spot in a panel). The rail as the new layout would
// have it. Not the game: DOM put together over the Race screen, for screenshots only. SH: where they go.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/mock_';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  await p.evaluate(() => {
    const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('hachi'); G.state.tips = { done: true }; G.state.tutorial = 'done'; G.state.money = 6400;
    const c = G.careerState(); c.stage = 1; G.save();
    DR.UI.show(DR.UI.RaceMenu, 'map');
    document.querySelectorAll('.phonenote, .modal').forEach(x => x.remove());
  });
  await p.waitForTimeout(800);
  // the rail as the new layout has it
  const rail = () => p.evaluate(() => {
    const items = [...document.querySelectorAll('.srail-i')];
    const labels = ['This Week', 'Drag', 'Circuit', 'Street', 'Events'];
    items.forEach((it, i) => { if (i >= labels.length) { it.style.display = 'none'; return; } const t = [...it.querySelectorAll('*')].filter(x => x.children.length === 0 && /\w/.test(x.textContent)).pop(); if (t) t.textContent = labels[i]; it.classList.toggle('on', i === 3); });
  });
  await rail();
  // ---- (A) spot cards
  await p.evaluate(() => {
    const h = DR.UI.h, btn = DR.UI.btn;
    const host = document.querySelector('.srail').nextElementSibling || document.querySelector('.screen .content');
    host.innerHTML = '';
    const spots = [
      { id: 'downtown', name: 'Downtown Lights', d: '1/8', crew: 2, boss: 'Vince "Redline" Okafor', open: true, tonight: 'On now till 3 AM', wander: false },
      { id: 'highway', name: 'Route 99', d: '1/8', crew: 0, boss: '???', open: true, tonight: 'On now till 3 AM', wander: true },
      { id: 'docks', name: 'Harbor Docks', d: '1/8', crew: 0, boss: '???', open: false, lock: 'Beat the Route 99 boss' },
      { id: 'runway', name: 'Airfield Runway', d: '1/4', crew: 0, boss: '???', open: false, lock: 'Beat the Harbor Docks boss' }
    ];
    const pinsOf = {}; DR.CITY.forEach(p => { pinsOf[p.id] = p.circuit ? {} : { street: true }; });
    const row = h('div', { style: { display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' } });
    spots.forEach(s => {
      const P = DR.CITY.filter(x => x.id === s.id)[0], cv = h('canvas', { style: { width: '100%', height: '104px', display: 'block', imageRendering: 'pixelated', filter: s.open ? 'none' : 'grayscale(1) brightness(.5)' } });
      const card = h('div', { class: 'ecard t-street', style: { flex: '0 0 184px', padding: '6px', display: 'flex', flexDirection: 'column', gap: '4px' } },
        h('div', { style: { position: 'relative' } }, cv, s.wander ? h('span', { class: 'pix', style: { position: 'absolute', bottom: '4px', left: '4px', background: '#ff2bd6', color: '#111', fontSize: '9px', padding: '2px 4px' } }, 'WANDERER TONIGHT') : null,
          h('span', { class: 'pix', style: { position: 'absolute', top: '4px', right: '4px', background: '#111', color: '#ffcc00', fontSize: '9px', padding: '2px 4px' } }, s.d + ' MI')),
        h('div', { class: 'acc ename', style: { textAlign: 'left' } }, s.name),
        s.open ? h('div', { class: 'gsmall' }, 'CREW ', h('span', { class: 'good' }, '●'.repeat(s.crew)), h('span', { class: 'dim' }, '○'.repeat(3 - s.crew)), '  BOSS ', h('span', { class: 'dim' }, s.crew >= 3 ? '♛' : '🔒')) : h('div', { class: 'gsmall dim' }, '🔒 ' + s.lock),
        s.open ? h('div', { class: 'gsmall dim' }, s.tonight) : h('div', { class: 'gsmall dim' }, ' '),
        h('div', { style: { marginTop: 'auto' } }, s.open ? btn('Race', function () {}, 'small go') : btn('Race', function () {}, 'small disabled')));
      row.appendChild(card);
      setTimeout(() => DR.drawCityMap(cv, pinsOf, s.id, 0, { z: 3.2, cx: P.x, cy: P.y }), 0);
    });
    host.appendChild(h('div', { class: 'content', style: { padding: '8px' } },
      h('div', { class: 'row', style: { justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' } }, h('span', { class: 'pix acc' }, 'THE STREET'), h('span', { class: 'gsmall dim' }, 'Fri night • the spots are on till 3 AM')),
      row));
  });
  await p.waitForTimeout(900);
  await p.screenshot({ path: SH + 'A_spots.png' });
  // ---- (A) a spot's page
  await p.evaluate(() => {
    const h = DR.UI.h, btn = DR.UI.btn, G = DR.Game;
    const host = document.querySelector('.srail').nextElementSibling;
    host.innerHTML = '';
    const crew = [['Tony Vasquez', 'Civic Hatch', true], ['Shay Brooks', 'Neon R/T', true], ['"Ghost" Lin', 'Silvia S14', false]];
    const opps = [['EASY', 'Marcus Dee', 'Monte Carlo SS', '$100', 'x0.5'], ['EVEN', 'Kat Rivera', 'Miata', '$200', 'x1'], ['TOUGH', 'Ox Pruitt', 'Camaro V6', '$400', 'x2']];
    const left = h('div', { style: { flex: '0 0 250px', display: 'flex', flexDirection: 'column', gap: '4px' } },
      h('div', { class: 'plvl' }, 'THE CREW'),
      crew.map(c => h('div', { class: 'lrow' + (c[2] ? ' won' : ''), style: { display: 'flex', gap: '6px', alignItems: 'center', padding: '4px 6px' } }, h('span', { class: c[2] ? 'good' : 'dim' }, c[2] ? '✔' : '○'), h('div', { class: 'grow' }, h('div', { class: 'acc' }, c[0]), h('div', { class: 'gsmall dim' }, c[1])), c[2] ? null : btn('Call out', function () {}, 'small go'))),
      h('div', { class: 'lrow king', style: { display: 'flex', gap: '6px', alignItems: 'center', padding: '6px', border: '2px solid #ffd700' } }, h('span', { class: 'lpos' }, '♛'), h('div', { class: 'grow' }, h('div', { class: 'acc' }, 'Vince "Redline" Okafor'), h('div', { class: 'gsmall dim' }, 'Supra Turbo • beat the crew first')), h('span', { class: 'gsmall dim' }, '🔒')));
    const cards = h('div', { style: { display: 'flex', gap: '6px' } }, opps.map(o => h('div', { class: 'ecard t-street', style: { flex: '1', padding: '6px', display: 'flex', flexDirection: 'column', gap: '3px' } },
      h('span', { class: 'etype', style: { alignSelf: 'flex-start', background: o[0] === 'EASY' ? '#4cd964' : o[0] === 'EVEN' ? '#ffcc00' : '#ff4a3a', color: '#111' } }, o[0]),
      h('div', { class: 'acc', style: { fontSize: '15px' } }, o[1]), h('div', { class: 'gsmall dim' }, o[2]),
      h('div', { class: 'gsmall' }, 'Win ', h('b', {}, o[3]), ' ', h('span', { class: 'dim' }, o[4])),
      h('div', { style: { marginTop: 'auto' } }, btn('Race', function () {}, 'small go')))));
    const right = h('div', { class: 'grow', style: { display: 'flex', flexDirection: 'column', gap: '6px' } },
      h('div', { class: 'row', style: { alignItems: 'center', gap: '6px' } }, h('span', { class: 'plvl' }, 'TONIGHT'), h('div', { class: 'schips', style: { padding: 0 } }, ['$100', '$200', '$500'].map((m, i) => btn(m, function () {}, 'chip' + (i === 1 ? ' on' : ''))))),
      cards);
    host.appendChild(h('div', { class: 'content', style: { padding: '8px' } },
      h('div', { class: 'row', style: { alignItems: 'center', gap: '8px', marginBottom: '6px' } }, btn('◀', function () {}, 'small'), h('span', { class: 'pix acc' }, 'DOWNTOWN LIGHTS'), h('span', { class: 'gsmall dim' }, '1/8 mile • cold asphalt')),
      h('div', { style: { display: 'flex', gap: '10px' } }, left, right)));
  });
  await p.waitForTimeout(600);
  await p.screenshot({ path: SH + 'A_spot_page.png' });
  // ---- (B) the map, redone to fit
  await p.evaluate(() => {
    const h = DR.UI.h, btn = DR.UI.btn;
    const host = document.querySelector('.srail').nextElementSibling;
    host.innerHTML = '';
    const pins = {}; DR.CITY.forEach(p => { pins[p.id] = p.circuit ? {} : (p.stage <= 1 ? { street: true } : {}); });
    const wrap = h('div', { style: { position: 'relative', height: '322px', overflow: 'hidden' } });
    const cv = h('canvas', { style: { position: 'absolute', left: '0', top: '0', width: '100%', imageRendering: 'pixelated', filter: 'brightness(.8)' } });
    wrap.appendChild(cv);
    const W = 720;
    DR.CITY.filter(p => !p.circuit).forEach(p => {
      const open = p.stage <= 1, sel = p.id === 'downtown';
      const pin = h('div', { style: { position: 'absolute', left: (p.x / 480 * W - 60) + 'px', top: (p.y / 270 * W * 270 / 480 - 30 - 40) + 'px', width: '120px', textAlign: 'center' } },
        btn((open ? '' : '🔒 ') + p.name, function () {}, 'small' + (sel ? ' go' : '') + (open ? '' : ' disabled')),
        h('div', { class: 'gsmall', style: { textShadow: '0 1px 2px #000' } }, open ? (p.id === 'downtown' ? 'CREW ●●○' : 'CREW ○○○') : ''));
      wrap.appendChild(pin);
    });
    const panel = h('div', { style: { position: 'absolute', right: '6px', bottom: '6px', width: '250px', background: 'rgba(20,22,28,.92)', border: '2px solid #3a3d48', padding: '6px' } },
      h('div', { class: 'pix acc' }, 'DOWNTOWN LIGHTS'), h('div', { class: 'gsmall dim' }, '1/8 mile • on now till 3 AM'),
      h('div', { class: 'gsmall' }, 'Crew 2/3 • Boss: 🔒'),
      h('div', { class: 'row', style: { gap: '6px', marginTop: '4px' } }, btn('Race tonight', function () {}, 'small go'), btn('The crew', function () {}, 'small')));
    wrap.appendChild(panel);
    host.appendChild(h('div', { class: 'content', style: { padding: '8px' } }, wrap));
    setTimeout(() => { cv.style.width = W + 'px'; DR.drawCityMap(cv, pins, 'downtown', 0, { z: 1, cx: 240, cy: 135 }); }, 0);
  });
  await p.waitForTimeout(900);
  await p.screenshot({ path: SH + 'B_map.png' });
  await b.close();
})();
