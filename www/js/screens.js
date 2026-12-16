// ===========================================================================
// SCREENS — title, starter pick, race menu, tuning, dyno, dealership, my
// cars and paint, all in the same Pixel Car Racer style as the garage and
// parts shop (side rail, cards, pixel scenes).
// ===========================================================================
(function () {
  var DR = globalThis.DR, G = DR.Game, UI = DR.UI, A = DR.Audio, h = UI.h, btn = UI.btn;
  function icon(cat, lvl, size) { return UI.partIconEl(cat, lvl || 2, '', size || 26); }
  function tagRail(el, key) { el.classList.add('rt-' + key); return el; }
  function railItem(cat, lvl, label, on, fn, badge) { return h('div', { class: 'srail-i' + (on ? ' on' : ''), onclick: fn }, icon(cat, lvl), h('span', {}, label), badge ? h('b', { class: 'railbadge' }, String(badge)) : null); }
  // no predicted times anywhere: you find out what a car runs by running it
  function bestText(inst) { return inst && inst.best && inst.best.q ? 'Best 1/4 ' + inst.best.q.toFixed(3) + 's' : 'No timeslip yet'; }
  function chip(label, on, fn, extra) { return btn(label, fn, 'chip' + (on ? ' on' : '') + (extra ? ' ' + extra : '')); }
  UI.chip = chip;
  function gst(k, v, cls) { return h('div', { class: 'gst' }, h('span', { class: 'k' }, k), h('span', { class: 'v ' + (cls || '') }, v)); }

  // ---------------------------------------------------------------- TITLE
  UI.Title = function () {
    var s = G.state;
    var demo = { carId: 'fox', engine: 'v8_86b', parts: { fi: 'sc_1471', wheeliebar: 'wb1', aero: 'a2', rtires: 'sl_33', wheels: 'bead15x16', fwheels: 'drag15x3.5', ftires: 'fr_26', tubs: 'tub2' }, vis: { neon: '#ff2bd6', rims: 'drag', vinyl: 3 }, color: '#e31b6d', stripe: '#ffffff', rim: '#d0d0d0' };
    if (s.started && G.car()) demo = G.car();
    var cv = DR.roomCanvas(demo, { theme: 'garage', zoom: 2.6, sign: false });
    return h('div', { class: 'screen title2' }, cv, h('div', { class: 'titlemus' }, UI.musicBtn()),
      h('div', { class: 'tpanel' },
        h('div', { class: 'logo' }, 'BUILD SEASON'),
        h('div', { class: 'tag2' }, 'BUILD • TUNE • RACE'),
        // (owner, Dec 16) which build this is, always in view
        UI.buildNum ? h('div', { class: 'tbuild' }, UI.buildNum()) : null,
        h('div', { class: 'row', style: { justifyContent: 'center', flexWrap: 'wrap' } },
          s.started ? btn('Continue', function () { UI.show(UI.Garage); }, 'primary') : null,
          // (owner, Dec 15) straight into a 3D race that counts for nothing
          s.started && G.car() && DR.Drive && DR.Drive.testRace ? btn('Test race', function () { DR.Drive.testRace(G.car()); }) : null,
          btn(s.started ? 'New Game' : 'Start Career', function () {
            // (owner, Dec 12) a new game opens with Ray's builds (raybuilds.js), then the car pick
            var go = function () { if (DR.RayBuilds) DR.RayBuilds.start(); else UI.show(UI.Starter); };
            if (s.started) UI.confirm('Start over? Your garage and money will be lost.', go);
            else go();
          }, s.started ? '' : 'primary'),
          btn('Guide', function () { UI.show(UI.Guide, UI.Title); }),
          btn('Settings', function () { UI.show(UI.Settings, UI.Title); }))));
  };

  // ---------------------------------------------------------------- STARTER
  var starterIdx = 0;
  UI.Starter = function () {
    var ids = G.starters, id = ids[starterIdx % ids.length], car = DR.CARS[id];
    var inst = { carId: id, engine: car.engine, parts: {}, tune: {}, vis: {}, color: car.col };
    var S = DR.buildSpec(inst);
    var cv = DR.roomCanvas(inst, { theme: 'lot' });
    function cyc(d) { starterIdx = (starterIdx + d + ids.length) % ids.length; UI.refresh(); }
    return h('div', { class: 'screen' }, UI.top('PICK YOUR FIRST CAR', function () { UI.show(UI.Title); }),
      h('div', { class: 'gwrap' }, cv,
        h('div', { class: 'gside' }, h('div', { class: 'pix acc' }, car.name),
            h('div', { class: 'gsmall dim' }, car.real), statBars(S),
          gst('ENGINE', S.eng.name), gst('POWER', Math.round(S.peakHp) + ' hp' + DR.advLabel(S.eng), 'acc'), gst('WEIGHT', UI.kgLb(S.m)), gst('DRIVE', S.drive)),
        h('div', { class: 'gsel' }, btn('◀', function () { cyc(-1); }, 'arrow'),
          h('div', { class: 'gname' }, h('div', { class: 'pix acc' }, car.name), h('div', { class: 'dim' }, (starterIdx % ids.length + 1) + ' / ' + ids.length + ' • free, plus ' + DR.money(G.defaults().money) + ' to start')),
          btn('▶', function () { cyc(1); }, 'arrow'),
          btn('Choose', function () {
            G.newGame(id);
            // a new game starts on the street (streetstart.js)
            if (DR.StreetStart) { DR.StreetStart.begin(); UI.toast('Welcome to the street! You have ' + DR.money(G.state.money) + '. Your first races: Race > Street.'); }
            // Ray's two cars become your goals (raybuilds.js)
            if (DR.RayBuilds) DR.RayBuilds.begin();
            else UI.toast('Welcome to the strip! You have ' + DR.money(G.state.money) + ' to spend.');
            UI.show(UI.Garage);
          }, 'go'))));
  };

  // ---------------------------------------------------------------- RACE MENU
  var selStage = null, seenStage = null;
  // the stage to show: the newest one as soon as it opens up (or after a
  // new game), otherwise whichever the player picked
  // the last race tab, stage, tune section, dealer category and paint tab,
  // kept in the save (UI.remember)
  function memory() {
    var m = UI.memory('screens');
    if (!m) return;
    if (['week', 'drag', 'circ', 'street', 'events', 'map', 'career', 'practice', 'promo'].indexOf(m.raceTab) >= 0) UI.raceTab = m.raceTab;
    if (m.selStage != null) { selStage = m.selStage; seenStage = m.seenStage; }
    if (TUNE_ICONS[m.tuneGroup]) tuneGroup = m.tuneGroup;
    if (DR.CAR_CATS.indexOf(m.dealerCat) >= 0) dealerCat = m.dealerCat;
    if (PAINT_TABS.some(function (t) { return t[0] === m.paintTab; })) paintTab = m.paintTab;
  }
  function remember() { UI.remember({ raceTab: UI.raceTab, selStage: selStage, seenStage: seenStage, tuneGroup: tuneGroup, dealerCat: dealerCat, paintTab: paintTab }); }
  function pickStage(c) {
    if (selStage == null || selStage > c.stage || seenStage !== c.stage) selStage = c.stage;
    seenStage = c.stage;
  }
  // The Race menu (the refinement pass, Round 2, Dec 3: the owner's three
  // worlds): This Week (what's on), Drag (the strip's road, its King,
  // standings, sponsors, test & tune and licenses, clubs and short series,
  // the Kings), Circuit (the circuit's road, open races and the Night
  // Series, test laps, the Circuit King), Street (the street start while it
  // lasts, Midnight Madness, the spots: street.js) and Events (car shows,
  // your own events). The old names still lead in (route).
  var dragSub = 'road', circSub = 'road', ssShown = false;
  var DRAG_SUB = { days: 'road', ladder: 'king', king: 'king', stand: 'stand', spons: 'spons', kings: 'kings' };
  function ssActive() { return !!(DR.StreetStart && DR.StreetStart.active() && !DR.StreetStart.done()); }
  function route(tab) {
    if (UI.careerSub) tab = 'career';
    if (tab === 'map' || tab === 'street') return 'street';
    if (tab === 'test') { dragSub = 'test'; return 'drag'; }
    if (tab === 'practice') { dragSub = 'test'; return 'drag'; }
    if (tab === 'promo' || tab === 'shows') return 'events';
    if (tab === 'circuit') { circSub = UI.circuitTab === 'test' ? 'test' : 'open'; return 'circ'; }
    if (tab === 'career') {
      var sub = UI.careerSub; UI.careerSub = null;
      if (sub === 'circuit') { circSub = 'road'; return 'circ'; }
      if (sub === 'cking') { circSub = 'king'; return 'circ'; }
      if (sub === 'street') return 'street';
      if (sub) { dragSub = DRAG_SUB[sub] || 'road'; return 'drag'; }
      // a new game: the street start first, while it lasts
      if (ssActive() && !ssShown) { ssShown = true; return 'street'; }
      dragSub = 'road'; return 'drag';
    }
    return ['week', 'drag', 'circ', 'street', 'events'].indexOf(tab) >= 0 ? tab : 'week';
  }
  UI.RaceMenu = function (tab) {
    memory();
    // redrawn in place: the tab it's showing (an old name routed once
    // already, e.g. 'career' with UI.careerSub, would route again wrong)
    if (UI.refreshing && UI.cur && UI.cur.fn === UI.RaceMenu && UI.raceTab) tab = UI.raceTab;
    tab = tab || UI.raceTab || 'week';
    if (tab === 'circuit' && UI.circuitTab === 'team') return UI.TeamScreen();
    tab = route(tab);
    UI.raceTab = tab;
    remember();
    var inst = G.car(), b = badges();
    var rail = h('div', { class: 'srail' },
      tagRail(railItem('u_flag', 2, 'This Week', tab === 'week', function () { UI.show(UI.RaceMenu, 'week'); }, b.week), 'week'),
      tagRail(railItem('u_career', 2, 'Drag', tab === 'drag', function () { UI.show(UI.RaceMenu, 'drag'); }, b.drag), 'drag'),
      tagRail(railItem('u_circuit', 2, 'Circuit', tab === 'circ', function () { UI.show(UI.RaceMenu, 'circ'); }, b.circ), 'circ'),
      tagRail(railItem('u_map', 2, 'Street', tab === 'street', function () { UI.show(UI.RaceMenu, 'street'); }, b.street), 'street'),
      tagRail(railItem('g_shows', 2, 'Events', tab === 'events', function () { UI.show(UI.RaceMenu, 'events'); }, b.events), 'events'));
    var body = tab === 'drag' ? dragView(inst) : tab === 'circ' ? circView(inst) : tab === 'street' ? (UI.streetTab ? UI.streetTab(inst) : null) : tab === 'events' ? eventsView() : weekView();
    return h('div', { class: 'screen' }, UI.top('RACE', function () { UI.show(UI.Garage); }, h('span', { class: 'topcar' }, bestText(inst))),
      h('div', { class: 'shopwrap' }, rail, h('div', { class: 'smain' }, body)));
  };
  // the counts on the rail: what's on right now
  function onNow(kinds) {
    if (!G.dayAgenda) return 0;
    var now = G.now(), d0 = DR.Cal.dayStart(now), n = 0;
    G.dayAgenda(d0).concat(G.dayAgenda(d0 - 24)).forEach(function (e) { if (e.t <= now && now < e.end && kinds.indexOf(e.kind) >= 0) n++; });
    return n;
  }
  function badges() {
    var out = { week: onNow(['drag', 'king', 'circuit', 'host', 'series', 'club', 'show', 'wander']), drag: onNow(['drag', 'king', 'club', 'series']), circ: onNow(['circuit']) + (DR.Team ? DR.Team.active().length : 0), events: onNow(['show', 'host']) };
    if (DR.Extras && DR.CITY) out.street = DR.CITY.filter(function (p) { return !p.circuit && DR.Extras.wandererAt(p.id); }).length + onNow(['grudge']);
    if (G.state.lic && G.state.lic.test) out.drag = '!';
    return out;
  }
  // the career's own events, in time order (This Week, Next Up)
  function careerAgenda(days, fromK) {
    var now = G.now(), d0 = DR.Cal.dayStart(now), out = [];
    for (var k = fromK || 0; k < days; k++) G.dayAgenda(d0 + k * 24).forEach(function (e) { if ((e.career || e.kind === 'host') && (e.end > now || e.end === e.t)) out.push(e); });
    return out.sort(function (a, b) { return a.t - b.t; });
  }
  function whyOf(e) { try { return e.why ? e.why() : null; } catch (x) { return null; } }
  // the button for an entry: Go (on now), Go there (later), or what's in the way
  function goBtn(e, cls) {
    var now = G.now(), on = e.t <= now && now < e.end;
    return on || e.end === e.t ? btn('Go', function () { e.go(); }, 'small go' + (cls || '')) : btn('Go (' + DR.Cal.dur(e.t - now) + ')', function () { UI.goThere(e.t, e.label, e.go); }, 'small' + (cls || ''));
  }
  // the next thing you can go and race (Skip shows the one after; one you
  // can't enter yet says why and what fixes it)
  var nextSkip = 0;
  UI.nextUp = function () {
    if (!G.dayAgenda) return null;
    var now = G.now(), list = careerAgenda(10).filter(function (e) { return e.kind !== 'bill'; });
    UI.nextUp.shown = null;
    if (!list.length) return null;
    if (nextSkip >= list.length) nextSkip = 0;
    var best = list[nextSkip], on = best.t <= now, why = whyOf(best);
    UI.nextUp.shown = best;
    var skip = list.length > 1 ? btn('Skip', function () { nextSkip = (nextSkip + 1) % list.length; UI.refresh(); }, 'small') : null;
    return h('div', { class: 'nextup' + (why ? ' blocked' : '') }, h('i', { class: 'caldot', style: { background: (DR.KCOL || {})[best.kind] || '#888' } }),
      h('div', { class: 'grow' }, h('div', { class: 'gsmall acc' }, (on ? 'ON NOW' : 'NEXT UP • ' + DR.Cal.fmt(best.t) + ' (in ' + DR.Cal.dur(best.t - now) + ')') + (nextSkip ? ' • ' + (nextSkip + 1) + ' of ' + list.length : '')),
        h('div', {}, best.label), why ? h('div', { class: 'gsmall warn' }, '⚠ ' + why.msg) : best.sub ? h('div', { class: 'gsmall dim' }, best.sub) : null),
      skip, why ? btn(why.fix[0], why.fix[1], 'small go') : goBtn(best));
  };
  // the next thing to race, for the garage (the idea sweep, Dec 3: "next
  // race from the garage"): one line and its Go (or what's in the way)
  UI.nextChip = function () {
    if (!G.dayAgenda) return null;
    var now = G.now(), list = careerAgenda(10).filter(function (e) { return e.kind !== 'bill'; });
    if (!list.length) return null;
    var best = list[0], on = best.t <= now, why = whyOf(best);
    return h('div', { class: 'gstatus gnext' + (why ? ' blocked' : '') },
      h('span', { class: 'acc' }, on ? 'ON NOW' : 'NEXT'), h('span', {}, best.label),
      why ? h('span', { class: 'warn' }, '⚠ ' + why.msg) : on ? null : h('span', { class: 'dim' }, DR.Cal.fmt(best.t)),
      why ? btn(why.fix[0], why.fix[1], 'small') : goBtn(best));
  };
  // This Week: the career's days (your race days, Kings, your team's
  // circuit race day, bills), each day as its Day and its Night. Side
  // events live in their tabs (Street, Events); everything's on the
  // Month view.
  function weekView() {
    var now = G.now(), d0 = DR.Cal.dayStart(now), days = [], top = UI.nextUp(), shown = UI.nextUp.shown;
    for (var k = 0; k < 8; k++) {
      var d = d0 + k * 24, ag = G.dayAgenda(d).filter(function (e) { return (e.career || e.kind === 'host') && (e.end > now || e.end === e.t) && !(shown && e.t === shown.t && e.label === shown.label); });
      if (!ag.length) continue;
      var parts = [['DAY', ag.filter(function (e) { return e.t % 24 < 17; })], ['NIGHT', ag.filter(function (e) { return e.t % 24 >= 17; })]];
      days.push(h('div', { class: 'wkday' }, h('div', { class: 'plvl' }, k === 0 ? 'TODAY' : k === 1 ? 'TOMORROW • ' + DR.Cal.fmt(d, { noTime: true }) : DR.Cal.fmt(d, { long: true, noTime: true })),
        parts.map(function (pt) {
          if (!pt[1].length) return null;
          return h('div', { class: 'wkpart' }, h('div', { class: 'wkdn' + (pt[0] === 'NIGHT' ? ' night' : '') }, pt[0]), h('div', { class: 'wkrows' }, pt[1].map(function (e) {
            var why = whyOf(e), time = e.end > e.t ? DR.Cal.hourText(Math.floor(e.t % 24)) + '–' + DR.Cal.hourText(Math.floor(e.end % 24)) : '';
            return h('div', { class: 'calev' }, h('i', { class: 'caldot', style: { background: DR.KCOL[e.kind] || '#888' } }),
              h('div', { class: 'grow' }, h('div', {}, e.label), why ? h('div', { class: 'gsmall warn' }, '⚠ ' + why.msg) : h('div', { class: 'gsmall dim' }, time + (e.sub ? ' • ' + e.sub : ''))),
              why ? btn(why.fix[0], why.fix[1], 'small') : goBtn(e));
          })));
        })));
    }
    return h('div', {},
      h('div', { class: 'row wkhead' }, h('span', { class: 'pix acc grow' }, 'YOUR WEEK'),
        btn('Month', function () { UI.show(UI.Calendar); }, 'small'), btn('Home', function () { UI.show(UI.Home); }, 'small')),
      top,
      days.length ? days : h('div', { class: 'dim' }, top ? 'Nothing else on your career this week.' : 'Nothing on your career this week.'));
  }
  // Events: car shows and your own events (the Promoter)
  function eventsView() {
    return h('div', {},
      h('div', { class: 'trkcard' }, h('div', { class: 'pix acc' }, 'Car shows'), h('div', { class: 'gsmall' }, 'Judged on looks (the star rating). Placing pays; some count for your career.'), btn('Go to the shows', function () { UI.show(UI.Shows); }, 'small go')),
      UI.promoterBody ? UI.promoterBody() : null);
  }
  function clubsView() {
    var now = G.now(), d0 = DR.Cal.dayStart(now), rows = { club: [], series: [] };
    for (var k = 0; k < 35; k++) G.dayAgenda(d0 + k * 24).forEach(function (e) { if (rows[e.kind] && e.end > now && rows[e.kind].filter(function (x) { return x.label === e.label; }).length < 1) rows[e.kind].push(e); });
    function list(arr, empty) {
      return arr.length ? arr.map(function (e) {
        var on = e.t <= now;
        return h('div', { class: 'calev' }, h('i', { class: 'caldot', style: { background: DR.KCOL[e.kind] } }), h('div', { class: 'grow' }, h('div', {}, e.label), h('div', { class: 'gsmall dim' }, DR.Cal.fmt(e.t) + (e.sub ? ' • ' + e.sub : ''))),
          btn(on ? 'Go' : 'Go (' + DR.Cal.dur(e.t - now) + ')', function () { if (!on) return UI.goThere(e.t, e.label, e.go); e.go(); }, 'small' + (on ? ' go' : '')));
      }) : h('div', { class: 'dim gsmall' }, empty);
    }
    var se = DR.Extras && DR.Extras.state().series;
    return h('div', {},
      h('div', { class: 'plvl secthead' }, 'CAR CLUBS • monthly tournaments'), list(rows.club, 'No club meets coming up.'),
      h('div', { class: 'plvl secthead' }, 'SHORT SERIES • three Sundays'), se && !se.done ? h('div', { class: 'gsmall acc' }, se.name + ': ' + se.pts + ' pts • rounds ' + se.rounds.map(function (r) { return r.res || '–'; }).join(' ')) : null, list(rows.series, 'No series open right now.'));
  }

  function nextEvent(st) {
    var next = null;
    st.all.forEach(function (ev) { if (!next && !ev.side && G.eventVisible(ev) && !G.eventWon(ev) && !G.eventLock(ev)) next = ev; });
    return next;
  }

  // The class as a road (the owner's drawing): its sections of four
  // events, two above the road and two below, then the King event. Tap a
  // stop to see it on the right.
  var selEv = null;
  var NODE_GLYPH = { headsup: 'HU', bracket: 'BKT', noprep: 'NP', street: 'ST', testtune: 'TT', grudge: 'GR', shootout: 'SO', show: 'SHOW', boss: 'KING' };
  var selCStage = null;
  // Drag: the strip's road and the rest of the drag side. (Dec 4, the
  // owner: docs/features/ladder-presentation.md) the road is picture cards;
  // the King is its last card (tap it for King nights); Standings and
  // Sponsors sit behind Season; the class is a badge with only the classes
  // you've reached; a new class shows its name once
  var kingPick = false, seasonOn = false, foldOpen = {};
  function dragView(inst) {
    var c = G.careerState();
    pickStage(c); remember();
    // (a new visit opens on the Road; old ways in: the King tab, Standings, Sponsors)
    if (!UI.refreshing) seasonOn = false;
    if (dragSub === 'king') { dragSub = 'road'; kingPick = true; }
    if (dragSub === 'stand' || dragSub === 'spons') { dragSub = 'road'; seasonOn = true; }
    var tabs = h('div', { class: 'schips' }, [['road', 'Road'], ['test', 'Practice'], ['clubs', 'Clubs & series'], ['kings', 'Track Kings']].map(function (t) {
      return chip(t[1], dragSub === t[0], function () { dragSub = t[0]; seasonOn = false; UI.refresh(); });
    }));
    if (dragSub === 'test') return h('div', {}, tabs, testView(inst));
    if (dragSub === 'clubs') return h('div', {}, tabs, clubsView());
    if (dragSub === 'kings') return h('div', {}, tabs, kingsView(function (d) { return d !== 'circuit'; }));
    var st = DR.STAGES[selStage], banner = null;
    if (c.lclass == null) { c.lclass = c.stage; G.save(); }
    else if (c.stage > c.lclass) { c.lclass = c.stage; G.save(); UI.lbanner('drag', 'A NEW CLASS IS OPEN', 'CLASS ' + (c.stage + 1) + ' · ' + DR.STAGES[c.stage].name.toUpperCase()); }
    banner = UI.lbanner('drag');
    var badge = UI.lbadge('CLASS ' + (selStage + 1) + ' · ' + st.name.toUpperCase() + (G.stageDone(selStage) ? ' ✔' : ''),
      selStage > 0 ? function () { selStage--; selEv = null; UI.refresh(); } : null,
      DR.STAGES[selStage + 1] && G.stageUnlocked(selStage + 1) ? function () { selStage++; selEv = null; UI.refresh(); } : null,
      [UI.rateChip ? UI.rateChip('drag', selStage) : null, btn(seasonOn ? '◀ Road' : 'Season', function () { seasonOn = !seasonOn; UI.refresh(); }, 'small' + (seasonOn ? ' on' : ''))]);
    if (seasonOn) return h('div', {}, tabs, badge, seasonView(selStage));
    return h('div', {}, tabs, banner, badge, sectionsView(c));
  }
  // Season: the class's sponsors and standings
  function seasonView(si) {
    return h('div', { class: 'col', style: { gap: '8px' } }, UI.sponsorsView ? UI.sponsorsView(si) : null, h('div', { class: 'plvl' }, 'STANDINGS'), standingsView(si));
  }
  // Circuit: the circuit's road, open races, test laps, the Circuit King
  function circView(inst) {
    var tabs = h('div', { class: 'schips' }, [['road', 'Road'], ['open', 'Open races'], ['test', 'Test laps'], ['king', 'Circuit King']].map(function (t) {
      return chip(t[1], circSub === t[0], function () { circSub = t[0]; if (t[0] === 'open') UI.watchRace = null; UI.refresh(); });
    }));
    if (circSub === 'open') return h('div', {}, tabs, UI.circuitEventsView ? UI.circuitEventsView() : null);
    if (circSub === 'test') return h('div', {}, tabs, inst && UI.circuitTestView ? UI.circuitTestView(inst) : null);
    if (circSub === 'king') return h('div', {}, tabs, kingsView(function (d) { return d === 'circuit'; }));
    if (!UI.circuitCareerView || !G.cstage) return h('div', {}, tabs);
    var cs = G.cstage(), c = G.careerState(), banner = null;
    if (selCStage == null || selCStage > cs) selCStage = cs;
    if (c.lcclass == null) { c.lcclass = cs; G.save(); }
    else if (cs > c.lcclass) { c.lcclass = cs; G.save(); UI.lbanner('circ', 'A NEW CIRCUIT CLASS IS OPEN', 'CIRCUIT ' + (cs + 1) + ' · ' + DR.CSTAGES[cs].cls.name.toUpperCase()); }
    banner = UI.lbanner('circ');
    var badge = UI.lbadge('CIRCUIT ' + (selCStage + 1) + ' · ' + DR.CSTAGES[selCStage].cls.name.toUpperCase() + (G.cupWon(selCStage) ? ' ✔' : ''),
      selCStage > 0 ? function () { selCStage--; UI.refresh(); } : null,
      selCStage < cs ? function () { selCStage++; UI.refresh(); } : null, UI.rateChip ? UI.rateChip('circuit', selCStage) : null);
    return h('div', {}, tabs, banner, badge, UI.circuitCareerView(selCStage));
  }
  // the King event: #5 up to #1 on King nights (a win stays won, the night
  // ends at your first loss), then the King for their car
  function kingView(si) {
    var st = DR.STAGES[si], pos = G.ladderPos(si), rows = [], open = G.curSec(si) >= DR.secCount(si);
    var king = st.boss, kLock = G.eventLock(king), kWon = G.eventWon(king);
    function race(ev, title) { DR.Race.raceDay(DR.Race.eventCfg(ev, 0), title); }
    rows.push(h('div', { class: 'lrow king' + (kWon ? ' won' : '') },
      h('span', { class: 'lpos' }, '♛'), h('div', { class: 'grow' }, h('div', { class: 'acc' }, king.opps[0].name + ' — King'), h('div', { class: 'dim gsmall' }, DR.CARS[king.opps[0].carId].name + ' • races for their car')),
      kWon ? h('span', { class: 'good' }, 'BEATEN') : kLock ? h('span', { class: 'dim gsmall' }, '🔒 ' + kLock) : btn('Race', function () { race(king, 'King of ' + st.name); }, 'small red')));
    G.ladder(si).slice().reverse().forEach(function (ev) {
      var o = ev.opps[0], beaten = ev.rung < pos, lock = G.calloutLock(ev), et = DR.ROSTER[si][o.reg[1]].rung.et;
      rows.push(h('div', { class: 'lrow' + (beaten ? ' won' : '') + (ev.rung === pos && open ? ' next' : '') },
        h('span', { class: 'lpos' }, '#' + (5 - ev.rung)), h('div', { class: 'grow' }, h('div', {}, o.name), h('div', { class: 'dim gsmall' }, DR.CARS[o.carId].name + ' • runs about ' + et.toFixed(2) + ' (1/4)')),
        beaten ? h('span', { class: 'good gsmall' }, 'BEATEN ') : null,
        lock && !beaten ? h('span', { class: 'dim gsmall' }, '🔒 ' + lock) : btn(beaten ? 'Rematch' : 'Race', function () { race(ev, 'King night: ' + o.name); }, 'small' + (beaten ? '' : ' red'))));
      if (ev.rung === pos && open) rows.push(h('div', { class: 'lrow you' }, h('span', { class: 'lpos' }, '▲'), h('div', { class: 'grow acc' }, 'You'), h('span', {}, '')));
    });
    if (pos >= 5 && !kWon) rows.splice(1, 0, h('div', { class: 'lrow you' }, h('span', { class: 'lpos' }, '▲'), h('div', { class: 'grow acc' }, 'You: #1'), h('span', {}, '')));
    return h('div', { class: 'ladder' }, h('div', { class: 'dim gsmall' }, (open ? '' : 'Clear the ' + DR.secWord(si) + ' sections to open the King event. ') + 'On King nights (the 2nd and 4th Saturday, 9 PM) race up the ladder: each win stays won, and your night ends at your first loss. Beat #1 and the King races you for their car. Any of the five can be raced for pink slips if you have a second car.'), rows);
  }
  // the class standings: you and the regulars, IRP points
  function standingsView(si) {
    var rows = DR.Ladder.standings(si), me = 0;
    rows.forEach(function (r, i) { if (r.me) me = i + 1; });
    return h('div', { class: 'ladder' },
      h('div', { class: 'dim gsmall' }, 'Points: ' + DR.PTS.race + ' for racing an event, +' + DR.PTS.round + ' a round (or callout) won, +' + DR.PTS.win + ' for the win. The top three when you beat the King get a bonus: ' + DR.STAND_BONUS.map(function (k) { return DR.money(DR.STAGES[si].base * k); }).join(' / ') + '.'),
      h('div', { class: 'acc' }, 'You: #' + me + ' of ' + rows.length),
      rows.map(function (r, i) {
        return h('div', { class: 'lrow' + (r.me ? ' you' : '') }, h('span', { class: 'lpos' }, '#' + (i + 1)),
          h('div', { class: 'grow' }, h('div', { class: r.me ? 'acc' : '' }, r.name), r.carId ? h('div', { class: 'dim gsmall' }, DR.CARS[r.carId].name) : null),
          h('span', { class: 'gsmall' }, r.pts + ' pts'));
      }));
  }
  function kingsView(which) {
    return h('div', { class: 'kings' }, Object.keys(DR.KINGS).filter(which || function () { return true; }).map(function (d) {
      var K = DR.KINGS[d], won = G.kingWon(d), lock = G.kingLock(d);
      return h('div', { class: 'kcard' + (won ? ' won' : '') },
        h('div', { class: 'pix acc' }, K.name), h('div', { class: 'dim gsmall' }, UI.brief(K.blurb, K.name, null, 'kings')),
        K.ev ? h('div', { class: 'gsmall' }, K.ev.opps[K.ev.opps.length - 1].name + ' • ' + DR.CARS[K.ev.opps[K.ev.opps.length - 1].carId].name) : null,
        // (the count up to what's needed, a tick once it's there)
        d === 'bracket' || d === 'street' ? (function () { var have = G.themeDone(d === 'street' ? 'noprep' : 'bracket'), need = d === 'street' && DR.KingLadders ? DR.KingLadders.NP_OPEN : DR.KING_EVENTS;
          return h('div', { class: 'gsmall' + (have >= need ? ' good' : '') }, (have >= need ? '✔ ' : '') + (d === 'street' ? 'No-Prep' : 'Bracket') + ' events finished: ' + Math.min(have, need) + ' / ' + need); })() : null,
        won ? h('div', { class: 'good' }, '♛ YOURS') : d === 'circuit' ? (UI.circuitKingRow ? null : h('div', { class: 'dim gsmall' }, 'Not yet.')) :
          lock ? h('div', { class: 'dim gsmall' }, '🔒 ' + lock) : btn(d === 'bracket' ? 'Race the King of the Track' : 'Race the King', function () { DR.Race.raceDay(DR.Race.eventCfg(K.ev, 0), d === 'bracket' ? 'King of the Track' : K.name); }, 'small red'),
        // the King's own ladder: the bracket points, the no-prep list (kings.js);
        // the Circuit King race (cendur.js)
        d === 'circuit' && UI.circuitKingRow ? UI.circuitKingRow(won) : null,
        UI.kingExtra ? UI.kingExtra(d) : null);
    }));
  }
  // the class's events as picture cards (Dec 4): what you can race, soonest
  // first, then what you've cleared this section; a section done folds to one
  // card (tap it to see its events); the next section lies face down; the
  // King's car is the last card (tap it for King nights)
  function evArt(ev) {
    if (ev.type === 'show') return DR.showThumb(DR.showById(ev.show), G.car());
    var o = ev.opps && ev.opps[0];
    if (ev.ladder) {
      var opps = ev.fmt === 'card' ? DR.eventCard(ev) : DR.eventField(ev), R = DR.ROSTER, etOf = function (x) { return R[x.reg[0]][x.reg[1]].et[x.sec]; };
      o = opps.slice().sort(function (a, b) { return etOf(a) - etOf(b); })[0] || o;
    }
    return o ? oppCanvas(G.oppInst(o)) : null;
  }
  function dragKeys() {
    var keys = [];
    DR.STAGES.forEach(function (st) { st.events.concat(st.side).forEach(function (ev) { if (G.eventVisible(ev)) keys.push('d' + ev.id); }); });
    return keys;
  }
  function sectionsView(c) {
    G.checkContracts().forEach(function (m) { UI.toast(m); });
    var st = DR.STAGES[selStage], arriving = !UI.refreshing, nSec = DR.secCount(selStage), king = st.boss, s;
    UI.lseenInit('lseen', dragKeys());
    var live = [], cleared = [], folds = [], down = -1;
    for (s = 0; s < nSec; s++) {
      var open = G.secOpen(selStage, s), done = G.secDone(selStage, s);
      if (!open) { if (down < 0) down = s; continue; }
      st.events.forEach(function (ev) { if (ev.sec !== s || !G.eventVisible(ev)) return; if (!G.eventWon(ev)) live.push(ev); else if (!done) cleared.push(ev); });
      if (done) folds.push(s);
    }
    st.side.forEach(function (ev) { if (ev.type === 'show' && G.eventVisible(ev)) (G.eventWon(ev) ? cleared : live).push(ev); });
    var soon = function (a, b) { return UI.lsoon(DR.evSlot(a)) - UI.lsoon(DR.evSlot(b)); };
    live.sort(soon); cleared.sort(soon);
    var next = live.filter(function (ev) { return !G.eventLock(ev); })[0] || null, mine = [king].concat(st.events, st.side);
    if (arriving && !kingPick) selEv = null;
    if (kingPick) { selEv = king; kingPick = false; }
    if (!selEv || mine.indexOf(selEv) < 0 || (selEv !== king && !G.eventVisible(selEv))) selEv = next || live[0] || king;
    if (selEv !== king) UI.lsee('lseen', 'd' + selEv.id);
    function card(ev) {
      var k = 'd' + ev.id, seen = UI.lseen('lseen', k), won = G.eventWon(ev), lock = G.eventLock(ev), run = ev.ladder && DR.Ladder.runFor(ev);
      var d = ev.dist || (ev.type === 'show' ? 0 : DR.QUARTER);
      return UI.lcard({ cls: 't-' + (ev.cls ? 'class' : ev.type) + (won ? ' won' : '') + (lock && !run ? ' locked' : ''), art: evArt(ev),
        dist: d ? (d > DR.EIGHTH + 1 ? '1/4' : '1/8') + ' MI' : null,
        title: ev.type === 'show' ? DR.showById(ev.show).name : ev.ladder ? DR.themeById(ev.type).name : DR.raceDayName(ev),
        when: UI.lwhen(DR.evSlot(ev)),
        line: run ? '▶ Racing now' : won ? '✓ Cleared' : lock ? '🔒 ' + DR.shortLock(lock) : ev.type === 'show' ? 'Car show' : 'Win ' + DR.money(ev.ladder ? ev.cash : G.eventReward(ev)),
        lineCls: won ? 'good' : lock ? 'dim' : 'acc',
        glyph: ev.cls ? DR.CLASSES[ev.cls].name.split(' ')[0].toUpperCase() : NODE_GLYPH[ev.type] || ev.type,
        sel: ev === selEv, next: ev === next, isNew: !seen, flip: !seen && UI.lflip(k),
        onclick: function () { selEv = ev; UI.lsee('lseen', k); A.click(); UI.refresh(); } });
    }
    var cards = live.concat(cleared).map(card);
    folds.forEach(function (x) {
      var fk = selStage + ':' + x, evs = st.events.filter(function (ev) { return ev.sec === x && G.eventVisible(ev) && G.eventWon(ev); });
      cards.push(UI.lcover('fold', 'SECTION ' + (x + 1) + ' ✓', [evs.length + ' of ' + st.events.filter(function (ev) { return ev.sec === x; }).length + ' cleared', foldOpen[fk] ? 'Tap to fold them away' : 'Tap to see them (run one again)'],
        function () { foldOpen[fk] = !foldOpen[fk]; A.click(); UI.refresh(); }));
      if (foldOpen[fk]) evs.sort(soon).forEach(function (ev) { cards.push(card(ev)); });
    });
    if (down >= 0) cards.push(UI.lcover('down', 'SECTION ' + (down + 1), [st.events.filter(function (ev) { return ev.sec === down; }).length + ' races', 'Clear ' + DR.SEC_NEED + ' in section ' + down + ' to open']
      , function () { UI.toast('Clear ' + DR.SEC_NEED + ' events in section ' + down + ' first'); }));
    // the King: their car (it's the prize), dark until the sections are done
    var kOpp = king.opps[0], kInst = G.oppInst(kOpp), kWon = G.eventWon(king), kLock = G.eventLock(king), kOpen = G.curSec(selStage) >= nSec;
    cards.push(UI.lcard({ cls: 'king t-boss' + (kWon ? ' won' : '') + (kOpen ? '' : ' shadow'), art: oppCanvas(kInst), tag: kWon ? null : 'KING',
      title: 'The King: ' + kOpp.name, when: DR.CARS[kOpp.carId].name + ' • about ' + G.estimate(kInst, DR.QUARTER).et.toFixed(2),
      line: kWon ? '♛ Beaten: the car is yours' : !kOpen ? 'After section ' + nSec : kLock ? '🔒 ' + DR.shortLock(kLock) : 'King nights: race up the ladder', lineCls: kWon ? 'good' : kOpen && !kLock ? 'acc' : 'dim',
      glyph: 'KING', sel: selEv === king, onclick: function () { selEv = king; A.click(); UI.refresh(); } }));
    var row = h('div', { class: 'lrow' }, cards);
    setTimeout(function () { var el = row.querySelector('.lcard.sel'); if (el && arriving) row.scrollLeft = Math.max(0, el.offsetLeft - row.offsetLeft - 8); }, 0);
    var secs = [];
    for (s = 0; s < nSec; s++) secs.push({ label: 'S' + (s + 1), state: G.secDone(selStage, s) ? 'done' : G.secOpen(selStage, s) ? 'cur' : 'future', w: Math.min(G.secWon(selStage, s), DR.SEC_NEED), need: DR.SEC_NEED });
    var days = selStage === 0 ? 'Test & Tune and the Grudge Night run on Wednesday nights, Shootouts on Saturdays, Street on Friday nights' : selStage === 1 ? 'Shootouts run on Saturdays, Grudge Nights on Wednesday nights, Brackets on Sundays, No-Prep on Saturday nights, Street on Friday nights' : 'Heads-Up runs on Saturdays, No-Prep on Saturday nights, Brackets on Sundays, Street on Friday nights';
    var prog = UI.lprogress(secs, { label: kWon ? 'KING ♛' : 'KING', state: kWon ? 'done' : kOpen ? 'cur' : 'future' },
      UI.info('The ladder', ['Clear ' + DR.SEC_NEED + ' of a section\'s 4 events to open the next section: win the race, or beat the target at a Test & Tune.', days + ': each every week, one entry a week. Lose one and you can run it again at once, for its entry.', 'After the ' + DR.secWord(selStage) + ' sections comes the King event; beating the King opens the next class.']));
    var nx = DR.STAGES[selStage + 1], teaser = nx && !G.stageUnlocked(selStage + 1) ? h('div', { class: 'gsmall dim lnextcls' }, 'Next: Class ' + (selStage + 2) + ', ' + nx.name + ' (beat the King)') : null;
    var detail = selEv === king ? h('div', { class: 'ecard kingcard' }, h('div', { class: 'plvl' }, 'KING NIGHTS'), kingView(selStage)) : eventCard(selEv, selEv === next);
    return h('div', { class: 'rwrap' }, h('div', { class: 'rleft' }, prog, row, teaser), h('div', { class: 'rdetail' }, detail, sponsorCard(c)));
  }
  function sponsorCard(c) {
    var sp = c.sponsor[selStage];
    if (!sp) return h('div', { class: 'spcard empty' }, h('div', { class: 'plvl' }, 'SPONSOR'), h('div', { class: 'dim' }, UI.brief('Sponsors pay a signing bonus and a bonus per win. The boss only races sponsored drivers. Fulfill the contract for a big bonus plus a free car and a new garage slot.', 'Sponsors')),
      btn('Choose Sponsor', function () { sponsorPicker(selStage); }, 'small go'));
    var info = DR.sponsorById(sp.id), pr = G.contractProgress(selStage);
    return h('div', { class: 'spcard', style: { borderLeftColor: info.col } },
      h('div', { class: 'plvl' }, 'SPONSOR'), h('div', { class: 'pix', style: { color: info.col } }, info.name),
      h('div', { class: 'gsmall dim' }, '+' + DR.money(sp.perWin) + ' per win • contract: ' + DR.money(sp.bonus) + ' + a free car' + (sp.paid ? ' (paid)' : '')),
      pr.lines.map(function (l) { return h('div', { class: 'gsmall ' + (l[2] ? 'good' : '') }, (l[2] ? '✔ ' : '• ') + l[0] + ': ' + l[1]); }));
  }
  function oppCanvas(oi) { return UI.lazyPreview('ecv', oi, { aspect: 0.42 }); }
  function showCard(ev) {
    var sh = DR.showById(ev.show), lock = G.eventLock(ev), won = G.eventWon(ev), issue = G.car() ? G.carIssue(G.car(), ev) : '';
    return h('div', { class: 'ecard t-show' + (lock ? ' locked' : '') + (won ? ' won' : '') },
      h('div', { class: 'ecvwrap' }, DR.showThumb(sh, G.car()), h('span', { class: 'etype' }, 'CAR SHOW'), won ? h('span', { class: 'ewon' }, 'WON') : null),
      h('div', { class: 'acc ename' }, sh.name),
      h('div', { class: 'dim gsmall' }, sh.where + (sh.night ? ' • night (neon counts)' : '')),
      h('div', { class: 'gsmall acc' }, 'Side event • ' + DR.showGoal(ev).replace(' at the ' + sh.name, '')),
      lock ? h('div', { class: 'warn gsmall' }, '🔒 ' + lock) : null,
      !lock && issue ? h('div', { class: 'warn gsmall' }, '⚠ ' + issue) : null,
      h('div', { class: 'efoot' }, h('span', { class: 'price' }, DR.money(G.eventReward(ev))), h('span', { class: 'dim gsmall' }, sh.entry ? 'Entry ' + DR.money(sh.entry) : 'Free entry'),
        btn('Enter', function () { if (lock || issue) return UI.toast(lock || issue); DR.enterShow(sh, ev); }, 'small ' + (lock || issue ? 'disabled' : 'go'))));
  }
  // a ladder event: what it is, who's in it, the money, where you are in it
  // (the refinement pass, Dec 3) a race day goes with your last load; (owner,
  // Dec 8: the small "Change load" link was too easy to miss) a full line on
  // the card says how the car gets there, and a tap opens the load-up sheet
  function changeLoad(ev, raceBtn, ok) {
    var P = DR.Pit, last = P && P.state && P.state().last;
    if (!ok || !UI.loadUp || !last || !last.way) return null;
    var inst = G.car(), lw = last.way, w = inst && P.ways ? P.ways(inst).filter(function (x) { return x.haul === lw.haul && (x.trailer || null) === (lw.trailer || null); })[0] : null;
    var short = !w ? 'Pick how' : w.haul === 'flatbed' ? 'Flatbed' : w.haul === 'tow' ? 'Tow it' : w.trailer ? 'Drive + trailer' : 'Drive it';
    return h('button', { class: 'pchip waychip', title: 'Getting there: ' + (w ? w.label : 'pick at the entry') + '. Tap to change.', onclick: function (e) { e.stopPropagation(); UI.loadFull = ev.id; raceBtn.click(); } }, (w && w.haul !== 'drive' ? '🚚 ' : '🚗 ') + short + ' ▾');
  }
  UI.changeLoad = changeLoad;
  function ladderCard(ev, isNext) {
    var th = DR.themeById(ev.type), lock = G.eventLock(ev), won = G.eventWon(ev), run = DR.Ladder.runFor(ev), c = G.careerState();
    var issue = G.car() ? G.carIssue(G.car(), ev) : '';
    var opps = ev.fmt === 'card' ? DR.eventCard(ev) : DR.eventField(ev), R = DR.ROSTER, rerun = !run && !lock && G.rerunOk && G.rerunOk(ev);
    var etOf = function (o) { return R[o.reg[0]][o.reg[1]].et[o.sec]; };
    var quick = opps.slice().sort(function (a, b) { return etOf(a) - etOf(b); })[0], show = run ? DR.Ladder.opponent(ev, run) || quick : quick;
    var last = c.lastRun && c.lastRun.id === ev.id ? c.lastRun : null;
    var rnames = ev.fmt === 'elim' ? DR.Ladder.ROUND_NAMES(ev).map(function (x) { return x === 'Round 1' ? 'round 1' : 'the ' + x.toLowerCase(); }) : [];
    var lastText = !last ? '' : ev.fmt === 'card' ? 'Last time: ' + last.wins + ' of ' + last.n + (last.won ? ', done' : '')
      : ev.fmt === 'tt' ? 'Last time: ' + (last.best ? 'best ' + last.best.toFixed(3) : 'no time') + (last.won ? ', target beaten' : '')
      : ev.fmt === 'shoot' ? (last.bo ? 'Last time: ' + (last.won ? 'won ' : 'lost ') + last.bo[0] + '-' + last.bo[1] : 'Last time: no Shootout')
      : last.won ? 'Last time: you won it' : 'Last time: out in ' + (rnames[last.myWins || 0] || 'the final');
    var unl = G.nextUnlocks(ev);
    var cls = 'ecard t-' + ev.type + (lock && !run ? ' locked' : '') + (won ? ' won' : '') + (isNext ? ' next' : '');
    var money = ev.fmt === 'elim' ? 'Entry ' + DR.money(ev.entry) + ' • winner ' + DR.money(ev.cash) + ', runner-up ' + DR.money(Math.round(ev.cash * DR.ROUND_PAY[3] / 10) * 10) + ', semi ' + DR.money(Math.round(ev.cash * DR.ROUND_PAY[2] / 10) * 10)
      : ev.fmt === 'tt' ? 'No entry • beat the target: ' + DR.money(ev.cash)
      : ev.fmt === 'shoot' ? 'Entry ' + DR.money(ev.entry) + ' • win it: ' + DR.money(ev.cash)
      : DR.money(Math.round(ev.cash * 1.25 / opps.length / 10) * 10) + ' a ' + (ev.type === 'grudge' ? 'race' : 'callout') + ' won • no entry';
    var slow = opps.slice().sort(function (a, b) { return etOf(b) - etOf(a); })[0];
    var who = ev.fmt === 'elim' ? ev.size + ' cars: you and ' + opps.length + ' regulars' + (ev.type === 'noprep' ? '' : ' (the quickest, ' + quick.name + ', runs about ' + etOf(quick).toFixed(2) + ' on a prepped 1/4)')
      : ev.fmt === 'tt' ? 'The target: ' + DR.Ladder.ttTarget(ev).toFixed(3) + ', the middle of the class\'s regulars on this strip tonight'
      : ev.fmt === 'shoot' ? 'You meet the regular whose time trial is nearest yours: they run about ' + etOf(slow).toFixed(2) + ' to ' + etOf(quick).toFixed(2) + ' on a prepped 1/4'
      : (ev.type === 'grudge' ? 'The card: ' : 'Callouts: ') + opps.map(function (o) { return o.name; }).join(' → ');
    // a poster (the refinement pass, Dec 3): the rest is in Details
    var surf = { prep: 'Prepped', noprep: 'No-prep', street: 'Street' }[DR.evCond(ev).surface] || '';
    var stake = Math.round(ev.cash * 1.25 / opps.length / 10) * 10;
    var field = ev.fmt === 'elim' ? ev.size + ' cars' : ev.fmt === 'tt' ? 'vs the clock' : ev.fmt === 'shoot' ? 'best of 3' : opps.length + (ev.type === 'grudge' ? ' races' : ' callouts');
    var raceBtn = btn(run ? 'Continue' : rerun ? 'Run it again' + (ev.entry ? ' ' + DR.money(ev.entry) : '') : ev.entry ? 'Enter ' + DR.money(ev.entry) : 'Race', function () {
          if ((lock && !run) || issue) return UI.toast(lock || issue);
          if (run) return UI.Pit ? UI.show(UI.Pit, ev) : DR.Ladder.go(ev);
          // still in another event today: leave it first
          var other = DR.Ladder.run(), oev = other && other.id !== ev.id && DR.Ladder.evById(other.id);
          if (oev) return UI.confirm('You\'re still in the ' + DR.raceDayName(oev) + ' (' + DR.Ladder.stepLabel({ ev: oev }).split(':')[0] + '). Leave it for this one? Points for what you raced, no purse for the rounds you don\'t run.', function () { DR.Ladder.withdraw(oev); UI.refresh(); }, 'Leave it');
          // to the track (the clock jumps to the gates if it isn't on yet), in,
          // and to your pit
          var enterIt = function () {
            var goIn = function (pack) { var w = DR.Ladder.enter(ev, pack); if (w) return UI.toast(w); if (UI.Pit) UI.show(UI.Pit, ev); else DR.Ladder.go(ev); };
            // the load-up: how the car gets there, what goes with it
            if (UI.loadUp) return UI.loadUp(ev, goIn);
            UI.confirm(DR.raceDayName(ev) + ': ' + (ev.entry ? 'pay the ' + DR.money(ev.entry) + ' entry and ' : '') + (rerun ? 'run it again?' : 'go in? It\'s one entry a week.'), function () { goIn(null); }, ev.entry ? 'Enter' : 'Go');
          };
          if (G.slotGate) G.slotGate(DR.evSlot(ev), DR.raceDayName(ev), enterIt); else enterIt();
        }, 'erace ' + ((lock && !run) || issue ? 'disabled' : 'red'));
    return UI.poster({ cls: cls.replace(/^ecard /, ''),
      art: oppCanvas(G.oppInst(show)), tag: ev.cls ? DR.CLASSES[ev.cls].name.toUpperCase() : th.name.toUpperCase(),
      badges: [won ? h('span', { class: 'ewon' }, 'DONE') : null, isNext ? h('span', { class: 'enext' }, 'NEXT UP') : null],
      title: DR.raceDayName(ev), when: G.whenText ? G.whenText(DR.evSlot(ev)) : DR.raceDayWhen(ev),
      chips: [ev.dist > DR.EIGHTH + 1 ? '1/4 mi' : '1/8 mi', surf, field, ev.fmt === 'card' ? DR.money(stake) + ' a win' : 'Win ' + DR.money(ev.cash), ev.entry ? 'Entry ' + DR.money(ev.entry) : 'No entry', ev.cls ? DR.CLASSES[ev.cls].name : null],
      gift: unl.length && !won,
      status: run ? '▶ In it now: ' + DR.Ladder.stepLabel({ ev: ev }) + (ev.fmt === 'card' ? ' (' + run.wins + ' won)' : '') : lastText ? h('div', { class: 'dim gsmall' }, lastText + (rerun ? ' • run it again now' : '')) : null,
      note: !lock && G.countsForContract(ev) ? '★ Counts for your ' + DR.sponsorById(G.careerState().sponsor[ev.stage].id).name + ' contract' : null,
      warn: !lock && issue ? issue : null, lock: lock && !run ? lock : null,
      details: [h('div', { class: 'gsmall' }, UI.brief(DR.evBlurb ? DR.evBlurb(ev) : th.blurb, th.name || DR.raceDayName(ev), 400, 'dragcareer')),
        ev.cls ? h('div', { class: 'gsmall acc' }, 'Class rule: ' + DR.CLASSES[ev.cls].rule) : null,
        h('div', { class: 'dim gsmall' }, who),
        ev.stage === 1 && ev.type === 'bracket' ? 'Your first brackets: you set a dial-in, the time you expect to run. The slower dial leaves first by the difference, so any car can win; run quicker than your dial and you break out and lose.' : null,
        h('div', { class: 'gsmall' }, money),
        G.car() ? h('div', { class: 'dim gsmall' }, '−' + DR.money(DR.runCost(G.spec(G.car())).total) + ' a pass') : null],
      way: changeLoad(ev, raceBtn, !run && !lock && !issue),
      foot: [raceBtn] });
  }
  function eventCard(ev, isNext) {
    if (ev.ladder) return ladderCard(ev, isNext);
    if (ev.type === 'show') return showCard(ev);
    var T = DR.EVENT_TYPES[ev.type], lock = G.eventLock(ev), won = G.eventWon(ev), o = ev.opps[0], oi = G.oppInst(o);
    var issue = G.car() ? G.carIssue(G.car(), ev) : '';
    var who = ev.opps.length > 1 ? ev.opps.map(function (x) { return x.name; }).join(' → ') : o.name;
    var cls = 'ecard t-' + ev.type + (lock ? ' locked' : '') + (won ? ' won' : '') + (isNext ? ' next' : '');
    return h('div', { class: cls },
      h('div', { class: 'ecvwrap' }, oppCanvas(oi), h('span', { class: 'etype' }, ev.type === 'boss' ? 'KING' : ev.cls ? DR.CLASSES[ev.cls].name.toUpperCase() : T.name), won ? h('span', { class: 'ewon' }, 'WON') : null,
        isNext ? h('span', { class: 'enext' }, 'NEXT UP') : null),
      h('div', { class: 'pix small' }, DR.raceDayName(ev)),
      h('div', { class: 'dim gsmall' }, DR.raceDayWhen(ev) + ' • ' + (DR.SURFACES[DR.evCond(ev).surface] || {}).name),
      h('div', { class: 'acc ename' }, who),
      h('div', { class: 'dim gsmall' }, DR.CARS[o.carId].name),
      ev.cls ? h('div', { class: 'gsmall acc' }, 'Side race • ' + DR.CLASSES[ev.cls].rule) : null,
      ev.unlocks.length && !won ? h('div', { class: 'pchips' }, h('span', { class: 'pchip gift', title: 'Winning it opens something new' }, '🔓')) : null,
      lock ? h('div', { class: 'warn gsmall' }, '🔒 ' + lock) : null,
      !lock && G.countsForContract(ev) ? h('div', { class: 'acc gsmall' }, '★ A win here counts for your ' + DR.sponsorById(G.careerState().sponsor[ev.stage].id).name + ' contract') : null,
      !lock && issue ? h('div', { class: 'warn gsmall' }, '⚠ ' + issue) : null,
      h('div', { class: 'efoot' }, h('span', { class: 'price' }, DR.money(G.eventReward(ev))), G.car() ? h('span', { class: 'dim gsmall' }, '−' + DR.money(DR.runCost(G.spec(G.car())).total) + ' run') : null,
        btn('Race', function () { if (lock || issue) return UI.toast(lock || issue); DR.Race.raceDay(DR.Race.eventCfg(ev, 0)); }, 'erace ' + (lock || issue ? 'disabled' : 'red'))));
  }
  UI.eventCard = eventCard;
  // An event day: everything running at the strip (or on the street) at
  // once, on one page. Pick a race; after it, you're back here till the
  // event closes.
  UI.EventDay = function (arg) {
    var now = G.now(), e = G.dayAgenda(arg.d0).filter(function (x) { return x.event === arg.event; })[0], title = DR.EVENT_DAYS[arg.event];
    var back = function () { UI.show(UI.RaceMenu, 'week'); }, body;
    if (!e) {
      UI.eventReturn = null;
      body = h('div', { class: 'col', style: { gap: '8px' } }, h('div', { class: 'dim' }, 'Nothing left to race at this one: it\'s over, or you\'ve won it all.'), btn('Back to your week', back, 'primary'));
    } else {
      var on = e.t <= now && now < e.end, ids = [];
      e.items.forEach(function (it) { it.evs.forEach(function (ev) { ids.push(ev.id); }); });
      UI.eventReturn = { ids: ids, end: e.end, name: title, go: function () { UI.show(UI.EventDay, arg); } };
      var head = h('div', { class: 'evdayhead' + (on ? ' on' : '') },
        h('div', { class: 'grow' }, h('div', { class: 'pix small acc' }, title.toUpperCase()), h('div', { class: 'gsmall acc' }, on ? 'ON NOW • till ' + DR.Cal.hourText(Math.floor(e.end % 24)) : DR.Cal.fmt(e.t, { long: true }) + ' (in ' + DR.Cal.dur(e.t - now) + ')'),
          h('div', { class: 'gsmall dim' }, 'Enter as many as your car fits: each race takes its own time. A second car can run what this one can\'t.')),
        on ? null : btn('Go there (' + DR.Cal.dur(e.t - now) + ')', function () { UI.goThere(e.t, title, function () { UI.refresh(); }); }, 'small go'));
      var warns = [], cards = [];
      e.items.forEach(function (it) {
        var why = null; try { why = it.why ? it.why() : null; } catch (x) { /* ignore */ }
        if (why) warns.push(h('div', { class: 'row', style: { alignItems: 'center', gap: '8px' } }, h('span', { class: 'gsmall warn grow' }, '⚠ ' + it.short + ': ' + why.msg), btn(why.fix[0], why.fix[1], 'small')));
        it.evs.forEach(function (ev) { cards.push(eventCard(ev)); });
      });
      body = [head].concat(warns, [h('div', { class: 'egrid' }, cards)]);
    }
    return h('div', { class: 'screen' }, UI.top('RACE DAY', back, h('span', { class: 'topcar' }, bestText(G.car()))),
      h('div', { class: 'evdaybody' }, body));
  };
  UI.sponsorPicker = function (si) { sponsorPicker(si); };
  function sponsorPicker(si) {
    var offers = G.sponsorOffers(si), close;
    var rows = offers.map(function (o) {
      var k = o.contract, req = [DR.Sponsor ? DR.Sponsor.contractText(k, o.prod).replace(/^w/, 'W') : 'Win ' + k.spon + ' sponsor races'];
      if (!DR.Sponsor && k.street) req.push('win ' + k.street + ' street races');
      if (!DR.Sponsor && k.stars) req.push('reach a ' + (Math.round(k.stars * 100) / 100) + '-star visual rating');
      if (!DR.Sponsor && o.prod) req[0] += ' with ' + o.prod + ' on the car';
      return h('div', { class: 'spcard', style: { borderLeftColor: o.col } },
        h('div', { class: 'pix', style: { color: o.col } }, o.name + (o.assoc ? ' ★' : '')), h('div', { class: 'dim' }, o.pitch),
        h('div', { class: 'gsmall' }, 'Contract: ' + req.join(', ') + '.'),
        h('div', { class: 'good gsmall' }, 'Signing ' + DR.money(o.sign) + ' • ' + DR.money(o.stipend) + ' every race day • ' + DR.money(o.perWin) + ' per win • ' + DR.money(o.bonus) + ' and a free car when fulfilled'),
        o.disc || o.fuelDisc ? h('div', { class: 'acc gsmall' }, o.disc ? Math.round(o.disc.pct * 100) + '% off ' + (DR.UNLOCK_NAMES[o.disc.grp] || o.disc.grp).toLowerCase() + ' parts while signed' : Math.round(o.fuelDisc * 100) + '% off race fuel while signed') : null,
        btn('Sign', function () { G.signSponsor(si, o); A.cash(); close(); UI.toast('Signed with ' + o.name + '! Fulfill the contract to earn a free car.'); UI.refresh(); }, 'small go'));
    });
    close = UI.modal([h('h2', {}, 'Class ' + (si + 1) + ' sponsors'), h('p', { class: 'dim' }, 'You can only sign one per class, so choose carefully.'), h('div', { class: 'col' }, rows), btn('Not yet', function () { close(); }, 'small')]);
  }

  // little track postcards for the test & tune cards
  function trackThumb(kind) {
    var c = h('canvas', { class: 'ecv', width: 160, height: 70 }), x = c.getContext('2d'), i;
    x.imageSmoothingEnabled = false;
    if (kind === 'street') {
      x.fillStyle = '#070912'; x.fillRect(0, 0, 160, 70);
      for (i = 0; i < 25; i++) { x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect((i * 37) % 160, (i * 13) % 26, 1, 1); }
      for (i = 0; i < 160; i += 26) { x.fillStyle = '#141a2c'; x.fillRect(i, 22 - (i % 3) * 4, 22, 28 + (i % 3) * 4); x.fillStyle = '#ffd27a'; x.fillRect(i + 4, 28, 3, 2); x.fillRect(i + 12, 34, 3, 2); }
      x.fillStyle = '#1b1c22'; x.fillRect(0, 50, 160, 20); x.fillStyle = '#d8d8d8'; for (i = 0; i < 160; i += 20) x.fillRect(i, 60, 10, 1);
      [30, 110].forEach(function (lx) { x.fillStyle = '#333'; x.fillRect(lx, 18, 2, 32); x.fillStyle = '#ffdd88'; x.fillRect(lx - 4, 17, 8, 2); x.fillStyle = 'rgba(255,220,140,.12)'; x.beginPath(); x.moveTo(lx - 3, 19); x.lineTo(lx + 4, 19); x.lineTo(lx + 16, 60); x.lineTo(lx - 15, 60); x.fill(); });
    } else {
      var g = x.createLinearGradient(0, 0, 0, 40); g.addColorStop(0, '#4d8fe0'); g.addColorStop(1, '#bfe0ff');
      x.fillStyle = g; x.fillRect(0, 0, 160, 40);
      x.fillStyle = '#6b7380'; x.fillRect(10, 22, 70, 18); x.fillStyle = '#8a93a2'; for (i = 0; i < 4; i++) x.fillRect(10, 24 + i * 4, 70, 1);
      x.fillStyle = '#2e7d4f'; x.fillRect(0, 38, 160, 4);
      x.fillStyle = '#3a3d44'; x.fillRect(0, 42, 160, 28); x.fillStyle = '#26282d'; x.fillRect(0, 50, 160, 6); x.fillRect(0, 62, 160, 6);
      x.fillStyle = '#fff'; x.fillRect(0, 58, 160, 1);
      x.fillStyle = '#222'; x.fillRect(120, 22, 4, 20); ['#ffcc00', '#ffcc00', '#ffcc00', '#2bd45a'].forEach(function (cc, k) { x.fillStyle = cc; x.fillRect(118, 23 + k * 4, 3, 3); x.fillRect(123, 23 + k * 4, 3, 3); });
      if (kind === 'eighth') { x.fillStyle = '#d23a3a'; x.fillRect(60, 42, 2, 28); }
    }
    return c;
  }
  function testView(inst) {
    var runs = [
      ['quarter', '1/4 Mile', 'Prepped strip, daytime.', { mode: 'test', dist: DR.QUARTER, theme: 'strip', grip: 1, night: false }, inst.best && inst.best.q],
      ['quarter', '1/4 Mile Night', 'Prepped strip under the lights: a colder track that grips less.', { mode: 'test', dist: DR.QUARTER, theme: 'strip', grip: 1, night: true }, null],
      ['eighth', '1/8 Mile', 'Half the track, all about the launch.', { mode: 'test', dist: DR.EIGHTH, theme: 'strip', grip: 1, night: false }, inst.best && inst.best.e],
      ['street', 'No-Prep 1/8', 'The old airfield at night: bare concrete, no traction compound.', { mode: 'test', dist: DR.EIGHTH, theme: 'street', grip: 0.92, surface: 'noprep', night: true }, null],
      ['street', 'Street 1/8', 'A closed-off road at night: dusty asphalt.', { mode: 'test', dist: DR.EIGHTH, theme: 'street', grip: 0.85, surface: 'street', night: true }, null]];
    var grid = h('div', { class: 'egrid' });
    runs.forEach(function (r) {
      grid.appendChild(h('div', { class: 'ecard t-test' }, h('div', { class: 'ecvwrap' }, trackThumb(r[0])),
        h('div', { class: 'acc ename' }, r[1]), h('div', { class: 'dim gsmall' }, r[2]),
        h('div', { class: 'efoot' }, h('span', { class: 'gsmall acc' }, r[4] ? 'Best ' + r[4].toFixed(3) + 's' : 'No runs yet'),
          btn('Run', function () { DR.Race.start(r[3]); }, 'small go'))));
    });
    return h('div', {}, h('div', { class: 'stagehead' }, h('div', { class: 'grow' }, h('div', { class: 'plvl' }, 'DRAG TEST & TUNE'), h('div', { class: 'pix acc' }, 'Solo passes'),
      h('div', { class: 'dim' }, 'Nothing on the line: dial in your tune; best times are kept. Open weekdays noon–10 PM, weekends 9–5' + (G.whenText ? ' (' + (G.slotOpen('tnt') ? 'on now' : 'next: ' + G.whenText('tnt')) + ')' : '') + '.'))), UI.licenseCard ? UI.licenseCard(inst) : null, grid);
  }

  // ---------------------------------------------------------------- TUNE
  var TUNE_ICONS = { Engine: 'engine', Drivetrain: 'trans', Tires: 'rtires', Suspension: 'springs', Nitrous: 'nitrous' };
  var tuneGroup = 'Engine';
  function slider(label, val, mn, mx, step, unit, onchange, fmt, onReset) {
    var dec = step < 0.1 ? 2 : step < 1 ? 1 : 0;
    var vEl = h('span', { class: 'val' });
    function show(v) { var f = fmt && fmt(v); vEl.textContent = f || (Number(v).toFixed(dec) + ' ' + unit); }
    var inp = h('input', { type: 'range', min: mn, max: mx, step: step, value: val });
    inp.addEventListener('input', function () { var v = parseFloat(inp.value); show(v); onchange(v); });
    show(val);
    // ↺ puts a changed setting back to its default
    var rs = onReset ? h('button', { class: 'treset', title: 'Back to default', onclick: function (e) { e.stopPropagation(); onReset(); } }, '↺') : null;
    return h('div', { class: 'tune-row' }, h('div', { class: 'lab' }, h('span', {}, label, rs), vEl), inp);
  }
  // copy one setting from the car into every saved setup (the ⇉ next to a
  // setting): a rev limiter or a boost change goes into the street tune and
  // the strip tune at once
  function allSetupsBtn(inst, key, label) {
    var setups = inst.setups || [];
    if (!setups.length) return null;
    return h('button', { class: 'treset tall', title: 'Put this setting in every saved setup', onclick: function (e) {
      e.stopPropagation();
      var v = inst.tune[key];
      setups.forEach(function (st) { st.tune = st.tune || {}; if (v == null) delete st.tune[key]; else st.tune[key] = JSON.parse(JSON.stringify(v)); });
      G.save(); UI.toast(label + ' set in all ' + setups.length + ' setup' + (setups.length > 1 ? 's' : ''));
    } }, '⇉ all');
  }
  UI.Tune = function () {
    memory(); remember();
    var inst = G.car(), S = G.spec(inst);
    var rail = h('div', { class: 'srail' }, Object.keys(TUNE_ICONS).map(function (g) {
      return railItem(TUNE_ICONS[g], 3, g, g === tuneGroup, function () { tuneGroup = g; UI.refresh(); });
    }));
    var list = h('div', { class: 'col' }), lockedRows = [];
    var statBox = h('div', { class: 'tstats' }), statInner = h('div');
    var pv = h('canvas', { class: 'preview' }); DR.drawPreview(pv, inst, { aspect: 0.36 });
    statBox.appendChild(pv); statBox.appendChild(statInner);
    var timer = 0, plateNote = null;
    function plateLine() {
      if (!plateNote || !DR.Rating) return;
      var x = {}, k; for (k in inst) x[k] = inst[k]; delete x.plateOut;
      var hp = Math.round(DR.buildSpec(x).peakHp), c = DR.Rating.circuit(inst);
      plateNote.textContent = (DR.plateStep(inst) ? 'In: ' + hp + ' hp, circuit ' + DR.Rating.text(c) + '.' + (inst.plateOut ? ' Out now (drag): it goes back in for your next circuit race.' : '') : 'No plate in: ' + hp + ' hp, circuit ' + DR.Rating.text(c) + '.');
    }
    function recalc() {
      clearTimeout(timer);
      timer = setTimeout(function () {
        plateLine();
        var S2 = G.spec(inst), best = inst.best || {};
        DR.drawPreview(pv, inst, { aspect: 0.36 });   // ride height / rake show on the car
        statInner.innerHTML = '';
        [gst('POWER', UI.fmtHp(S2.peakHp) + ' @ ' + S2.peakHpRpm, 'acc'), gst('TORQUE', Math.round(S2.peakTq) + ' lb-ft'),
          S2.nosHp ? gst('NITROUS', '+' + S2.nosHp + ' hp') : null, gst('REDLINE', S2.red + ' rpm'),
          S2.dsl ? gst('EXHAUST', Math.round(S2.egtPk / 10) * 10 + ' F', S2.egtPk > 1700 ? 'bad' : S2.egtPk > 1450 ? 'warn' : '') : null,
          gst('BEST 1/8', best.e ? best.e.toFixed(3) + 's' : '—', 'good'),
          gst('BEST 1/4', best.q ? best.q.toFixed(3) + 's' : '—', 'good')].concat(UI.riskBox(S2)).forEach(function (el) { if (el) statInner.appendChild(el); });
        // (a ride height that puts the tires into the wheel wells)
        (S2.fitIssues || []).forEach(function (f) { statInner.appendChild(h('div', { class: 'warnbox' }, 'Can\'t race like this: ' + f.text + '.')); });
      }, 120);
    }
    DR.TUNE_DEFS.forEach(function (def) {
      if (def.group !== tuneGroup) return;
      var unlocked = def.show(S);
      if (!unlocked && def.only && !def.only(S)) return;   // (a setting this kind of car never gets)
      if (!unlocked) { var rq = def.reqFor ? def.reqFor(S) : null, req = rq ? rq[0] : def.req, reqS = rq ? rq[1] : def.reqShort; lockedRows.push(h('div', { class: 'tune-row locked' }, h('span', { class: 'lab' }, '🔒 ' + def.label, UI.info(def.label, [req + '.', (S.drive === 'FWD' && def.helpFwd) || def.help])), h('span', { class: 'help' }, reqS || req.replace(/^Requires /, 'Needs ')))); return; }
      if (def.key === 'gears') {
        var gg = h('div', { class: 'gear-grid' });
        S.tune.gears.forEach(function (g, gi) {
          gg.appendChild(slider('Gear ' + (gi + 1), g, 0.5, 4.5, 0.01, ':1', function (v) {
            var arr = (inst.tune.gears || S.tune.gears).slice(); arr[gi] = v; inst.tune.gears = arr; DR.syncSetup(inst); G.save(); recalc();
          }));
        });
        list.appendChild(h('div', { class: 'tune-row' }, h('div', { class: 'lab' }, h('span', {}, def.label,
          inst.tune.gears ? h('button', { class: 'treset', title: 'Back to default', onclick: function () { delete inst.tune.gears; DR.syncSetup(inst); G.save(); UI.refresh(); } }, '↺') : null, allSetupsBtn(inst, 'gears', def.label), def.help ? UI.info(def.label, def.help) : null)), gg));
        return;
      }
      if (def.key === 'gearBoost') {
        var gb = h('div', { class: 'gear-grid' });
        S.tune.gearBoost.forEach(function (b, gi) {
          gb.appendChild(slider('Gear ' + (gi + 1), b, def.min(S), def.max(S), 0.5, 'psi', function (v) {
            var arr = (inst.tune.gearBoost || S.tune.gearBoost).slice(); arr[gi] = v; inst.tune.gearBoost = arr; DR.syncSetup(inst); G.save(); recalc();
          }, function (v) { return v >= S.tune.boost ? 'Full (' + S.tune.boost + ')' : v.toFixed(1) + ' psi'; }));
        });
        list.appendChild(h('div', { class: 'tune-row' }, h('div', { class: 'lab' }, h('span', {}, def.label,
          inst.tune.gearBoost ? h('button', { class: 'treset', title: 'Back to default', onclick: function () { delete inst.tune.gearBoost; DR.syncSetup(inst); G.save(); UI.refresh(); } }, '↺') : null, allSetupsBtn(inst, 'gearBoost', def.label), UI.info(def.label, def.help))), gb));
        return;
      }
      var row = slider(def.label, S.tune[def.key], def.min(S), def.max(S), def.step, def.unit, function (v) { inst.tune[def.key] = v; DR.syncSetup(inst); G.save(); recalc(); }, (def.fmt ? function (v) { return def.fmt(v, S); } : null) || (def.key === 'tcSlip' ? function (v) { return v === 0 ? 'OFF' : null; } : null),
        inst.tune[def.key] != null ? function () { delete inst.tune[def.key]; DR.syncSetup(inst); G.save(); UI.refresh(); } : null);
      var ab = allSetupsBtn(inst, def.key, def.label), labSpan = row.querySelector('.lab span');
      if (ab && labSpan) labSpan.appendChild(ab);
      // (QoL, Nov 28) what it does behind "?"; one short line stays where it
      // helps the choice: the tire's ideal pressure, the boost range
      var why = [def.key === 'boost' && S.dsl ? 'On a diesel boost is air: more of it burns the fuel cleaner and cooler (and lets more fuel make power). The head gasket sets the limit: about ' + S.headPsi + ' psi.' : (S.drive === 'FWD' && def.helpFwd) || def.help];
      if (def.key === 'boost' && !S.dsl && S.knock < 90) why.push('Charge at full boost: ' + Math.round(S.iat) + ' C (' + Math.round(S.iat * 1.8 + 32) + ' F). This engine (' + S.cr + ':1) knocks past about ' + S.knock + ' psi on this fuel (' + S.knockLo + ' at peak torque, ' + S.knockHi + ' up top). Past it the tune pulls timing: each psi adds less and the exhaust runs hotter (engine risk climbs to about 3% a pass where power stops climbing, at about ' + S.knockTop + ' psi), and further it detonates.' + (S.nosKnock ? ' With the nitrous spraying it knocks about ' + S.nosKnock + ' psi sooner (' + DR.knockSafe(S) + ' psi).' : ''));
      if (def.key === 'boost') why.push(h('div', {}, h('div', { class: 'plvl' }, 'RANGE ' + (S.boostMin || 0) + '-' + S.maxBoost + ' PSI: WHY'), DR.boostWhy(S).map(function (l) { return h('p', {}, '• ' + l); })));
      if (def.key === 'jets' && !G.state.settings.sim) why.push('Best power is right on to a touch rich (about 12.5-12.8:1).' + ((DR.getOption('logger', inst).log || 0) >= 1 ? '' : ' A data logger (Fuel & Spark) adds a wideband for the exact number.') + ' The tuner can jet it for you.');
      if (labSpan) labSpan.appendChild(UI.info(def.label, why));
      var short = def.key === 'wgSpring' && S.wgMaxI != null && S.wgMaxI < DR.WG_SPRINGS.length - 1 ? 'Up to ' + DR.WG_SPRINGS[S.wgMaxI] + ' psi: ' + (S.wgCapWhy || 'the system') + ' takes no more boost, so a stiffer spring would hold the gate shut.' : def.key === 'psi' ? 'Ideal: ' + S.tire.optP + ' psi.' : def.key === 'boost' && S.boostWhy && S.boostWhy.carb && !S.boostWhy.carb.psi ? 'No boost: the ' + S.boostWhy.carb.name + ' can\'t take it. It needs ' + DR.carbNeeds(S.boostWhy.type) + '.' : def.key === 'boost' ? 'Range ' + (S.boostMin || 0) + '-' + S.maxBoost + ' psi' + (S.dsl ? '; the head gasket holds about ' + S.headPsi + ' psi.' : S.knock < S.maxBoost ? '; knocks past about ' + S.knock + ' psi on this fuel.' : '.') : '';
      if (short) row.appendChild(h('div', { class: 'help' }, short));
      // (owner, Dec 7) the plate: the power and the circuit rating it gives
      if (def.key === 'plate') { plateNote = h('div', { class: 'help' }); row.appendChild(plateNote); }
      // jets: how the plugs read (any data logger brings a wideband: the
      // exact air/fuel ratio)
      if (def.key === 'jets') {
        var wb = (DR.getOption('logger', inst).log || 0) >= 1, rd = DR.carbRead(S, DR.AMBIENT_C);
        row.appendChild(h('div', { class: 'boostwhy' }, h('div', { class: 'plvl' }, (wb ? 'WIDEBAND' : 'PLUG READING') + ' (' + S.carb.name.toUpperCase() + ')'),
          h('div', { class: 'help' }, '• Plugs: ' + rd.text + (wb ? '. Wideband: ' + rd.afr + ':1' : ''))));
      }
      list.appendChild(row);
    });
    if (!list.children.length) list.appendChild(h('div', { class: 'dim' }, lockedRows.length ? 'Nothing to adjust yet: every setting here needs a part first.' : 'Nothing to adjust here yet.'));
    // settings that need a part sit at the bottom, one line each
    if (lockedRows.length) list.appendChild(h('div', { class: 'tlocked' }, h('h3', {}, 'NEEDS A PART (' + lockedRows.length + ')'), lockedRows));
    recalc();
    // which saved setup the changes go into (or a loose tune)
    var setups = inst.setups || [];
    if (setups.length) {
      var pick = h('select', { class: 'tinput', style: { maxWidth: '220px' } }, [h('option', { value: '' }, 'Unsaved tune')].concat(setups.map(function (st) { return h('option', { value: st.name }, st.name); })));
      pick.value = inst.activeSetup && setups.some(function (x) { return x.name === inst.activeSetup; }) ? inst.activeSetup : '';
      pick.addEventListener('change', function () {
        var st = setups.filter(function (x) { return x.name === pick.value; })[0];
        if (st) { inst.tune = JSON.parse(JSON.stringify(st.tune)); inst.activeSetup = st.name; UI.toast('Working on ' + st.name + ': changes save into it'); }
        else delete inst.activeSetup;
        G.save(); UI.refresh();
      });
      statBox.appendChild(h('div', { class: 'row', style: { gap: '8px', alignItems: 'center', marginTop: '6px', flexWrap: 'wrap' } }, h('span', { class: 'plvl' }, 'WORKING ON'), pick));
    }
    statBox.appendChild(h('div', { class: 'row', style: { flexWrap: 'wrap', marginTop: '6px' } },
      btn('Setups', function () { setupsModal(inst); }, 'small'),
      btn('Tuner', function () { DR.Tuner.open(inst); }, 'small'),
      btn('Reset Tune', function () { UI.confirm('Put every tuning setting back to default?', function () { inst.tune = {}; DR.syncSetup(inst); G.save(); UI.refresh(); }, 'Reset'); }, 'small red'),
      btn('Test Run', function () { DR.Race.start({ mode: 'test', dist: DR.QUARTER, theme: 'strip', grip: 1, back: 'tune' }); }, 'small go')));
    return h('div', { class: 'screen' }, UI.sectionTop('upgrade', 'tune'),
      h('div', { class: 'shopwrap' }, rail, h('div', { class: 'smain tunemain' }, h('div', { class: 'col grow' }, h('h2', {}, tuneGroup), list), statBox)));
  };

  // Setup sheets: named copies of the whole tune (a strip setup, a street
  // setup, ...) to switch between in one tap.
  // a change on the Tune screen goes into the setup being worked on
  DR.syncSetup = function (inst) {
    var st = inst.activeSetup && (inst.setups || []).filter(function (x) { return x.name === inst.activeSetup; })[0];
    if (st) st.tune = JSON.parse(JSON.stringify(inst.tune)); else delete inst.activeSetup;
  };
  function setupsModal(inst) {
    var list = inst.setups || (inst.setups = []), close;
    var name = h('input', { type: 'text', maxlength: 24, placeholder: 'Name this setup', class: 'tinput' });
    function summary(t) {
      var bits = [];
      if (t.boost != null) bits.push(t.boost + ' psi');
      if (t.launchRpm != null) bits.push('launch ' + t.launchRpm);
      if (t.psi != null) bits.push(t.psi + ' psi tires');
      if (t.fd != null) bits.push(t.fd.toFixed(2) + ' gear');
      if (t.stall != null) bits.push(t.stall + ' stall');
      return bits.join(' • ') || 'defaults';
    }
    close = UI.modal([h('div', { class: 'pix acc' }, 'SETUP SHEETS'),
      h('div', { class: 'col', style: { gap: '4px', margin: '6px 0' } }, list.length ? list.map(function (st, i) {
        return h('div', { class: 'row', style: { gap: '8px', alignItems: 'center' } },
          h('div', { class: 'grow' }, h('div', {}, st.name), h('div', { class: 'dim gsmall' }, summary(st.tune))),
          btn('Load', function () { inst.tune = JSON.parse(JSON.stringify(st.tune)); inst.activeSetup = st.name; G.save(); close(); UI.toast('Loaded ' + st.name); UI.refresh(); }, 'small go'),
          btn('✕', function () { list.splice(i, 1); G.save(); close(); setupsModal(inst); }, 'small red'));
      }) : h('div', { class: 'dim' }, 'No saved setups for this car yet.')),
      h('div', { class: 'row', style: { gap: '8px' } }, name,
        btn('Save current', function () {
          var n = (name.value || '').trim() || 'Setup ' + (list.length + 1);
          var same = list.filter(function (x) { return x.name === n; })[0];
          inst.activeSetup = n;
          if (same) same.tune = JSON.parse(JSON.stringify(inst.tune));
          else { if (list.length >= 10) return UI.toast('Ten setups is the most: delete one first'); list.push({ name: n, tune: JSON.parse(JSON.stringify(inst.tune)) }); }
          G.save(); close(); UI.toast('Saved ' + n); setupsModal(inst);
        }, 'small primary')),
      h('div', { class: 'row', style: { justifyContent: 'flex-end', marginTop: '8px' } }, btn('Close', function () { close(); }))]);
  }

  // ---------------------------------------------------------------- DYNO
  // A chassis dyno pull: power and torque at the rollers (through the
  // drivetrain), corrected to SAE J1349 standard air (77 F, 29.23 inHg dry)
  // from the day's air in the dyno cell, with boost and the wideband's
  // air/fuel against rpm. Each pull costs dyno time.
  var STOICH = { stock: 14.7, race: 14.7, e85: 9.8, meth: 6.4 };
  DR.dynoFee = function (S) { return Math.round((50 + (S.peakHp + S.nosHp) * 0.03) / 5) * 5; };
  function dynoSheet(inst, S) {
    var dy = DR.dyno(S), eff = S.eff, temp = Math.round(66 + Math.random() * 28), baro = Math.round((29 + Math.random() * 1.1) * 100) / 100;
    var cf = 1.18 * (29.23 / baro) * Math.sqrt((temp + 460) / 537) - 0.18;
    var lam = S.fiType !== 'none' ? 0.78 : 0.86, cap = S.fuelW / DR.HP, lean = S.fuelDemand > cap ? S.fuelDemand / cap : 1, st = STOICH[S.fuelId] || 14.7;
    var pts = dy.pts.map(function (p) {
      var ld = p.hp / dy.peakHp;
      return { rpm: p.rpm, hp: +(p.hp * eff).toFixed(1), tq: +(p.tq * eff).toFixed(1), boost: +p.boost.toFixed(1), afr: +(S.diesel ? Math.min(40, DR.dieselState(S, p.rpm, p.boost).afr) : lam * (1 + (lean - 1) * ld * ld) * st).toFixed(2), pull: p.pull ? 1 : 0 };
    });
    var pk = pts.reduce(function (a, p) { return p.hp > a.hp ? p : a; }, pts[0]), pt = pts.reduce(function (a, p) { return p.tq > a.tq ? p : a; }, pts[0]);
    return { key: JSON.stringify([inst.engine, inst.parts, inst.tune]), at: Date.now(), pts: pts, peakHp: pk.hp, peakHpRpm: pk.rpm, peakTq: pt.tq, nosHp: Math.round(S.nosHp * eff), red: S.red,
      maxBoost: S.maxBoost, fi: S.fiType, dsl: !!S.diesel, cf: +cf.toFixed(3), temp: temp, baro: baro, afrPk: pk.afr, crank: Math.round(dy.peakHp) };
  }
  UI.Dyno = function () {
    var inst = G.car(), S = G.spec(inst), fee = DR.dynoFee(S);
    var bkey = JSON.stringify([inst.engine, inst.parts, inst.tune]);
    var dy = inst.dyno || null, prev = inst.dynoPrev || null, stale = dy && dy.key !== bkey;
    var spr = DR.carSprite(DR.carLook(inst));
    var room = DR.roomCanvas(inst, { theme: 'dyno', spr: spr, S: S, zoom: 2.2 }, 'dynoroom');
    var cv = h('canvas', { class: 'dynograph', width: 480, height: 200 });
    var sweep = { p: 1 }, rpmEl = h('div', { class: 'dynorpm' }, 'READY');
    function draw() {
      var ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#0c0d10'; ctx.fillRect(0, 0, W, H);
      if (!dy) { DR.pixText(ctx, 'NO PULLS YET', Math.round(W / 2) - 24, Math.round(H / 2) - 2, '#666'); return; }
      var L = 34, R = W - 30, T = 12, B = H - 22;
      var maxHp = Math.max(100, (dy.peakHp + dy.nosHp) * 1.12), maxTq = Math.max(100, dy.peakTq * 1.15 + (dy.nosHp ? dy.nosHp * 5252 / 3000 : 0));
      var maxV = Math.max(maxHp, maxTq), r0 = 1000, r1 = dy.red + 200;
      function X(r) { return L + (r - r0) / (r1 - r0) * (R - L); }
      function Y(v) { return B - v / maxV * (B - T); }
      ctx.fillStyle = '#1b1d24';
      for (var r = 1000; r <= r1; r += 1000) { ctx.fillRect(Math.round(X(r)), T, 1, B - T); DR.pixText(ctx, String(r / 1000), Math.round(X(r)) - 1, B + 6, '#666'); }
      var stepV = [25, 50, 100, 200, 250, 500, 1000].filter(function (st) { return maxV / st <= 6; })[0] || 1000;
      for (var v = 0; v <= maxV; v += stepV) { ctx.fillRect(L, Math.round(Y(v)), R - L, 1); DR.pixText(ctx, String(v), 2, Math.round(Y(v)) - 2, '#666'); }
      ctx.fillStyle = 'rgba(255,48,48,.15)'; ctx.fillRect(Math.round(X(dy.red)), T, R - Math.round(X(dy.red)), B - T);
      ctx.fillStyle = '#ff3030'; ctx.fillRect(Math.round(X(dy.red)), T, 1, B - T);
      var limit = r0 + (r1 - r0) * sweep.p;
      function line(key, col, addf) {
        ctx.fillStyle = col;
        for (var i = 1; i < dy.pts.length; i++) {
          var a = dy.pts[i - 1], b = dy.pts[i];
          if (b.rpm > limit) break;
          var va = a[key] + (addf ? addf(a) : 0), vb = b[key] + (addf ? addf(b) : 0);
          var steps = Math.ceil(X(b.rpm) - X(a.rpm));
          for (var k = 0; k <= steps; k++) { var t = k / steps; ctx.fillRect(Math.round(X(a.rpm + (b.rpm - a.rpm) * t)), Math.round(Y(va + (vb - va) * t)), 2, 2); }
        }
      }
      if (prev) {
        // previous pull: faded, full length
        ctx.globalAlpha = 0.35;
        [['tq', '#4da3ff'], ['hp', '#ffcc00']].forEach(function (k) {
          ctx.fillStyle = k[1];
          for (var i = 1; i < prev.pts.length; i++) {
            var a = prev.pts[i - 1], b = prev.pts[i], steps = Math.ceil(X(b.rpm) - X(a.rpm));
            for (var q = 0; q <= steps; q++) { var tt = q / steps; ctx.fillRect(Math.round(X(a.rpm + (b.rpm - a.rpm) * tt)), Math.round(Y(a[k[0]] + (b[k[0]] - a[k[0]]) * tt)), 1, 1); }
          }
        });
        ctx.globalAlpha = 1;
      }
      if (dy.nosHp) line('hp', '#7a3ad6', function (p) { return p.rpm > 2200 ? dy.nosHp : 0; });
      line('tq', '#4da3ff'); line('hp', '#ffcc00');
      // boost; orange where the tune is pulling timing to stop knock
      if (dy.fi !== 'none') { dy.pts.forEach(function (p) { if (p.rpm <= limit) { ctx.fillStyle = p.pull ? '#ff8a00' : '#46e07a'; ctx.fillRect(Math.round(X(p.rpm)), Math.round(B - p.boost / Math.max(dy.maxBoost, 1) * (B - T) * 0.5), p.pull ? 2 : 1, p.pull ? 2 : 1); } }); }
      // air/fuel on its own scale (10-16:1 for gasoline, 14-30:1 for a
      // diesel), along the top
      var st0 = dy.pts[0] ? dy.pts[0].afr / (dy.fi !== 'none' ? 0.78 : 0.86) : 14.7;
      var afrY = dy.dsl ? function (a) { return 1 - DR.clamp((a - 14) / 16, 0, 1); } : function (a) { return 1 - (a / st0 - 0.68) / 0.42; };
      ctx.fillStyle = '#ff3d9a'; dy.pts.forEach(function (p) { if (p.rpm <= limit && p.rpm > 1500) ctx.fillRect(Math.round(X(p.rpm)), Math.round(T + afrY(p.afr) * (B - T) * 0.45), 1, 1); });
      if (sweep.p < 1) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(Math.round(X(limit)), T, 1, B - T); }
      DR.pixText(ctx, 'WHP', R + 2, T + 2, '#ffcc00'); DR.pixText(ctx, 'WTQ', R + 2, T + 10, '#4da3ff');
      if (dy.fi !== 'none') DR.pixText(ctx, 'PSI', R + 2, T + 18, '#46e07a');
      if (dy.pts.some(function (p) { return p.pull; })) DR.pixText(ctx, 'KNK', R + 2, T + 42, '#ff8a00');
      DR.pixText(ctx, 'AFR', R + 2, T + 26, '#ff3d9a');
      if (dy.nosHp) DR.pixText(ctx, 'N2O', R + 2, T + 34, '#9b4dff');
      DR.pixText(ctx, 'RPM X1000', Math.round((L + R) / 2) - 18, B + 13, '#666');
    }
    var info = h('div', { class: 'tstats' },
      h('div', { class: 'row', style: { marginBottom: '6px' } }, btn('▶ Pull ' + DR.money(fee), run, 'go'),
        DR.Share ? btn('Share', function () { if (!dy) return UI.toast('Pull it first'); DR.Share.dyno(cv, inst, dy); }, 'small') : null,
        // the turbo on the car: its spec sheet and boost curve
        (function () { var Sx = G.spec(G.car()); return Sx.tb && UI.turboSheet ? btn('Turbo specs', function () { var cl = UI.modal(h('div', { class: 'col pmodal' }, h('div', { class: 'pix acc' }, Sx.tbs && Sx.tbs.name || DR.FI[Sx.fiId].name), UI.turboSheet(G.car(), Sx.fiId, Sx, Sx), btn('Close', function () { cl(); }, 'small'))); }, 'small') : null; })()),
      dy ? gst('PEAK WHP', Math.round(dy.peakHp) + ' @ ' + dy.peakHpRpm + delta(dy.peakHp, prev && prev.peakHp), 'acc') : h('div', { class: 'dim gsmall' }, 'No pulls on this car yet.'),
      dy ? gst('PEAK WTQ', Math.round(dy.peakTq) + ' lb-ft' + delta(dy.peakTq, prev && prev.peakTq)) : null,
      // where the tune pulled timing to hold off knock (orange on the boost line)
      (function () { var pp = dy ? dy.pts.filter(function (p) { return p.pull && p.rpm <= dy.red; }) : []; return pp.length ? gst('TIMING PULLED', pp[0].rpm + '-' + pp[pp.length - 1].rpm + ' rpm (knock)') : null; })(),
      dy ? gst('SAE CF', dy.cf.toFixed(3) + ' • ' + dy.temp + '°F ' + dy.baro.toFixed(2) + ' inHg', '') : null,
      dy ? gst('OBSERVED', Math.round(dy.peakHp / dy.cf) + ' whp uncorrected', '') : null,
      dy ? gst('AFR @ PEAK', dy.afrPk.toFixed(1) + ':1', '') : null,
      dy && !G.simMode() ? gst('CRANK (EST.)', dy.crank + ' hp', 'dim') : null,
      stale ? h('div', { class: 'gsmall warn' }, 'The car has changed since this pull.') : null,
      prev && dy ? h('div', { class: 'gsmall dim' }, 'Faded lines: the pull before.') : null,
      dy && dy.nosHp ? gst('W/ NITROUS', Math.round(dy.peakHp + dy.nosHp) + ' whp', 'acc') : null,
      S.fiType !== 'none' ? gst('BOOST', S.boostSet.toFixed(1) + ' psi' + (S.creep ? ' (+' + S.creep + ' creep)' : '') + ' • range ' + (S.boostMin || 0) + '-' + S.maxBoost, S.creep ? 'acc' : '') : null,
      gst('LIMITER', S.red + ' rpm' + (S.ecu === 0 ? ' (stock)' : ''), S.red > S.mech ? 'bad' : ''),
      S.rotary ? null : gst('VALVETRAIN', S.vtLimit + ' rpm', S.red > S.vtLimit ? 'bad' : ''), gst(S.rotary ? 'ROTATING' : 'BOTTOM END', S.beLimit + ' rpm (' + DR.catName(S.beWeak, inst).toLowerCase() + ')', S.red > S.beLimit ? 'bad' : ''),
      gst('SAFE POWER', Math.round(S.safeHp) + ' hp (' + DR.catName(S.safeWeak, inst).toLowerCase() + ')', (S.peakHp + S.nosHp) > S.safeHp && !G.simMode() ? 'bad' : ''),
      (function () {
        // what the injectors / pump feed against what the engine (and any shot) wants
        var fs = DR.fuelShort(S), lean = fs.ratio > 1.02;
        return gst('FUEL', Math.round(fs.cap) + ' hp ' + (fs.by === 'injectors' ? 'injectors' : 'pump') + (S.stockFuel ? ' (stock)' : '') + (G.simMode() ? '' : ' • needs ' + Math.round(fs.need)), G.simMode() ? '' : lean ? 'bad' : fs.ratio > 0.9 ? 'acc' : 'good');
      })(),
      S.untuned && S.untuned.length ? gst('TUNE', 'Untuned: ' + S.untuned.map(function (u) { return DR.catName(u[0], inst).toLowerCase(); }).join(', '), 'bad') : gst('TUNE', S.tuned ? 'Tuned' : S.boltsUntuned ? 'Stock ECU: bolt-ons at 2/3' : 'Stock ECU', S.boltsUntuned ? 'acc' : ''),
      S.fiType !== 'none' && !S.diesel ? gst('IGNITION', S.sparkPsi + ' psi', S.boostSet > S.sparkPsi ? 'bad' : '') : null,
      UI.riskBox(S));
    function delta(v, p0) { if (p0 == null) return ''; var d = Math.round(v - p0); return d ? ' (' + (d > 0 ? '+' : '') + d + ')' : ''; }
    draw();
    // match the graph's pixels to its on-screen size so the text stays square
    setTimeout(function () { var rc = cv.getBoundingClientRect(); if (rc.width > 50 && rc.height > 50) { cv.width = Math.round(rc.width / 1.5); cv.height = Math.round(rc.height / 1.5); draw(); } }, 0);
    var raf = 0, voice = null, idleRaf = 0;
    function drawRoom(spin, running) { var o = Object.assign({}, room._opts, { spin: spin, running: running }); DR.drawRoom(room, inst, o); }
    function run() {
      A.init(); A.resume();
      if (voice) return;
      if (!run.paid) {
        if (inst.damage) return UI.toast('Repair your car first!');
        if (S.noRun || S.noRunFit) return UI.toast(DR.noRunText(S));
        if (!G.canAfford(fee)) return UI.toast('A pull costs ' + DR.money(fee));
        G.pay(fee); UI.updMoney(); run.paid = true;
        if (dy) inst.dynoPrev = dy;
        prev = inst.dynoPrev; dy = inst.dyno = dynoSheet(inst, S); G.save();
      }
      if (A.wkPending) { A.whenReady(run); return; }
      if (A.banksReady && !A.banksReady([S.eng])) { if (!run.wait) { run.wait = true; A.whenBanks([S.eng], function () { run.wait = false; run(); }); } return; }
      voice = A.engine(S.eng, 0.8, A.buildOf(S));
      if (DR.Music) DR.Music.duck(true);
      var t0 = performance.now(), ang = 0, last = t0;
      sweep.p = 0;
      (function tick() {
        var now = performance.now(), t = (now - t0) / 3000;
        sweep.p = Math.min(1, t);
        var rpm = 1000 + (S.red + 200 - 1000) * sweep.p;
        A.update(voice, rpm, 1, DR.steadyBoost(S, rpm), 0, S.fiType);
        ang += Math.max(0, now - last) / 1000 * rpm / 300; last = now;
        rpmEl.textContent = Math.round(rpm) + ' RPM';
        draw(); drawRoom(ang, true);
        if (t < 1) raf = requestAnimationFrame(tick);
        else {
          A.update(voice, S.idle, 0, 0, 0, S.fiType); rpmEl.textContent = 'PEAK ' + Math.round(dy.peakHp) + ' WHP'; run.paid = false;
          setTimeout(function () { if (UI.cur && UI.cur.fn === UI.Dyno) UI.refresh(); }, 1600);
          var t1 = performance.now();
          (function coast() { var k = (performance.now() - t1) / 1500; ang += 0.4 * (1 - k); drawRoom(ang, false); if (k < 1) idleRaf = requestAnimationFrame(coast); })();
          setTimeout(function () { A.stopAll(); voice = null; if (DR.Music) DR.Music.duck(false); }, 900);
        }
      })();
    }
    UI.cleanup = function () { cancelAnimationFrame(raf); cancelAnimationFrame(idleRaf); A.stopAll(); voice = null; };
    return h('div', { class: 'screen' }, UI.sectionTop('upgrade', 'dyno'),
      h('div', { class: 'dynowrap' }, h('div', { class: 'dynomain' }, h('div', { class: 'dynoscene' }, room, rpmEl), cv), info));
  };

  // ---------------------------------------------------------------- DEALER
  // PCR-style bars, scaled against every car on sale
  var BAR_MAX = null;
  // a rough top-end index from power, weight and drag (not a time)
  function speedIdx(S) { return Math.pow(S.peakHp / (S.cda + S.m / 4000), 1 / 3); }
  function statBars(S) {
    if (!BAR_MAX) {
      BAR_MAX = { hp: 1, trap: 1, m: 1, mu: 1 };
      Object.keys(DR.CARS).forEach(function (cid) {
        var c = DR.CARS[cid], i = { carId: cid, engine: c.engine, parts: {}, tune: {} }, s2 = DR.buildSpec(i);
        BAR_MAX.hp = Math.max(BAR_MAX.hp, s2.peakHp); BAR_MAX.trap = Math.max(BAR_MAX.trap, speedIdx(s2)); BAR_MAX.m = Math.max(BAR_MAX.m, s2.m); BAR_MAX.mu = Math.max(BAR_MAX.mu, s2.tire.mu);
      });
    }
    function bar(label, f) {
      var b = h('div', { class: 'sbar' }); for (var i = 0; i < 10; i++) b.appendChild(h('i', { class: i < Math.round(f * 10) ? 'on' : '' }));
      return h('div', { class: 'sbarrow' }, h('span', { class: 'k' }, label), b);
    }
    return h('div', { class: 'sbars' }, bar('SPEED', speedIdx(S) / BAR_MAX.trap), bar('POWER', S.peakHp / BAR_MAX.hp), bar('WEIGHT', S.m / BAR_MAX.m), bar('GRIP', S.tire.mu / BAR_MAX.mu));
  }
  var dealerCat = DR.CAR_CATS[0], dealerIdx = 0;
  UI.Dealer = function () {
    memory(); remember();
    var ids = Object.keys(DR.CARS).filter(function (id) { return DR.CARS[id].cat === dealerCat; }).sort(function (a, b) { return DR.CARS[a].price - DR.CARS[b].price; });
    if (dealerIdx >= ids.length) dealerIdx = 0;
    var rail = h('div', { class: 'srail' }, DR.CAR_CATS.map(function (c, k) {
      var it = railItem('u_car', [2, 3, 4, 5, 1][k % 5], c, c === dealerCat, function () { dealerCat = c; dealerIdx = 0; UI.refresh(); });
      if (G.newCarCount(c)) it.appendChild(h('span', { class: 'newdot' }, 'NEW'));
      return it;
    }));
    var id = ids[dealerIdx], car = DR.CARS[id], inst = { carId: id, engine: car.engine, parts: {}, tune: {}, vis: {}, color: car.col };
    var wasNew = G.isNewCar(id); G.markCarSeen(id);
    var S = DR.buildSpec(inst), locked = !G.carUnlocked(id), owned = G.state.cars.filter(function (c) { return c.carId === id; }).length;
    var all = Object.keys(DR.CARS).sort(function (a, b) { return DR.CARS[a].price - DR.CARS[b].price; }), ai = all.indexOf(id);
    function stockInst(cid) { var c3 = DR.CARS[cid]; return { carId: cid, engine: c3.engine, parts: {}, tune: {}, color: c3.col }; }
    var side = all.length > 1 ? [stockInst(all[(ai - 1 + all.length) % all.length]), stockInst(all[(ai + 1) % all.length])] : [];
    var cv = UI.dragCam(DR.roomCanvas(inst, { theme: 'lot', side: side }));
    function cyc(d) { dealerIdx = (dealerIdx + d + ids.length) % ids.length; UI.refresh(); }
    var strip = h('div', { class: 'dstrip' }, ids.map(function (cid, k) {
      var c2 = DR.CARS[cid], i2 = { carId: cid, engine: c2.engine, parts: {}, tune: {}, color: c2.col };
      var t = UI.lazyPreview('ecv', i2, { aspect: 0.42 });
      return h('div', { class: 'dthumb' + (k === dealerIdx ? ' on' : '') + (G.carUnlocked(cid) ? '' : ' locked'), onclick: function () { dealerIdx = k; UI.refresh(); } }, t, h('span', {}, c2.name),
        G.isNewCar(cid) || (cid === id && wasNew) ? h('b', { class: 'newdot' }, 'NEW') : null);
    }));
    return h('div', { class: 'screen' }, UI.top('DEALERSHIP', function () { UI.show(UI.Garage); }),
      h('div', { class: 'shopwrap' }, rail, h('div', { class: 'dmain' },
        h('div', { class: 'gwrap' }, cv,
          h('div', { class: 'gside' }, h('div', { class: 'pix acc' }, car.name),
            h('div', { class: 'gsmall dim' }, car.real), statBars(S),
            gst('ENGINE', S.eng.name), gst('POWER', Math.round(S.peakHp) + ' hp' + DR.advLabel(S.eng), 'acc'), gst('TORQUE', Math.round(S.peakTq) + ' lb-ft'),
            gst('WEIGHT', UI.kgLb(S.m) + ' ' + Math.round(S.f * 100) + '%F'), gst('DRIVE', S.drive + ' • ' + S.ratios.length + '-spd'),
            gst('TIRES', S.tire.name),
            owned ? h('div', { class: 'gsmall acc' }, 'You own ' + owned) : null,
            h('div', { class: 'gsmall dim' }, 'Bays: ' + G.state.cars.length + ' / ' + G.carSlots() + ' (' + G.home().name + ')'),
            G.freeCars() ? h('div', { class: 'gsmall acc' }, G.freeCars() + ' free sponsor car' + (G.freeCars() > 1 ? 's' : '') + ' to claim' + (G.sponsorCarOk(id) ? '' : ' (not this one: up to ' + DR.money(DR.SPONSOR_CAR_CAP[Math.min(G.careerState().stage, DR.SPONSOR_CAR_CAP.length - 1)]) + ', no Pro cars)')) : null),
          h('div', { class: 'gsel' }, ids.length > 1 ? btn('◀', function () { cyc(-1); }, 'arrow') : null,
            h('div', { class: 'gname' }, h('div', { class: 'price big' }, DR.money(car.price)), h('div', { class: 'dim' }, (dealerIdx + 1) + ' / ' + ids.length + ' • ' + (!locked && G.freeCars() && G.sponsorCarOk(id) ? 'free with your sponsor' : dealerCat))),
            ids.length > 1 ? btn('▶', function () { cyc(1); }, 'arrow') : null,
            btn('Test Drive', function () {
              var td = { uid: -2, carId: id, engine: car.engine, parts: {}, tune: {}, vis: {}, color: car.col, best: {}, inv: [] };
              DR.Race.start({ mode: 'test', inst: td, dist: DR.QUARTER, theme: 'strip', grip: 1 });
            }, 'small'),
            locked ? h('span', { class: 'tag' }, '🔒 ' + G.carUnlockWhere(id)) : G.freeCars() && G.slotFree() && G.sponsorCarOk(id) ? btn('Take free', function () {
              buyPopup(id, true);
            }, 'go') : !G.slotFree() ? btn('Garage full', function () {
              UI.toast('All ' + G.carSlots() + ' bays at ' + G.home().name + ' are taken. Move somewhere bigger (Home > Move house) or sell a car.');
            }, 'disabled') : btn('Buy', function () {
              if (!G.canAfford(car.price)) return UI.toast('Not enough money');
              buyPopup(id);
            }, 'go' + (G.canAfford(car.price) ? '' : ' disabled')))),
        strip)));
  };

  // the Buy pop-up: a car that was sold with a manual or an automatic asks
  // which one, with what the factory charged for the other
  function boxLine(t) {
    var T = DR.TRANS[t], n = T.ratios.length + '-speed ';
    // the Ram's manual: the factory ran its engine on a milder calibration
    if (t === 'm6_g56' || t === 'g56') return [n + 'manual (G56)', 'You shift, with a clutch. The factory detunes the engine for it: 350 hp / 660 lb-ft (a diesel tune unlocks the rest; then the clutch is the limit).'];
    var nm = T.fam ? ' (' + T.name.replace(/ \d+-Speed.*$/, '').replace(/ \(.*\)$/, '') + ')' : '';
    if (T.fam === 'smg') return [n + 'SMG' + nm, 'The same box with a computer working the clutch and the shifts: quicker shifts.'];
    return T.type === 'manual' ? [n + 'manual' + nm, 'You shift, with a clutch.'] : T.type === 'dct' ? [n + 'dual-clutch' + nm, 'Shifts itself, very quickly.'] : [n + 'automatic' + nm, 'Shifts itself. The torque converter makes launches easier.'];
  }
  // free: the sponsor's free car (either gearbox, no charge)
  function buyPopup(id, free) {
    var car = DR.CARS[id], choice = DR.TRANS_CHOICE[id] || [], pick = null;
    function done() {
      if (free) { G.claimFreeCar(id, pick); UI.toast('Your sponsor bought you the ' + car.name + '!'); }
      else { G.buyCar(id, pick); A.cash(); UI.toast('You bought the ' + car.name + '!'); }
      UI.show(UI.Garage);
    }
    if (!choice.length) return free ? UI.confirm('Take the ' + car.name + ' as your free sponsor car?', done, 'Take it') : UI.confirm('Buy the ' + car.name + ' for ' + DR.money(car.price) + '?', done, 'Buy');
    var opts = [[null, 0]].concat(choice), rows = h('div', { class: 'boxpick' }), q = h('p', { class: 'pix' }), buyB;
    function price() { var c = G.transChoice(id, pick); return free ? 0 : car.price + (c ? c[1] : 0); }
    function draw() {
      rows.innerHTML = '';
      opts.forEach(function (o) {
        var t = o[0] || car.trans, bl = boxLine(t), on = o[0] === pick;
        rows.appendChild(h('div', { class: 'boxopt' + (on ? ' on' : ''), onclick: function () { pick = o[0]; draw(); } },
          h('span', { class: 'boxdot' }, on ? '●' : '○'),
          h('span', { class: 'boxtxt' }, h('b', {}, bl[0]), h('span', { class: 'gsmall dim' }, ' ' + bl[1])),
          h('span', { class: 'boxp' + (o[1] < 0 || free ? ' good' : '') }, !o[0] ? 'Standard' : free ? 'Free' : o[1] > 0 ? '+' + DR.money(o[1]) : o[1] < 0 ? '-' + DR.money(-o[1]) : 'No charge')));
      });
      q.textContent = free ? 'Take the ' + car.name + ' as your free sponsor car?' : 'Buy the ' + car.name + ' for ' + DR.money(price()) + '?';
      if (buyB) buyB.classList.toggle('disabled', !G.canAfford(price()));
    }
    var close = UI.modal([q, h('div', { class: 'gsmall dim' }, free ? 'Gearbox: pick how it comes from the factory (your sponsor pays for either)' : 'Gearbox: pick how it comes from the factory'), rows,
      h('div', { class: 'row', style: { justifyContent: 'flex-end', marginTop: '10px' } },
        btn('Cancel', function () { close(); }),
        buyB = btn(free ? 'Take it' : 'Buy', function () {
          if (!G.canAfford(price())) return UI.toast('Not enough money');
          close(); done();
        }, 'primary'))]);
    draw();
  }

  // ---------------------------------------------------------------- MY CARS
  UI.Cars = function () {
    var grid = h('div', { class: 'egrid' });
    G.state.cars.forEach(function (inst) {
      var S = DR.buildSpec(inst), active = inst.uid === G.state.active, stars = DR.starRating(inst);
      var away = DR.Team && DR.Team.carAway(inst.uid);
      var cv = UI.lazyPreview('ecv', inst, { aspect: 0.42 });
      grid.appendChild(h('div', { class: 'ecard' + (active ? ' won' : '') },
        h('div', { class: 'ecvwrap' }, cv, active ? h('span', { class: 'etype good' }, 'DRIVING') : null, away ? h('span', { class: 'ewon' }, 'AT THE TRACK') : null, inst.damage ? h('span', { class: 'ewon bad' }, 'BROKEN') : null),
        h('div', { class: 'acc ename' }, DR.CARS[inst.carId].name),
        h('div', { class: 'gsmall dim' }, Math.round(S.peakHp + S.nosHp) + ' hp • ' + UI.kgLb(S.m) + ' • ' + (Math.round(stars * 100) / 100) + ' stars'),
        h('div', { class: 'gsmall' }, inst.best && inst.best.q ? 'Best 1/4: ' + inst.best.q.toFixed(3) + 's' : 'No timeslip yet'),
        h('div', { class: 'efoot' },
          active ? null : btn('Drive', function () { G.state.active = inst.uid; G.save(); UI.show(UI.Garage); }, 'small go'),
          away ? h('span', { class: 'gsmall dim' }, DR.Team.awayText(inst.uid)) : null,
          !away && modded(inst) ? btn('Strip parts', function () {
            var sc = G.stripCost(inst);
            if (sc && !G.canAfford(sc)) return UI.toast('Used factory parts to replace the ones you sold cost ' + DR.money(sc));
            UI.confirm('Take every aftermarket part off the ' + DR.CARS[inst.carId].name + '? They go to your shelf and its factory parts go back in' + (sc ? ' (used ones for those you sold: ' + DR.money(sc) + ')' : '') + '.', function () {
              var n = G.stripCar(inst); A.click(); UI.toast(n + ' part' + (n === 1 ? '' : 's') + ' moved to your shelf'); UI.refresh();
            }, 'Strip');
          }, 'small') : null,
          !away && G.state.cars.length > 1 ? btn('Sell ' + DR.money(G.carValue(inst)), function () { sellCarModal(inst); }, 'small red') : null)));
    });
    return h('div', { class: 'screen' }, UI.top('MY CARS', function () { UI.show(UI.Garage); }, btn('Dealer ▶', function () { UI.show(UI.Dealer); }, 'small')),
      h('div', { class: 'content' }, h('div', { class: 'tipline' }, 'Garage slots: ' + G.state.cars.length + ' / ' + G.carSlots() + '. Every sponsor contract you fulfill opens another slot and pays for a car.' + (G.freeCars() ? ' You have ' + G.freeCars() + ' free sponsor car' + (G.freeCars() > 1 ? 's' : '') + ' to pick at the dealer.' : '')), grid));
  };

  function modded(inst) { return inst.engine !== DR.CARS[inst.carId].engine || Object.keys(inst.parts).length > 0; }
  // Sell as it sits (parts go with it, at 60% of what went into it), or pull
  // the parts first and sell the shell (the parts stay yours).
  function sellCarModal(inst) {
    var name = DR.CARS[inst.carId].name, close = UI.modal([h('p', { class: 'pix' }, 'Sell the ' + name + '?'),
      modded(inst) ? h('p', { class: 'dim' }, 'Sell it as it sits and the parts go with it, or strip the parts to your shelf first and sell the factory car.') : null,
      h('div', { class: 'row', style: { justifyContent: 'flex-end', marginTop: '10px', flexWrap: 'wrap', gap: '6px' } },
        btn('Cancel', function () { close(); }),
        modded(inst) ? btn('Strip, then sell' + (G.stripCost(inst) ? ' (-' + DR.money(G.stripCost(inst)) + ')' : ''), function () { close(); var n = G.stripCar(inst), v = G.carValue(inst); G.sellCar(inst.uid); A.cash(); UI.toast('Sold for ' + DR.money(v) + ' • ' + n + ' parts kept'); UI.refresh(); }) : null,
        btn('Sell ' + DR.money(G.carValue(inst)), function () { close(); G.sellCar(inst.uid); A.cash(); UI.refresh(); }, 'primary'))]);
  }

  // ---------------------------------------------------------------- PAINT
  var paintTab = 'color';
  var PAINT_TABS = [['color', 'Body', 400, 'u_paint'], ['stripe', 'Stripe', 200, 'v_vinyl'], ['rim', 'Wheels', 150, 'wheels']];
  var RIM_COLS = ['#c8c8c8', '#ffffff', '#ffd700', '#151515', '#d23a3a', '#3a7bd2', '#7cd320', '#ff6a00', '#8a8f99', '#b06bff'];
  var paintDraft = null;
  UI.Paint = function () {
    memory(); remember();
    var inst = G.car();
    if (!paintDraft || paintDraft.uid !== inst.uid) paintDraft = { uid: inst.uid, color: inst.color, stripe: inst.stripe, rim: inst.rim };
    var d = paintDraft;
    function look() { return { carId: inst.carId, engine: inst.engine, parts: inst.parts, vis: inst.vis, color: d.color, stripe: d.stripe, rim: d.rim }; }
    function cost() { return (d.color !== inst.color ? 400 : 0) + (d.stripe !== inst.stripe ? 200 : 0) + (d.rim !== inst.rim ? 150 : 0); }
    var cv = UI.dragCam(DR.roomCanvas(look(), { theme: 'garage' }));
    var costEl = h('span', { class: 'pix acc' });
    function redraw() { DR.drawRoom(cv, look(), cv._opts); costEl.textContent = 'COST ' + DR.money(cost()); }
    var rail = h('div', { class: 'srail' }, PAINT_TABS.map(function (t) {
      return railItem(t[3], 3, t[1] + ' $' + t[2], t[0] === paintTab, function () { paintTab = t[0]; UI.refresh(); });
    }));
    var colors = paintTab === 'rim' ? RIM_COLS : DR.PAINTS;
    var sw = h('div', { class: 'swatches big' });
    if (paintTab === 'stripe') sw.appendChild(h('div', { class: 'sw' + (!d.stripe ? ' on' : ''), style: { background: 'repeating-linear-gradient(45deg,#333 0 4px,#555 4px 8px)' }, onclick: function () { d.stripe = ''; mark(this); redraw(); } }));
    colors.forEach(function (c) { sw.appendChild(h('div', { class: 'sw' + (d[paintTab] === c ? ' on' : ''), style: { background: c }, onclick: function () { d[paintTab] = c; mark(this); redraw(); } })); });
    function mark(el) { Array.prototype.forEach.call(sw.children, function (x) { x.classList.remove('on'); }); el.classList.add('on'); }
    redraw();
    var apply = btn('Apply', function () {
      var c = cost();
      if (!c) return UI.toast('Nothing changed');
      if (!G.canAfford(c)) return UI.toast('Not enough money');
      G.pay(c); inst.color = d.color; inst.stripe = d.stripe; inst.rim = d.rim; if (G.work) G.work(inst, 16, 'Paint'); G.save(); A.cash(); UI.toast('Fresh paint! The car\'s in the bay while it cures.');
      paintDraft = null;
      UI.show(UI.Garage);
      UI.afterStars(G.noteStars());
    }, 'go');
    return h('div', { class: 'screen' }, UI.sectionTop('style', 'paint', function () { paintDraft = null; }),
      h('div', { class: 'shopwrap' }, rail, h('div', { class: 'dmain' },
        h('div', { class: 'gwrap' }, cv, h('div', { class: 'gsel topsel' }, costEl, btn('Undo', function () { paintDraft = null; UI.refresh(); }, 'small'), apply)),
        h('div', { class: 'paintbar' }, h('div', { class: 'plvl' }, paintTab === 'stripe' ? 'STRIPE • +0.25 STARS' : paintTab === 'rim' ? 'WHEEL COLOR' : 'BODY COLOR'), sw))));
  };
})();
