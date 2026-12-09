// Car classes and ratings (owner, Dec 7: docs/features/car-classes.md): the two ratings (circuit from the ideal lap,
// drag from the 1/4 mile) and their bands; the open races on the career's six classes (an old save's ids mapped); the
// Restrictor Plate Set (unlocks with the first turbo, the power steps, any engine, Setup's row); one plate: out at a
// drag race, back in at a circuit race (10 min, offered at entry, with the tire swap in one window); the ratings on
// the garage, the parts screen, the part window ("takes you out of Club"), the event cards, the badges, the entry's
// "Too quick" line. Rivals unchanged (the snapshot).
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  const txt = (sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\n+/g, ' | ') : ''; }, sel);
  const modal = () => p.evaluate(() => { const m = [...document.querySelectorAll('.modal .panel')].pop(); return m ? m.innerText.replace(/\n+/g, ' | ') : ''; });
  const click = (re, scope) => p.evaluate((a) => { const b = [...document.querySelectorAll((a[1] || '') + ' button')].filter(x => new RegExp(a[0], 'i').test(x.textContent.trim())).pop(); if (b) { b.click(); return true; } return false; }, [re, scope]);
  const o = await p.evaluate(() => {
    const G = DR.Game, R = DR.Rating, T = DR.Team, o = {};
    localStorage.clear(); G.state = G.defaults(); G.newGame('monte'); G.state.tips = { done: true }; G.state.tutorial = 'done'; DR.SCHED_OFF = true; G.state.money = 1e6;
    // ---- the bands: the class lines land on the letters' tops
    o.lines = [104, 98, 94, 89, 85].map(l => R.fromLap(l) + R.letter(R.fromLap(l)) + '/' + R.fromLap(l - 0.01) + R.letter(R.fromLap(l - 0.01))).join(' ');
    o.drag = [14.5, 12.5, 10.7, 9.1, 7.4].map(e => R.fromEt(e) + R.letter(R.fromEt(e))).join(' ');
    o.classes = T.CLASSES.map(c => c.id + ':' + c.floor + ':' + R.classLetter(c)).join(' ') + ' | career ' + T.CCLASSES.map(c => c.id + ':' + R.classLetter(c)).join(' ');
    // ---- the plate: unlocks with the first turbo (power level 2)
    o.lockedAtStart = !G.partUnlocked('restrictor', 2, 'rp1');
    o.turboSame = G.unlockWhere('restrictor', 2, 'rp1') === G.unlockWhere('fi', 2, 't_budget');
    // the owner's Monte: a turbo on a draw-through, a cam, heads, the plate set
    const m = G.car();
    m.parts.fi = 't_budget'; m.parts.drawthru = 'dt1'; m.parts.wastegate = 'wg1';
    ['cams', 'heads', 'exhaust', 'intake'].forEach(c => { const op = DR.partOptions(c, m).filter(x => x.price); if (op.length) m.parts[c] = op[Math.min(2, op.length - 1)].id; });
    const tr = DR.partOptions('rtires', m).filter(t => t.price && DR.partDisc('rtires', t.id) === 'circuit')[0]; if (tr) m.parts.rtires = tr.id;
    m.tune.boost = 12;
    o.open = { c: R.text(R.circuit(m)), lap: R.circuit(m).lap.toFixed(1), d: R.text(R.drag(m)), hp: Math.round(G.spec(m).peakHp) };
    const it = G.buyPart('restrictor', 'rp1'); o.fit = G.installPart(m, it.uid).msg; G.state.cal.jobs = [];
    o.steps = [];
    for (let s = 0; s <= 10; s += 2) { m.tune.plate = s; o.steps.push(s + ':' + Math.round(G.spec(m).peakHp) + 'hp ' + R.text(R.circuit(m)) + ' ' + R.text(R.drag(m))); }
    // the first plate that fits Club
    let fitAt = -1; for (let s = 0; s <= 10; s++) { m.tune.plate = s; if (!T.eligible(m, T.classById('club'))) { fitAt = s; break; } }
    o.fitAt = fitAt; m.tune.plate = Math.max(fitAt, 1);
    o.club = T.eligible(m, T.classById('club')) || 'fits';
    // a car well over Club's line: the Corvette C5 (C, 1:39): the plate brings it into Club
    const v = { uid: G.state.uid++, carId: 'vette5', engine: DR.CARS.vette5.engine, parts: { restrictor: 'rp1' }, tune: {}, wear: {} };
    v.tune.plate = 0; o.vOpen = R.text(R.circuit(v)); o.tooQuick = T.eligible(v, T.classById('club'));
    let vf = -1; for (let s = 0; s <= 10; s++) { v.tune.plate = s; if (!T.eligible(v, T.classById('club'))) { vf = s; break; } }
    o.vFitAt = vf; o.vFit = vf >= 0 ? R.text(R.circuit(v)) + ' ' + Math.round(G.spec(v).peakHp) + 'hp' : null; v.tune.plate = 0;
    // ---- any engine: an NA car, a diesel, a rotary take it
    o.any = ['fox', 'diesel', 'rx7', 'lightning'].map(id => { const x = { carId: id, engine: DR.CARS[id].engine, parts: { restrictor: 'rp1' }, tune: { plate: 6 } }; return id + ':' + DR.partApplies('restrictor', x) + ':' + Math.round(DR.buildSpec(x).peakHp) + '/' + Math.round(DR.buildSpec({ carId: id, engine: DR.CARS[id].engine, parts: {}, tune: {} }).peakHp); }).join(' ');
    o.ai = Math.round(DR.buildSpec({ ai: true, carId: 'monte', engine: DR.CARS.monte.engine, parts: { restrictor: 'rp1' }, tune: { plate: 6 } }).peakHp);
    // ---- old saves: the open races' old class ids, by name onto the six
    const ts = T.state(); ts.clsV2 = false; ts.races = []; ts.history = [{ cls: 'C', track: 'pixel', pos: 1 }, { cls: 'A', track: 'pixel', pos: 2 }, { cls: 'O', track: 'pixel', pos: 3 }]; ts.wins = { D: 1, C: 2, O: 1 }; ts.invite = { cls: 'B', track: 'pixel', exp: 99 };
    G.save(); G.load();
    const t2 = T.state();
    o.migr = t2.history.map(x => x.cls + '=' + T.classById(x.cls).name).join(', ') + ' | wins ' + JSON.stringify(t2.wins) + ' | invite ' + t2.invite.cls + ' | flag ' + t2.clsV2;
    t2.history = []; t2.invite = null; G.save();
    return o;
  });
  console.log(JSON.stringify(o, null, 1));
  if (o.lines !== '400D/401C 500C/501B 600B/601A 700A/701S 800S/801R') bad.push('circuit lines ' + o.lines);
  if (o.drag !== '400D 500C 600B 700A 800S') bad.push('drag lines ' + o.drag);
  if (o.classes !== 'D:104:D C:98:C B:94:B A:89:A S:85:S R:0:R | career club:D touring:C sport:B gt:A gtpro:S unl:R') bad.push('classes ' + o.classes);
  if (!o.lockedAtStart || !o.turboSame) bad.push('the plate opens with the first turbo ' + o.lockedAtStart + ' ' + o.turboSame);
  const hp = o.steps.map(s => +s.split(':')[1].split('hp')[0]);
  if (!(hp[0] > hp[1] && hp[1] > hp[2] && hp[4] > hp[5]) || Math.abs(hp[5] / hp[0] - 0.5) > 0.06) bad.push('the steps ' + o.steps.join(' | '));
  if (new Set(o.steps.map(s => s.split(' ')[4])).size !== 1) bad.push('the drag rating moved with the plate ' + o.steps.join(' | '));
  if (!/^Too quick for Club: your car rates [ABCRS] \d+, the class takes D \(400 and under\)/.test(o.tooQuick || '')) bad.push('too quick line ' + o.tooQuick);
  if (o.vFitAt < 1 || !/^D /.test(o.vFit || '')) bad.push('a plate brings the C5 into Club ' + o.vFitAt + ' ' + o.vFit);
  if (o.any.split(' ').some(x => { const a = x.split(':'); const v = a[2].split('/'); return a[1] !== 'true' || !(+v[0] < +v[1]); })) bad.push('any engine ' + o.any);
  if (o.ai !== 180) bad.push('a rival ignores it ' + o.ai);
  if (o.migr !== 'B=Sport Series, S=Supercar Trophy, R=Unlimited GP | wins {"D":1,"B":2,"R":1} | invite A | flag true') bad.push('old save ' + o.migr);

  // ---- the screens: the garage, the parts screen, the part window, Setup's row
  await p.evaluate(() => { document.querySelectorAll('.modal').forEach(x => x.remove()); DR.UI.show(DR.UI.Garage); });
  await p.waitForTimeout(500);
  const gar = await txt('.gside');
  if (!/CIRCUIT[ |?]*[ABCDRS] \d+ \| DRAG \| [ABCDRS] \d+/.test(gar.replace(/\s*\|\s*/g, ' | '))) bad.push('garage ' + gar);
  await p.screenshot({ path: SH + 'cls_garage.png' });
  await p.evaluate(() => DR.UI.show(DR.UI.Parts, 'cams'));
  await p.waitForTimeout(500);
  await p.screenshot({ path: SH + 'cls_parts.png' });
  const pq = await p.evaluate(() => { const e = document.querySelector('.bay-quick.rateline'); return e ? e.innerText.replace(/\s+/g, ' ') : ''; });
  if (!/CIRCUIT [ABCDRS] \d+ DRAG [ABCDRS] \d+/.test(pq)) bad.push('parts screen ' + pq);
  // a part window that takes the car out of Club: the C5 on its plate, just under Club's line, and an exhaust
  const pw = await p.evaluate(() => {
    const G = DR.Game, T = DR.Team, m = G.car();
    const v = { uid: G.state.uid++, carId: 'vette5', engine: DR.CARS.vette5.engine, parts: { restrictor: 'rp1' }, tune: { plate: 9 }, wear: {}, spent: 0, color: '#c22' };
    G.state.cars.push(v); G.state.active = v.uid; G.save();
    window.__monte = m.uid;
    return { club: T.eligible(v, T.classById('club')) || 'fits', r: DR.Rating.text(DR.Rating.circuit(v)) };
  });
  console.log('PW', JSON.stringify(pw));
  await p.evaluate(() => DR.UI.show(DR.UI.Parts, 'exhaust'));
  await p.waitForTimeout(500);
  const opened = await p.evaluate(() => { const el = [...document.querySelectorAll('.pcard')].filter(x => !/inst|locked/.test(x.className)).pop(); if (el) { el.click(); return el.innerText.replace(/\s+/g, ' ').slice(0, 60); } return false; });
  await p.waitForTimeout(900);
  const win = await modal();
  console.log('WINDOW', opened, JSON.stringify(win.slice(0, 260)));
  await p.screenshot({ path: SH + 'cls_partwindow.png' });
  if (!opened || !/Circuit \| ?[ABCDRS] \d+( → [ABCDRS] \d+)?/i.test(win) || !/Drag \| ?[ABCDRS] \d+/i.test(win)) bad.push('part window ratings ' + opened + ' ' + win.slice(0, 300));
  if (opened && (!/Circuit \| ?D (39\d|400) → C 40\d/i.test(win) || !/Takes you out of Club/.test(win))) bad.push('takes you out of Club ' + win.slice(0, 300));
  // back to the Monte
  await p.evaluate(() => { const G = DR.Game; document.querySelectorAll('.modal').forEach(x => x.remove()); G.state.cars = G.state.cars.filter(c => c.carId !== 'vette5'); G.state.active = window.__monte; G.save(); });
  await p.evaluate(() => document.querySelectorAll('.modal').forEach(x => x.remove()));
  // Setup: the Restrictor row and its line
  await p.evaluate(() => { const m = DR.Game.car(); m.tune.plate = 4; DR.Game.save(); DR.UI.show(DR.UI.Tune); });
  await p.waitForTimeout(800);
  const row = await p.evaluate(() => { const r = [...document.querySelectorAll('.tune-row')].find(x => /Restrictor/.test(x.innerText)); return r ? r.innerText.replace(/\s+/g, ' ') : null; });
  console.log('ROW', row);
  if (!row || !/80% air/.test(row) || !/In: \d+ hp, circuit [ABCDRS] \d+/.test(row)) bad.push('Setup row ' + row);
  await p.screenshot({ path: SH + 'cls_setup.png' });

  // ---- one plate: out at a drag race (offered), back in at a circuit race; with the tire swap in one window
  await p.evaluate(() => { document.querySelectorAll('.modal').forEach(x => x.remove()); DR.UI.show(DR.UI.RaceMenu, 'practice'); DR.Race.start({ mode: 'test', dist: DR.QUARTER, theme: 'strip', grip: 1 }); });
  await p.waitForTimeout(600);
  const off1 = await modal();
  if (!/RESTRICTOR PLATE/.test(off1) || !/comes out \(10 min\)/.test(off1) || !/Pull it/i.test(off1)) bad.push('drag offer ' + off1);
  await p.screenshot({ path: SH + 'cls_plate_out.png' });
  const t0 = await p.evaluate(() => DR.Game.now());
  await click('^Pull it$', '.modal');
  await p.waitForTimeout(900);
  const after1 = await p.evaluate((t0) => { const G = DR.Game, m = G.car(); return { out: !!m.plateOut, min: Math.round((G.now() - t0) * 60), hp: Math.round(G.spec(m).peakHp), drag: DR.Rating.text(DR.Rating.drag(m)) }; }, t0);
  console.log('AFTER OUT', JSON.stringify(after1));
  if (!after1.out || after1.min !== 10) bad.push('pulled ' + JSON.stringify(after1));
  await p.evaluate(() => { const r = DR.Race && DR.Race.abort; document.querySelectorAll('.modal').forEach(x => x.remove()); DR.UI.show(DR.UI.Garage); });
  await p.waitForTimeout(400);
  // circuit: T.enter refuses; the entry offers it back in
  const ent = await p.evaluate(() => { const G = DR.Game, T = DR.Team, d = T.state().drivers[0]; const r = T.enter('club', G.car().uid, d ? d.id : 'you', 'pixel', {}); return r.msg || 'entered'; });
  if (!/restrictor plate is out: it goes back in first/.test(ent)) bad.push('enter refused ' + ent);
  await p.evaluate(() => { const G = DR.Game; DR.WSet.circuitFirst([G.car().uid], function () { window.__went = true; }); });
  await p.waitForTimeout(500);
  const off2 = await modal();
  if (!/goes back in \(10 min\)/.test(off2) || !/Put it in/i.test(off2)) bad.push('circuit offer ' + off2);
  await click('^Put it in$', '.modal');
  await p.waitForTimeout(500);
  const after2 = await p.evaluate(() => ({ out: !!DR.Game.car().plateOut, went: !!window.__went }));
  if (after2.out || !after2.went) bad.push('back in ' + JSON.stringify(after2));
  // with the wheel sets: one window, both jobs (the circuit set on: drag tires differ, the plate in)
  const both = await p.evaluate(() => {
    const G = DR.Game, WS = DR.WSet, m = G.car(); WS.ensure(m); delete m.wset.share.rtires; m.wset.off.rtires = DR.partOptions('rtires', m).filter(t => /^dr_/.test(t.id))[0].id; WS.exchange(m);
    return { on: WS.on(m), need: WS.needSwap(m, 'drag'), plate: WS.plateNeed(m, 'drag'), hours: WS.prepHours(m, 'drag') };
  });
  console.log('BOTH', JSON.stringify(both));
  await p.evaluate(() => { DR.UI.show(DR.UI.RaceMenu, 'practice'); DR.Race.start({ mode: 'test', dist: DR.QUARTER, theme: 'strip', grip: 1 }); });
  await p.waitForTimeout(600);
  const off3 = await modal();
  await p.screenshot({ path: SH + 'cls_both.png' });
  if (!/WHEELS AND TIRES/.test(off3) || !/restrictor plate comes out/.test(off3) || !/Yourself: 1 h 40 min/.test(off3) || !/remounted/.test(off3)) bad.push('one window, both ' + off3);
  await click('^Swap them myself$', '.modal');
  await p.waitForTimeout(900);
  const after3 = await p.evaluate(() => { const m = DR.Game.car(); return DR.WSet.on(m) + ' ' + !!m.plateOut; });
  if (after3 !== 'drag true') bad.push('both done ' + after3);
  await p.evaluate(() => document.querySelectorAll('.modal').forEach(x => x.remove()));

  // ---- the race screens: the circuit road's cards and badge, the open races, the drag badge
  await p.evaluate(() => { const m = DR.Game.car(); m.tune.plate = 0; delete m.plateOut; DR.Game.save(); DR.UI.careerSub = 'circuit'; DR.UI.show(DR.UI.RaceMenu, 'circ'); });
  await p.waitForTimeout(1200);
  const road = await p.evaluate(() => ({ chips: [...document.querySelectorAll('.lcard .lfit')].map(x => x.textContent).join(','), badge: (document.querySelector('.lbadge') || {}).innerText || '' }));
  console.log('ROAD', JSON.stringify(road));
  await p.screenshot({ path: SH + 'cls_road.png' });
  if (!/D [✓✗]/.test(road.chips) || !/Club D \(400\) · you [ABCDRS] \d+/.test(road.badge)) bad.push('circuit road ' + JSON.stringify(road));
  await p.evaluate(() => { DR.UI.show(DR.UI.RaceMenu, 'circ'); const b = [...document.querySelectorAll('.schips button')].find(x => /Open races/.test(x.textContent)); if (b) b.click(); });
  await p.waitForTimeout(1000);
  const open = await p.evaluate(() => [...document.querySelectorAll('.egrid .ecard')].map(x => x.innerText.replace(/\s+/g, ' ').slice(0, 140)));
  console.log('OPEN', open.join('\n'));
  await p.screenshot({ path: SH + 'cls_open.png' });
  if (open.length !== 6 || !/Up to 400 \(a 1:44\.00 lap or slower\)/.test(open[0]) || !/Your car: [ABCDRS] \d+/.test(open[0]) || !/Any car/.test(open[5])) bad.push('open races ' + open.join(' || '));
  await p.evaluate(() => { DR.UI.careerSub = 'drag'; DR.UI.show(DR.UI.RaceMenu, 'drag'); });
  await p.waitForTimeout(1000);
  const dbadge = await txt('.lbadge');
  console.log('DRAG BADGE', dbadge);
  if (!/Field D · you [ABCDRS] \d+/.test(dbadge)) bad.push('drag badge ' + dbadge);
  await p.screenshot({ path: SH + 'cls_drag.png' });

  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
