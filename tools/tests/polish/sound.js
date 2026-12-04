// The 3D races' sound (owner, Dec 4): your engine with its shifts (a lift, the blow-off on a turbo), the limiter and
// the tires squealing in a slide or a lock-up; the two nearest rivals' engines, placed left or right and fading
// with distance (a voice made within 70 m, dropped past 90 m); all of it off with Engine sound or the pause.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  // the sound model on its own
  const so = await p.evaluate(() => {
    const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; DR.SCHED_OFF = true; G.state.settings.sound = true; G.state.money = 1e6; G.save();
    const rr = DR.Team.enter('D', G.car().uid, 'you', 'pixel', { self: true }); DR.Drive.race(rr.race); return rr.race.field.length;
  });
  await p.waitForTimeout(4000);
  const m = await p.evaluate(() => {
    const f = DR.Drive.debug.soundOf, S = DR.Game.spec(DR.Game.car());
    const base = { vx: 30, vy: 0, thr: 1, rpm: 3000, shiftLeft: 0, slipF: 0.2, slipR: 0.2, spinD: 0, lockF: 0, lockR: 0 };
    return { cruise: f(base, S), shift: f(Object.assign({}, base, { shiftLeft: 0.1 }), S), slide: f(Object.assign({}, base, { slipR: 1.4 }), S), lock: f(Object.assign({}, base, { lockF: 1 }), S), lim: f(Object.assign({}, base, { rpm: S.red }), S), slow: f(Object.assign({}, base, { vx: 2, slipR: 1.4 }), S), auto: S.trType };
  });
  console.log('MODEL', JSON.stringify(m));
  if (!(m.cruise.slip === 0 && !m.cruise.st.cut && m.slide.slip > 0.5 && m.lock.slip > 0.5 && m.lim.st.cut && m.slow.slip === 0)) bad.push('model ' + JSON.stringify(m));
  if (m.auto !== 'auto' && !(m.shift.thr < 0.1)) bad.push('shift lift ' + JSON.stringify(m.shift));
  // in the race: your voice, and rivals' voices on the grid (they're close)
  await p.evaluate(() => { const k = DR.Drive.debug.held; if (k) k.gas = 1; });
  await p.waitForTimeout(3000);
  const a = await p.evaluate(() => ({ ctx: !!(DR.Audio && DR.Audio.ctx), voice: !!DR.Drive.debug.voice(), rivals: DR.Drive.debug.rivalVoices().length, all: DR.Audio.voices.length }));
  console.log('RACE', JSON.stringify(a));
  if (a.ctx && (!a.voice || a.rivals < 1 || a.rivals > 2 || a.all !== a.rivals + 1)) bad.push('voices ' + JSON.stringify(a));
  if (!a.ctx) console.log('(no audio context here: the voice checks skipped)');
  // Engine sound off: every voice stops
  await p.evaluate(() => { DR.Drive.debug.cfg().sound = false; });
  await p.waitForTimeout(800);
  const off = await p.evaluate(() => ({ voice: !!DR.Drive.debug.voice(), rivals: DR.Drive.debug.rivalVoices().length, all: DR.Audio.voices.length }));
  console.log('OFF', JSON.stringify(off));
  if (off.voice || off.rivals || off.all) bad.push('off ' + JSON.stringify(off));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
