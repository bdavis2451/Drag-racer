// ===========================================================================
// TUTORIAL — a short tour for a new career: four pointers (Upgrade, the
// phone, Race, This Week's Next up), each pointing at the
// real button it talks about (a spotlight on
// it, the rest dimmed). Next / Back / Skip; nothing can be tapped behind it
// while it runs. Offered again from Settings. Texts on the phone wait till
// it's over.
// ===========================================================================
(function () {
  var DR = globalThis.DR, G = DR.Game, UI = DR.UI, h = UI.h, btn = UI.btn;
  var T = DR.Tutorial = {};
  // where a step happens: the garage, or a tab of the Race menu
  var GAR = { fn: function () { return UI.Garage; } };
  function race(tab) { return { fn: function () { return UI.RaceMenu; }, arg: tab }; }
  // a new game starts on the street (streetstart.js)
  function ss() { return !!(DR.StreetStart && DR.StreetStart.active() && !DR.StreetStart.done()); }
  // (the refinement pass, Dec 3: 13 steps down to 4 pointers; the rest is
  // in the Guide and the first-time cards)
  T.STEPS = [
    { at: GAR, sel: '.gbb.shop', title: function () { return ss() ? 'WELCOME TO THE STREET' : 'WELCOME'; }, text: function () { return 'One tired car, a little money and Uncle Ray\'s couch. Upgrade is where the car gets better: ' + (ss() ? 'your wins on the street open the parts.' : 'start with tires.'); } },
    { at: GAR, sel: '.phonebtn', title: 'YOUR PHONE', text: 'Uncle Ray texts advice, news and what a win opened. The ? on the garage opens the Guide.' },
    { at: GAR, sel: '.gbb.race', title: 'RACE', text: 'Where the racing is.' },
    { at: race('week'), sel: '.nextup', title: 'NEXT UP', text: 'Your next race. Go takes you there: the clock only moves when you do something.' }
  ];
  var i = 0, layer = null;
  function end(done) {
    UI.tutorialOn = false;
    if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
    layer = null;
    if (G.state) { G.state.tutorial = done ? 'done' : 'skipped'; G.save(); }
    window.removeEventListener('resize', draw);
    if (DR.Phone && DR.Phone.pump) setTimeout(DR.Phone.pump, 800);
  }
  var nav = false;
  function onScreen(s) { return UI.cur && UI.cur.fn === s.at.fn() && (s.at.arg == null || UI.raceTab === s.at.arg); }
  function go(k) {
    i = k; var s = T.STEPS[i];
    if (!onScreen(s)) { nav = true; try { UI.show(s.at.fn(), s.at.arg); } finally { nav = false; } }
    setTimeout(draw, 80);
  }
  function draw() {
    if (!layer) return;
    layer.innerHTML = '';
    var s = T.STEPS[i], el = s.sel ? document.querySelector(s.sel) : null, r = el ? el.getBoundingClientRect() : null;
    // a target off the screen: bring it into view first, then draw
    if (r && (r.top < 0 || r.bottom > window.innerHeight) && !draw.scrolled) {
      draw.scrolled = true;
      try { el.scrollIntoView({ block: 'center' }); } catch (e) { el.scrollIntoView(); }
      return setTimeout(draw, 250);
    }
    draw.scrolled = false;
    if (r && (r.width === 0 || r.height === 0)) r = null;
    // the spotlight (its shadow dims everything else) or a plain dim
    // (screen positions back to page positions when Large text scales the page)
    var k = UI.scale ? UI.scale() : 1;
    if (r) layer.appendChild(h('div', { class: 'tut-ring', style: { left: (r.left / k - 5) + 'px', top: (r.top / k - 5) + 'px', width: (r.width / k + 10) + 'px', height: (r.height / k + 10) + 'px' } }));
    else layer.appendChild(h('div', { class: 'tut-dim' }));
    var low = r && r.top > window.innerHeight * 0.5;
    var card = h('div', { class: 'tut-card' + (low ? ' attop' : '') },
      h('div', { class: 'row', style: { justifyContent: 'space-between', alignItems: 'center' } }, h('span', { class: 'pix acc' }, typeof s.title === 'function' ? s.title() : s.title), h('span', { class: 'dim gsmall' }, (i + 1) + ' / ' + T.STEPS.length)),
      h('div', { class: 'tut-text' }, typeof s.text === 'function' ? s.text() : s.text),
      h('div', { class: 'row', style: { justifyContent: 'space-between', gap: '6px', marginTop: '8px' } },
        btn('Skip tour', function () { end(false); }, 'small'),
        h('div', { class: 'row', style: { gap: '6px' } },
          i ? btn('Back', function () { go(i - 1); }, 'small') : null,
          btn(i < T.STEPS.length - 1 ? 'Next' : 'Let\'s go', function () { if (i < T.STEPS.length - 1) go(i + 1); else end(true); }, 'small primary'))));
    layer.appendChild(card);
  }
  T.start = function () {
    if (layer) return;
    UI.tutorialOn = true;
    layer = h('div', { class: 'tut-layer' });
    document.body.appendChild(layer);
    window.addEventListener('resize', draw);
    go(0);
  };
  // a new career gets the tour on its first look at the garage
  var newGame0 = G.newGame;
  G.newGame = function () { var out = newGame0.apply(this, arguments); G.state.tutorial = 'pending'; G.save(); return out; };
  var show0 = UI.show;
  UI.show = function (fn) {
    var out = show0.apply(this, arguments);
    if (G.state && G.state.tutorial === 'pending' && fn === UI.Garage && !layer) setTimeout(T.start, 350);
    // the tour moving on is fine; anything else leaving its screen ends it
    else if (layer && !nav && !onScreen(T.STEPS[i])) end(false);
    else if (layer) setTimeout(draw, 30);
    return out;
  };
})();
