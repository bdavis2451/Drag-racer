// (owner, Dec 8: docs/features/engine-sound-2.md) the engine voices by build:
// a classic V8 stock plays the classic pool, built (Stage 2+ cams or straight /
// open pipes) the hot-rod recording, and so do 1,000+ hp and the billet Pro
// Mod (the drag-car recording is parked: mostly roar up top); the Beetle its
// own; an LS stays the LS. (Quality pass, Dec 8) the top of the pull isn't
// bassy: under a fifth of it below 150 Hz. A live voice plays the
// bank it should, the cam lope runs, and a short offline render (idle, a
// pull) has sound in it, no clipping and no dropouts. (Refine, Dec 8) the hot
// rod's top is real recording; a centrifugal's whine isn't a pure tone.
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
  // ---- (refine, Dec 8) the hot rod's top is real recording, not loops made
  // from a lower one (they were a note plus hiss: "electronic" at 5k)
  const top = await p.evaluate(() => DR.ENG_BANKS.v8_hotrod.loops.filter(l => l[3] === 1 && l[2] > 3500 && l[2] < 5900).map(l => [Math.round(l[2]), l[4]]));
  console.log('  hot rod pulling 3,500-5,900: ' + top.map(x => x[0] + (x[1] ? '' : '*')).join(' '));
  if (top.length < 5 || top.some(x => !x[1])) bad.push('hot rod top ' + JSON.stringify(top));
  // ---- (refine, Dec 8) a centrifugal blower's whine isn't a pure tone: held
  // at a steady rpm, the energy right on its note (+-0.5%) against the band
  // around it (+-6%); a pure sine had nearly all of it on the note
  const wh = await p.evaluate(async () => {
    const G = DR.Game, A = DR.Audio; G.newGame('monte'); const inst = G.car(); Object.assign(inst.parts, { heads: 'hd2', cams: 'c2', exhaust: 'e3', fi: 'sc_street' });
    const S = G.spec(inst), bld = A.buildOf(S), sr = 32000, dur = 2.2, rpm = Math.round(S.red * 0.9);
    const real = A.ctx, off = new OfflineAudioContext(2, sr * dur, sr);
    A.ctx = off; A.buildMaster(off); A.wk = await A.loadWorklet(off); A.noSamples = true;     // the model alone: the whine without the recording
    const v = A.engine(S.eng, 1, bld); A.noSamples = false;
    for (let t = 0; t < dur - 0.05; t += 0.02) off.suspend(+t.toFixed(3)).then(() => { A.update(v, rpm, 1, 0, 0, S.fiType, {}); off.resume(); });
    const d = (await off.startRendering()).getChannelData(0); A.ctx = real;
    // a radix-2 FFT of 32768 samples (1 Hz bins) from the steady part
    const N = 32768, re = new Float64Array(N), im = new Float64Array(N), o = sr * 1.1;
    for (let i = 0; i < N; i++) re[i] = d[o + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
    for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; } }
    for (let len = 2; len <= N; len <<= 1) { const a = -2 * Math.PI / len; for (let i = 0; i < N; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), xr = re[i + k + len / 2] * c - im[i + k + len / 2] * s, xi = re[i + k + len / 2] * s + im[i + k + len / 2] * c; re[i + k + len / 2] = re[i + k] - xr; im[i + k + len / 2] = im[i + k] - xi; re[i + k] += xr; im[i + k] += xi; } }
    const f0 = rpm / 60 * 3.4 * 11, hz = sr / N; let on = 0, band = 0;
    for (let k = Math.floor(f0 * 0.94 / hz); k <= Math.ceil(f0 * 1.06 / hz); k++) { const e = re[k] * re[k] + im[k] * im[k], f = k * hz; band += e; if (Math.abs(f / f0 - 1) <= 0.005) on += e; }
    return { rpm, f0: Math.round(f0), onNote: +(on / (band + 1e-30)).toFixed(2), type: S.fiType };
  });
  console.log('  centrifugal whine: ' + JSON.stringify(wh));
  if (wh.type !== 'cent' || !(wh.onNote < 0.6)) bad.push('whine ' + JSON.stringify(wh));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? 'errors: ' + errs.slice(0, 5).join(' | ') : 'no errors');
  await b.close();
})();
