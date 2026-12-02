// career rework Build 2: the circuit layout (Club three sections of Hot Lap, Sprint, Night, Feature; the rest five of
// Sprint, Spec, Night, Feature / Endurance), the money, a hired Hot Lap and Feature, the Hot Lap target, old saves
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const G = DR.Game, T = DR.Team, CL = DR.CL, o = {}, bad = [];
    localStorage.clear(); G.state = G.defaults(); G.newGame('s2k'); G.state.tips = { done: true };
    DR.SCHED_OFF = true; G.state.money = 100000;
    // ---- the layout
    const ENDUR = [[], [4], [2, 4], [2, 4], [2, 4], [2, 4]], FEAT = ['canyon', 'downtown', 'pixel', 'airfield', 'highway'];
    o.layout = DR.CSTAGES.map((cs, si) => {
      const n = CL.secCount(si);
      if (n !== (si ? 5 : 3)) bad.push('sections ' + si);
      if (cs.events.length !== n * 4) bad.push('events ' + si);
      if (cs.packs.length !== n) bad.push('packs ' + si);
      if (cs.champ.sec !== n || cs.champ.lvl !== 5) bad.push('champ sec ' + si);
      for (let s = 0; s < n; s++) {
        const th = cs.events.filter(e => e.sec === s).map(e => e.theme).join(',');
        const want = si === 0 ? 'hot,sprint,night,feature' : 'sprint,spec,night,' + (ENDUR[si].indexOf(s) >= 0 ? 'endur' : 'feature');
        if (th !== want) bad.push('layout ' + si + '.' + s + ' ' + th);
      }
      cs.all.forEach(ev => {
        if (CL.ev(ev.id) !== ev) bad.push('byid ' + ev.id);
        if (!(ev.cash > 0 && ev.fee > 0 && ev.laps >= 1)) bad.push('money ' + ev.id);
        if (ev.theme === 'hot' && (ev.laps !== 1 || ev.track !== 'pixel')) bad.push('hot ' + ev.id);
        if (ev.theme === 'feature') {
          if (ev.track !== FEAT[ev.sec]) bad.push('feat track ' + ev.id);
          if (ev.track === cs.events.find(e => e.sec === ev.sec && e.theme === 'night').track) bad.push('feat = night track ' + ev.id);
          if (CL.slotFor(ev) !== (DR.TRACKS[ev.track].theme ? 'cnight' : 'cup')) bad.push('feat slot ' + ev.id);
          // about 8 minutes (T.featLaps)
          if (ev.laps !== T.featLaps(cs.cls, ev.track) || ev.laps < 3) bad.push('feat laps ' + ev.id);
        }
        if (ev.theme === 'hot') { const sp = cs.events.find(e => e.sec === ev.sec && e.theme === 'sprint'); if (ev.cash !== sp.cash) bad.push('hot pay ' + ev.id); }
        if (ev.theme === 'spec' && si === 0) bad.push('spec in Club');
      });
      return cs.cls.name + ': ' + cs.events.map(e => e.id).join(' ') + ' | ' + cs.champ.id;
    });
    o.club = DR.CSTAGES[0].events.map(e => e.id + ' ' + e.track + ' ' + e.laps + 'L $' + e.cash + ' fee ' + e.fee + ' ' + CL.slotFor(e) + ' lvl ' + e.lvl).join(' | ');
    o.clubPacks = DR.CSTAGES[0].packs.map(pk => pk.join(',')).join(' ; ') + ' || champ ' + DR.CSTAGES[0].champ.unlocks.join(',');
    // Club's third section has the old sections 4-5's unlocks too
    if (DR.CSTAGES[0].packs[2].indexOf('cperf:drive:2') < 0) bad.push('club pack 3');
    // wages: a Feature as long as it is, a Hot Lap a short race's
    const s = T.state(), d = s.drivers[0], inst = G.car(), club = T.classById('club');
    o.wages = ['C0.0H', 'C0.0S', 'C0.0F'].map(id => { const ev = CL.ev(id); return id + ' ' + T.wageFor(d, club, ev.track, ev); }).join(' ');
    if (!(T.wageFor(d, club, 'canyon', CL.ev('C0.0F')) > T.wageFor(d, club, 'pixel', CL.ev('C0.0S')))) bad.push('feature wage');
    // locks and the section rule
    o.locks = DR.CSTAGES[0].all.slice(0, 5).map(e => e.id + '=' + (G.cupLock(e) || 'open')).join(' ; ') + ' ; champ=' + G.cupLock(DR.CSTAGES[0].champ);
    if (G.cupLock(DR.CSTAGES[0].champ) !== 'Finish the three sections first') bad.push('champ lock text');
    // ---- the Hot Lap target
    const hot = CL.ev('C0.0H'), tH = T.hotTarget(club, inst, hot, 1), tY = T.hotTarget(club, inst, hot, T.diff().k);
    o.target = 'hired ' + tH.t.toFixed(2) + ' (' + tH.name + '), you on ' + T.diffId() + ' ' + tY.t.toFixed(2);
    // ---- a hired Hot Lap: one lap each, the regulars clean, the target theirs, no grid
    const m0 = G.state.money, rh = T.enter('club', inst.uid, d.id, 'pixel', { ev: hot });
    if (!rh.race) { bad.push('hot enter ' + rh.msg); o.bad = bad; return o; }
    const hr = rh.race, regs = hr.field.filter(e => !e.you);
    if (!hr.hot || hr.hcap || hr.laps !== 1) bad.push('hot race flags');
    if (hr.field.some(e => e.cum.length !== 1 || !(e.best < 1e8))) bad.push('hot laps');
    if (Math.abs(Math.min(...regs.map(e => e.cum[0])) - tH.t) > 0.01) bad.push('hot target ' + Math.min(...regs.map(e => e.cum[0])) + ' vs ' + tH.t);
    for (let i = 1; i < hr.field.length; i++) if (hr.field[i].cum[0] < hr.field[i - 1].cum[0]) bad.push('hot order');
    o.hotRace = 'cost ' + (m0 - G.state.money) + ' | ' + hr.field.map(e => (e.you ? '*' : '') + e.name.split(' ')[0] + ' ' + e.cum[0].toFixed(2)).join(' ');
    hr.anc = { c: hr.end + 1, t: Date.now() }; o.hotTick = T.tick().map(m => m.text + ' [P' + m.pos + ' $' + m.prize + ']').join(' || ');
    // ---- a hired Feature: the handicap start, its laps
    CL.state().won['C0.0H'] = true;
    const feat = CL.ev('C0.0F'), rf = T.enter('club', inst.uid, d.id, feat.track, { ev: feat });
    if (!rf.race) bad.push('feat enter ' + rf.msg);
    else {
      const fr = rf.race;
      if (!fr.hcap || fr.laps !== feat.laps || fr.track !== 'canyon') bad.push('feat race');
      o.featRace = fr.laps + ' laps, race time ' + (fr.end / 60).toFixed(1) + ' min, grid ' + fr.field.slice().sort((a, b) => a.grid - b.grid).map(e => (e.you ? '*' : '') + e.name.split(' ')[0]).join(' ');
      fr.anc = { c: fr.end + 1, t: Date.now() }; o.featTick = T.tick().map(m => m.text).join(' || ');
    }
    o.line = G.cladderLine(0);
    // ---- old saves: Spec/Endurance wins -> the Feature where there is one, Club's old sections 4-5 kept as done
    G.state = G.defaults(); G.newGame('mira');
    const c = G.careerState();
    c.cl = { cls: 2, won: { 'C0.0S': true, 'C0.0P': true, 'C0.0E': true, 'C0.1N': true, 'C0.1E': true, 'C0.3S': true, 'C0.CH': true, 'C1.0E': true, 'C1.0S': true, 'C1.4E': true, 'C2.2E': true, 'C2.1E': true }, open: { 0: 4, 1: 1, 2: 2 }, packs: { 0: { 0: 1, 1: 1, 2: 1, 3: 1 }, 1: { 0: 1 } }, entered: {} };
    const cl = CL.state();
    o.mig = 'v ' + cl.v + ' open ' + JSON.stringify(cl.open) + ' | ' + [0, 1, 2].map(si => G.cladderLine(si)).join(' / ');
    ['C0.0F', 'C0.1F', 'C1.0F', 'C2.1F'].forEach(id => { if (!cl.won[id]) bad.push('mig ' + id); });
    if (cl.won['C2.2F'] || cl.won['C1.4F']) bad.push('mig endur kept');
    if (cl.open[0] !== 3) bad.push('mig open0 ' + cl.open[0]);
    if (G.cupLock(DR.CSTAGES[0].champ)) bad.push('mig champ lock');
    // migration once: a later Spec win in Touring isn't remapped
    cl.won['C1.1P'] = true; CL.state(); if (cl.won['C1.1F']) bad.push('mig twice');
    // a race running across the update under an old id: it finishes as the event that took its place
    o.alias = ['C0.3S', 'C0.4P', 'C0.1P', 'C1.2E', 'C1.4E', 'C2.0E'].map(id => id + '->' + CL.alias(id, true)).join(' ');
    const fo = G.cupFinish('C0.4E', 2, null); if (!fo || !fo.cash) bad.push('old id finish');
    o.oldFinish = JSON.stringify(fo);
    o.bad = bad;
    return o;
  });
  console.log(JSON.stringify(r, null, 1));
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (r.bad && r.bad.length) process.exitCode = 2;
  await b.close();
})();
