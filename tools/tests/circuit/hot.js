// Hot Laps and the rewind (owner, Dec 4): the quickest regular sits a Hot Lap out, so beating the second-quickest
// wins (the entry's target says so, the field is one short, simmed and driven alike); the Hot Lap ghost is its own
// switch, off by default; a rewind to before a mistake undoes it, and the lap counts if it ends clean.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  // ---- the target and the field
  const h = await p.evaluate(() => {
    const G = DR.Game, T = DR.Team; localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tutorial = 'done'; G.state.tips = { done: true }; DR.SCHED_OFF = true; G.state.money = 1e6; G.save();
    const ev = DR.CSTAGES[0].events.find(e => e.theme === 'hot'); if (!ev) return { err: 'no hot event' };
    const cls = T.classById(ev.cls), inst = G.car(), fl = DR.CL.field(ev), fp = T.fieldPace(cls, inst, ev.track, fl, ev), k = 1 / (T.diff().k * (T.curveK ? T.curveK(cls) : 1));   // (Dec 12) the hired driver's target: no difficulty, no class ramp (circuit-skill-curve.md)
    const sorted = fp.all.map(t => t * k).sort((a, b) => a - b), tgt = T.hotTarget(cls, inst, ev);
    const r = T.enter(ev.cls, inst.uid, 'you', ev.track, { ev: ev });
    const regs = r.race ? r.race.field.filter(e => !e.you) : [];
    return { field: fl.length, regs: regs.length, hot: r.race && r.race.hot, tgt: tgt && +tgt.t.toFixed(3), second: +sorted[1].toFixed(3), first: +sorted[0].toFixed(3), FIELD: DR.CLD ? DR.CLD.FIELD : null, msg: r.msg || '' };
  });
  console.log('HOT', JSON.stringify(h));
  if (h.err || !h.hot || h.regs !== h.field - 1 || h.tgt !== h.second) bad.push('hot field/target ' + JSON.stringify(h));
  // ---- a Hot Lap driven: the ghost switch, off by default
  const d = await p.evaluate(() => {
    const G = DR.Game, T = DR.Team, ev = DR.CSTAGES[0].events.find(e => e.theme === 'hot');
    (G.state.circuit && G.state.circuit.races || []).length = 0; if (T.state) { const st = T.state(); if (st && st.races) st.races.length = 0; }
    const r = T.enter(ev.cls, G.car().uid, 'you', ev.track, { ev: ev, self: true }); if (!r.race) return { err: r.msg };
    DR.Drive.race(r.race); return { regs: r.race.field.filter(e => !e.you).length };
  });
  console.log('ENTER', JSON.stringify(d));
  await p.waitForFunction(() => DR.Drive.debug && document.querySelector('.drv'), null, { timeout: 30000 }); await p.waitForTimeout(800);
  const g = await p.evaluate(() => {
    const s = DR.Drive.debug.cfg(); DR.Drive.debug.openMenu();
    const chip = [...document.querySelectorAll('.drvmenu button')].find(x => /Ghost \(the target lap\)/.test(x.textContent));
    const out = { hotGhost: s.hotGhost, ghost: s.ghost, chip: !!chip, chipOn: chip ? chip.classList.contains('on') : null };
    DR.Drive.debug.closeMenu(); return out;
  });
  console.log('DRIVEN', JSON.stringify(d), JSON.stringify(g));
  if (d.err || g.hotGhost !== false || !g.chip || g.chipOn) bad.push('hot ghost ' + JSON.stringify([d, g]));
  await p.evaluate(() => DR.Drive.close && DR.Drive.close()); await p.waitForTimeout(500);
  // ---- the rewind undoes a mistake: the lap is valid again, not marked rewound
  await p.evaluate(() => { DR.Drive.debug = null; DR.Drive.debugAuto = true; DR.Drive.open(DR.Game.car(), 'pixel'); });
  await p.waitForFunction(() => DR.Drive.debug && document.querySelector('.drv'), null, { timeout: 30000 }); await p.waitForTimeout(9000);
  const before = await p.evaluate(() => { const tm = DR.Drive.debug.tm(); const o = { t0: tm.t0, valid: tm.valid }; tm.valid = false; return o; });
  await p.evaluate(() => { DR.Drive.debug.held.rewind = 1; }); await p.waitForTimeout(1200); await p.evaluate(() => { DR.Drive.debug.held.rewind = 0; }); await p.waitForTimeout(400);
  const after = await p.evaluate(() => { const tm = DR.Drive.debug.tm(); return { t0: tm.t0, valid: tm.valid, rewound: !!tm.rewound }; });
  console.log('REWIND', JSON.stringify(before), '->', JSON.stringify(after));
  if (before.t0 == null) console.log('(the lap had not started: the check is on the out lap)');
  if (!after.valid || after.rewound) bad.push('rewind ' + JSON.stringify([before, after]));
  await p.evaluate(() => { DR.Drive.debugAuto = false; DR.Drive.close && DR.Drive.close(); });
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
