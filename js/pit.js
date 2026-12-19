// ===========================================================================
// PIT — your pit at a ladder event, between the races of the day (build 2
// of the career ladder). The clock runs the day: the next call to the
// lanes and when they close (miss it and you're out), the engine's
// temperature cooling by the minute, the nitrous bottle coming back up, the
// tires, any damage. Jobs take their time; waiting for the call moves the
// clock to it; the lanes take you to the race.
// ===========================================================================
(function () {
  var DR = globalThis.DR, G = DR.Game, UI = DR.UI, h = UI.h, btn = UI.btn, CAL = DR.Cal;
  function hm(t) { return CAL.hourText(Math.floor(t % 24), Math.round((t % 1) * 60) % 60); }
  function dur(hrs) { return CAL.dur(Math.max(0, hrs)); }

  // the upgrade screens' back button brings you back here while you're at
  // an event
  var pitEv = null;
  UI.pitReturn = function () {
    if (pitEv && DR.Ladder.runFor(pitEv)) { UI.show(UI.Pit, pitEv); return true; }
    pitEv = null; return false;
  };

  UI.Pit = function (ev) {
    if (DR.Ladder && DR.Ladder.warm) setTimeout(function () { DR.Ladder.warm(ev); }, 300);
    pitEv = ev;
    var missed = DR.Ladder.checkCall(ev), run = DR.Ladder.runFor(ev), inst = G.car();
    if (missed) setTimeout(function () { UI.toast(missed); }, 300);
    var back = function () { if (ev.ss) UI.careerSub = 'street'; UI.show(UI.RaceMenu, 'career'); };
    if (!run || !inst) {
      pitEv = null;
      var last = G.careerState().lastRun;
      return h('div', { class: 'screen' }, UI.top('PIT', back),
        h('div', { class: 'content' }, h('div', { class: 'pix acc' }, DR.raceDayName(ev)),
          h('p', {}, last && last.id === ev.id ? (last.won ? 'You won it.' : 'Your day here is over.') + (last.pts ? ' Standings: +' + last.pts + ' points.' : '') : 'Your day here is over.'),
          btn('Back to Career', back, 'primary')));
    }
    var now = G.now(), nc = DR.Ladder.nextCall(ev, run), opp = DR.Ladder.opponent(ev, run), S = G.spec(inst);
    // the schedule of the day: what's done, what's next
    var P = DR.DAYPLAN[ev.type], rows = [];
    if (run.day0 != null) {
      (P.qual || []).slice(0, ev.quals || 0).forEach(function (t, k) {
        var done = run.q > k || run.phase !== 'qual', et = run.myQ && run.myQ[k];
        rows.push([run.day0 + t, (ev.fmt === 'tt' ? 'Test pass ' : ev.type === 'headsup' ? 'Qualifying ' : 'Time trial ') + (k + 1) + (ev.fmt === 'tt' && k === 0 && run.target < 90 ? ' (target ' + run.target.toFixed(3) + ')' : ''), done ? (et != null && et < 90 ? (ev.type === 'noprep' ? 'done' : et.toFixed(3)) : 'no time') : '']);
      });
      // a Shootout's three races (best of three), an elimination's rounds
      if (P.rounds && ev.fmt === 'shoot') P.rounds.forEach(function (t, k) {
        var lg = run.log && run.log[k];
        rows.push([run.day0 + t, 'Race ' + (k + 1) + (run.pair != null ? ': ' + ev.opps[run.pair].name : ''), lg ? (lg[1] ? 'won' : 'lost') : '']);
      });
      else if (P.rounds) { var names = DR.Ladder.ROUND_NAMES(ev); P.rounds.slice(0, names.length).forEach(function (t, k) {
        var mw = run.myWins || 0;
        rows.push([run.day0 + t, names[k], k < mw ? 'won' : '']);
      }); }
      if (P.first != null) for (var i = 0; i < (run.n || 0); i++) rows.push([run.day0 + P.first + i * P.every, (ev.type === 'grudge' ? 'Race ' : 'Callout ') + (i + 1) + ': ' + ev.opps[i].name, i < run.i ? (run.log[i] && run.log[i][1] ? 'won' : 'lost') : '']);
    }
    var sched = h('div', { class: 'pitsched' }, rows.map(function (r) {
      var isNext = nc && Math.abs(r[0] - nc.t) < 1e-6;
      return h('div', { class: 'pitrow' + (isNext ? ' next' : '') + (r[2] ? ' done' : '') }, h('span', { class: 'gsmall' }, hm(r[0])), h('span', { class: 'grow' }, r[1]), h('span', { class: 'gsmall ' + (r[2] === 'lost' || r[2] === 'no time' ? 'bad' : 'good') }, r[2]));
    }));
    // the car
    var T = DR.Ladder.engTemp(ev, inst), cool = DR.Ladder.coolTau(inst), hh = run.heat || {};
    var toNice = T > 130 ? Math.max(0, -Math.log((130 - (cool.floor != null ? cool.floor : 70)) / Math.max(1, T - (cool.floor != null ? cool.floor : 70))) * cool.tau) : 0;
    var ws = G.wearList(inst), dmg = inst.damage;
    // (the refinement pass, Dec 3) the car: only what needs you (a hot
    // engine, low nitrous pressure, worn tires or clutch, damage), else ready
    var nosP = hh.nosP != null ? hh.nosP : 1, worn = ws.filter(function (x) { return x.w >= 0.5; });
    var warns = [
      T > 140 ? h('div', { class: T >= 200 ? 'bad' : '' }, 'Engine ' + Math.round(T) + '°F' + (T >= 200 ? ': hot, it costs power and knocks sooner' : ': warm') + (isFinite(toNice) && toNice > 0 ? '. About ' + dur(toNice) + ' to cool (' + cool.how + ')' : '')) : null,
      S.nosHp && nosP < 0.9 ? h('div', {}, 'Nitrous bottle ' + Math.round(nosP * 100) + '% pressure') : null,
      worn.length ? h('div', { class: 'gsmall' + (worn.some(function (x) { return x.w >= 0.75; }) ? ' bad' : '') }, worn.map(function (x) { return G.wearName(x.cat, inst) + ' ' + Math.round(x.w * 100) + '% worn'; }).join(' • ')) : null,
      dmg ? h('div', { class: 'bad' }, 'BROKEN: ' + (dmg.engine ? 'the engine' : dmg.axle ? 'an axle' : dmg.chassis ? 'the chassis' : 'the transmission') + '. ' + (dmg.engine || dmg.chassis ? 'That\'s shop work: it can\'t make the call.' : 'Fix it below, or it can\'t make the call.')) : null].filter(Boolean);
    var carBox = h('div', { class: 'pitcar' },
      h('div', { class: 'plvl' }, 'YOUR CAR'),
      warns.length ? warns : h('div', { class: 'good' }, 'Ready to race'));
    // the work: what the crew can do here, with what you brought
    var crew = DR.Pit ? DR.Pit.crew() : null, jobs = DR.Pit && run.phase !== 'broke' ? DR.Pit.jobs(ev, run, inst) : [];
    // your tuner's read of the last pass
    var lastP = (run.passes || []).slice(-1)[0], read = lastP && lastP.read ? h('div', { class: 'pitwork' }, h('div', { class: 'plvl' }, (lastP.read.who + '\'S READ OF THE LAST PASS').toUpperCase()),
      lastP.read.lines.map(function (l) { return h('div', { class: 'gsmall' }, l); })) : null;
    // pit work: only when there's something to do (or something broke)
    var work = crew && run.load && (dmg || jobs.some(function (j) { return !j.why && j.hours != null; })) ? h('div', { class: 'pitwork' },
      h('div', { class: 'plvl' }, 'PIT WORK'),
      h('div', { class: 'gsmall dim' }, 'Crew: ' + crew.names.join(', ') + ' • ' + (run.load.tools ? DR.Pit.TOOLS[run.load.tools].name : 'no tools')),
      jobs.length ? h('div', { class: 'col', style: { gap: '4px', marginTop: '4px' } }, jobs.map(function (j) {
        return h('div', { class: 'row pitjob', style: { gap: '8px', alignItems: 'center' } },
          h('span', { class: 'grow' + (j.why ? ' dim' : '') }, j.label + (j.why ? ' (' + j.why + ')' : '')),
          j.why || j.hours == null ? null : btn(dur(j.hours), function () { DR.Pit.doJob(ev, run, inst, j); }, 'small'));
      })) : h('div', { class: 'gsmall dim' }, 'Nothing to swap or fix with what you brought.')) : null;
    // the call
    var head;
    if (run.phase === 'broke') head = h('div', { class: 'pitnext' }, h('div', { class: 'bad' }, ev.fmt === 'shoot' ? 'Broken in the time trial: no Shootout for you today.' : 'Broken before round 1: no eliminations today. An alternate takes your spot.'),
      h('div', { class: 'col', style: { gap: '6px', marginTop: '6px' } }, DR.Ladder.brokeChoices(ev).map(function (ch) { return btn(ch.label, function () { ch.go(); back(); }, 'primary'); })));
    else if (nc) {
      var open = now >= nc.t;
      head = h('div', { class: 'pitnext' },
        h('div', { class: 'pix small acc' }, 'NEXT: ' + nc.label.toUpperCase() + (opp ? ' vs ' + opp.name.toUpperCase() : run.phase === 'elim' ? ' (A BYE)' : '')),
        h('div', {}, open ? 'Called now: the lanes close at ' + hm(nc.close) + ' (' + dur(nc.close - now) + ')' : 'Called at ' + hm(nc.t) + ' (in ' + dur(nc.t - now) + '), the lanes close at ' + hm(nc.close)),
        opp && ev.type !== 'noprep' ? h('div', { class: 'gsmall dim' }, DR.CARS[opp.carId].name) : null);
    }
    // a day without a schedule (entered before race days ran by the clock):
    // straight to the next race
    else if (run.phase !== 'broke' && run.phase !== 'done') head = h('div', { class: 'pitnext' }, h('div', { class: 'pix small acc' }, 'NEXT: ' + (run.phase === 'bo3' ? 'RACE ' + (run.bo[0] + run.bo[1] + 1) + ' OF 3 (' + run.bo[0] + '-' + run.bo[1] + ')' : DR.Ladder.stepLabel({ ev: ev }).split(':')[0].toUpperCase()) + (opp ? ' vs ' + opp.name.toUpperCase() : '')));
    function tune() { if (now + 1 / 6 > (nc ? nc.close : 1e9)) return UI.toast('No time for that before the call'); UI.timeNews(G.advance(1 / 6)); UI.show(UI.Tune); }
    var btns = h('div', { class: 'row pitbtns', style: { gap: '8px', flexWrap: 'wrap' } },
      run.phase !== 'broke' && nc ? btn(now >= nc.t ? 'To the lanes' : 'Wait for the call (' + dur(nc.t - now) + ')', function () {
        if (dmg) return UI.toast('The car\'s broken: it can\'t make the call');
        if (G.now() < nc.t) UI.timeNews(G.advanceTo(nc.t));
        if (now < nc.t) return UI.refresh();
        DR.Ladder.go(ev);
      }, 'primary') : null,
      run.phase !== 'broke' && !nc ? btn('To the lanes', function () { if (dmg) return UI.toast('The car\'s broken: it can\'t make the call'); DR.Ladder.go(ev); }, 'primary') : null,
      run.phase !== 'broke' && nc && now < nc.t ? btn('To the lanes now', function () { if (dmg) return UI.toast('The car\'s broken: it can\'t make the call'); UI.timeNews(G.advanceTo(nc.t)); DR.Ladder.go(ev); }) : null,
      run.phase !== 'broke' ? btn('Tune (10 min)', tune) : null,
      DR.Pit && DR.Pit.bigEvent(ev) && run.load && UI.vendorRow ? btn('Vendor row', function () { UI.vendorRow(ev, run); }) : null,
      btn('Leave the event', function () { UI.confirm('Leave ' + DR.raceDayName(ev) + '? ' + (ev.ss ? 'Your night ends here: you keep what you\'ve won.' : 'Your day ends here: points for what you raced, no purse for the rounds you don\'t run.'), function () { DR.Ladder.withdraw(ev); pitEv = null; back(); }, 'Leave'); }));
    return h('div', { class: 'screen' }, UI.top('PIT', back),
      h('div', { class: 'content pit' },
        h('div', { class: 'pix acc' }, DR.raceDayName(ev)), h('div', { class: 'gsmall dim' }, DR.Cal.fmt(now) + ' • ' + (ev.ss ? 'The street' : DR.STAGES[ev.stage].name + ' • section ' + (ev.sec + 1))),
        head, h('div', { class: 'pitcols' }, h('div', { class: 'grow' }, h('div', { class: 'plvl' }, 'THE DAY'), sched), carBox), read, work, btns));
  };
})();
