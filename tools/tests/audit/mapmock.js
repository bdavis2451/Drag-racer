// A look for the redone street map (Dec 3, for the owner): the same city (citymap.js's coast, districts and
// roads) drawn smooth at the phone's own resolution instead of 480x270 pixels: the coast and roads as curves,
// freeways glowing, downtown as lit blocks on a turned grid, the harbor's containers, the runway, big pins with
// the crew, a panel for the picked spot. Not the game: a canvas over the Race screen, for screenshots.
const { chromium } = require('playwright');
const fs = require('fs');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/mock_';
// the city's shapes, copied from citymap.js (map pixels, 480x270)
const src = fs.readFileSync(require('path').resolve(__dirname, '../../../www/js/citymap.js'), 'utf8');
const grab = (name) => { const m = src.match(new RegExp('var ' + name + ' = (\\[[\\s\\S]*?\\]);')); return m ? m[1] : '[]'; };
const GEO = { MAINLAND: grab('MAINLAND'), BAY: grab('BAY'), ISLAND: grab('ISLAND'), ISLET: grab('ISLET'), ISLET2: grab('ISLET2'), RING: grab('RING'), INNER: grab('INNER') };
const hw = src.match(/var HIGHWAYS = \[([\s\S]*?)\n  \];/)[1].replace(/RING/g, GEO.RING).replace(/INNER/g, GEO.INNER);
const art = src.match(/var ARTERIALS = (\[[\s\S]*?\n  \]);/)[1];
const zones = src.match(/var ZONES = (\[[\s\S]*?\n  \]);/)[1];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('hachi'); G.state.tips = { done: true }; G.state.tutorial = 'done'; G.state.money = 6400; G.careerState().stage = 1; G.save(); DR.UI.show(DR.UI.RaceMenu, 'map'); document.querySelectorAll('.phonenote, .modal').forEach(x => x.remove()); });
  await p.waitForTimeout(800);
  await p.evaluate(() => {
    const items = [...document.querySelectorAll('.srail-i')], labels = ['This Week', 'Drag', 'Circuit', 'Street', 'Events'];
    items.forEach((it, i) => { if (i >= labels.length) { it.style.display = 'none'; return; } const t = [...it.querySelectorAll('*')].filter(x => x.children.length === 0 && /\w/.test(x.textContent)).pop(); if (t) t.textContent = labels[i]; it.classList.toggle('on', i === 3); });
  });
  await p.evaluate((code) => {
    const G = eval('(' + code + ')');
    const h = DR.UI.h, btn = DR.UI.btn;
    const host = document.querySelector('.srail').nextElementSibling; host.innerHTML = '';
    const CH = 318, CW = Math.round(CH * 480 / 270), dpr = 2;
    const cv = h('canvas', { width: CW * dpr, height: CH * dpr, style: { width: CW + 'px', height: CH + 'px', display: 'block' } });
    const wrap = h('div', { style: { position: 'relative', width: CW + 'px', height: CH + 'px', flex: 'none' } }, cv);
    const side = h('div', { style: { flex: '1', display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '0' } });
    host.appendChild(h('div', { class: 'content', style: { padding: '6px', overflow: 'hidden', display: 'flex', gap: '8px' } }, wrap, side));
    const c = cv.getContext('2d'), k = CW * dpr / 480;
    c.scale(k, k);
    function curve(pts, closed) {
      const n = pts.length, P = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
      c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2); c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]); }
      if (closed) c.closePath();
    }
    function inPoly(x, y, poly) { let ins = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins; } return ins; }
    let seed = 7; const R = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    // the sea
    const sea = c.createLinearGradient(0, 0, 0, 270); sea.addColorStop(0, '#0b1830'); sea.addColorStop(1, '#081226');
    c.fillStyle = sea; c.fillRect(0, 0, 480, 270);
    // the land, with a soft glowing shoreline
    const lands = [G.MAINLAND, G.ISLAND, G.ISLET, G.ISLET2];
    c.save(); c.shadowColor = 'rgba(60,200,255,.55)'; c.shadowBlur = 6; c.fillStyle = '#161b26';
    lands.forEach(L => { c.beginPath(); curve(L, true); c.fill(); }); c.restore();
    c.fillStyle = '#0b1830'; c.beginPath(); curve(G.BAY, true); c.fill();
    c.strokeStyle = 'rgba(90,210,255,.35)'; c.lineWidth = 0.6; lands.concat([G.BAY]).forEach(L => { c.beginPath(); curve(L, true); c.stroke(); });
    // the hills: a few contour lines on the canyon side
    c.strokeStyle = 'rgba(120,140,170,.10)'; c.lineWidth = 0.5;
    for (let r = 10; r < 70; r += 9) { c.beginPath(); c.ellipse(150, 52, r * 1.3, r * 0.7, 0.3, 0, Math.PI * 2); c.stroke(); }
    // districts: a faint wash, then their blocks
    const Z = G.ZONES, tint = ['rgba(120,90,255,.10)', 'rgba(60,140,255,.07)', 'rgba(255,170,60,.06)', 'rgba(60,220,200,.07)', 'rgba(120,200,120,.06)', 'rgba(200,160,120,.06)'];
    Z.forEach((z, i) => { c.fillStyle = tint[i]; c.beginPath(); curve(z, true); c.fill(); });
    // blocks on a turned grid inside a district (downtown tall and lit, the rest low)
    function blocks(z, step, size, ang, lit, tall) {
      const cx = z.reduce((a, p) => a + p[0], 0) / z.length, cy = z.reduce((a, p) => a + p[1], 0) / z.length, ca = Math.cos(ang), sa = Math.sin(ang);
      for (let u = -120; u <= 120; u += step) for (let v = -80; v <= 80; v += step) {
        const x = cx + u * ca - v * sa, y = cy + u * sa + v * ca;
        if (!inPoly(x, y, z) || R() < 0.12) continue;
        const s = size * (0.75 + R() * 0.35), hgt = tall ? R() : 0;
        c.save(); c.translate(x, y); c.rotate(ang);
        c.fillStyle = hgt > 0.85 ? '#34406a' : '#262e45'; c.fillRect(-s / 2, -s / 2, s, s);
        if (lit) for (let w = 0; w < (hgt > 0.85 ? 6 : 2); w++) { if (R() < 0.55) { c.fillStyle = R() < 0.7 ? 'rgba(255,205,120,.85)' : 'rgba(150,220,255,.8)'; c.fillRect(-s / 2 + 0.6 + R() * (s - 1.6), -s / 2 + 0.6 + R() * (s - 1.6), 0.7, 0.7); } }
        c.restore();
      }
    }
    blocks(Z[0], 6.4, 5.2, 0.18, true, true);       // downtown
    blocks(Z[1], 7.5, 4.2, -0.12, true, false);     // eastside
    blocks(Z[4], 8, 4, 0.05, true, false);          // the island
    blocks(Z[5], 9, 3.6, 0.4, true, false);         // canyon village
    // the harbor: container stacks; the airfield: the runway
    for (let i = 0; i < 46; i++) { const x = 186 + R() * 44, y = 128 + R() * 30; if (!inPoly(x, y, Z[3])) continue; c.fillStyle = ['#c0392b', '#2e86de', '#e1a23b', '#27ae60', '#8e44ad'][Math.floor(R() * 5)]; c.fillRect(x, y, 3.2, 1.3); }
    c.save(); c.translate(440, 168); c.rotate(-0.08); c.fillStyle = '#2a2f3a'; c.fillRect(-36, -5, 72, 10); c.strokeStyle = 'rgba(255,255,255,.55)'; c.setLineDash([3, 2]); c.lineWidth = 0.5; c.beginPath(); c.moveTo(-34, 0); c.lineTo(34, 0); c.stroke(); c.restore(); c.setLineDash([]);
    // roads: arterials (amber), then freeways (cyan, glowing), all smooth
    function road(pts, w, col, glow) {
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.strokeStyle = '#07090f'; c.lineWidth = w + 1.6; c.beginPath(); curve(pts, false); c.stroke();
      c.save(); if (glow) { c.shadowColor = col; c.shadowBlur = glow; } c.strokeStyle = col; c.lineWidth = w; c.beginPath(); curve(pts, false); c.stroke(); c.restore();
    }
    G.ARTERIALS.forEach(a => road(a, 1.1, '#e7a04a', 2));
    G.HIGHWAYS.forEach(hh => { const pts = hh[0], loop = hh[1]; if (loop) { c.lineCap = 'round'; c.strokeStyle = '#07090f'; c.lineWidth = 3.4; c.beginPath(); curve(pts, true); c.stroke(); c.save(); c.shadowColor = '#46d8ff'; c.shadowBlur = 5; c.strokeStyle = '#59dcff'; c.lineWidth = 1.8; c.beginPath(); curve(pts, true); c.stroke(); c.restore(); } else road(pts, 1.8, '#59dcff', 5); });
    // light trails: cars on the freeway (a few bright dashes)
    c.save(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 0.7; c.setLineDash([1.2, 9]); c.beginPath(); curve(G.RING, true); c.stroke(); c.restore();
    // labels
    c.font = '6px "Press Start 2P", monospace'; c.fillStyle = 'rgba(200,210,235,.55)'; c.textAlign = 'center';
    [['DOWNTOWN', 316, 100], ['EASTSIDE', 436, 44], ['THE ISLAND', 268, 240], ['CANYON', 150, 26]].forEach(l => c.fillText(l[0], l[1], l[2]));
    // the pins: HTML over the canvas (big tap targets)
    const spots = [['downtown', 'Downtown Lights', 300, 134, 'ᐩ', true, '●●○', true], ['highway', 'Route 99', 392, 118, '⛉', true, '○○○', false], ['docks', 'Harbor Docks', 205, 163, '⚓', false], ['runway', 'Airfield Runway', 442, 158, '✈', false]];
    spots.forEach(s => {
      const x = s[2] / 480 * CW, y = s[3] / 270 * CH, open = s[5];
      const pin = h('div', { style: { position: 'absolute', left: (x - 15) + 'px', top: (y - 15) + 'px', width: '30px', height: '30px', borderRadius: '50%', background: open ? (s[7] ? '#ffcc00' : '#ff2bd6') : '#3a3d48', boxShadow: open ? '0 0 10px ' + (s[7] ? '#ffcc00' : '#ff2bd6') : 'none', border: '2px solid #0b0d12', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#111', fontWeight: 'bold', fontSize: '15px' } }, open ? '🏁' : '🔒');
      const lab = h('div', { class: 'pix', style: { position: 'absolute', left: (x - 70) + 'px', top: (y + 17) + 'px', width: '140px', textAlign: 'center', fontSize: '8px', color: open ? '#fff' : '#8a8f9c', textShadow: '0 1px 2px #000, 0 0 3px #000' } }, s[1] + (open ? ' ' + s[6] : ''));
      wrap.appendChild(pin); wrap.appendChild(lab);
    });
    const panel = h('div', { style: { background: 'rgba(14,16,22,.93)', border: '2px solid #ffcc00', padding: '6px', display: 'flex', flexDirection: 'column', gap: '4px' } },
      h('div', { class: 'pix acc' }, 'DOWNTOWN LIGHTS'), h('div', { class: 'gsmall dim' }, '1/8 mi • on till 3 AM'),
      h('div', { class: 'gsmall' }, 'Crew 2/3 • Boss 🔒'),
      btn('Race', function () {}, 'small go'), btn('Crew & boss', function () {}, 'small'));
    side.appendChild(panel);
    side.appendChild(h('div', { class: 'gsmall dim' }, 'Fri night • the spots are on till 3 AM'));
  }, '{ MAINLAND: ' + GEO.MAINLAND + ', BAY: ' + GEO.BAY + ', ISLAND: ' + GEO.ISLAND + ', ISLET: ' + GEO.ISLET + ', ISLET2: ' + GEO.ISLET2 + ', RING: ' + GEO.RING + ', HIGHWAYS: [' + hw + '\n], ARTERIALS: ' + art + ', ZONES: ' + zones + ' }');
  await p.waitForTimeout(800);
  await p.screenshot({ path: SH + 'C_map_redone.png' });
  await b.close();
})();
