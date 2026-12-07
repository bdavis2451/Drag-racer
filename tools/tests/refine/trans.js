// Gearboxes (owner, Dec 7: docs/features/trans-system.md): every real box once, by the engine's bellhousing (any other
// rear-drive box with an adapter); Stage 1-4 where builders sell them, built on the box in the car (8 h, the step's
// price); holds in lb-ft (a factory box holds its engine); breaks per part with what it takes (a grenade = a new box);
// the itemized bill, "while it's apart"; old saves mapped to the lowest stage holding as much; packages build the box
// in the car; the rear/mid-engine cars and the GT-R keep their own box, the STI/R34 their own + the sequential; the
// window (Holds bar, Build row, What's inside). Rivals unchanged (the snapshot test).
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8200;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const modal = () => p.evaluate(() => { const m = [...document.querySelectorAll('.modal .panel')].pop(); return m ? m.innerText.replace(/\n+/g, ' | ') : ''; });
  const o = await p.evaluate(() => {
    const G = DR.Game, o = {}, T = DR.TRANS;
    localStorage.clear(); G.state = G.defaults(); G.newGame('monte'); G.state.tips = { done: true }; G.state.tutorial = 'done'; DR.SCHED_OFF = true; G.state.money = 1e6;
    // ---- the data: no part left under its box, every factory box (and the dealer's other) holds its engine
    o.flags = DR.TFLAGS.length;
    o.weak = [];
    Object.keys(DR.CARS).forEach(c => {
      const car = DR.CARS[c];
      [car.trans].concat((DR.TRANS_CHOICE[c] || []).map(x => x[0])).forEach(t => {
        const i = { carId: c, engine: car.engine, parts: {}, tune: {} }; if (t !== car.trans) i.facTrans = t;
        const S = G.spec ? DR.buildSpec(i) : null, load = DR.transLoad(S);
        if (!T[t] || !T[t].fam) o.weak.push(c + ':' + t + ' not a real box');
        else if (load > T[t].holds * 1.05 + 0.5 || S.risk.trans > 0) o.weak.push(c + ':' + t + ' ' + Math.round(load) + '>' + T[t].holds);
      });
    });
    // ---- what each car is offered
    const offer = (c, eng) => { const i = { carId: c, engine: eng || DR.CARS[c].engine, parts: {}, tune: {} }; return DR.partOptions('trans', i).filter(x => !x.hide && (x.price || x.id === DR.stockPart('trans', i))); };
    o.own = ['beetle', 'p911', 'lambo', 'gtr'].map(c => c + ':' + offer(c).map(x => x.id).join(',')).join(' ');
    o.awd = ['sti', 'r34'].map(c => c + ':' + offer(c).map(x => x.id).join(',')).join(' ');
    o.fwd = ['ronin', 'kaze', 'volta', 'evo', 'pip'].map(c => c + ':' + offer(c).map(x => x.id).join(',')).join(' ');
    o.dsl = offer('diesel').map(x => x.id + (x.install ? '+' + x.install : '')).join(',');
    const mo = offer('monte'); o.monteN = mo.length;
    o.monteNative = mo.filter(x => x.group === 'Fits your engine').map(x => x.id).join(',');
    o.monteAd = mo.filter(x => x.group === 'With an adapter').every(x => x.install === 600 || x.install === 700);
    o.monteNoRear = !mo.some(x => /^(type1|pdk|isr|gr6|smg|ty856|g233)$/.test(x.id));
    // a swapped engine brings its boxes: a 2JZ in the Monte
    o.swap2jz = offer('monte', 'i6_30tt').filter(x => x.group === 'Fits your engine').map(x => x.id).join(',');
    // ---- the Monte: the 200-4R and its stages
    const m = G.car();
    o.mFac = DR.partId('trans', m) + ' holds ' + T[DR.partId('trans', m)].holds;
    o.mNext = DR.transNext(m).map(s => s + ':' + T[s].holds + ':$' + DR.transStep(DR.partId('trans', m), s) + ':L' + T[s].lvl).join(' ');
    // the owner's turbo Monte (441 lb-ft)
    m.parts.fi = 't_budget'; m.parts.drawthru = 'dt1'; m.parts.wastegate = 'wg1';
    ['cams', 'heads', 'exhaust', 'intake'].forEach(c => { const op = DR.partOptions(c, m).filter(x => x.price); if (op.length) m.parts[c] = op[Math.min(2, op.length - 1)].id; });
    m.tune.boost = 10;
    const S0 = G.spec(m); o.mLoad = Math.round(DR.transLoad(S0)); o.mRisk0 = Math.round(S0.risk.trans * 100);
    o.mBottleneck = (DR.bottlenecks ? (DR.bottlenecks(S0) || {}).trans : '') || '';
    o.mNote = S0.risk.notes.filter(n => /transmission/i.test(n)).join(' / ');
    // the stage build: locked first (a fresh career), then open
    o.locked = G.transBuild(m, '2004r_s2').msg;
    const pu = G.partUnlocked; G.partUnlocked = () => true;
    const money0 = G.state.money, jobs0 = (G.state.cal && G.state.cal.jobs || []).length;
    const r = G.transBuild(m, '2004r_s2');
    o.build = r.ok + ' ' + r.msg + ' paid ' + (money0 - G.state.money) + ' jobs+' + ((G.state.cal && G.state.cal.jobs || []).length - jobs0) + ' parts ' + m.parts.trans;
    const S1 = G.spec(m); o.mRisk1 = Math.round(S1.risk.trans * 100);
    o.ratiosKept = JSON.stringify(S1.ratios) === JSON.stringify(DR.boxRatios(DR.CARS.monte.trans, DR.CARS.monte));
    o.next2 = DR.transNext(m).join(',');
    o.step3 = DR.transStep('2004r_s2', '2004r_s3');
    // ---- breaks: the weakest part, what it takes, the bill
    const seq = (a) => { let i = 0; return () => a[i++ % a.length]; };
    m.parts.trans = 'th400_s2';      // weakest: the drums and hubs
    o.weakTh = DR.transWeak('th400_s2').part;
    const d1 = DR.transBreak(m, seq([0.1, 0.9]));    // drum -> takes the gearset (0.25): 0.1 < 0.25
    o.brk1 = JSON.stringify(d1) + ' | ' + DR.transBreakText(d1);
    m.damage = d1; o.bill1 = G.repairBill(m).lines.map(l => l[0] + ' ' + l[1]).join('; '); o.hours1 = G.repairHours(m);
    m.parts.trans = 'aod';            // weakest: the input shaft
    const d2 = DR.transBreak(m, seq([0.1, 0.1]));    // takes the drum (0.5), then grenades (0.25)
    o.brk2 = JSON.stringify(d2) + ' | ' + DR.transBreakText(d2);
    m.damage = d2; o.bill2 = G.repairBill(m).lines.map(l => l[0] + ' ' + l[1]).join('; '); o.hours2 = G.repairHours(m);
    m.parts.trans = '4l60e';          // weakest: drums; 0.9: nothing more
    const d3 = DR.transBreak(m, seq([0.9])); o.brk3 = DR.transBreakText(d3);
    m.parts.trans = 'gr6'; o.gr6 = DR.transBreakText(DR.transBreak(m, seq([0.1])));    // packs: just themselves
    m.parts.trans = 'type1'; o.t1 = DR.transBreakText(DR.transBreak(m, seq([0.1])));  // ring and pinion -> grenade 1 in 4
    // while it's apart: repair, then a stage up for the difference
    m.parts.trans = '2004r_s2'; m.damage = { trans: true, tbox: '2004r_s2', tparts: ['clutch'] };
    const fix = G.repairCost(m), mon = G.state.money;
    G.repair(m); const ra = G.transBuild(m, '2004r_s3', { noJob: true });
    o.apart = ra.ok + ' paid ' + (mon - G.state.money) + ' = ' + fix + ' + ' + DR.transStep('2004r_s2', '2004r_s3') + ' -> ' + m.parts.trans + ' dmg ' + !!m.damage;
    G.partUnlocked = pu;
    // ---- adapters: a box from another family pays its adapter at install
    const f = G.newInst ? G.newInst('fox') : null;
    if (f) {
      G.state.cars.push(f);
      const it = G.buyPart('trans', 'th400'), mon2 = G.state.money;
      const ri = G.installPart(f, it.uid);
      o.adapter = ri.ok + ' fee ' + (mon2 - G.state.money) + ' ' + f.parts.trans;
      const it2 = G.buyPart('trans', 'pdk'); o.noPdk = G.installPart(f, it2.uid).msg;
    }
    // ---- a package builds the box in the car (no new box on the shelf)
    delete m.parts.trans; m.tune.boost = 14;
    G.partUnlocked = () => true;
    const pk = (car) => { const plan = DR.packagePlan(car, ['drive'], 3, true), ts = plan.steps.filter(s => s.cat === 'trans')[0]; if (!ts) return 'no trans step'; const inv0 = G.state.inv.filter(i => i.cat === 'trans').length; G.buyPackage(car, plan); return ts.id + (ts.opt.build ? ' build' : ' buy') + ' -> ' + car.parts.trans + ' shelf+' + (G.state.inv.filter(i => i.cat === 'trans').length - inv0); };
    o.pkg = pk(m);
    const z = G.newInst('camaro'); G.state.cars.push(z); const nos = DR.partOptions('nitrous', z).filter(x => x.price).pop(); z.parts.nitrous = nos.id; o.zLoad = Math.round(DR.transLoad(DR.buildSpec(z)));
    o.pkgZ = pk(z);
    G.partUnlocked = pu;
    // ---- rivals keep their boxes (by their real names)
    const rv = { ai: true, carId: 'monte', engine: 'v8_305', parts: {}, tune: {} };
    o.rival = DR.partId('trans', rv) + ' ' + T.a3_400.name;
    return o;
  });
  console.log(JSON.stringify(o, null, 1));
  if (o.flags) bad.push('internals data flags: ' + o.flags);
  if (o.weak.length) bad.push('a factory box under its engine: ' + o.weak.join(', '));
  if (o.own !== 'beetle:type1 p911:pdk lambo:isr gtr:gr6') bad.push('own-box cars: ' + o.own);
  if (!/^sti:ty856,seq r34:g233,seq$/.test(o.awd)) bad.push('AWD cars: ' + o.awd);
  if (o.fwd !== 'ronin:hondad,hondada kaze:hondab volta:02q,dq250 evo:w5m pip:metro5,metro3') bad.push('transaxles: ' + o.fwd);
  if (!/68rfe/.test(o.dsl) || !/pg_s3\+700/.test(o.dsl) || !/th400_s3\+700/.test(o.dsl) || /th400\b(?!_)/.test(o.dsl.replace(/th400_s\d/g, '')) || !/lenco\+600/.test(o.dsl)) bad.push('diesel list: ' + o.dsl);
  if (o.monteNative !== 'pg,th400,4l60e,4l80e,6l80e,muncie,t5,t56,nv3500,col3') bad.push('Monte native: ' + o.monteNative);
  if (!o.monteAd || !o.monteNoRear) bad.push('Monte adapters / no rear transaxles');
  if (!/v160/.test(o.swap2jz) || !/w58/.test(o.swap2jz) || !/a340e/.test(o.swap2jz)) bad.push('2JZ swap boxes: ' + o.swap2jz);
  if (o.mFac !== '2004r holds 330') bad.push('Monte factory: ' + o.mFac);
  if (o.mNext !== '2004r_s1:400:$1500:L1 2004r_s2:500:$2500:L2 2004r_s3:675:$3500:L3') bad.push('Monte stages: ' + o.mNext);
  if (!(o.mLoad > 346 && o.mLoad < 500) || !(o.mRisk0 > 0)) bad.push('turbo Monte load/risk: ' + o.mLoad + ' ' + o.mRisk0);
  if (!/drums and hubs/.test(o.mNote)) bad.push('risk note names the part: ' + o.mNote);
  if (!/isn't unlocked/.test(o.locked)) bad.push('locked stage: ' + o.locked);
  if (!/^true Stage 2 built: the box holds 500 lb-ft paid 2500 jobs\+1 parts 2004r_s2$/.test(o.build)) bad.push('build: ' + o.build);
  if (o.mRisk1 !== 0 || !o.ratiosKept) bad.push('after Stage 2: risk ' + o.mRisk1 + ' ratios kept ' + o.ratiosKept);
  if (o.next2 !== '2004r_s3' || o.step3 !== 1000) bad.push('next after Stage 2: ' + o.next2 + ' ' + o.step3);
  if (o.weakTh !== 'drum' || !/"tparts":\["drum","gears"\]/.test(o.brk1) || /grenade/.test(o.brk1) || !/split and took the gearset\./.test(o.brk1)) bad.push('break 1: ' + o.brk1);
  if (!/Teardown/.test(o.bill1) || !/Drums and hubs \(Stage 2\)/.test(o.bill1) || !/Gearset/.test(o.bill1) || o.hours1 !== 10) bad.push('bill 1: ' + o.bill1 + ' ' + o.hours1);
  if (!/"grenade":true/.test(o.brk2) || !/input shaft snapped and took the drums and hubs: the box grenaded/.test(o.brk2)) bad.push('break 2: ' + o.brk2);
  if (!/A new Ford AOD/.test(o.bill2) || /Teardown/.test(o.bill2) || o.hours2 !== 12) bad.push('bill 2: ' + o.bill2 + ' ' + o.hours2);
  if (o.brk3 !== 'The drums and hubs split.') bad.push('break 3: ' + o.brk3);
  if (o.gr6 !== 'The clutch packs burnt up.') bad.push('GR6 break: ' + o.gr6);
  if (o.t1 !== 'The ring and pinion stripped: the box grenaded.') bad.push('Type 1 break: ' + o.t1);
  if (!/^true paid (\d+) = (\d+) \+ 1000 -> 2004r_s3 dmg false$/.test(o.apart) || (() => { const m = /paid (\d+) = (\d+) \+ 1000/.exec(o.apart); return +m[1] !== +m[2] + 1000; })()) bad.push('while it\'s apart: ' + o.apart);
  if (!/^true fee 700 th400$/.test(o.adapter || '')) bad.push('adapter: ' + o.adapter);
  if (!/Only goes in its own car/.test(o.noPdk || '')) bad.push('PDK in a Fox: ' + o.noPdk);
  if (!/^th400 buy -> th400 shelf\+1$/.test(o.pkg)) bad.push('package (Monte): ' + o.pkg);
  if (!/^t56_s\d build -> t56_s\d shelf\+0$/.test(o.pkgZ)) bad.push('package (Z28): ' + o.pkgZ + ' load ' + o.zLoad);
  if (o.rival !== 'a4 Turbo 400 (TH400) · Stage 3') bad.push('rival box: ' + o.rival);
  // ---- old saves: legacy boxes map to their real box at the lowest stage that holds as much
  const os = await p.evaluate(() => {
    const G = DR.Game, s = G.defaults(); G.state = s; G.newGame('monte'); G.state.tips = { done: true }; G.state.tutorial = 'done';
    const mk = (id, parts, extra) => Object.assign(G.newInst(id), { parts: parts || {} }, extra || {});
    G.state.cars = [mk('monte', { trans: 'a3_400' }), mk('monte', { trans: 'm5_t5_v8' }), mk('fox', {}, { facTrans: 'a4' }), mk('ronin', { trans: 'txseq' }),
      mk('vette5', { trans: 'm6_hd' }), mk('supra', { trans: 'm6' }, { damage: { trans: true } }), mk('chevelle', { trans: 'm4_cl' }), mk('rail', { trans: 'pg_pm' })];
    G.state.inv.push({ uid: 9001, cat: 'trans', id: 'a3_400', price: 3500, from: G.state.cars[0].uid });
    delete G.state.transV1;
    localStorage.setItem('pixeldrag_save_v1', JSON.stringify(G.state)); G.load();
    return G.state.cars.map(c => c.carId + ':' + (c.parts.trans || '-') + (c.facTrans ? '/fac ' + c.facTrans : '') + (c.damage ? '/dmg ' + (c.damage.tparts || []).join('+') : '')).join(' ') +
      ' | shelf ' + G.state.inv.filter(i => i.uid === 9001).map(i => i.id).join(',');
  });
  console.log('old saves:', os);
  // (the Supra's old 6-speed held 553: the V160's Stage 1 holds 700; the Chevelle's old close-ratio held 664, more than any Muncie: it stays)
  const want = ['monte:th400_s3', 'monte:t5_s1', 'fox:-/fac aod_50', 'ronin:txseq', 'vette5:t56_s3', 'supra:v160_s1/dmg synchro', 'chevelle:m4_cl', 'rail:pg_s4', 'shelf th400_s3'];
  want.forEach(w => { if (os.indexOf(w) < 0) bad.push('old save: want ' + w); });
  // ---- the screens: the list, the window, a build from the Build row
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('monte'); G.state.tips = { done: true }; G.state.tutorial = 'done'; G.state.money = 1e6; DR.SCHED_OFF = true; G.partUnlocked = () => true; DR.UI.show(DR.UI.Parts); });
  await p.waitForTimeout(400);
  await p.evaluate(() => { const it = [...document.querySelectorAll('.bay-list .item')].filter(x => /^Transmission/.test(x.innerText.trim()))[0]; it.click(); });
  await p.waitForTimeout(500);
  const list = await p.evaluate(() => [...document.querySelectorAll('h3.pgroup, summary.pgroup')].map(x => x.textContent.trim()).join(' | ') + ' || ' + (document.querySelector('.slot') || {}).innerText);
  console.log('list:', list.replace(/\n+/g, ' '));
  if (!/^Fits your engine \| Race boxes \| With an adapter/.test(list)) bad.push('list: ' + list);
  await p.screenshot({ path: SH + 'trans_list.png' });
  if (!/holds 330 lb-ft|Holds 330 lb-ft/.test(list) || !/BUILD IT UP/i.test(list)) bad.push('slot header: ' + list);
  await p.evaluate(() => [...document.querySelectorAll('.slot button')].filter(x => /Build it up/i.test(x.textContent))[0].click()); await p.waitForTimeout(400);
  const win = await modal();
  console.log('window:', win.slice(0, 600));
  if (!/Holds 330 lb-ft/.test(win) || !/your engine makes/.test(win) || !/BUILD YOUR BOX/.test(win) || !/Stage 2/.test(win) || !/What's inside/.test(win)) bad.push('window: ' + win.slice(0, 300));
  await p.evaluate(() => { const d = document.querySelector('.tinside'); if (d) d.open = true; });
  await p.screenshot({ path: SH + 'trans_window.png' });
  const inside = await modal();
  if (!/Drums and hubs \(goes first\)/.test(inside)) bad.push('what\'s inside: ' + inside.slice(-300));
  await p.evaluate(() => { const c = [...document.querySelectorAll('.gbchip')].filter(x => /Stage 2/.test(x.textContent))[0]; c.click(); }); await p.waitForTimeout(300);
  const conf = await modal();
  if (!/Build Stage 2: .*Holds 500 lb-ft\. \$2,500, 8 h/.test(conf)) bad.push('confirm: ' + conf.slice(0, 300));
  await p.evaluate(() => { const bt = [...document.querySelectorAll('.modal button')].filter(x => /Build it/.test(x.textContent)).pop(); bt.click(); }); await p.waitForTimeout(400);
  const after = await p.evaluate(() => DR.Game.car().parts.trans + ' ' + (document.querySelector('.slot') || {}).innerText);
  console.log('after:', after.replace(/\n+/g, ' '));
  if (!/^2004r_s2 /.test(after) || !/Stage 2/.test(after)) bad.push('after build: ' + after);
  // a shop box's window: the chips show its builds
  await p.evaluate(() => { const el = [...document.querySelectorAll('.pcard')].filter(x => /Turbo 400/.test(x.innerText))[0]; el.click(); }); await p.waitForTimeout(400);
  const th = await modal();
  if (!/Holds 450 lb-ft/.test(th) || !/BUILDS/.test(th) || !/Stage 4/.test(th) || !/Buy & Install/i.test(th)) bad.push('TH400 window: ' + th);
  await p.screenshot({ path: SH + 'trans_th400.png' });
  // the garage: a broken box says what broke; the bill offers "while it's apart"
  await p.evaluate(() => { document.querySelectorAll('.modal').forEach(m => m.remove()); const G = DR.Game, m = G.car(); m.damage = { trans: true, tbox: m.parts.trans, tparts: ['input', 'drum'] }; DR.UI.show(DR.UI.Garage); });
  await p.waitForTimeout(400);
  const gd = await p.evaluate(() => (document.querySelector('.gdmg') || {}).innerText || '');
  if (!/The input shaft snapped and took the drums and hubs/.test(gd)) bad.push('garage damage: ' + gd);
  await p.evaluate(() => { const bt = [...document.querySelectorAll('.gdmg button')].filter(x => /Bill/.test(x.textContent))[0]; bt.click(); }); await p.waitForTimeout(300);
  const bill = await modal();
  console.log('bill:', bill);
  if (!/WHILE IT'S APART/.test(bill) || !/Repair and build Stage 3 \(holds 675 lb-ft\)/.test(bill)) bad.push('bill: ' + bill);
  await p.screenshot({ path: SH + 'trans_bill.png' });
  if (errs.length) bad.push('errors: ' + errs.join('\n'));
  console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'ALL OK');
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
