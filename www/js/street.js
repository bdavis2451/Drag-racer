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
      mmCard(inst),
      h('div', { class: 'row secthead', style: { gap: '8px', alignItems: 'baseline' } }, h('span', { class: 'plvl' }, 'THE SPOTS'), h('span', { class: 'gsmall dim' }, 'Mon, Tue, Thu and Fri nights, 9 PM to 3 AM')),
      h('div', { class: 'spotrow' }, spots.map(function (x) { return spotCard(inst, x); })),
      rumors());
  };
  UI.openSpot = function (id) { spotSel = id; };
})();
