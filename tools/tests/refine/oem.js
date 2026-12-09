// OEM+ parts (owner, Dec 9: docs/features/engine-audit.md section 8): a higher model's factory part for the
// engines it fits. Each shows only for its engines, costs its fixed used / repro price, gives its real gain
// (and peak shift), carries the Factory label; the CSL airbox gains nothing without a tune; the K04 and the S15
// T28 work like the factory turbo (the ECU sets boost: the old boost on the stock tune, the donor's once tuned)
// and pay off where the factory turbo runs out; an engine swap sends them to the shelf; the LT-1 cam plays the
// built voice; rivals don't change (the snapshot covers that).
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8200;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const o = await p.evaluate(() => {
    const G = DR.Game, A = DR.Audio, o = {};
    const fresh = (cid) => { localStorage.clear(); G.state = G.defaults(); G.newGame(cid); return G.car(); };
    // ---- [car, slot, part, price, power gain %, peak shift rpm]
    const T = [['vette5', 'intake', 'i_ls6', 250, 2.5, 0], ['camaro', 'cams', 'c_z06', 450, 4, 200], ['vette5', 'heads', 'hd_243', 700, 6, 0],
      ['nova', 'heads', 'hd_fuelie', 1000, 5, 0], ['nova', 'cams', 'c_lt1', 500, 8, 400], ['willys', 'intake', 'i_lt1', 450, 3, 0],
      ['nova', 'heads', 'hd_vortec', 600, 4, 0], ['hauler', 'heads', 'hd_vortec', 600, 8, 0], ['belair', 'cams', 'c_097', 400, 10, 400],
      ['fox', 'intake', 'i_gt40', 350, 4, 0], ['fox', 'heads', 'hd_gt40', 600, 6, 0], ['fox', 'valvetrain', 'vt_cobra', 300, 2, 0],
      ['charger', 'carb', 'c6pk', 1900, 4, 0]];
    o.parts = T.map(([cid, cat, id, price, gain, dpk]) => {
      const inst = fresh(cid), S0 = G.spec(inst), opt = DR.partOptions(cat, inst).filter(x => x.id === id)[0];
      inst.parts[cat] = id; const S1 = G.spec(inst);
      const g = (S1.peakHp / S0.peakHp - 1) * 100, d = S1.peakHpRpm - S0.peakHpRpm;
      return { k: cid + ' ' + id, ok: !!opt && opt.price === price && !!opt.oem && Math.abs(g - gain) < 0.4 && Math.abs(d - dpk) <= 100 && /A factory part, from /.test(opt.desc),
        got: (opt ? '$' + opt.price : 'not listed') + ' ' + g.toFixed(1) + '% peak ' + (d >= 0 ? '+' : '') + d };
    });
    // ---- nowhere else: every car, every engine slot
    const ONLY = { i_ls6: ['v8_57'], c_z06: ['v8_57'], hd_243: ['v8_57'], hd_fuelie: ['sbc350'], c_lt1: ['sbc350'], i_lt1: ['sbc350'], hd_vortec: ['sbc350', 'v8_57tbi'], c_097: ['v8_283'],
      i_gt40: ['v8_50'], hd_gt40: ['v8_50'], vt_cobra: ['v8_50'], c6pk: ['rb440'], i_csl: ['i6_32'], fi_oem_k04: ['ea113'], fi_oem_t28bb: ['sr20det'] };
    o.wrong = []; o.seen = {};
    Object.keys(DR.CARS).forEach(cid => {
      const inst = fresh(cid);
      ['intake', 'heads', 'cams', 'valvetrain', 'carb', 'fi'].forEach(cat => {
        if (!DR.partApplies(cat, inst)) return;
        DR.partOptions(cat, inst).forEach(x => { if (!ONLY[x.id]) return; o.seen[x.id] = 1; if (ONLY[x.id].indexOf(inst.engine) < 0) o.wrong.push(cid + ':' + x.id); });
      });
    });
    o.unseen = Object.keys(ONLY).filter(k => !o.seen[k]);
    // ---- the CSL airbox: nothing without a tune, +4% up top with one
    let inst = fresh('m3'); const m0 = G.spec(inst).peakHp; inst.parts.intake = 'i_csl'; const S1 = G.spec(inst);
    inst.parts.ecu = 'ecu1'; const S2 = G.spec(inst); delete inst.parts.intake; const S3 = G.spec(inst);
    o.csl = { untuned: +(S1.peakHp / m0 - 1).toFixed(3), note: (S1.untuned || []).some(u => /air meter/.test(u[1])), tuned: +((S2.peakHp / S3.peakHp - 1) * 100).toFixed(1), peak: S2.peakHpRpm - S3.peakHpRpm };
    // ---- the turbos
    const turbo = (cid, t) => {
      const i = fresh(cid), row = DR.partOptions('fi', i).filter(x => x.id === t)[0], hp = () => Math.round(G.spec(i).peakHp);
      const r = { price: row && row.price, group: row && row.group, oem: row && row.oem };
      i.parts.fi = t; const Su = G.spec(i); r.untunedMax = Su.maxBoost; r.lag = +Su.lag.toFixed(3);
      i.parts.ecu = 'ecu1'; i.parts.injectors = 'inj0'; i.parts.fuelpump = 'fp0'; const St = G.spec(i); r.def = DR.tuneDefaults(i, St).boost;
      i.parts.fueltype = 'e85'; i.tune.boost = 99; r.e85 = hp(); i.parts.fi = 'fi_oem_s'; r.e85Factory = hp(); r.lagFactory = +G.spec(i).lag.toFixed(3);
      r.factoryBoost = DR.ENGINES[i.engine].fi.boost;
      return r;
    };
    o.k04 = turbo('volta', 'fi_oem_k04'); o.t28 = turbo('silvia', 'fi_oem_t28bb');
    // ---- bought, fitted, then the engine swapped out: it goes to the shelf, and doesn't fit the new engine
    inst = fresh('vette5'); G.state.money = 1e6;
    const it = G.buyPart('heads', 'hd_243'); const ins = G.installPart(inst, it.uid);
    const eng = G.buyPart('engine', 'v8_62'); const sw = G.installPart(inst, eng.uid);
    const shelf = G.state.inv.filter(x => x.cat === 'heads' && x.id === 'hd_243')[0];
    o.swap = { installed: ins.ok, swapped: sw.ok, onShelf: !!shelf, price: shelf && shelf.price, eng: shelf && shelf.eng, onCar: DR.partId('heads', inst), fitsLS3: shelf ? !G.partFitIssue(shelf, inst) : null };
    // ---- the K04 off the car: back on the shelf at its price
    inst = fresh('volta'); G.state.money = 1e6; const k = G.buyPart('fi', 'fi_oem_k04'); G.installPart(inst, k.uid); G.removePart(inst, 'fi');
    o.k04shelf = (G.state.inv.filter(x => x.cat === 'fi' && x.id === 'fi_oem_k04')[0] || {}).price;
    // ---- the voice: the LT-1 cam is built (lopes like a Stage 2), the Z06 cam a Stage 1
    inst = fresh('nova'); inst.parts.cams = 'c_lt1'; const bl = A.buildOf(G.spec(inst));
    inst = fresh('vette5'); inst.parts.cams = 'c_z06'; const bz = A.buildOf(G.spec(inst));
    o.voice = { lt1: bl.cam + '/' + bl.built, z06: bz.cam + '/' + bz.built };
    return o;
  });
  o.parts.forEach(x => { console.log('  ' + x.k.padEnd(20) + ' ' + x.got + (x.ok ? '' : '   WRONG')); if (!x.ok) bad.push(x.k); });
  console.log('  listed on engines they don\'t fit: ' + (o.wrong.join(' ') || 'none') + ' | never listed: ' + (o.unseen.join(' ') || 'none'));
  if (o.wrong.length || o.unseen.length) bad.push('listing');
  console.log('  CSL airbox: ' + JSON.stringify(o.csl)); if (o.csl.untuned !== 0 || !o.csl.note || Math.abs(o.csl.tuned - 4) > 0.4 || o.csl.peak < 100) bad.push('csl');
  console.log('  K04: ' + JSON.stringify(o.k04));
  if (o.k04.price !== 900 || o.k04.group !== 'Factory upgrades' || !o.k04.oem || o.k04.untunedMax !== o.k04.factoryBoost || o.k04.def !== 17 || !(o.k04.e85 > o.k04.e85Factory + 8)) bad.push('k04');
  console.log('  S15 T28: ' + JSON.stringify(o.t28));
  if (o.t28.price !== 700 || o.t28.untunedMax !== o.t28.factoryBoost || o.t28.def !== 9 || !(o.t28.lag < o.t28.lagFactory) || !(o.t28.e85 > o.t28.e85Factory + 8)) bad.push('t28');
  console.log('  swap with Z06 heads on: ' + JSON.stringify(o.swap)); if (!o.swap.installed || !o.swap.swapped || !o.swap.onShelf || o.swap.price !== 700 || o.swap.eng !== 'v8_57' || o.swap.onCar !== 'stock' || o.swap.fitsLS3) bad.push('swap');
  console.log('  K04 off to the shelf at: ' + o.k04shelf); if (o.k04shelf !== 900) bad.push('k04 shelf');
  console.log('  voice (cam stage/built): ' + JSON.stringify(o.voice)); if (o.voice.lt1 !== '2/true' || o.voice.z06 !== '1/false') bad.push('voice');
  // ---- the shop: the Factory label on the card and in the window
  const shop = await p.evaluate(async () => {
    const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('nova');
    DR.UI.show(DR.UI.Parts, 'heads'); await new Promise(r => setTimeout(r, 500));
    const card = [...document.querySelectorAll('.pcard')].filter(x => /Fuelie/.test(x.innerText))[0];
    const lbl = card ? card.querySelector('.plvl').innerText : '';
    if (card) card.click(); await new Promise(r => setTimeout(r, 600));
    const m = document.querySelector('.pmodal'); const win = m ? m.innerText.replace(/\s+/g, ' ') : '';
    return { lbl, win: win.slice(0, 260) };
  });
  console.log('  shop card: ' + shop.lbl + ' | window: ' + shop.win);
  if (!/Factory/i.test(shop.lbl) || !/Factory/i.test(shop.win) || !/1960s fuel-injected Corvettes/.test(shop.win)) bad.push('shop label');
  await p.screenshot({ path: __dirname + '/../out/oem_window.png' });
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? 'errors: ' + errs.slice(0, 5).join(' | ') : 'no errors');
  await b.close();
})();
