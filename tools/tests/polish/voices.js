// (owner, Dec 8: docs/features/engine-sound-2.md) the engine voices by build:
// a classic V8 stock plays the classic pool, built (Stage 2+ cams or straight /
// open pipes) the hot-rod recording, and so do 1,000+ hp and the billet Pro
// Mod (the drag-car recording is parked: mostly roar up top); the Beetle its
// own; an LS stays the LS. (Quality pass, Dec 8) the top of the pull isn't
// bassy: under a fifth of it below 150 Hz. A live voice plays the
// bank it should, the cam lope runs, and a short offline render (idle, a
// pull) has sound in it, no clipping and no dropouts.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  // ---- which bank each build gets
  const picks = await p.evaluate(() => {
    const G = DR.Game, A = DR.Audio; localStorage.clear(); G.newGame('monte'); G.save();
    const cases = [
      ['stock 305', 'monte', null, {}, 'v8_classic'],
      ['cat-back 305', 'monte', null, { exhaust: 'e1' }, 'v8_classic'],
      ['Stage 1 cam 305', 'monte', null, { cams: 'c1' }, 'v8_classic'],
      ['Stage 2 cam 305', 'monte', null, { cams: 'c2' }, 'v8_hotrod'],
      ['straight pipes 305', 'monte', null, { exhaust: 'e2' }, 'v8_hotrod'],
      ['blown CNC cam open 305', 'monte', null, { heads: 'hd2', cams: 'c2', exhaust: 'e3', fi: 'sc_roots' }, 'v8_hotrod'],
      ['billet Pro Mod', 'promod', null, {}, 'v8_hotrod'],
      ['Beetle', 'beetle', null, {}, 'vw_bug'],
      ['built LS', 'camaro', null, { cams: 'c3', exhaust: 'e3' }, 'v8_modern']];
    return cases.map(([name, car, eng, parts, want]) => {
      G.newGame(car); const inst = G.car(); if (eng) inst.engine = eng; Object.assign(inst.parts = inst.parts || {}, parts);
      const S = G.spec(inst), bld = A.buildOf(S);
      return { name, want, got: DR.engineBank(S.eng, bld), all: DR.engineBanks(S.eng), hp: Math.round(S.peakHp) };
    });
  });
  picks.forEach(x => { console.log('  ' + x.name.padEnd(24) + ' ' + x.got + (x.got === x.want ? '' : '  WANTED ' + x.want) + '  (loads ' + x.all.join(', ') + ', ' + x.hp + ' hp)'); if (x.got !== x.want) bad.push('bank ' + x.name); });
  // a big-power classic V8 (the physics' hp over 1,000) plays the drag car
  // the 572 (any classic V8) by its build flags: stock, built, 1,000+ hp
  const bb = await p.evaluate(() => { const e = DR.ENGINES.bb_94; return [DR.engineBank(e, { built: false, big: false }), DR.engineBank(e, { built: true, big: false }), DR.engineBank(e, { built: true, big: true })]; });
  console.log('  572 stock / built / 1,000+ hp: ' + bb.join(' / ')); if (bb.join() !== 'v8_classic,v8_hotrod,v8_hotrod') bad.push('572 ' + bb.join());
  // ---- a live voice: the right recording, the lope moving
  const live = await p.evaluate(() => new Promise(res => {
    const G = DR.Game, A = DR.Audio; G.newGame('monte'); const inst = G.car(); Object.assign(inst.parts, { heads: 'hd2', cams: 'c3', exhaust: 'e3' });
    const S = G.spec(inst), bld = A.buildOf(S);
    A.on = true; A.init(); if (!A.ctx) return res({ ctx: false });
    A.whenReady(() => A.whenBanks([S.eng], () => {
      const v = A.engine(S.eng, 0.8, bld); if (!v) return res({ ctx: true, voice: false });
      const ph = []; let k = 0;
      const iv = setInterval(() => { A.update(v, 900, 0, 0, 0, S.fiType, {}); if (v.smp) ph.push(+(v.smp.lph || 0).toFixed(3)); if (++k > 25) { clearInterval(iv); const out = { ctx: true, voice: true, bank: v.smp ? Object.keys(DR.ENG_BANKS).find(id => DR.ENG_BANKS[id] === v.smp.bank) : null, lope: +v.lope.toFixed(2), ph: ph.slice(-3), moved: ph.length > 2 && ph[ph.length - 1] !== ph[0] }; A.stopAll(); res(out); } }, 40);
    }));
  }));
  console.log('  live voice: ' + JSON.stringify(live));
  if (live.ctx && (!live.voice || live.bank !== 'v8_hotrod' || !live.moved || !(live.lope > 0))) bad.push('live ' + JSON.stringify(live));
  // ---- an offline render: idle 0.8 s, a pull to the redline
  const rend = await p.evaluate(async () => {
    const G = DR.Game, A = DR.Audio; G.newGame('monte'); const inst = G.car(); Object.assign(inst.parts, { heads: 'hd2', cams: 'c2', exhaust: 'e3' });
    const S = G.spec(inst), bld = A.buildOf(S), sr = 32000, dur = 4;
    const real = A.ctx, off = new OfflineAudioContext(2, sr * dur, sr);
    A.ctx = off; A.buildMaster(off); const ok = await A.loadWorklet(off); A.wk = ok;
    await new Promise(r => A.whenBanks([S.eng], r));
    const v = A.engine(S.eng, 1, bld);
    for (let t = 0; t < dur - 0.05; t += 0.02) off.suspend(+t.toFixed(3)).then(() => { const c = off.currentTime, x = Math.max(0, (c - 0.8) / 3.1); A.update(v, c < 0.8 ? 900 : 1500 + (S.red - 1500) * x, c < 0.8 ? 0 : 1, 0, 0, S.fiType, {}); off.resume(); });
    const buf = await off.startRendering(), d = buf.getChannelData(0), win = sr / 20, lv = [];
    // the share of the pull's top (its last 0.8 s) below 150 Hz: a 2nd-order low-pass (biquad)
    const w0 = 2 * Math.PI * 150 / sr, al = Math.sin(w0) / (2 * Math.SQRT1_2), cw = Math.cos(w0), a0 = 1 + al;
    const b0 = (1 - cw) / 2 / a0, b1 = (1 - cw) / a0, b2 = b0, a1 = -2 * cw / a0, a2 = (1 - al) / a0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0, eLo = 0, eAll = 0;
    for (let i = 0; i < d.length; i++) { const x = d[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; if (i > d.length - sr * 0.85 && i < d.length - sr * 0.05) { eLo += y * y; eAll += x * x; } }
    let nan = 0, clip = 0; for (let i = 0; i < d.length; i++) { if (!isFinite(d[i])) nan++; else if (Math.abs(d[i]) > 0.99) clip++; }
    for (let i = 0; i + win <= d.length; i += win) { let e = 0; for (let j = i; j < i + win; j++) e += d[j] * d[j]; lv.push(10 * Math.log10(e / win + 1e-12)); }
    A.ctx = real;
    const pull = lv.slice(24, 76), idle = lv.slice(2, 14);
    return { bank: v && v.smp ? Object.keys(DR.ENG_BANKS).find(id => DR.ENG_BANKS[id] === v.smp.bank) : null, nan, clip, topBass: +(100 * eLo / (eAll + 1e-12)).toFixed(1), idle: +(idle.reduce((a, x) => a + x, 0) / idle.length).toFixed(1), pull: +(pull.reduce((a, x) => a + x, 0) / pull.length).toFixed(1), pullMin: +Math.min(...pull).toFixed(1) };
  });
  console.log('  render: ' + JSON.stringify(rend));
  if (rend.bank !== 'v8_hotrod' || rend.nan || rend.clip > 20 || !(rend.topBass < 20) || !(rend.pull > -40) || !(rend.pullMin > rend.pull - 12) || !(rend.idle > -60)) bad.push('render ' + JSON.stringify(rend));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? 'errors: ' + errs.slice(0, 5).join(' | ') : 'no errors');
  await b.close();
})();
