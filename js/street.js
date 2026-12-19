// ===========================================================================
// THE STREET (the refinement pass, Round 2, Dec 3): the Race menu's Street
// tab. The street start while it lasts; Midnight Madness (Wednesday's
// betting at the strip, once called "Grudge Night", the same name as the
// career's Grudge Night events); the four spots as cards (the city map is
// gone: each card shows its corner of it) and a spot's page: tonight's
// three challengers, Easy, Even and Tough, measured in the night's real
// conditions, paying 0.5x, 1x and 2x the bet; the wanderers at their spots;
// the rumors.
// The old way picked the regulars whose estimate (without the night's
// conditions, the street's grip read as absolute) was nearest yours: the
// powerful ones came out slow on paper and ran 0.3-0.5 s quicker for real.
// Now the estimate is in the night's conditions, as the race runs it.
// ===========================================================================
(function () {
  var DR = globalThis.DR, G = DR.Game, UI = DR.UI, h = UI.h, btn = UI.btn, A = DR.Audio;
  var ST = DR.Street = {};
  // the three challengers: how much slower (+) or quicker (-) than your car
  // they run on an eighth (a quarter takes 1.55 times the gap), what a win pays
  ST.TIERS = [
    { id: 'easy', name: 'EASY', mult: 0.5, gap: 0.35, col: '#4cd964' },
    { id: 'even', name: 'EVEN', mult: 1, gap: 0.05, col: '#ffcc00' },
    { id: 'tough', name: 'TOUGH', mult: 2, gap: -0.25, col: '#ff4a3a' }];
  // the spots' bets (the owner, Dec 3)
  ST.BETS = { downtown: [100, 250, 500], highway: [250, 500, 1000], docks: [500, 1000, 2500], runway: [1000, 2500, 5000] };
  ST.NAMES = ['Spike', 'Rico', 'Jade', 'Duke', 'Sasha', 'Moose', 'Ziggy', 'Nova', 'Blaze', 'Cruz', 'Vega', 'Slim', 'Tank', 'Echo', 'Rook', 'Kiki', 'Dutch', 'Lux'];
  (DR.CITY || []).forEach(function (p) { if (ST.BETS[p.id]) p.bets = ST.BETS[p.id]; });
  function rng(seed) { var s = Math.abs(Math.floor(seed)) % 2147483646 + 1; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
  function sig(inst) { return inst.uid + '|' + (inst.engine || '') + '|' + JSON.stringify(inst.parts || {}); }
  // the night: the street's (or Wednesday's) window open now or next
  function nightOf(slot) { var w = G.slotWindow ? G.slotWindow(slot) : null; return w ? w.start : Math.floor(G.now() / 24) * 24; }
  ST.spotOpen = function (p) { return G.careerState().stage >= p.stage; };
  ST.cfgFor = function (p) { return { mode: 'street', dist: p.dist === 'quarter' ? DR.QUARTER : DR.EIGHTH, theme: 'street', grip: p.grip }; };
  ST.mmCfg = function () { return { mode: 'street', grudge: true, dist: DR.EIGHTH, theme: 'strip', grip: 1 }; };

  // tonight's three: estimated in the race's own conditions, a shortlist
  // from the regulars' builds (their quarter scaled by your car's own ratio)
  var cache = {};
  ST.challengers = function (inst, key, cfg) {
    var n0 = nightOf(cfg.grudge ? 'grudge' : 'night'), k = key + '|' + n0 + '|' + sig(inst);
    if (cache[k]) return cache[k];
    var cond = DR.Race.cond(cfg), g = (cfg.grip || 1) / (DR.Race.SURF_BASE[cond.surface] || 1), dist = cfg.dist, q = dist > DR.EIGHTH + 1 ? 1.55 : 1;
    var my = G.estimate(inst, dist, g, cond).et, myQ = G.estimate(inst, DR.QUARTER).et, r = my / Math.max(1, myQ);
    var pool = [];
    DR.ROSTER.forEach(function (cls, ci) { cls.forEach(function (R, rr) { for (var s = 0; s < 5; s++) pool.push({ i: pool.length, o: DR.regOpp(ci, rr, s), q: R.et[s] }); }); });
    var short = {};
    ST.TIERS.forEach(function (t) {
      var target = my + t.gap * q;
      pool.slice().sort(function (a, b) { return Math.abs(a.q * r - target) - Math.abs(b.q * r - target); }).slice(0, 5).forEach(function (x) { short[x.i] = x; });
    });
    var est = Object.keys(short).map(function (i) { var x = short[i]; return { o: x.o, et: G.estimate(G.oppInst(x.o), dist, g, cond).et }; }).filter(function (x) { return x.et < 90; });
    var R = rng(n0 * 7919 + key.length * 104729 + key.charCodeAt(0) * 31), used = [], names = ST.NAMES.slice(), out = [];
    ST.TIERS.forEach(function (t) {
      var target = my + t.gap * q, c = est.filter(function (x) { return used.indexOf(x) < 0; }).sort(function (a, b) { return Math.abs(a.et - target) - Math.abs(b.et - target); });
      if (!c.length) return;
      var near = c.filter(function (x) { return Math.abs(x.et - target) <= Math.abs(c[0].et - target) + 0.08 * q; }).slice(0, 3), pick = near[Math.floor(R() * near.length)] || c[0];
      used.push(pick);
      var o = Object.assign({}, pick.o), ni = Math.floor(R() * names.length);
      o.name = names.splice(ni, 1)[0]; o.color = DR.PAINTS[Math.floor(R() * DR.PAINTS.length)];
      out.push({ tier: t, o: o, et: pick.et });
    });
    return (cache[k] = { list: out, my: my, n0: n0 });
  };
  // each challenger races you once a night
  function done(id, slot) { var s = G.state.stNight, n0 = nightOf(slot || 'night'); return s && s.n0 === n0 && s.done ? s.done[id] : null; }
  ST.raced = function (id, win, slot) {
    var n0 = nightOf(slot || 'night'), s = G.state.stNight;
    if (!s || s.n0 !== n0) s = G.state.stNight = { n0: n0, done: {} };
    s.done[id] = win ? 'W' : 'L'; G.save();
  };
  ST.racedTonight = done;

  // a challenger as a card: the tier, who, the car, what a win pays
  function challengerCard(c, bet, id, slot, go) {
    var oi = G.oppInst(c.o), oS = G.spec(oi), d = done(id, slot), win = Math.round(bet * c.tier.mult / 10) * 10;
    return h('div', { class: 'ecard t-street stchal' + (d ? ' won' : '') },
      h('div', { class: 'ecvwrap' }, UI.lazyPreview('ecv', oi, { aspect: 0.42 }), h('span', { class: 'etype sttier', style: { background: c.tier.col } }, c.tier.name)),
      h('div', { class: 'acc ename' }, c.o.name), h('div', { class: 'dim gsmall' }, DR.CARS[c.o.carId].name + ' • about ' + Math.round((oS.peakHp + oS.nosHp) / 25) * 25 + ' hp'),
      h('div', { class: 'efoot' }, h('span', { class: 'price' }, d ? (d === 'W' ? 'Beaten tonight' : 'Lost tonight') : 'Win ' + DR.money(win)),
        d ? null : btn('Race', function () {
          if (G.state.money < bet) return UI.toast('You can\'t cover a ' + DR.money(bet) + ' bet');
          go(c);
        }, 'small red')));
  }
  function betChips(bets, cur, set) {
    return h('div', { class: 'schips' }, h('span', { class: 'pix small', style: { alignSelf: 'center' } }, 'BET'), bets.map(function (b) {
      return btn(DR.money(b), function () { set(b); UI.refresh(); }, 'chip' + (b === cur ? ' on' : '') + (b > G.state.money ? ' disabled' : ''));
    }));
  }

  // ---------------------------------------------------------------- Midnight Madness
  // Wednesday nights at the strip: street beefs settled on the prepped
  // eighth, no cops, for a stake (the same three as the spots)
  var mmOpen = false, mmStake = null;
  function mmCard(inst) {
    var c = G.careerState(), base = DR.STAGES[Math.min(c.stage, DR.STAGES.length - 1)].base;
    var stakes = [0.1, 0.25, 0.5].map(function (f) { return Math.max(50, Math.round(base * f / 50) * 50); });
    if (stakes.indexOf(mmStake) < 0) mmStake = stakes[0];
    var on = G.slotOpen && G.slotOpen('grudge'), when = G.whenText ? G.whenText('grudge') : '';
    var head = h('div', { class: 'row grudgehead', style: { gap: '8px', alignItems: 'center', flexWrap: 'wrap' } },
      h('div', { class: 'grow' }, h('div', {}, h('span', { class: 'pix small acc' }, 'MIDNIGHT MADNESS '), h('span', { class: 'gsmall' + (on ? ' good' : ' dim') }, on ? 'on now at Pixel Dragway' : 'Wednesdays • ' + when)),
        h('div', { class: 'gsmall dim' }, 'Street beefs settled on the strip, no cops.')),
      btn(mmOpen ? 'Hide' : 'Open', function () { mmOpen = !mmOpen; UI.refresh(); }, 'small'));
    if (!mmOpen) return h('div', { class: 'trkcard grudge' }, head);
    var cfg = ST.mmCfg(), ch = ST.challengers(inst, 'mm', cfg);
    var grid = h('div', { class: 'egrid' }, ch.list.map(function (cc) {
      return challengerCard(cc, mmStake, 'mm:' + cc.tier.id, 'grudge', function (x) {
        DR.Race.raceDay(Object.assign(ST.mmCfg(), { opp: x.o, bet: mmStake, payMult: x.tier.mult, stTier: 'mm:' + x.tier.id, stSlot: 'grudge' }), 'Midnight Madness • ' + DR.money(mmStake));
      });
    }));
    return h('div', { class: 'trkcard grudge' }, head, betChips(stakes, mmStake, function (b) { mmStake = b; }), grid);
  }


  // ---------------------------------------------------------------- crews and bosses (Round 3)
  // Each spot has a crew of three regulars and a boss: fixed builds from
  // the drag class above the spot's (the regulars slower to quicker, the
  // boss near the class's quickest). Call each out once, for the spot's
  // middle bet: the first wins pay a purse, an early part, a purse; beat the
  // three and the boss texts you; the boss pays a bigger early part and a
  // purse (the owner, Dec 3-4: purses half the class base, the boss the base).
  ST.CREWS = {
    downtown: { crew: 'The Lights', col: '#ffcc00', regs: [
      { name: 'Tony "Two-Step" Vasquez', line: 'Light goes green, I\'m gone.' },
      { name: 'Shay Brooks', line: 'Everybody downtown knows this car.' },
      { name: 'Marcus "Ghost" Lin', line: 'You won\'t see me after the first light.' }],
      boss: { name: 'Vince "Redline" Okafor', line: 'Downtown has been mine for years.', call: 'Heard you went through my crew. Downtown, any night you want. Bring something real.' },
      part: [['rtires', /radial/i]], bossPart: [['airfilter'], ['exhaust']] },
    highway: { crew: 'Ramp Runners', col: '#3aa0ff', regs: [
      { name: 'Dee "Overpass" Harmon', line: 'The on-ramp is my launch pad.' },
      { name: 'Rocco Bianchi', line: 'Route 99 pays. Losing doesn\'t.' },
      { name: 'Nina "Nitro" Park', line: 'Blink and you\'ll miss me.' }],
      boss: { name: 'Big Sal Moreno', line: 'Nobody runs 99 without my say-so.', call: 'My crew says you\'re for real. Route 99, the on-ramp, any night. Don\'t keep me waiting.' },
      part: [['headers']], bossPart: [['cams'], ['ecu']] },
    docks: { crew: 'Dock Rats', col: '#4cd964', regs: [
      { name: 'Jules Kane', line: 'Dusty concrete. Hook it if you can.' },
      { name: 'Pete "Wrench" Duarte', line: 'Built it myself, every bolt.' },
      { name: 'Kenji Sato', line: 'The containers don\'t move. Neither do I.' }],
      boss: { name: 'Lena "Harbor Master" Voss', line: 'Ships come and go. I stay.', call: 'You beat my rats. The docks, any night. Hope your car hooks better than theirs did.' },
      part: [['rearsusp']], bossPart: [['converter'], ['clutch']] },
    runway: { crew: 'Airfield Aces', col: '#ff2bd6', regs: [
      { name: 'Ace Callahan', line: 'A full quarter mile. Room to really run.' },
      { name: 'Rhonda Fleet', line: 'Big power wins out here. I brought plenty.' },
      { name: 'Diego "Afterburner" Cruz', line: 'Tower says I\'m cleared for takeoff.' }],
      boss: { name: 'Cole "Captain" Hayes', line: 'This runway\'s been mine since the last plane left.', call: 'The Aces won\'t stop talking about you. The runway, any night. A full quarter, no excuses.' },
      part: [['ic'], ['fuelpump']], bossPart: [['fi']] } };
  // the purses: a regular's, the boss's
  ST.PURSE = { downtown: [300, 600], highway: [900, 1800], docks: [2500, 5000], runway: [6000, 12000] };
  function spotOf(id) { return DR.CITY.filter(function (x) { return x.id === id; })[0]; }
  function crewSt(id) { var s = G.state.crews = G.state.crews || {}; return (s[id] = s[id] || { b: [0, 0, 0, 0], called: 0 }); }
  ST.crewState = crewSt;
  ST.bossOpen = function (id) { var b = crewSt(id).b; return !!(b[0] && b[1] && b[2]); };
  ST.stake = function (p) { return p.bets[1]; };
  // their cars: picked once from the class above's regulars and builds,
  // a different regular each
  var crewCars = {};
  ST.crewOpp = function (p, k) {
    var C = ST.CREWS[p.id]; if (!C) return null;
    if (!crewCars[p.id]) {
      var ci = Math.min(p.stage + 1, DR.ROSTER.length - 1), list = [], used = {};
      DR.ROSTER[ci].forEach(function (R, r) { for (var s = 0; s < 5; s++) list.push({ r: r, s: s, q: R.et[s] }); });
      list.sort(function (a, b) { return b.q - a.q; });   // slowest first
      crewCars[p.id] = [0.3, 0.5, 0.7, 0.97].map(function (at) {
        var i = Math.floor(at * (list.length - 1));
        while (i < list.length - 1 && used[list[i].r]) i++;
        used[list[i].r] = 1;
        return { ci: ci, r: list[i].r, s: list[i].s };
      });
    }
    var x = crewCars[p.id][k], o = Object.assign({}, DR.regOpp(x.ci, x.r, x.s)), who = k === 3 ? C.boss : C.regs[k];
    o.name = who.name; o.color = C.col;
    o.skill = k === 3 ? Math.max(o.skill || 0.5, 0.88) : Math.max(o.skill || 0.5, 0.6 + 0.08 * k);
    return o;
  };
  // an early part: one level above what you've opened in that group (or the
  // one after), a drag part that fits your car, cheapest first; null if
  // there's none to give (then it pays the purse)
  ST.earlyPart = function (cands, inst) {
    var c = G.careerState(); inst = inst || G.car(); if (!inst) return null;
    for (var i = 0; i < cands.length; i++) {
      var cat = cands[i][0], re = cands[i][1];
      if (DR.partApplies && !DR.partApplies(cat, inst)) continue;
      var have = (c.perf && c.perf[DR.groupOf(cat)]) || 1;
      for (var lvl = have + 1; lvl <= 5; lvl++) {
        var opts = DR.partOptions(cat, inst).filter(function (o) { return o.price && (o.lvl || 0) === lvl && DR.partDisc(cat, o.id) !== 'circuit' && (!re || re.test(o.name)) && !G.partUnlocked(cat, lvl, o.id); });
        if (opts.length) { opts.sort(function (a, b) { return a.price - b.price; }); return { cat: cat, id: opts[0].id, lvl: lvl, name: opts[0].name }; }
      }
    }
    return null;
  };
  // opened early: that one part, till you've looked at it in the shop (NEW)
  function early() { var c = G.careerState(); return (c.early = c.early || {}); }
  var pu0 = G.partUnlocked;
  G.partUnlocked = function (cat, lvl, id) { if (id && G.state && early()[cat + ':' + id]) return true; return pu0.apply(this, arguments); };
  function earlyNew(pred) { var e = early(); return Object.keys(e).some(function (k) { return !e[k].seen && pred(k.split(':')[0], e[k]); }); }
  var ghn0 = G.groupHasNew, gseen0 = G.markGroupSeen, gnew0 = G.isNewPart;
  if (ghn0) G.groupHasNew = function (g) { return (G.state && earlyNew(function (cat) { return g.cats.indexOf(cat) >= 0; })) || ghn0.apply(this, arguments); };
  if (gseen0) G.markGroupSeen = function (g) { if (G.state) { var e = early(), any = false; Object.keys(e).forEach(function (k) { if (!e[k].seen && g.cats.indexOf(k.split(':')[0]) >= 0) { e[k].seen = 1; any = true; } }); if (any) G.save(); } return gseen0.apply(this, arguments); };
  if (gnew0) G.isNewPart = function (cat, lvl) { return (G.state && earlyNew(function (c2, x) { return c2 === cat && x.lvl === lvl; })) || gnew0.apply(this, arguments); };
  // the boss's callout comes by text, from the boss
  if (DR.Phone && DR.Phone.FROM && DR.Phone.SCRIPT) Object.keys(ST.CREWS).forEach(function (id) {
    var C = ST.CREWS[id];
    DR.Phone.FROM['boss_' + id] = { name: C.boss.name, col: C.col };
    DR.Phone.SCRIPT['boss_' + id] = ['boss_' + id, function () { return C.boss.call; }, false];
  });
  // a crew race's result (race.js): the first win's purse or early part,
  // the boss's callout once the three are beaten
  ST.crewResult = function (cw, win) {
    var out = { money: [], news: [] }, C = ST.CREWS[cw.spot], s = crewSt(cw.spot), p = spotOf(cw.spot);
    ST.raced('crew:' + cw.spot + ':' + cw.k, win);
    if (C && !s.b[cw.k]) ST.rivalText(cw.k === 3 ? 'boss' : 'crew', cw.spot, cw.k, win);
    if (!C || !win || s.b[cw.k]) return out;
    s.b[cw.k] = 1;
    var boss = cw.k === 3, purse = ST.PURSE[cw.spot][boss ? 1 : 0];
    if (cw.k === 1 || boss) {
      var ep = ST.earlyPart(boss ? C.bossPart : C.part);
      if (ep) {
        early()[ep.cat + ':' + ep.id] = { lvl: ep.lvl, seen: 0 };
        out.news.push('EARLY PART: ' + ep.name + ' (at the shop)');
        if (DR.Phone && DR.Phone.unlocked) DR.Phone.unlocked(['part:' + ep.cat + ':' + ep.id]);
      } else if (!boss) out.money.push([C.regs[1].name.split(' ')[0] + '\'s purse', purse]);
    }
    if (cw.k !== 1) out.money.push([(boss ? C.boss.name : C.regs[cw.k].name).replace(/ ".*"/, '') + '\'s purse', purse]);
    if (boss) out.news.unshift(p.name.toUpperCase() + ' IS YOURS: ' + C.boss.name + ' beaten');
    else if (ST.bossOpen(cw.spot) && !s.called) {
      s.called = 1;
      if (DR.Phone) DR.Phone.send('boss_' + cw.spot);
      out.news.push(C.boss.name + ' wants you. Check your phone.');
    } else out.news.push(C.crew + ': ' + (s.b[0] + s.b[1] + s.b[2]) + ' of 3 beaten');
    G.save();
    return out;
  };

  // ---------------------------------------------------------------- rivals text you (the idea sweep, Dec 3)
  // After a race with a crew member, a boss or a wanderer, a short text from
  // them (UG2's SMS), once a night each, from their own number.
  ST.RV_WON = ['Run it back next week. I\'ll be ready.', 'Lucky light. Won\'t happen twice.', 'Alright, you\'re quick. Don\'t let it go to your head.', 'My car\'s going under the knife. See you soon.', 'Respect. That thing moves.'];
  ST.RV_LOST = ['That all you got?', 'Come back when it\'s built.', 'Thanks for the gas money.', 'Nice try. Better luck next time out.', 'You\'re going to need more than that.'];
  ST.RV_BOSS = { won: '{spot} is yours. For now. Enjoy it.', lost: 'Told you. {spot} is mine. Come back with something real.' };
  function rvKey(kind, a, b) { return kind === 'boss' ? 'boss_' + a : kind === 'crew' ? 'rv_c_' + a + '_' + b : 'rv_w_' + a; }
  // every rival's number is in the phone from the start (an old text keeps
  // its sender after a reload)
  (function () {
    var P = DR.Phone; if (!P || !P.FROM || !P.SCRIPT) return;
    function reg(k, name, col) { P.FROM[k] = P.FROM[k] || { name: name, col: col }; if (!P.SCRIPT[k + '_say']) P.SCRIPT[k + '_say'] = [k, function (t) { return t; }, true]; }
    Object.keys(ST.CREWS).forEach(function (id) { var C = ST.CREWS[id]; C.regs.forEach(function (r, k) { reg(rvKey('crew', id, k), r.name, C.col); }); reg(rvKey('boss', id), C.boss.name, C.col); });
    (DR.WANDERERS || []).forEach(function (w) { reg(rvKey('w', w.id), w.name, (DR.KCOL || {}).wander || '#00e5ff'); });
  })();
  function hash(s) { var x = 0; for (var i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; return Math.abs(x); }
  ST.rivalText = function (kind, a, b, won) {
    var P = DR.Phone, k = rvKey(kind, a, b), n0 = nightOf('night'), s = G.state.rvNight;
    if (!P || !P.SCRIPT || !P.SCRIPT[k + '_say']) return;
    if (!s || s.n0 !== n0) s = G.state.rvNight = { n0: n0, sent: {} };
    if (s.sent[k]) return;
    s.sent[k] = 1;
    var p = kind === 'w' ? null : spotOf(a), text = kind === 'boss' ? ST.RV_BOSS[won ? 'won' : 'lost'].replace('{spot}', p ? p.name : 'The spot') : (won ? ST.RV_WON : ST.RV_LOST)[hash(k + n0) % 5];
    P.send(k + '_say', text);
  };

  // ---------------------------------------------------------------- the wall (the idea sweep, Dec 3)
  // The street's names on one board (Most Wanted's Blacklist): the spot
  // bosses, the wanderers and the Kings, ranked from the bottom (#N) to the
  // top (#1), beaten or not. A wanderer you haven't heard of is "???".
  ST.wall = function () {
    var out = [], x = DR.Extras && DR.Extras.state ? DR.Extras.state() : { wander: {}, hinted: {} };
    Object.keys(ST.CREWS).forEach(function (id) {
      var p = spotOf(id), C = ST.CREWS[id], o = ST.crewOpp(p, 3);
      out.push({ tier: p.stage + 0.8, name: C.boss.name, car: o.carId, where: p.name + ' boss', beat: !!crewSt(id).b[3], known: true });
    });
    (DR.WANDERERS || []).forEach(function (w) {
      var p = spotOf(w.spot);
      out.push({ tier: w.stage + 0.5, name: w.name, car: w.car, where: 'Wanderer • ' + (p ? p.name : w.spot), beat: !!(x.wander && x.wander[w.id]), known: !!(x.hinted && x.hinted[w.id]) || !!(x.wander && x.wander[w.id]) });
    });
    var KT = { bracket: 4.2, street: 5.5, circuit: 5.7, headsup: 6 };
    if (DR.KINGS) Object.keys(DR.KINGS).forEach(function (d) {
      var K = DR.KINGS[d], top = K.ev ? K.ev.opps[K.ev.opps.length - 1] : (DR.CL && DR.CL.KING ? { name: DR.CL.KING.name, carId: DR.CL.KING.car && DR.CL.KING.car.carId } : null);
      out.push({ tier: KT[d] || 5, name: K.name, car: top && top.carId, where: d === 'circuit' ? 'Circuit King' : 'Drag King', beat: !!(G.kingWon && G.kingWon(d)), known: true });
    });
    out.sort(function (a, b) { return b.tier - a.tier; });   // #1 the hardest
    out.forEach(function (r, i) { r.rank = i + 1; });
    return out;
  };
  function wallLine() {
    var w = ST.wall(), beat = w.filter(function (r) { return r.beat; }).length, next = w.slice().reverse().filter(function (r) { return !r.beat; })[0];
    return h('div', { class: 'trkcard wallline', onclick: wallCard },
      h('div', { class: 'row', style: { gap: '8px', alignItems: 'center' } },
        h('span', { class: 'pix small acc' }, 'THE WALL'), h('span', { class: 'gsmall' }, beat + ' of ' + w.length + ' beaten'),
        next ? h('span', { class: 'gsmall dim grow' }, 'Next: #' + next.rank + ' ' + (next.known ? next.name : '???')) : h('span', { class: 'gsmall good grow' }, 'All of them. The city is yours.'),
        btn('See it', function (e) { if (e && e.stopPropagation) e.stopPropagation(); wallCard(); }, 'small')));
  }
  function wallCard() {
    var w = ST.wall(), close = null;
    close = UI.modal([h('div', { class: 'row', style: { justifyContent: 'space-between', alignItems: 'center' } }, h('span', { class: 'pix acc' }, 'THE WALL'), btn('Close', function () { close(); }, 'small')),
      h('div', { class: 'gsmall dim' }, 'The street\'s names, from the bottom up. Beat them all.'),
      h('div', { class: 'col wallist' }, w.slice().reverse().map(function (r) {
        return h('div', { class: 'lrow wallrow' + (r.beat ? ' won' : '') },
          h('span', { class: 'lpos' }, '#' + r.rank),
          r.known && r.car && DR.CARS[r.car] ? UI.lazyPreview('wallcv', G.oppInst({ carId: r.car, parts: {}, skill: 0.5 }), { aspect: 0.42 }) : h('span', { class: 'wallcv q' }, '?'),
          h('div', { class: 'grow' }, h('div', { class: r.beat ? 'good' : 'acc' }, (r.beat ? '✔ ' : '') + (r.known ? r.name : '???')), h('div', { class: 'gsmall dim' }, r.known ? (r.car && DR.CARS[r.car] ? DR.CARS[r.car].name + ' • ' : '') + r.where : 'Word hasn\'t reached you')));
      }))]);
  }

  // the crew on the spot's page: who, their car, their line, what a first
  // win pays, and the callout (the spot's middle bet)
  function crewView(inst, p) {
    var C = ST.CREWS[p.id]; if (!C) return null;
    var s = crewSt(p.id), stake = ST.stake(p), purse = ST.PURSE[p.id], bossOn = ST.bossOpen(p.id);
    function row(k) {
      var boss = k === 3, who = boss ? C.boss : C.regs[k], o = ST.crewOpp(p, k), beat = !!s.b[k], d = done('crew:' + p.id + ':' + k, 'night');
      var reward = boss ? '🔓 + ' + DR.money(purse[1]) : k === 1 ? '🔓 a part' : DR.money(purse[0]);
      var act = beat ? h('span', { class: 'good gsmall' }, boss ? '♛ Beaten' : '✔ Beaten') : boss && !bossOn ? h('span', { class: 'dim gsmall' }, '🔒 Beat the crew') :
        d ? h('span', { class: 'dim gsmall' }, 'Again another night') :
        btn('Call out ' + DR.money(stake), function () {
          if (G.state.money < stake) return UI.toast('You can\'t cover a ' + DR.money(stake) + ' bet');
          DR.Race.raceDay(Object.assign(ST.cfgFor(p), { opp: ST.crewOpp(p, k), bet: stake, payMult: 1, crew: { spot: p.id, k: k }, stSlot: 'night' }), who.name + ' • ' + DR.money(stake));
        }, 'small red');
      return h('div', { class: 'lrow crewrow' + (boss ? ' king' : '') + (beat ? ' won' : '') },
        h('span', { class: 'lpos' }, boss ? '♛' : beat ? '✔' : String(k + 1)),
        h('div', { class: 'grow' }, h('div', { class: 'acc' }, who.name), h('div', { class: 'dim gsmall' }, DR.CARS[o.carId].name + ' • "' + who.line + '"')),
        beat ? null : h('span', { class: 'pchip' + (k === 1 || boss ? ' gift' : '') }, reward), act);
    }
    return h('div', { class: 'crewbox' }, h('div', { class: 'row', style: { gap: '8px', alignItems: 'baseline' } }, h('span', { class: 'plvl' }, C.crew.toUpperCase()), h('span', { class: 'gsmall dim' }, 'First wins pay; each races you once a night')),
      [0, 1, 2, 3].map(row));
  }
  // the crew's pips on the spot's card: ●●○ and the boss
  function crewPips(p) {
    var C = ST.CREWS[p.id]; if (!C) return null;
    var b = crewSt(p.id).b, n = b[0] + b[1] + b[2];
    return h('div', { class: 'gsmall' }, 'CREW ', h('span', { class: 'good' }, '●'.repeat(n)), h('span', { class: 'dim' }, '○'.repeat(3 - n)), '  BOSS ', h('span', { class: b[3] ? 'good' : 'dim' }, b[3] ? '♛' : n === 3 ? '!' : '🔒'));
  }

  // ---------------------------------------------------------------- the spots
  var spotSel = null, betSel = {};
  function spotCard(inst, p) {
    var open = ST.spotOpen(p), w = open && DR.Extras && DR.Extras.wandererAt ? DR.Extras.wandererAt(p.id) : null, on = G.slotOpen && G.slotOpen('night');
    var cv = h('canvas', { class: 'spotcv' + (open ? '' : ' off') });
    var pins = {}; DR.CITY.forEach(function (x) { pins[x.id] = x.circuit ? {} : ST.spotOpen(x) ? { street: true } : {}; });
    UI.later(function () { try { DR.drawCityMap(cv, pins, p.id, 0, { z: 3.2, cx: p.x, cy: p.y }); } catch (e) { /* no picture */ } });
    var go = function () { if (!open) return UI.toast('Opens in drag class ' + (p.stage + 1)); spotSel = p.id; A.click && A.click(); UI.refresh(); };
    return h('div', { class: 'spotcard' + (open ? '' : ' locked'), onclick: go },
      h('div', { class: 'spotpic' }, cv, h('span', { class: 'pix spotdist' }, (p.dist === 'quarter' ? '1/4' : '1/8') + ' MI'), w ? h('span', { class: 'pix spotwand' }, 'WANDERER TONIGHT') : null),
      h('div', { class: 'acc ename' }, p.name),
      open ? crewPips(p) : null,
      h('div', { class: 'gsmall dim' }, open ? (on ? 'On now' : (G.whenText ? G.whenText('night') : '')) : '🔒 Drag class ' + (p.stage + 1)),
      open ? btn('Race', function (e) { if (e && e.stopPropagation) e.stopPropagation(); go(); }, 'small go') : null);
  }
  function spotPage(inst, p) {
    var bets = p.bets, bet = betSel[p.id];
    if (bets.indexOf(bet) < 0) bet = betSel[p.id] = bets.filter(function (b) { return b <= G.state.money; }).pop() || bets[0];
    var cfg = ST.cfgFor(p), ch = ST.challengers(inst, p.id, cfg), on = G.slotOpen && G.slotOpen('night');
    var grid = h('div', { class: 'egrid' }, ch.list.map(function (c) {
      return challengerCard(c, bet, p.id + ':' + c.tier.id, 'night', function (x) {
        DR.Race.raceDay(Object.assign(ST.cfgFor(p), { opp: x.o, bet: bet, payMult: x.tier.mult, stTier: p.id + ':' + x.tier.id, stSlot: 'night' }), p.name + ' • ' + DR.money(bet) + ' bet');
      });
    }));
    return h('div', {},
      h('div', { class: 'row', style: { gap: '8px', alignItems: 'center', marginBottom: '4px' } },
        btn('◀', function () { spotSel = null; UI.refresh(); }, 'small'),
        h('span', { class: 'pix acc' }, p.name.toUpperCase()),
        h('span', { class: 'gsmall dim' }, (p.dist === 'quarter' ? '1/4' : '1/8') + ' mile • ' + (p.grip >= 0.9 ? 'no-prep' : 'street') + ' • ' + (on ? 'on now' : 'next ' + (G.whenText ? G.whenText('night') : ''))),
        UI.info(p.name, [p.blurb, 'Tonight\'s three: Easy runs a little slower than your car, Even about the same, Tough a little quicker. A win pays half the bet, the bet, or double it; a loss costs the bet. Each races you once a night.'])),
      crewView(inst, p),
      h('div', { class: 'row secthead', style: { gap: '8px', alignItems: 'baseline' } }, h('span', { class: 'plvl' }, 'MONEY RACES'), h('span', { class: 'gsmall dim' }, 'Tonight\'s three, once each')),
      betChips(bets, bet, function (b) { betSel[p.id] = b; }),
      grid,
      UI.wanderCard ? UI.wanderCard(inst, p) : null);
  }
  // the rumors: the wanderers' nights you've heard about
  function rumors() {
    if (!G.dayAgenda) return null;
    var now = G.now(), d0 = DR.Cal.dayStart(now), rows = [];
    for (var k = 0; k < 35; k++) G.dayAgenda(d0 + k * 24).forEach(function (e) { if (e.kind === 'wander' && e.end > now && !rows.some(function (x) { return x.label === e.label; })) rows.push(e); });
    if (!rows.length) return null;
    return h('div', {}, h('div', { class: 'plvl secthead' }, 'RUMORS'), rows.map(function (e) {
      return h('div', { class: 'calev' }, h('i', { class: 'caldot', style: { background: DR.KCOL.wander } }), h('div', { class: 'grow' }, h('div', {}, e.label), h('div', { class: 'gsmall dim' }, DR.Cal.fmt(e.t) + (e.sub ? ' • ' + e.sub : ''))));
    }));
  }

  // the tab
  UI.streetTab = function (inst) {
    if (!inst) return h('div', { class: 'dim' }, 'No car.');
    var p = spotSel && DR.CITY.filter(function (x) { return x.id === spotSel && !x.circuit; })[0];
    if (p && ST.spotOpen(p)) return spotPage(inst, p);
    spotSel = null;
    var ss = DR.StreetStart && DR.StreetStart.active() && !DR.StreetStart.done();
    var spots = DR.CITY.filter(function (x) { return !x.circuit; });
    return h('div', {},
      ss && UI.streetStartView ? UI.streetStartView() : null,
      wallLine(),
      mmCard(inst),
      h('div', { class: 'row secthead', style: { gap: '8px', alignItems: 'baseline' } }, h('span', { class: 'plvl' }, 'THE SPOTS'), h('span', { class: 'gsmall dim' }, 'Mon, Tue, Thu and Fri nights, 9 PM to 3 AM')),
      h('div', { class: 'spotrow' }, spots.map(function (x) { return spotCard(inst, x); })),
      rumors());
  };
  UI.openSpot = function (id) { spotSel = id; };
})();
