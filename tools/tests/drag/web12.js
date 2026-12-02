// build 3: contracts on ladder events, associates, decals and contingency, track awards
const { chromium } = require('playwright');
const SH = '/tmp/claude-0/-home-user-Drag-racer/240f0e68-130e-5e94-b06a-b0c900779aba/scratchpad/shots/';
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const G = DR.Game, L = DR.Ladder, SP = DR.Sponsor; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tips = { done: true };
    DR.SCHED_OFF = true; G.state.money = 100000;
    const c = G.careerState(), inst = G.car(), o = {};
    o.offers = G.sponsorOffers(0).map(x => x.name + ': ' + SP.contractText(x.contract, x.prod));
    G.signSponsor(0, G.sponsorOffers(0)[0]);
    o.assocOffers = SP.assocOffers().map(id => DR.sponsorById(id).name);
    o.sa = [SP.signAssoc(SP.assocOffers()[0]), SP.signAssoc(SP.assocOffers()[0]), SP.signAssoc('slick')];
    inst.parts.rtires = 'dr_245'; inst.parts.intake = 'i1';
    o.decal = [SP.postDecal('torque'), SP.postDecal('grip'), SP.postDecal('parts'), SP.postDecal('junk')];
    o.disc0 = G.partDiscount('rtires');
    o.day = SP.dayPay();
    function play(ev, winRounds, sixty, margin) {
      L.enter(ev); let run = L.runFor(ev), out, n = 0;
      while (run && n++ < 20) {
        const cfg = L.cfg(ev, run); let win = true;
        if (run.phase === 'elim' && run.rounds >= winRounds) win = false;
        if (run.phase === 'card' && run.i >= winRounds) win = false;
        out = L.after(cfg, { win, red: false, et: 13.5, pass: { et: 13.5, sixty: sixty || 1.9, spin: 0, shake: 0, heat: 0, red: false, margin: win ? 0.1 : (margin != null ? margin : 0.2) } });
        if (out.done) break; run = L.runFor(ev);
      }
      return out;
    }
    const ev = DR.STAGES[0].events;
    const a = play(ev[0], 9, 1.2);           // Heads-Up win, a quick 60 ft
    o.hu1 = { money: a.money, line: a.news.concat(a.notes.map(x => x[1])) };
    const b2 = play(ev[1], 3);               // Bracket: runner-up
    o.bkRU = b2.money;
    const b3 = play(ev[1], 0, 2.5, 0.01);     // Bracket: out in round 1 by 0.01 -> hard luck
    o.bkR1 = b3.money;
    G.careerState().won[ev[4].id] = true;     // pretend: section 2 open? (the HU of section 2)
    o.prog = G.contractProgress(0).lines;
    o.paid = c.sponsor[0].paid;
    o.dw = c.dwins; o.assocWins = c.assoc.map(x => x.wins);
    // a looks contract (class 2): a car show counts
    c.stage = 1; G.signSponsor(1, G.sponsorOffers(1)[1]);
    o.looks = SP.contractText(c.sponsor[1].contract, c.sponsor[1].prod); o.show = G.showCounted(); o.prog1 = G.contractProgress(1).lines;
    // an old-style contract still reads as before
    c.sponsor[2] = { id: 'boost', sign: 1, perWin: 1, bonus: 1, contract: { spon: 2 }, spon: 1, street: 0, paid: false };
    o.old = G.contractProgress(2).lines;
    // tiers: 5 wins with drag tires -> silver
    c.dwins.torque = 5; o.disc5 = G.partDiscount('rtires');
    // associate promotion -> a primary offer next class
    c.assoc[0].wins[1] = 3; c.assocOffer[2] = c.assoc[0].id;
    o.offers3 = G.sponsorOffers(2).map(x => x.name + (x.assoc ? ' (assoc) ' + x.sign : ' ' + x.sign));
    c.stage = 0; G.save();
    return o;
  });
  console.log(JSON.stringify(r, null, 1));
  await p.evaluate(() => { DR.UI.careerSub = 'spons'; DR.UI.show(DR.UI.RaceMenu, 'career'); }); await p.waitForTimeout(800);
  await p.screenshot({ path: SH + 'b3_tab.png' });
  const tab = await p.evaluate(() => { const s = document.querySelector('.sponsors'); return s ? s.innerText.replace(/\n+/g, ' | ').slice(0, 1600) : 'NO TAB'; });
  console.log('TAB', tab);
  await p.evaluate(() => DR.UI.sponsorPicker(3)); await p.waitForTimeout(400);
  await p.screenshot({ path: SH + 'b3_picker.png' });
  console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close();
})();
