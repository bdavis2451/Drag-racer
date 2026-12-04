// The refinement pass (Dec 3): how many words each main screen shows a player at phone size (844x390), a
// new game and a mid-game save, with a screenshot of each. Prints a table: screen, words, visible words
// (on the first screen, before scrolling), buttons. SH: where the screenshots go.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
const SH = process.env.SH || require('path').resolve(__dirname, '../shots') + '/audit_';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const rows = [];
  async function measure(name) {
    await p.waitForTimeout(700);
    const m = await p.evaluate(() => {
      const root = document.querySelector('.modal .panel') || document.querySelector('.screen') || document.body;
      const all = (root.innerText || '').split(/\s+/).filter(Boolean).length;
      // words on screen now (elements inside the viewport)
      let vis = 0; const W = innerWidth, H = innerHeight;
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let n; while ((n = walk.nextNode())) { const r = n.parentElement && n.parentElement.getBoundingClientRect(); if (r && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W && getComputedStyle(n.parentElement).visibility !== 'hidden') vis += n.textContent.split(/\s+/).filter(Boolean).length; }
      const btns = root.querySelectorAll('button').length;
      return { all, vis, btns };
    });
    rows.push([name, m.all, m.vis, m.btns]);
    await p.screenshot({ path: SH + name.replace(/[^a-z0-9]+/gi, '_') + '.png' });
  }
  // ---- a new game (the street start)
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('hachi'); if (DR.StreetStart) DR.StreetStart.begin(); G.state.tips = { done: true }; G.state.tutorial = 'done'; G.save(); document.querySelectorAll('.phonenote').forEach(x => x.remove()); DR.UI.show(DR.UI.Garage); });
  await measure('new garage');
  const go = async (name, fn, arg) => { await p.evaluate(([fn, arg]) => { document.querySelectorAll('.phonenote, .modal').forEach(x => x.remove()); DR.UI.show(DR.UI[fn], arg); }, [fn, arg]); await measure(name); };
  await go('new this week', 'RaceMenu', 'week');
  await p.evaluate(() => { DR.UI.careerSub = 'street'; }); await go('new career street', 'RaceMenu', 'career');
  await go('new street map', 'RaceMenu', 'map');
  await go('new practice', 'RaceMenu', 'practice');
  await go('new events', 'RaceMenu', 'events');
  await go('new promoter', 'RaceMenu', 'promoter');
  await go('new parts', 'Parts');
  await go('new home', 'Home');
  // ---- mid-game: class 2 open, the circuit open, money
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('mira'); G.state.tips = { done: true }; G.state.tutorial = 'done'; G.state.money = 25000; const c = G.careerState(); c.stage = 1; DR.STAGES[0].events.forEach(e => { c.won[e.id] = true; }); c.won[DR.STAGES[0].boss.id] = true; G.syncUnlocks(); G.save(); });
  await go('mid garage', 'Garage');
  await go('mid this week', 'RaceMenu', 'week');
  await p.evaluate(() => { DR.UI.careerSub = 'days'; }); await go('mid career strip', 'RaceMenu', 'career');
  await p.evaluate(() => { const ns = document.querySelectorAll('.lcard.ev'); if (ns[1]) ns[1].click(); }); await measure('mid strip event card');
  await p.evaluate(() => { DR.UI.careerSub = 'king'; }); await go('mid career king', 'RaceMenu', 'career');
  await p.evaluate(() => { DR.UI.careerSub = 'stand'; }); await go('mid standings', 'RaceMenu', 'career');
  await p.evaluate(() => { DR.UI.careerSub = 'spons'; }); await go('mid sponsors', 'RaceMenu', 'career');
  await p.evaluate(() => { DR.UI.careerSub = 'circuit'; }); await go('mid career circuit', 'RaceMenu', 'career');
  await p.evaluate(() => { DR.UI.careerSub = 'kings'; }); await go('mid kings', 'RaceMenu', 'career');
  await go('mid events', 'RaceMenu', 'events');
  await go('mid team', 'TeamScreen');
  await go('mid build sheet', 'BuildSheet');
  // a race day: the pit, the race day card
  await p.evaluate(() => { DR.SCHED_OFF = true; const ev = DR.STAGES[1].events[1]; DR.Ladder.enter(ev); DR.UI.show(DR.UI.Pit, ev); });
  await measure('mid pit');
  await p.evaluate(() => { const ev = DR.STAGES[1].events[1]; DR.Ladder.go(ev); });
  await measure('mid race day card');
  await p.evaluate(() => { document.querySelectorAll('.modal').forEach(x => x.remove()); DR.Ladder.withdraw(DR.STAGES[1].events[1]); DR.UI.circuitEntry && DR.UI.circuitEntry(DR.CSTAGES[0].events[1]); });
  await p.waitForTimeout(1200); await measure('mid circuit entry');
  console.log('screen | words | on screen | buttons');
  rows.forEach(r => console.log(r.join(' | ')));
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
