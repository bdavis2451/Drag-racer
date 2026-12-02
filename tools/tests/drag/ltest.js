const DR = require('./lboot.js')(process.argv[2]); const G = DR.Game;
let fails = 0; function ok(c, m) { if (!c) { fails++; console.log('FAIL', m); } }
// structure
DR.STAGES.forEach((st, si) => {
  ok(st.events.length === 20, 'class ' + si + ' has 20 events');
  st.events.forEach(ev => { if (ev.fmt === 'elim') ok(DR.eventField(ev).length === 15, ev.id + ' field 15 (' + DR.eventField(ev).length + ')'); else ok(DR.eventCard(ev).length === DR.CARD_N[ev.sec], ev.id + ' card size'); });
  ok(st.ladder.length === 5 && st.ladder.every(e => e.opps[0] && e.opps[0].carId), 'class ' + si + ' king ladder');
  ok(st.all.indexOf(st.boss) >= 0, 'boss in all');
  const r = st.events.filter(e => e.cls); ok(r.length <= 2, 'restricted count');
  r.forEach(e => console.log('  restricted', e.id, e.cls, DR.eventField(e).map(o => o.name + '(' + o.reg.join('.') + ':' + o.sec + ')').slice(0, 4).join(', ')));
});
// a run: win everything
const c = G.careerState(); G.state.money = 1e6;
function play(ev, winRounds, qualEt) {
  const why = DR.Ladder.enter(ev); ok(!why, 'enter ' + ev.id + ': ' + why);
  let run = DR.Ladder.runFor(ev), out, n = 0, races = 0;
  while (run && n++ < 20) {
    const cfg = DR.Ladder.cfg(ev, run); races++;
    let win = true;
    if (run.phase === 'elim' && run.rounds >= winRounds) win = false;
    if (run.phase === 'card' && run.i >= winRounds) win = false;
    out = DR.Ladder.after(cfg, { win: win, red: false, et: qualEt || 12 });
    if (out.done) break;
    run = DR.Ladder.runFor(ev);
  }
  return { out, races };
}
const st0 = DR.STAGES[0];
const m0 = G.state.money;
let r = play(st0.events[0], 9, 14.0);   // heads-up: 2 quals + 4 rounds
ok(r.races === 6, 'heads-up races 6 (' + r.races + ')');
ok(c.won['0.E0H'], 'won 0.E0H');
console.log('  heads-up win:', r.out.news.join(' | '), r.out.money.map(m => m.join(' ')).join(', '), 'unlocks', r.out.unlocks.join(','));
console.log('  money +', G.state.money - m0, 'points', JSON.stringify(c.pts[0].me));
r = play(st0.events[1], 2); // bracket: lose in semi (2 wins)
ok(!c.won['0.E0B'], 'bracket not won');
console.log('  bracket semi:', r.races, 'races', r.out.news.join(' | '), r.out.money.map(m => m.join(' ')).join(', '));
r = play(st0.events[2], 9);  // no-prep win (no quals)
ok(r.races === 4, 'no-prep races 4 (' + r.races + ')'); ok(c.won['0.E0N'], 'won no-prep');
ok(G.secDone(0, 0) === false, 'section 1 not done at 2/4');
r = play(st0.events[3], DR.CARD_N[0] - 1); // street: lose last one -> still done
ok(c.won['0.E0S'], 'street card done with one loss');
console.log('  street:', r.races, r.out.news.join(' | '), r.out.money.map(m => m.join(' ')).join(', '));
ok(G.secDone(0, 0), 'section 1 done'); ok(G.secOpen(0, 1), 'section 2 open'); ok(G.curSec(0) === 1, 'cur sec 1');
// weekly lock off (SCHED_OFF): can re-enter
ok(!G.eventLock(st0.events[0]), 'won event re-enterable');
// section 3 locked
ok(/Finish/.test(G.eventLock(st0.events[8])), 'section 3 locked: ' + G.eventLock(st0.events[8]));
// standings
const S = DR.Ladder.standings(0); console.log('  standings top5:', S.slice(0, 5).map(x => x.name + ' ' + x.pts).join(', '));
// unlocks given count
console.log('  packs', JSON.stringify(c.packs[0]), 'perf', JSON.stringify(c.perf));
// king locks
ok(/sections/.test(G.eventLock(st0.boss)), 'boss locked by sections: ' + G.eventLock(st0.boss));
ok(/sections/.test(G.calloutLock(st0.ladder[0])), 'rung locked');
// finish all sections quickly
st0.events.forEach(ev => { c.won[ev.id] = true; });
ok(G.curSec(0) === 5, 'all sections');
ok(!G.calloutLock(st0.ladder[0]), 'rung 5 open: ' + G.calloutLock(st0.ladder[0]));
console.log('  boss lock now:', G.eventLock(st0.boss));
console.log(fails ? fails + ' FAILED' : 'all ok');
