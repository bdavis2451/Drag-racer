// Engines (owner, Dec 8: docs/features/engine-audit.md): every car on its real factory engine at real crank
// numbers (gross-era engines at their realistic crank power, the advertised figure only a label); the real peak
// torque through the torque plateau (tqx); the Camaro Z28's LS1 at 308 through its F-body exhaust and airbox, the
// automatic Camaro SS's LS3 at 401 / 410 / 6,000 rpm through the L99's cam, pistons and valves; an upgrade replaces a
// factory part, a swap drops them; old saves and rival builds on a stand-in engine get the real one; the generic
// 2.0 turbo is gone from the shop; gearbox families and sounds for the new engines.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8200;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const o = await p.evaluate(() => {
    const G = DR.Game, A = DR.Audio, o = {};
    const spec = (cid, f) => { localStorage.clear(); G.state = G.defaults(); G.newGame(cid); const inst = G.car(); if (f) f(inst); const S = G.spec(inst); return { inst, S, hp: Math.round(S.peakHp), tq: Math.round(S.peakTq), at: S.peakHpRpm, red: S.red, eng: S.eng.id }; };
    // ---- [car, engine, hp, torque, tolerance]
    o.cars = [['mira', 'b6ze', 116, 100], ['silvia', 'sr20det', 217, 202], ['volta', 'ea113', 197, 207], ['cobaltss', 'lnf', 260, 260], ['lightning', 'v8_54sc', 380, 450],
      ['charger', 'rb440', 310, 408], ['supra', 'i6_30tt', 320, 315], ['cobra03', 'v8_46sc', 390, 390], ['hellcat', 'v8_62sc', 707, 650], ['fox', 'v8_50', 225, 300],
      ['rx7', 'rot_13t', 255, 217], ['vette5', 'v8_57', 345, 350], ['z06', 'v8_70', 505, 470], ['gtr', 'v6_38tt', 545, 463], ['p911', 'f6_38tt', 493, 479],
      ['cuda', 'hemi_70', 350, 390], ['chevelle', 'bb_74', 350, null], ['belair', 'v8_283', 160, null], ['lambo', 'v12_65', 759, null], ['hachi', 'i4_16', 116, null]]
      .map(([c, e, hp, tq]) => { const r = spec(c); return { c, want: [e, hp, tq], got: [r.eng, r.hp, r.tq], ok: r.eng === e && Math.abs(r.hp - hp) <= 3 && (tq == null || Math.abs(r.tq - tq) <= 4) }; });
    // ---- the Camaros' factory parts
    const z = spec('camaro'); o.z28 = { hp: z.hp, tq: z.tq, at: z.at, ex: DR.getOption('exhaust', z.inst).name, air: DR.getOption('airfilter', z.inst).name };
    const ss = spec('camss'); o.ss = { hp: ss.hp, tq: ss.tq, red: ss.red, cam: DR.getOption('cams', ss.inst).name, pist: DR.getOption('pistons', ss.inst).name, vt: DR.getOption('valvetrain', ss.inst).name };
    const zc = spec('camaro', i => { i.parts.exhaust = 'e1'; }); o.zCat = { hp: zc.hp, ex: DR.getOption('exhaust', zc.inst).name };
    const zs = spec('camaro', i => { i.engine = 'v8_62'; }); o.zSwap = { ex: DR.getOption('exhaust', zs.inst).name, eng: zs.eng };
    const sse = spec('camss', i => { i.parts.ecu = 'ecu2'; }); o.ssEcu = { red: sse.red };
    // ---- the advertised label where you buy it
    o.adv = [DR.advLabel(DR.ENGINES.hemi_70), DR.advLabel(DR.ENGINES.bb_74), DR.advLabel(DR.ENGINES.v8_57)];
    localStorage.clear(); G.state = G.defaults(); G.newGame('cuda');
    const engOpts = DR.partOptions('engine', G.car());
    o.shopHemi = (engOpts.filter(x => x.id === 'hemi_70')[0] || {}).desc || '';
    o.shop20t = engOpts.some(x => x.id === 'i4_20t');
    const old = { carId: 'evo', engine: 'i4_20t', parts: {}, tune: {} };
    o.shop20tOwn = DR.partOptions('engine', old).some(x => x.id === 'i4_20t');
    // ---- rivals and won cars follow
    o.rival = ['charger:hemi_70', 'mira:i4_16', 'hachi:i4_16', 'silvia:i4_20t', 'evo:i4_20t'].map(k => { const [c, e] = k.split(':'); return G.oppInst({ carId: c, engine: e, parts: {}, tune: {} }).engine; });
    // ---- an old save
    localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); const KEYS0 = Object.keys(localStorage); G.save();
    const key = Object.keys(localStorage).filter(k => KEYS0.indexOf(k) < 0)[0] || Object.keys(localStorage)[0];
    const s = JSON.parse(localStorage.getItem(key)); delete s.engV1;
    const mk = (uid, carId, engine, tune) => Object.assign(JSON.parse(JSON.stringify(s.cars[0])), { uid, carId, engine, tune: tune || {} });
    s.cars = [mk(901, 'mira', 'i4_16', { boost: 9, shiftRpm: 7400 }), mk(902, 'silvia', 'i4_20t'), mk(903, 'charger', 'hemi_70'), mk(904, 'hachi', 'i4_16'), mk(905, 'mira', 'i4_20k'), mk(906, 'lightning', 'v8_46sc'), mk(907, 'volta', 'i4_20t')];
    s.cars[6].parts = Object.assign({}, s.cars[6].parts, { trans: 'fs5w' }); s.inv = [];   // a Nissan box bought for the stand-in 2.0T: no fit on the EA113
    localStorage.setItem(key, JSON.stringify(s)); G.load();
    o.save = G.state.cars.map(c => c.carId + ':' + c.engine + (c.tune && (c.tune.boost != null || c.tune.shiftRpm != null) ? ' (tune kept)' : ''));
    o.shelf = G.state.inv.filter(x => x.cat === 'trans').map(x => x.id).join() + ' / volta box ' + (G.state.cars[6].parts.trans || 'factory');
    // ---- gearbox families and sounds for the new engines
    o.bells = ['mira', 'silvia', 'volta', 'cobaltss', 'lightning', 'charger'].map(c => { localStorage.clear(); G.state = G.defaults(); G.newGame(c); const i = G.car(); return c + ':' + DR.bellOf(i) + ':' + DR.transFits(i, DR.stockPart('trans', i)); });
    o.banks = ['b6ze', 'bpze', 'sr20det', 'ea113', 'lnf', 'v8_54sc', 'rb440'].map(e => e + ':' + DR.engineBank(DR.ENGINES[e], {}));
    return o;
  });
  o.cars.forEach(x => { console.log('  ' + x.c.padEnd(10) + ' ' + x.got.join(' / ') + (x.ok ? '' : '   WANTED ' + x.want.join(' / '))); if (!x.ok) bad.push(x.c); });
  console.log('  Camaro Z28: ' + JSON.stringify(o.z28)); if (Math.abs(o.z28.hp - 308) > 4 || Math.abs(o.z28.tq - 332) > 5 || !/F-Body/.test(o.z28.ex) || !/F-Body/.test(o.z28.air)) bad.push('z28');
  console.log('  Camaro SS: ' + JSON.stringify(o.ss)); if (Math.abs(o.ss.hp - 401) > 3 || Math.abs(o.ss.tq - 410) > 4 || o.ss.red !== 6000 || !/L99/.test(o.ss.cam + o.ss.pist + o.ss.vt)) bad.push('camss');
  console.log('  Z28 + cat-back: ' + JSON.stringify(o.zCat)); if (!(o.zCat.hp > 320) || o.zCat.ex !== 'Cat-Back Exhaust') bad.push('cat-back');
  console.log('  Z28 swapped to an LS3: ' + JSON.stringify(o.zSwap)); if (/F-Body/.test(o.zSwap.ex)) bad.push('swap keeps factory parts');
  console.log('  Camaro SS on a tune: ' + JSON.stringify(o.ssEcu)); if (!(o.ssEcu.red > 6000)) bad.push('tuned L99 limiter');
  console.log('  advertised: ' + JSON.stringify(o.adv)); if (o.adv[0] !== ' (advertised 425)' || o.adv[1] !== ' (advertised 450)' || o.adv[2] !== '') bad.push('adv');
  console.log('  engine shop, the Hemi: ' + o.shopHemi.slice(0, 60) + ' | generic 2.0 turbo listed: ' + o.shop20t + ' (on a car that has it: ' + o.shop20tOwn + ')');
  if (!/advertised 425/.test(o.shopHemi) || o.shop20t || !o.shop20tOwn) bad.push('shop');
  console.log('  rivals: ' + o.rival.join(' ')); if (o.rival.join() !== 'rb440,b6ze,i4_16,sr20det,i4_20t') bad.push('rivals');
  console.log('  old save: ' + o.save.join(', '));
  if (o.save.join() !== 'mira:b6ze,silvia:sr20det,charger:rb440,hachi:i4_16,mira:i4_20k,lightning:v8_54sc,volta:ea113') bad.push('save');
  console.log('  old save, a box that no longer fits: ' + o.shelf); if (o.shelf !== 'fs5w / volta box factory') bad.push('box to the shelf');
  console.log('  bells: ' + o.bells.join(' ')); if (o.bells.join() !== 'mira:mazdab:true,silvia:sr20:true,volta:vw20:true,cobaltss:gm20:true,lightning:fordmod:true,charger:moparb:true') bad.push('bells');
  console.log('  sounds: ' + o.banks.join(' ')); if (o.banks.some(x => /null|undefined/.test(x))) bad.push('banks');
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? 'errors: ' + errs.slice(0, 5).join(' | ') : 'no errors');
  await b.close();
})();
