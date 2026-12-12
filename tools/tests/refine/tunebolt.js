// The tune and the bolt-ons (owner, Dec 12: docs/features/tune-and-imports.md): on the stock ECU the breathing
// bolt-ons give DR.BOLT_UNTUNED (2/3) of their gain, a tune the rest; rivals' builds, carbureted engines and the
// Circuit King's car count as tuned; the chip is not a tune; cams keep their own rule; OEM+ parts keep their fixed
// gain. And the import engines' fits (S2000, Integra Type R, M3). The garage line and the part window say so.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8200;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const o = await p.evaluate(() => {
    const G = DR.Game, out = { k: DR.BOLT_UNTUNED, cars: [], imp: [] };
    const fresh = (cid) => { localStorage.clear(); G.state = G.defaults(); G.newGame(cid); return G.car(); };
    const B = (inst) => DR.buildSpec(inst).breathing;
    // ---- the rule, car by car: B with bolt-ons untuned vs what they add on a tuned car
    ['camss', 'stang15', 'vette5', 'fox', 's2k', 'kaze', 'm3', 'nova', 'supra'].forEach(cid => {
      const inst = fresh(cid), rk = DR.ENGINES[inst.engine].rk || 1, S0 = G.spec(inst);
      const bolts = DR.ENGINES[inst.engine].fi ? { airfilter: 'af1', exhaust: 'e1', downpipe: 'dp1' } : { airfilter: 'af1', exhaust: 'e1', headers: 'h1' };
      Object.keys(bolts).forEach(c => { if (!DR.partApplies(c, inst)) delete bolts[c]; });
      Object.assign(inst.parts, bolts); const Su = G.spec(inst), bU = Su.breathing;
      inst.parts.ecu = 'ecu1'; const bT = B(inst); delete inst.parts.ecu;
      const t0 = fresh(cid); t0.parts.ecu = 'ecu1'; const bE = B(t0);
      inst.parts.ecu = 'ecu0'; const bChip = B(inst), chipBw = DR.getOption('ecu', inst, 'ecu0').bw; delete inst.parts.ecu;
      // the same build as a rival's (ai): full gain on the stock ECU
      const ai = G.oppInst({ carId: cid, engine: inst.engine, parts: Object.assign({}, inst.parts), tune: {} }), bAi = B(ai);
      out.cars.push({ cid, carb: !!DR.carbOf(inst), parts: Object.keys(bolts).join('+'), stockFlag: !!S0.boltsUntuned, flag: !!Su.boltsUntuned, tuned: Su.tuned,
        ratio: +(bU / (bT - bE)).toFixed(4), chipRatio: +((bChip - chipBw * rk) / (bT - bE)).toFixed(4), aiRatio: +(bAi / (bT - bE)).toFixed(4) });
    });
    // ---- cams keep their own rule: a Stage 1 cam on the stock ECU, half its gain
    { const inst = fresh('vette5'), rk = DR.ENGINES[inst.engine].rk || 1; inst.parts.cams = 'c1'; out.cam = +(B(inst) / (0.08 * 0.5 * rk)).toFixed(4); }
    // ---- an OEM+ part keeps its fixed gain on the stock ECU (the LS6 intake)
    { const inst = fresh('vette5'), h0 = G.spec(inst).peakHp; inst.parts.intake = 'i_ls6'; const h1 = G.spec(inst).peakHp; inst.parts.ecu = 'ecu1'; const h2 = G.spec(inst).peakHp; delete inst.parts.intake; const h3 = G.spec(inst).peakHp;
      out.oem = { untuned: +(h1 / h0).toFixed(4), tuned: +(h2 / h3).toFixed(4) }; }
    // ---- the Circuit King: his lap as before the rule (his car counts as tuned)
    { const K = DR.CL.kingInst();
      const sNow = DR.buildSpec(K).peakHp, copy = JSON.parse(JSON.stringify(K)); delete copy.proTune;
      const keep = DR.BOLT_UNTUNED; DR.BOLT_UNTUNED = 1; const sOld = DR.buildSpec(copy).peakHp; DR.BOLT_UNTUNED = keep;
      const sNoFlag = DR.buildSpec(copy).peakHp;
      out.king = { now: +sNow.toFixed(3), old: +sOld.toFixed(3), withoutFlag: +sNoFlag.toFixed(3), tuned: DR.buildSpec(K).tuned }; }
    // ---- the imports: bolt-ons + tune, and a full NA build (fuel enough), against stock
    [['s2k', 12.3, 300], ['kaze', 14.7, 253], ['m3', 14.7, 450]].forEach(([cid, want, full]) => {
      const inst = fresh(cid), st = G.spec(inst).peakHp;
      Object.assign(inst.parts, { ecu: 'ecu1', injectors: 'inj1', fuelpump: 'fp1', headers: 'h2', exhaust: 'e1', airfilter: 'af2' }); const bt = G.spec(inst).peakHp;
      Object.assign(inst.parts, { injectors: 'inj2', fuelpump: 'fp2', headers: 'h3', exhaust: 'e3', airfilter: 'af3', intake: 'i3', throttle: 'tb3', heads: 'hd3', cams: 'c4', valvetrain: 'vt4', ecu: 'ecu3' }); const fl = G.spec(inst).peakHp;
      out.imp.push({ cid, stock: Math.round(st), bolt: +((bt / st - 1) * 100).toFixed(1), want, full: Math.round(fl), wantFull: full });
    });
    return out;
  });
  console.log('  rule: ' + o.k); if (Math.abs(o.k - 2 / 3) > 1e-9) bad.push('rule');
  o.cars.forEach(x => {
    console.log('  ' + JSON.stringify(x));
    if (x.carb) { if (x.flag || Math.abs(x.ratio - 1) > 0.001) bad.push(x.cid + ' carb'); }
    else {
      if (!x.flag || x.stockFlag || Math.abs(x.ratio - 2 / 3) > 0.001) bad.push(x.cid + ' untuned');
      if (Math.abs(x.chipRatio - 2 / 3) > 0.001) bad.push(x.cid + ' chip');
    }
    if (Math.abs(x.aiRatio - 1) > 0.001) bad.push(x.cid + ' rival');
  });
  console.log('  Stage 1 cam, stock ECU (share of its gain / 0.5): ' + o.cam); if (Math.abs(o.cam - 1) > 0.001) bad.push('cam');
  console.log('  LS6 intake factor untuned / tuned: ' + JSON.stringify(o.oem)); if (Math.abs(o.oem.untuned - o.oem.tuned) > 0.0005 || o.oem.untuned < 1.02) bad.push('oem');
  console.log('  the King (hp now / old rule / without his flag): ' + JSON.stringify(o.king)); if (o.king.now !== o.king.old || !o.king.tuned) bad.push('king');
  o.imp.forEach(x => { console.log('  ' + JSON.stringify(x)); if (Math.abs(x.bolt - x.want) > 0.3 || Math.abs(x.full - x.wantFull) > 2) bad.push(x.cid + ' fit'); });
  // ---- the screens: the garage's TUNE line and the part window's note
  const ui = await p.evaluate(async () => {
    const G = DR.Game, wait = (ms) => new Promise(r => setTimeout(r, ms)), out = {};
    const winOf = async (cat, re) => {
      document.querySelectorAll('.modal,.pmodal').forEach(x => x.remove());
      DR.UI.show(DR.UI.Parts, cat); await wait(500);
      const card = [...document.querySelectorAll('.pcard')].filter(x => re.test(x.innerText))[0];
      if (card) card.click(); await wait(500);
      const m = document.querySelector('.pmodal'); const t = m ? m.innerText.replace(/\s+/g, ' ') : '';
      document.querySelectorAll('.modal,.pmodal').forEach(x => x.remove()); return t;
    };
    const note = /two-thirds of its gain/;
    localStorage.clear(); G.state = G.defaults(); G.newGame('vette5'); const inst = G.car();
    out.hdrStock = note.test(await winOf('headers', /Long-Tube/));
    inst.parts.ecu = 'ecu1'; out.hdrTuned = note.test(await winOf('headers', /Long-Tube/)); delete inst.parts.ecu;
    out.camStock = note.test(await winOf('cams', /Stage 1/));
    localStorage.clear(); G.state = G.defaults(); G.newGame('nova'); out.hdrCarb = note.test(await winOf('headers', /Long-Tube/));
    // the dyno screen's TUNE line
    const tuneLine = async () => { DR.UI.show(DR.UI.Dyno); await wait(600); const g = [...document.querySelectorAll('.gst')].find(x => x.querySelector('.k') && x.querySelector('.k').innerText === 'TUNE'); return g ? g.querySelector('.v').innerText + ' [' + g.querySelector('.v').className + ']' : ''; };
    localStorage.clear(); G.state = G.defaults(); G.newGame('vette5'); out.lineStock = await tuneLine();
    G.car().parts.headers = 'h2'; out.lineBolts = await tuneLine();
    G.car().parts.ecu = 'ecu1'; out.lineTuned = await tuneLine();
    return out;
  });
  console.log('  screens: ' + JSON.stringify(ui));
  if (!ui.hdrStock || ui.hdrTuned || ui.camStock || ui.hdrCarb) bad.push('part window');
  if (!/Stock ECU: bolt-ons at 2\/3/.test(ui.lineBolts) || /bolt-ons/.test(ui.lineStock) || !/Tuned/.test(ui.lineTuned)) bad.push('garage line');
  await p.screenshot({ path: __dirname + '/../out/tunebolt.png' });
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? 'errors: ' + errs.slice(0, 5).join(' | ') : 'no errors');
  await b.close();
})();
