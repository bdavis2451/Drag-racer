// career rework Build 4: the street start (model). A save from before plays as before; a new game
// starts on the street: locks, stock parts, the street nights (lose one at most, $50 a callout), the
// night sprints (hired: Danny), the wins opening part groups and the two careers, This Week, the
// phone, and the first-time cards' lists (new game: all; old save: only the new kinds)
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  // ---- a save from before (no street start)
  const old = await p.evaluate(() => {
    const G = DR.Game, SS = DR.StreetStart, F = DR.First, o = {};
    localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); DR.SCHED_OFF = true; G.syncUnlocks();
    o.active = SS.active(); o.intake = G.partUnlocked('intake', 1, 'i1'); o.tires = G.partUnlocked('rtires', 1);
    o.tt = G.eventLock(DR.STAGES[0].events[0]) || 'open'; o.club = G.cupLock(DR.CSTAGES[0].events[0]) || 'open';
    G.state.tips = {}; delete G.state.ft;
    o.cardsPitTT = F.forPit(DR.STAGES[0].events[0]).join(','); o.cardsPitSt = F.forPit(DR.STAGES[0].events[3]).join(',');
    const club = DR.Team.classById('club');
    o.cardsHot = F.forCircuit(DR.CSTAGES[0].events[0], club, 'pixel').join(','); o.cardsSprint = F.forCircuit(DR.CSTAGES[0].events[1], club, 'pixel').join(',');
    o.cardsOpen = F.forCircuit(null, club, 'pixel').join(',');
    G.state.tips = { done: true }; o.off = F.forPit(DR.STAGES[0].events[2]).join(',') || 'none';
    o.circuitText = (G.state.phone.queue || []).map(m => m.key).join(',');
    return o;
  });
  console.log('OLD', JSON.stringify(old));
  if (old.active || !old.intake || !old.tires || old.tt !== 'open' || old.club !== 'open') bad.push('old save changed ' + JSON.stringify(old));
  if (old.cardsPitTT !== 'testtune' || old.cardsPitSt !== '' || old.cardsHot !== 'hotlap' || old.cardsSprint !== 'hcap' || old.cardsOpen !== 'hcap' || old.off !== 'none') bad.push('old save cards ' + JSON.stringify(old));
  // ---- a new game: the street start
  const ng = await p.evaluate(() => {
    const G = DR.Game, SS = DR.StreetStart, F = DR.First, T = DR.Team, o = {};
    localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); SS.begin(); DR.SCHED_OFF = true; G.syncUnlocks();
    o.active = SS.active(); o.count = SS.count();
    o.queue = G.state.phone.queue.map(m => m.key).join(',');
    const D1 = SS.ev('SS.D1'), D2 = SS.ev('SS.D2'), C1 = SS.ev('SS.C1'), C2 = SS.ev('SS.C2');
    o.locks = ['D1', 'D2', 'C1', 'C2'].map(k => k + '=' + (G.eventLock(SS.ev('SS.' + k)) || G.cupLock(SS.ev('SS.' + k)) || 'open')).join(' ; ');
    o.tt = G.eventLock(DR.STAGES[0].events[0]); o.boss = G.eventLock(DR.STAGES[0].boss); o.club = G.cupLock(DR.CSTAGES[0].events[0]);
    o.champ = G.cupLock(DR.CSTAGES[0].champ); o.cking = G.cupLock(DR.CL.KING_EV);
    o.c2 = G.eventLock(DR.STAGES[1].events[0]);
    // the shop: stock parts only
    o.parts = ['intake', 'nitrous', 'clutch', 'rtires', 'springs', 'weight'].map(c => c + ':' + G.partUnlocked(c, 1) + '/' + G.partUnlocked(c, 0) + ' ' + G.unlockWhere(c, 1)).join(' ; ');
    // the cards
    G.state.tips = {};
    o.cardsD1 = F.forPit(D1).join(','); o.cardsC1 = F.forCircuit(C1, T.classById('club'), 'airfield').join(',');
    o.cardsBk = F.forRace({ ev: { type: 'bracket' } }).join(',') + '|' + (F.forRace({ ev: { type: 'bracket' }, qual: true }).join(',') || '-');
    o.cardsNos = (F.forStart({ mode: 'test' }).join(',') || '-');
    G.car().parts.nitrous = 'n50'; o.cardsNos += '|' + F.forStart({ mode: 'test' }).join(',') + '|' + (F.forStart({ mode: 'test', tuner: {} }).join(',') || '-'); delete G.car().parts.nitrous;
    o.cardsUnl = F.forCircuit(DR.CSTAGES[5].events[0], T.classById(DR.CSTAGES[5].events[0].cls), 'pixel').join(',');
    G.state.tips = { done: true };
    // the card: slowest first (the racers fit your car)
    o.fit = JSON.stringify(SS.fit().D1.map(x => x.car)) + ' ' + JSON.stringify(SS.fit().D2.map(x => x.car));
    const cond = DR.conditions('street', true);
    o.card1 = SS.card(D1).map(x => x.name + ' ' + DR.CARS[x.carId].name + ' ' + G.estimate(G.oppInst(x), DR.EIGHTH, 1, cond).et.toFixed(2)).join(' | ');
    o.card2 = SS.card(D2).map(x => x.name + ' ' + DR.CARS[x.carId].name + ' ' + G.estimate(G.oppInst(x), DR.EIGHTH, 1, cond).et.toFixed(2)).join(' | ');
    o.mine = G.estimate(G.car(), DR.EIGHTH, 1, cond).et.toFixed(2);
    // street night 1: win, lose, win (one loss is fine)
    const pts0 = JSON.stringify(G.careerState().pts || {});
    o.enter1 = DR.Ladder.enter(D1) || 'ok';
    let out; [true, false, true].forEach(w => { const r = DR.Ladder.run(); if (r) out = DR.Ladder.after(DR.Ladder.cfg(D1, r), { win: w, et: 8.6 }); });
    o.end1 = out.news.join(' ') + ' || money ' + JSON.stringify(out.money) + ' || unl ' + out.unlocks.join(' / ');
    o.paid1 = G.careerState().lastRun.earned; o.pts = JSON.stringify(G.careerState().pts || {}) === pts0;
    o.won1 = SS.won('SS.D1'); o.after1 = ['intake', 'nitrous', 'clutch'].map(c => c + ':' + G.partUnlocked(c, 1)).join(' ');
    o.lock2 = G.eventLock(D2) || 'open'; o.ttStill = G.eventLock(DR.STAGES[0].events[0]);
    // street night 2: lose two (the night's over), then run it again
    o.enter2 = DR.Ladder.enter(D2) || 'ok';
    [false, false].forEach(w => { const r = DR.Ladder.run(); if (r) out = DR.Ladder.after(DR.Ladder.cfg(D2, r), { win: w, et: 8.6 }); });
    o.lost2 = out.news.join(' ') + ' | rerunOk ' + G.rerunOk(D2) + ' | lock ' + (G.eventLock(D2) || 'open');
    o.enter2b = DR.Ladder.enter(D2) || 'ok';
    [true, true, true, true].forEach(w => { const r = DR.Ladder.run(); if (r) out = DR.Ladder.after(DR.Ladder.cfg(D2, r), { win: w, et: 8.6 }); });
    o.end2 = out.news.join(' ') + ' || unl ' + out.unlocks.join(' / ');
    o.dragDone = SS.dragDone(); o.tt2 = G.eventLock(DR.STAGES[0].events[0]) || 'open'; o.club2 = G.cupLock(DR.CSTAGES[0].events[0]);
    o.queue2 = G.state.phone.queue.map(m => m.key).join(',');
    o.money2 = o.paid1 + G.careerState().lastRun.earned;
    // the sprints: Danny drives (hired)
    const d = T.state().drivers[0], inst = G.car(), club = T.classById('club');
    o.danny = d.name + ' ' + d.brk + '/' + d.cor + '/' + d.con + ' lic ' + DR.CL.lic(d) + ' wage ' + T.wageFor(d, club, 'airfield', C1);
    const fp = T.fieldPace(club, inst, 'airfield', SS.field(C1), C1);
    o.pace1 = 'field ' + fp.all.map(t => t.toFixed(1)).join(' ') + ' | your ideal ' + T.idealLap(inst, 'airfield').toFixed(1) + ' | slot P' + T.hcapSlot(inst, 'airfield', fp);
    const fp2 = T.fieldPace(club, inst, 'downtown', SS.field(C2), C2);
    o.pace2 = 'field ' + fp2.all.map(t => t.toFixed(1)).join(' ') + ' | your ideal ' + T.idealLap(inst, 'downtown').toFixed(1);
    o.lockC2 = G.cupLock(C2);
    const m1 = G.state.money, r1 = T.enter('club', inst.uid, d.id, 'airfield', { ev: C1 });
    if (!r1.race) { o.c1 = 'ENTER ' + r1.msg; return o; }
    o.c1race = r1.race.laps + ' laps, hcap ' + !!r1.race.hcap + ', ' + r1.race.field.length + ' cars, cost ' + (m1 - G.state.money) + ', grid ' + r1.race.field.slice().sort((a, b) => a.grid - b.grid).map(e => (e.you ? '*' : '') + e.name.split(' ')[0]).join(' ');
    o.lockLive = G.cupLock(C1);
    r1.race.anc = { c: r1.race.end + 1, t: Date.now() }; o.c1tick = T.tick().map(m => m.text + ' [P' + m.pos + ' $' + m.prize + ']').join(' || ');
    o.lockAfter = G.cupLock(C1) || 'open';
    // a win either way (the result's own rules are the team's)
    if (!SS.won('SS.C1')) { const f = G.cupFinish('SS.C1', 1, null); o.c1forced = JSON.stringify(f); }
    o.tiresNow = G.partUnlocked('rtires', 1) + ' ' + G.partUnlocked('springs', 1);
    const f2 = G.cupFinish('SS.C2', 3, null); o.c2p3 = JSON.stringify(f2);
    const f3 = G.cupFinish('SS.C2', 1, null); o.c2p1 = JSON.stringify(f3);
    o.circDone = SS.circDone(); o.done = SS.done(); o.club3 = G.cupLock(DR.CSTAGES[0].events[0]) || 'open';
    o.allParts = ['intake', 'nitrous', 'clutch', 'rtires', 'springs', 'weight'].map(c => c + ':' + G.partUnlocked(c, 1)).join(' ');
    o.queue3 = G.state.phone.queue.map(m => m.key).join(',');
    o.cwon = JSON.stringify(G.careerState().won); o.clwon = JSON.stringify(DR.CL.state().won);
    return o;
  });
  console.log('NEW', JSON.stringify(ng, null, 1));
  if (!ng.active || ng.count !== 0) bad.push('begin');
  if (!/ssstart/.test(ng.queue) || /intro/.test(ng.queue)) bad.push('phone intro ' + ng.queue);
  if (!/D1=open/.test(ng.locks) || !/D2=Win Street night 1 first/.test(ng.locks) || !/C1=open/.test(ng.locks) || !/C2=Win Night sprint 1 first/.test(ng.locks)) bad.push('locks ' + ng.locks);
  if (!/street nights first/.test(ng.tt) || !/street nights first/.test(ng.boss) || !/night sprints first/.test(ng.club) || !/night sprints first/.test(ng.champ)) bad.push('career locks');
  if (/street/.test(ng.cking || '') || /street/.test(ng.c2 || '')) bad.push('kings/class 2 lock text');
  if (/true\//.test(ng.parts) || /\/false/.test(ng.parts) || !/The street: Street night 1/.test(ng.parts)) bad.push('parts ' + ng.parts);
  if (ng.cardsD1 !== 'pit,list' || ng.cardsC1 !== 'team,hcap') bad.push('new game cards ' + ng.cardsD1 + ' | ' + ng.cardsC1);
  if (ng.cardsBk !== 'dialin|-' || ng.cardsNos !== '-|dnos|-' || !/team,license,hcap,cnos/.test(ng.cardsUnl)) bad.push('cards ' + ng.cardsBk + ' ' + ng.cardsNos + ' ' + ng.cardsUnl);
  if (ng.enter1 !== 'ok' || ng.paid1 !== 100 || !ng.won1 || !ng.pts) bad.push('night 1 ' + JSON.stringify([ng.enter1, ng.paid1, ng.won1, ng.pts]));
  if (!/intake:true nitrous:false clutch:false/.test(ng.after1)) bad.push('after night 1 ' + ng.after1);
  if (ng.lock2 !== 'open' || !/street nights first/.test(ng.ttStill)) bad.push('after night 1 locks');
  if (!/rerunOk true/.test(ng.lost2) || ng.enter2b !== 'ok') bad.push('night 2 rerun ' + ng.lost2);
  if (!ng.dragDone || ng.tt2 !== 'open' || !/night sprints first/.test(ng.club2) || !/ssdrag/.test(ng.queue2) || !/STRIP IS OPEN/.test(ng.end2)) bad.push('night 2 ' + JSON.stringify([ng.dragDone, ng.tt2, ng.club2, ng.queue2]));
  if (ng.money2 !== 300) bad.push('street nights money ' + ng.money2);
  if (!/2 laps, hcap true, 6 cars/.test(ng.c1race || '')) bad.push('sprint race ' + ng.c1race);
  if (ng.lockLive !== 'Your team is racing it now') bad.push('live lock ' + ng.lockLive);
  if (ng.tiresNow !== 'true false') bad.push('tires after sprint 1 ' + ng.tiresNow);
  if (!/"cash":30/.test(ng.c2p3) || !/needed the win/.test(ng.c2p3) || !/"cash":80/.test(ng.c2p1) || !/CIRCUIT IS OPEN/.test(ng.c2p1)) bad.push('sprint 2 ' + ng.c2p3 + ' ' + ng.c2p1);
  if (!ng.circDone || !ng.done || ng.club3 !== 'open' || /false/.test(ng.allParts) || !/sscirc/.test(ng.queue3)) bad.push('done ' + JSON.stringify([ng.circDone, ng.club3, ng.allParts, ng.queue3]));
  // the card: slower than your car, slowest first
  const ets1 = ng.card1.split(' | ').map(x => +x.split(' ').pop()), ets2 = ng.card2.split(' | ').map(x => +x.split(' ').pop());
  if (ets1.some(e => e < +ng.mine + 0.12) || ets1.some((e, i) => i && e > ets1[i - 1]) || ets2.some((e, i) => i && e > ets2[i - 1])) bad.push('cards ' + ng.card1 + ' || ' + ng.card2 + ' mine ' + ng.mine);
  if (/SS\./.test(ng.cwon) || /SS\./.test(ng.clwon)) bad.push('street ids in the careers\' won lists');
  // ---- This Week with the calendar on (a new game)
  const wk = await p.evaluate(() => {
    const G = DR.Game, SS = DR.StreetStart, o = {};
    localStorage.clear(); G.state = G.defaults(); G.newGame('hachi'); SS.begin(); DR.SCHED_OFF = false; G.state.tips = { done: true }; G.syncUnlocks();
    const now = G.now(), d0 = DR.Cal.dayStart(now), items = [];
    for (let k = 0; k < 8; k++) G.dayAgenda(d0 + 24 * k).forEach(x => { if (x.career) items.push(DR.Cal.fmt(x.t) + ' ' + x.label); });
    o.items = items.join(' | ');
    // Friday night: street night 1, entered on the clock
    const D1 = SS.ev('SS.D1'), w = G.slotWindow('fri'); G.advanceTo(w.start + 0.5);
    o.lock = G.eventLock(D1) || 'open'; o.enter = DR.Ladder.enter(D1) || 'ok';
    const run = DR.Ladder.run(); o.call = DR.Ladder.nextCall(D1, run); o.at = DR.Cal.fmt(G.now());
    DR.SCHED_OFF = true;
    return o;
  });
  console.log('WEEK', JSON.stringify(wk, null, 1));
  if (!/The street: Street night 1/.test(wk.items) || !/The street: Night sprint 1/.test(wk.items) || /Night sprint 2|Street night 2/.test(wk.items)) bad.push('this week ' + wk.items);
  if (wk.lock !== 'open' || wk.enter !== 'ok' || !wk.call) bad.push('friday entry ' + JSON.stringify(wk));
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
