// difficulty: race planning and pay. Seeded random so the fields match.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(1500);
  const out = await p.evaluate(() => {
    const G = DR.Game, T = DR.Team, L = [];
    localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.money = 999999; DR.SCHED_OFF = true;
    const dr = T.state().drivers[0] || null;
    let seed; const R0 = Math.random; const seedR = n => { seed = n; Math.random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; };
    const uid = G.car().uid, cls = T.CLASSES[0].id;
    const plan = (diff, self, ev) => { G.state.settings.difficulty = diff; T.state().races = []; seedR(12345);
      const drv = self ? 'you' : (T.state().drivers[0] || {}).id;
      const r = T.enter(ev ? ev.cls : cls, uid, drv, ev ? ev.track : 'pixel', Object.assign({ self: self }, ev ? { ev: ev } : {})); Math.random = R0;
      return r.race ? r.race : { msg: r.msg }; };
    const sum = r => r.msg ? r.msg : r.field.map(e => (e.you ? '*' : '') + (e.best || 0).toFixed(2)).join(' ');
    // a hired driver for the hired cases
    if (!T.state().drivers.length && T.hireDriver) T.hireDriver(T.state().board[0].id);
    L.push('drivers: ' + T.state().drivers.length + ' board: ' + (T.state().board || []).length);
    const N = plan('normal', true), E = plan('easy', true), H = plan('hard', true);
    L.push('self normal: ' + sum(N)); L.push('self easy:   ' + sum(E)); L.push('self hard:   ' + sum(H));
    const ratio = (a, b) => a.field.filter(e => !e.you).map((e, i) => (b.field.filter(x => !x.you)[i].best / e.best).toFixed(4)).join(' ');
    L.push('easy/normal AI base: ' + ratio(N, E)); L.push('hard/normal AI base: ' + ratio(N, H));
    L.push('you base n/e/h: ' + [N, E, H].map(r => r.field.filter(e => e.you)[0].best.toFixed(3)).join(' / '));
    L.push('r.diff: ' + [N, E, H].map(r => r.diff).join(','));
    L.push('mistakes recorded (normal): ' + N.field.map(e => e.mk ? JSON.stringify(e.mk) : '-').join(' '));
    L.push('lap times sample (AI 0, normal vs hard): ' + N.field.find(e => !e.you).cum.slice(0, 4).join(',') + ' | ' + H.field.find(e => !e.you).cum.slice(0, 4).join(','));
    // hired: no change at any difficulty
    if (T.state().drivers.length) { const hn = plan('normal', false), hn2 = plan('normal', false), hh = plan('hard', false), he = plan('easy', false); L.push('hired n twice same: ' + (sum(hn) === sum(hn2)) + ' | ' + sum(hn2)); L.push('hired h: ' + sum(hh)); L.push('hired n: ' + sum(hn)); L.push('hired h same: ' + (sum(hn) === sum(hh)) + ' e same: ' + (sum(hn) === sum(he)) + ' diff field: ' + [hn.diff, hh.diff].join(',') + ' mk: ' + hn.field.some(e => e.mk)); }
    // pay: win a self race at each difficulty
    ['easy', 'normal', 'hard'].forEach(d => { const r = plan(d, true); const yi = r.field.findIndex(e => e.drv === 'you'); const order = [{ i: yi }].concat(r.field.map((e, i) => ({ i })).filter(o => o.i !== yi));
      T.selfResult(r, order); G.state.settings.difficulty = 'normal'; const m0 = G.state.money; const msgs = T.tick(); L.push('win at ' + d + ': paid ' + (G.state.money - m0) + ' | ' + (msgs[0] ? msgs[0].text : 'no msg')); });
    return L.join('\n');
  });
  console.log(out); console.log('errors:', errs.join(' | ') || 'none'); await b.close();
})();
