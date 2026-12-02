// old save migration, the week agenda, the calendar, King nights
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 860, height: 420 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8131) + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  // an old save: class 1 done (King beaten), class 2 with 7 old race days won, ladder pos 2
  const mig = await p.evaluate(() => {
    const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('hachi'); G.state.tips = { done: true };
    const c = G.careerState(); c.stage = 1; c.won = { '0.boss': true }; for (let i = 0; i < 10; i++) c.won['0.' + i] = true; for (let i = 0; i < 7; i++) c.won['1.' + i] = true;
    c.ladder = { 0: 5, 1: 2 }; delete c.ladderV; c.packs = undefined; c.rep = { 0: 99 }; c.drep = { bracket: 50 };
    G.syncUnlocks();
    return { v: c.ladderV, c1won: DR.STAGES[0].events.filter(e => c.won[e.id]).length, c2won: DR.STAGES[1].events.filter(e => c.won[e.id]).map(e => e.id), cur: G.curSec(1), packs: JSON.stringify(c.packs), perf: JSON.stringify(c.perf), cars: Object.keys(c.cars).join(','), line: G.ladderLine(1) };
  });
  console.log('MIGRATION', JSON.stringify(mig));
  // the week, the calendar
  await p.evaluate(() => { DR.UI.show(DR.UI.RaceMenu, 'week'); });
  await p.waitForTimeout(800); await p.screenshot({ path: '../shots/week.png' });
  const ag = await p.evaluate(() => { const G = DR.Game, d0 = DR.Cal.dayStart(G.now()), out = []; for (let k = 0; k < 14; k++) G.dayAgenda(d0 + k * 24).forEach(e => { if (e.career) out.push(DR.Cal.fmt(e.t) + ' ' + e.label + ' [' + e.sub + ']'); }); return out; });
  console.log('AGENDA\n ' + ag.join('\n '));
  await p.evaluate(() => { DR.UI.show(DR.UI.Calendar); });
  await p.waitForTimeout(800); await p.screenshot({ path: '../shots/calendar.png' });
  // King nights: finish class 2's sections, go to a King night, race rung #3 (pos 2)
  const kn = await p.evaluate(() => {
    const G = DR.Game, c = G.careerState(); DR.STAGES[1].events.forEach(e => c.won[e.id] = true);
    const w = G.slotWindow('king'); G.advanceTo(w.start + 0.1);
    const rung = DR.STAGES[1].ladder[2];
    const before = G.calloutLock(rung);
    G.kingNightLost(1);
    const after = G.calloutLock(rung);
    return { now: DR.Cal.fmt(G.now()), before, after, boss: G.eventLock(DR.STAGES[1].boss) };
  });
  console.log('KING', JSON.stringify(kn));
  await p.evaluate(() => { DR.UI.careerSub = 'king'; DR.UI.show(DR.UI.RaceMenu, 'career'); });
  await p.waitForTimeout(800); await p.screenshot({ path: '../shots/king2.png' });
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
