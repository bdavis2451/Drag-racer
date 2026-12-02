const DR = require('./lboot.js')(process.argv[2]); const G = DR.Game;
let fails = 0; function ok(c, m) { if (!c) { fails++; console.log('FAIL', m); } }
// structure (career rework Build 3: class 1 three sections of Test & Tune,
// Grudge Night, Shootout, Street; class 2 Shootout/Grudge, Bracket, No-Prep,
// Street with 8-car eliminations; classes 3-6 as before)
DR.STAGES.forEach((st, si) => {
  ok(st.events.length === DR.secCount(si) * 4, 'class ' + si + ' has ' + DR.secCount(si) * 4 + ' events (' + st.events.length + ')');
  ok(st.packs.length === DR.secCount(si), 'class ' + si + ' packs');
  st.events.forEach(ev => {
    ok(JSON.stringify(DR.layoutFor(si, ev.sec)) === JSON.stringify(st.events.filter(e => e.sec === ev.sec).map(e => e.type)), ev.id + ' layout');
    if (ev.fmt === 'elim' && !ev.cls) ok(DR.eventField(ev).length === ev.size - 1, ev.id + ' field ' + (ev.size - 1) + ' (' + DR.eventField(ev).length + ')');
    else if (ev.fmt === 'card') ok(DR.eventCard(ev).length === DR.CARD_N[ev.lvl], ev.id + ' card size');
    else if ((ev.fmt === 'tt' || ev.fmt === 'shoot') && !ev.cls) ok(DR.eventField(ev).length === 15, ev.id + ' pool 15');
    if (si === 1 && ev.fmt === 'elim') ok(ev.size === 8 && ev.quals === (ev.type === 'noprep' ? 0 : 1), ev.id + ' 8 cars, one time trial');
    if (si >= 2 && ev.fmt === 'elim') ok(ev.size === 16 && ev.quals === (ev.type === 'noprep' ? 0 : 2), ev.id + ' 16 cars');
  });
  ok(st.ladder.length === 5 && st.ladder.every(e => e.opps[0] && e.opps[0].carId), 'class ' + si + ' king ladder');
  ok(st.all.indexOf(st.boss) >= 0, 'boss in all');
  const r = st.events.filter(e => e.cls); ok(r.length <= 2, 'restricted count');
  r.forEach(e => console.log('  restricted', e.id, e.type, e.cls, DR.eventField(e).map(o => o.name + '(' + o.reg.join('.') + ':' + o.sec + ')').slice(0, 4).join(', ')));
});
ok(DR.STAGES[0].events.filter(e => e.type === 'testtune').every(e => DR.Ladder.ttTarget(e) > 10 && DR.Ladder.ttTarget(e) < 25), 'tt targets');
// a run: play an event to the end
const c = G.careerState(); G.state.money = 1e6;
function play(ev, winRounds, qualEt) {
  const why = DR.Ladder.enter(ev); ok(!why, 'enter ' + ev.id + ': ' + why);
  let run = DR.Ladder.runFor(ev), out, n = 0, races = 0;
  while (run && n++ < 20) {
    const cfg = DR.Ladder.cfg(ev, run); races++;
    let win = true;
    if (run.phase === 'elim' && run.rounds >= winRounds) win = false;
    if (run.phase === 'card' && run.i >= winRounds) win = false;
    if (run.phase === 'bo3' && run.log.length >= winRounds) win = false;
    let et = qualEt || 12;
    if (ev.fmt === 'tt') et = run.q + 1 >= winRounds ? run.target - 0.05 : run.target + 0.3;
    out = DR.Ladder.after(cfg, { win: win, red: false, et: et });
    if (out.done) break;
    run = DR.Ladder.runFor(ev);
  }
  return { out, races };
}
// ---- class 3 (unchanged): Heads-Up, Bracket, No-Prep, Street
c.stage = 2;
const st2 = DR.STAGES[2];
let m0 = G.state.money;
let r = play(st2.events[0], 9, 12.0);   // heads-up: 2 quals + 4 rounds
ok(r.races === 6, 'heads-up races 6 (' + r.races + ')');
ok(c.won['2.E0H'], 'won 2.E0H');
console.log('  heads-up win:', r.out.news.join(' | '), r.out.money.map(m => m.join(' ')).join(', '), 'unlocks', r.out.unlocks.join(','));
console.log('  money +', G.state.money - m0, 'points', JSON.stringify(c.pts[2].me));
r = play(st2.events[1], 2); // bracket: lose in the semi (2 wins)
ok(!c.won['2.E0B'], 'bracket not won');
ok(r.out.money.some(m => /Semifinal/.test(m[0])), 'bracket semi paid');
console.log('  bracket semi:', r.races, 'races', r.out.news.join(' | '), r.out.money.map(m => m.join(' ')).join(', '));
r = play(st2.events[2], 9);  // no-prep win (no quals)
ok(r.races === 4, 'no-prep races 4 (' + r.races + ')'); ok(c.won['2.E0N'], 'won no-prep');
ok(G.secDone(2, 0) === false, 'section 1 not done at 2/4');
r = play(st2.events[3], DR.CARD_N[0] - 1); // street: lose the last one -> still done
ok(c.won['2.E0S'], 'street card done with one loss');
ok(G.secDone(2, 0), 'class 3 section 1 done'); ok(G.curSec(2) === 1, 'class 3 cur sec 1');
// ---- class 1: Test & Tune, Grudge Night, Shootout, Street
const st0 = DR.STAGES[0];
r = play(st0.events[0], 2);  // test & tune: beaten on the second pass
ok(r.races === 2 && c.won['0.E0T'], 'tt beaten on pass 2 (' + r.races + ')');
console.log('  test & tune:', r.out.news.join(' | '), r.out.money.map(m => m.join(' ')).join(', '));
r = play(st0.events[0], 9);  // three passes, never under the target
ok(r.races === 3 && /target/.test(r.out.news.join(' ')), 'tt three passes, not beaten');
r = play(st0.events[1], DR.CARD_N[0] - 1);  // grudge: lose the last
ok(c.won['0.E0G'], 'grudge done with one loss');
console.log('  grudge:', r.races, r.out.news.join(' | '));
ok(G.secDone(0, 0) === false, 'class 1 section 1 not done at 2/4');
r = play(st0.events[2], 1, 16.5);  // shootout: time trial, win 1, lose 2 -> lost
ok(!c.won['0.E0O'] && r.races === 4, 'shootout lost 1-2 (' + r.races + ' races)');
ok(G.rerunOk(st0.events[2]), 'a lost shootout can be run again');
const ptsBefore = c.pts[0].me;
r = play(st0.events[2], 9, 16.5);  // the rerun: 2-0
ok(c.won['0.E0O'] && r.races === 3, 'shootout won 2-0 (' + r.races + ')');
ok(c.pts[0].me - ptsBefore === DR.PTS.round * 2 + DR.PTS.win, 'a rerun: no points for racing again (' + (c.pts[0].me - ptsBefore) + ')');
console.log('  shootout:', r.out.news.join(' | '), r.out.money.map(m => m.join(' ')).join(', '));
ok(!G.rerunOk(st0.events[2]), 'won: no rerun');
ok(G.secDone(0, 0), 'class 1 section 1 done'); ok(G.curSec(0) === 1, 'class 1 cur sec 1');
ok(/Finish/.test(G.eventLock(st0.events[8])), 'section 3 locked: ' + G.eventLock(st0.events[8]));
// ---- class 2: an 8-car bracket (one time trial, 3 rounds) and no-prep
const st1 = DR.STAGES[1];
r = play(st1.events[1], 9);
ok(c.won['1.E0B'] && r.races === 4, 'class 2 bracket: a time trial and 3 rounds (' + r.races + ')');
console.log('  class 2 bracket:', r.out.news.join(' | '), r.out.money.map(m => m.join(' ')).join(', '));
r = play(st1.events[2], 1);
ok(r.races === 2 && r.out.money.some(m => /Semifinal/.test(m[0])), 'class 2 no-prep out in the semi, paid (' + r.races + ')');
r = play(st1.events[0], 9, 14.0);
ok(c.won['1.E0O'], 'class 2 shootout');
// standings
const S = DR.Ladder.standings(0); console.log('  standings top5:', S.slice(0, 5).map(x => x.name + ' ' + x.pts).join(', '));
console.log('  packs', JSON.stringify(c.packs[0]), 'perf', JSON.stringify(c.perf));
// king locks
ok(/three sections/.test(G.eventLock(st0.boss)), 'boss locked by sections: ' + G.eventLock(st0.boss));
ok(/three sections/.test(G.calloutLock(st0.ladder[0])), 'rung locked');
st0.events.forEach(ev => { c.won[ev.id] = true; });
ok(G.curSec(0) === 3, 'all three sections');
ok(!G.calloutLock(st0.ladder[0]), 'rung 5 open: ' + G.calloutLock(st0.ladder[0]));
ok(/five sections/.test(G.eventLock(st2.boss)), 'class 3 boss: five sections');
console.log('  boss lock now:', G.eventLock(st0.boss));
console.log(fails ? fails + ' FAILED' : 'all ok');
if (fails) process.exitCode = 1;
