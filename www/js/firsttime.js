// ===========================================================================
// FIRST-TIME CARDS (career rework Build 4, the owner's answers, Dec 2): the
// first time you meet a kind of race, a short card says what it is (title,
// a few lines, "Got it", and "More in the Guide"). Four groups: drag race
// days (the pit, list nights, Test & Tune, Grudge Night, Shootout, the
// bracket dial-in), circuit races (the handicap start, Hot Lap, Feature,
// Spec, Endurance, licenses), the team, nitrous (drag and circuit).
// A new game sees them all; a save from before sees only the kinds that are
// new since (Hot Lap, Feature, Test & Tune, Shootout, Grudge Night, the
// handicap start). State: G.state.ft = { v: 1, seen: { kind: 1 } }.
// ===========================================================================
(function () {
  var DR = globalThis.DR, G = DR.Game, UI = DR.UI, h = UI.h, btn = UI.btn;
  var F = DR.First = {};
  // kind: [title, lines, the Guide topic]
  // (the refinement pass, Dec 3: one sentence each; the rest in the Guide)
  F.CARDS = {
    pit: ['YOUR PIT', ['Go to the lanes when you\'re called (a missed call is a loss); between races, fix, tune and let the engine cool.'], 'raceday'],
    list: ['A LIST NIGHT', ['Race each callout on the list, slowest first: every win pays, and lose one at most for the night.'], 'dragcareer'],
    testtune: ['TEST & TUNE', ['Three passes against the clock: beat the target (the middle regular\'s time) and it\'s done.'], 'dragcareer'],
    grudge: ['GRUDGE NIGHT', ['One heads-up race against each of the strip\'s regulars, slowest first: lose one at most and the night is yours.'], 'dragcareer'],
    shootout: ['SHOOTOUT', ['One time trial pairs you with the regular nearest your time, then it\'s best of three heads-up.'], 'dragcareer'],
    dialin: ['BRACKET RACING', ['Set a dial-in, the time you think you\'ll run: the slower car leaves first by the difference, and running under your dial loses.'], 'bracket'],
    dnos: ['NITROUS', ['Tap NOS once the car\'s hooked up (off the line it only spins the tires); every pass drains the bottle.'], 'nitrous'],
    team: ['YOUR TEAM', ['Circuit races are your team\'s: pick a car and a driver, You (no wage) or one of your hired drivers.'], 'team'],
    license: ['LICENSES', ['Hired drivers need a license for the circuit career (a novice permit for Club); you don\'t need one to drive yourself.'], 'ccareer'],
    hcap: ['HANDICAP START', ['The slowest cars start first: the quicker your car, the further back you start, with two laps to get past them.'], 'ccareer'],
    hotlap: ['HOT LAP', ['One flying lap against the clock: beat the regulars\' laps (the quickest sits it out; a lap off the track doesn\'t count).'], 'ccareer'],
    feature: ['FEATURE', ['The section\'s long race: about 8 minutes from a handicap start, paying more a minute than a short race.'], 'ccareer'],
    rental: ['SPEC RACE', ['Everyone races the series car: rent one (a hard hit costs part of the fee), or bring your own built to the rules.'], 'ccareer'],
    pitstop: ['ENDURANCE', ['Two of your drivers share one car, with one stop for fuel and the driver change.'], 'ccareer'],
    cnos: ['NITROUS ON THE TRACK', ['Nitrous is allowed: tap ARM and it sprays whenever you\'re flat out, while the bottle lasts.'], 'nitrous']
  };
  // the kinds a save from before has met already
  F.OLD = ['pit', 'list', 'dialin', 'dnos', 'team', 'license', 'rental', 'pitstop', 'cnos'];
  function st() {
    var s = G.state; if (!s) return null;
    if (!s.ft) { s.ft = { v: 1, seen: {} }; F.OLD.forEach(function (k) { s.ft.seen[k] = 1; }); }
    return s.ft;
  }
  F.state = st;
  // a new game: every card unseen
  F.fresh = function () { if (G.state) { G.state.ft = { v: 1, seen: {} }; G.save(); } };
  // tests skip the cards (tips.done), and the tour has the screen
  F.off = function () { return !G.state || (G.state.tips && G.state.tips.done) || UI.tutorialOn; };
  F.seen = function (k) { var s = st(); return !s || !!s.seen[k]; };
  function unseen(list) { var out = []; list.forEach(function (k) { if (k && !F.seen(k) && out.indexOf(k) < 0) out.push(k); }); return F.off() ? [] : out; }

  // the cards one after another; then: after the last one (also when a card
  // is tapped away). "More in the Guide" opens its topic instead.
  F.show = function (list, then) {
    var s = st(), i = 0;
    if (!list || !list.length) { if (then) then(); return; }
    function next() {
      if (i >= list.length) { if (then) then(); return; }
      var k = list[i++], c = F.CARDS[k], m;
      s.seen[k] = 1; G.save();
      function close() { if (m && m.parentNode) m.parentNode.removeChild(m); }
      m = h('div', { class: 'modal ftmodal' }, h('div', { class: 'panel ftcard' },
        h('div', { class: 'row', style: { justifyContent: 'space-between', alignItems: 'center' } }, h('span', { class: 'pix acc' }, c[0]), list.length > 1 ? h('span', { class: 'dim gsmall' }, i + ' / ' + list.length) : null),
        c[1].map(function (p) { return h('p', {}, p); }),
        h('div', { class: 'row', style: { justifyContent: 'space-between', gap: '6px', marginTop: '8px' } },
          btn('More in the Guide ▶', function () { close(); list.slice(i).forEach(function (k2) { s.seen[k2] = 1; }); G.save(); UI.openGuide(c[2]); }, 'small'),
          btn(i < list.length ? 'Next' : 'Got it', function () { close(); next(); }, 'small primary'))));
      m.addEventListener('click', function (e) { if (e.target === m) { close(); next(); } });
      document.body.appendChild(m);
    }
    next();
  };

  // ---------------------------------------------------------------- what's new where
  // a drag race day's pit: the pit, and the kind of night
  F.forPit = function (ev) {
    if (!ev) return [];
    return unseen(['pit', ev.fmt === 'card' ? (ev.type === 'grudge' ? 'grudge' : 'list') : ev.fmt === 'tt' ? 'testtune' : ev.fmt === 'shoot' ? 'shootout' : null]);
  };
  // a bracket race's day card: the dial-in
  F.forRace = function (cfg) { var ev = cfg && cfg.ev; return unseen([ev && ev.type === 'bracket' && !cfg.qual ? 'dialin' : null]); };
  // any drag pass you make yourself (not a tuner's session or a hired
  // driver's): nitrous on the car
  F.forStart = function (cfg) {
    var inst = G.car();
    if (!cfg || cfg.inst || cfg.tuner || cfg.driver) return [];
    return unseen([inst && inst.parts && inst.parts.nitrous ? 'dnos' : null]);
  };
  // a circuit race's entry: the team, and what's new about this race
  F.forCircuit = function (ev, cls, tid, series, teams) {
    var T = DR.Team, th = ev ? ev.theme : null, hot = th === 'hot', long = ev && (ev.champ || th === 'endur' || ev.king);
    return unseen(['team', ev && ev.cl && !ev.ss ? 'license' : null, hot ? 'hotlap' : long ? null : 'hcap', th === 'feature' ? 'feature' : null, th === 'spec' ? 'rental' : null, th === 'endur' || (ev && ev.king) ? 'pitstop' : null,
      T && T.nosOpen && T.nosOpen(cls, ev) ? 'cnos' : null]);
  };

  // ---------------------------------------------------------------- hooks
  // the pit: the cards over it, once it's up
  var show0 = UI.show;
  UI.show = function (fn, arg) {
    var out = show0.apply(this, arguments);
    if (fn === UI.Pit && arg) { var q = F.forPit(arg); if (q.length) setTimeout(function () { if (UI.cur && UI.cur.fn === UI.Pit) F.show(q); }, 350); }
    return out;
  };
  // a drag race: the cards before the race day card, and before the pass
  var rd0 = DR.Race.raceDay;
  DR.Race.raceDay = function (cfg, title) {
    var self = this, args = arguments, q = F.forRace(cfg);
    if (q.length) return F.show(q, function () { rd0.apply(self, args); });
    return rd0.apply(this, arguments);
  };
  var start0 = DR.Race.start;
  DR.Race.start = function (cfg) {
    var self = this, args = arguments, q = F.forStart(cfg);
    if (q.length) return F.show(q, function () { start0.apply(self, args); });
    return start0.apply(this, arguments);
  };
})();
