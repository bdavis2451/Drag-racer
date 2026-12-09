// The rival builder (owner, Dec 9: docs/features/rival-builder.md). Builds a
// rival's car to a time, and keeps every rival on the time it's meant to run
// after a balance change (the owner's rule: rivals keep their times; a
// rebuilt rival only uses parts the player could have unlocked by that race).
//
// Who it looks after: the drag regulars (www/js/roster.js: every ladder
// field, King rung, street crew and Midnight Madness car), each with its
// five section times and its King-ladder time; the six class bosses (the
// hand-made builds in www/js/rivals.js still raced); and the circuit stock
// ideal-lap tables (tracks.js / tracks2.js) the circuit fields' pace comes from.
//
//   node tools/rivals.js build <car> <et> [--level C.S] [--style turbo|blower|nitrous|na]
//        a build for that car that runs that 1/4 ET (prepped strip), to paste in;
//        --level: only parts unlocked by class C (1-6), section S (1-5)
//   node tools/rivals.js check
//        every rival against its time, the parts over the player's level, the lap tables
//   node tools/rivals.js fix [--over] [--all] [--nocap]
//        rebuild the rivals that drifted (their own car, their own build as the
//        template) to their times and write roster.js / rivals.js, with parts
//        up to the player's level there (the owner's rule; --nocap: any part);
//        --over also rebuilds the ones over the player's level; --all everyone
//   node tools/rivals.js set <name|C.R> <1-5|rung|boss> <et>
//        give one rival a new time and rebuild them to it
//   node tools/rivals.js init
//        store the bosses' current times as their targets (once)
//   node tools/rivals.js laps [--write]
//        the circuit stock-lap tables against the game (--write: rewrite them)
const path = require('path'), fs = require('fs');
const W = path.join(__dirname, '..', 'www', 'js');
const TOL = 0.02;   // a time off by more than this (s) has drifted
// a rebuild that misses its time by more than MISS keeps the time it was
// meant to run as `want` (the game reads `et`, what it really runs), so a
// later check / fix still knows it (Dec 9: a miss used to overwrite it)
const MISS = 0.05;

function boot() {
  global.window = global;
  ['data.js', 'parts.js', 'physics.js', 'game.js', 'rivals.js', 'career.js', 'season.js', 'roster.js', 'ladder.js'].forEach(function (f) { require(path.join(W, f)); });
  const DR = globalThis.DR; DR.Game.state = DR.Game.defaults();
  return DR;
}

// ---------------------------------------------------------------- the player's level
// The part levels (per part group, drag side) the career has handed out by
// class ci, section s: every earlier class's section packs and King unlock,
// and this class's packs of the sections before s (s = 5: the whole class,
// for the King ladder and the boss).
function perfAt(DR, ci, s) {
  const perf = { engine: 1, power: 1, drive: 1, susp: 1, tires: 1, body: 1 };
  function apply(list) { (list || []).forEach(function (u) { const p = String(u).split(':'); if (p[0] !== 'perf') return; const lv = +p[2]; (p[1] === 'all' ? Object.keys(perf) : [p[1]]).forEach(function (g) { perf[g] = Math.max(perf[g] || 1, lv); }); }); }
  for (let si = 0; si < ci; si++) { (DR.STAGES[si].packs || []).forEach(function (pk) { pk.forEach(apply); }); apply(DR.STAGES[si].boss.unlocks); }
  (DR.STAGES[ci].packs || []).slice(0, s).forEach(function (pk) { pk.forEach(apply); });
  return perf;
}
function levelOf(DR, o, cat, id) {
  const G = DR.Game;
  if (cat === 'engine') { const e = DR.ENGINES[id]; return id === DR.CARS[o.carId].engine || !e ? 0 : e.lvl || 1; }
  const opt = DR.getOption(cat, G.oppInst(o), id);
  if (!opt || !opt.price) return 0;
  return opt.lvl || DR.partLevel(opt.price);
}
// plus: levels above the player's (owner, Dec 9: a class boss may run parts
// one level beyond what the class has opened)
function allowAt(DR, ci, s, plus) {
  const perf = perfAt(DR, ci, s);
  if (plus) Object.keys(perf).forEach(function (g) { perf[g] = Math.min(5, perf[g] + plus); });
  return function (o, cat, id) {
    // (circuit-only parts don't touch a drag time: not the drag career's to
    // gate; tires do, whatever they're sold for)
    if (cat !== 'engine' && cat !== 'rtires' && cat !== 'ftires' && DR.partDisc && DR.partDisc(cat, id) === 'circuit') return true;
    return levelOf(DR, o, cat, id) <= (perf[DR.groupOf(cat)] || 1);
  };
}
// the parts of a build over the player's level there
function overLevel(DR, o, ci, s, plus) {
  const ok = allowAt(DR, ci, s, plus), out = [];
  if (o.engine !== DR.CARS[o.carId].engine && !ok(o, 'engine', o.engine)) out.push('engine ' + o.engine);
  Object.keys(o.parts || {}).forEach(function (cat) { if (!ok(o, cat, o.parts[cat])) out.push(cat + ' ' + o.parts[cat]); });
  return out;
}

// ---------------------------------------------------------------- everyone, with their times
// [{ kind, key, name, ci, s, o: the build, et: its time, set(o, et) }]
function rivals(DR) {
  const out = [];
  DR.ROSTER.forEach(function (cls, ci) {
    cls.forEach(function (R, r) {
      R.b.forEach(function (b, s) {
        out.push({ kind: 'reg', key: (ci + 1) + '.' + (r + 1) + '.' + (s + 1), name: R.name, R: R, ci: ci, s: s, o: { carId: R.carId, engine: b.engine, parts: b.parts, tune: b.tune }, et: R.want && R.want[s] != null ? R.want[s] : R.et[s],
          put: function (o, et, want) { R.b[s] = { engine: o.engine, parts: o.parts, tune: o.tune }; R.et[s] = +et.toFixed(2); R.want = R.want || {}; if (Math.abs(et - want) > MISS) R.want[s] = want; else delete R.want[s]; if (!Object.keys(R.want).length) delete R.want; } });
      });
      if (R.rung) out.push({ kind: 'rung', key: (ci + 1) + '.' + (r + 1) + '.rung', name: R.name, R: R, ci: ci, s: 5, o: { carId: R.carId, engine: R.rung.engine, parts: R.rung.parts, tune: R.rung.tune }, et: R.rung.want != null ? R.rung.want : R.rung.et,
        put: function (o, et, want) { R.rung = { engine: o.engine, parts: o.parts, tune: o.tune, et: +et.toFixed(2) }; if (Math.abs(et - want) > MISS) R.rung.want = want; } });
    });
  });
  Object.keys(DR.RIVAL_SET).filter(function (k) { return /\.boss$/.test(k); }).forEach(function (k) {
    const ci = +k.split('.')[0], ev = DR.STAGES[ci].boss;
    DR.RIVAL_SET[k].forEach(function (g, i) {
      out.push({ kind: 'boss', key: k + '.' + i, name: (ev.opps[i] || {}).name || k, ci: ci, s: 5, plus: 1, o: { carId: g.carId, engine: g.engine, parts: g.parts, tune: g.tune }, et: g.want != null ? g.want : g.et, g: g,
        put: function (o, et, want) { g.engine = o.engine; g.parts = o.parts; g.tune = o.tune; g.et = +et.toFixed(2); if (Math.abs(et - want) > MISS) g.want = want; else delete g.want; } });
    });
  });
  return out;
}

// ---------------------------------------------------------------- rebuild one, keeping its car
// From the bare car (its own engine, its tune settings without boost) toward
// its own build, to its time; then trimmed back onto the time (the last part
// in can overshoot it by a couple of tenths).
function rebuild(DR, B, x, target, cap) {
  const tpl = JSON.parse(JSON.stringify(x.o)), tune0 = JSON.parse(JSON.stringify(tpl.tune || {})); delete tune0.boost;
  const start = { carId: tpl.carId, engine: DR.CARS[tpl.carId].engine, parts: {}, tune: tune0 };
  const allow = cap ? allowAt(DR, x.ci, x.s, x.plus) : null, b = cap ? require('./lib/upto')(DR, { allow: allow }) : B;
  const d = b.upTo(start, tpl, target);
  let best = trim(DR, b, d.o, d.e, target);
  // how far off a build is: a slow one counts half again (a rival a bit too
  // quick is better than one too slow), the nearest wins
  const miss = function (q) { return q.e <= target ? target - q.e : (q.e - target) * 1.5; };
  if (!cap || miss(best) <= MISS) return best;
  // (Dec 9, owner: "what else can we do for these Beetles and Metros?") off
  // its time with the parts open there: the same car on nitrous instead of
  // its boost, then (still short) on an engine swap it may fit by then, with
  // nitrous; the nearest to its time wins, its own engine on a tie
  const G = DR.Game, boostOnly = { fi: 1, ic: 1, wastegate: 1, bov: 1, tmanifold: 1, downpipe: 1, theat: 1, headstud: 1 };
  const parts0 = {}; Object.keys(tpl.parts).forEach(function (cat) { if (!boostOnly[cat]) parts0[cat] = tpl.parts[cat]; });
  parts0.nitrous = 'n650';   // the biggest shot it may run here (the builder steps toward it)
  function tryT(t) {
    const r = b.upTo(start, Object.assign({ carId: tpl.carId, tune: tune0 }, t), target), tr = trim(DR, b, r.o, r.e, target);
    if (miss(tr) < miss(best) - 0.01) best = tr;
  }
  tryT({ engine: DR.CARS[tpl.carId].engine, parts: parts0 });
  if (miss(best) <= MISS) return best;
  const inst0 = G.oppInst({ carId: tpl.carId, engine: DR.CARS[tpl.carId].engine, parts: {}, tune: {} });
  DR.partOptions('engine', inst0).filter(function (o) { return o.price && !(o.fit && o.fit.block) && allow(inst0, 'engine', o.id); })
    .sort(function (a, c) { return (DR.ENGINES[c.id].hp || 0) - (DR.ENGINES[a.id].hp || 0); }).slice(0, 5)
    .forEach(function (o) { tryT({ engine: o.id, parts: parts0 }); });
  // (Dec 9) still off: every other known build of this car as the template
  // (a Beetle between the 25 and the 50 shot may make its time on the 25 with
  // heads and a cam, a build another rival already runs)
  if (miss(best) > MISS) templates(DR, tpl.carId).forEach(function (t) { tryT({ engine: t.engine, parts: t.parts }); });
  return best;
}
// every build of the car the game knows: the hand-made ones, the roster's and
// the shop's packages
function templates(DR, car) {
  const G = DR.Game, tpls = [], seen = {};
  function add(o) { if (!o || o.carId !== car) return; const k = JSON.stringify([o.engine, o.parts, o.tune]); if (seen[k]) return; seen[k] = 1; tpls.push({ carId: car, engine: o.engine, parts: o.parts || {}, tune: o.tune || {} }); }
  Object.keys(DR.RIVAL_SET).forEach(function (k) { DR.RIVAL_SET[k].forEach(add); });
  DR.RIVALS.forEach(function (band) { band.forEach(add); });
  DR.ROSTER.forEach(function (cls) { cls.forEach(function (R) { if (R.carId === car) { R.b.forEach(function (x) { add(Object.assign({ carId: car }, x)); }); if (R.rung) add(Object.assign({ carId: car }, R.rung)); } }); });
  for (let t = 0; t < 4; t++) { const pl = DR.packagePlan(G.oppInst({ carId: car, engine: DR.CARS[car].engine, parts: {}, tune: {} }), DR.PKG_ORDER, t, true); add({ carId: car, engine: pl.after.engine, parts: pl.after.parts, tune: pl.after.tune }); }
  return tpls;
}
// a size up or down within the same kind of part (a drag radial to the next
// drag radial, not a road-race slick: the shop's lists are grouped by type,
// not sorted by size), never a circuit-only part in a drag build; null if none
function kindOf(id) { return String(id).replace(/^([a-z]+).*$/, '$1'); }
function stepPart(DR, b, o, cat, dir) {
  const G = DR.Game, ids = b.optIds(o, cat); if (!ids) return null;
  const stock = DR.stockPart(cat, G.oppInst(o)), cur = o.parts[cat] || stock, at = ids.indexOf(cur);
  if (at < 0) return null;
  const p0 = cur === stock ? 0 : b.price(o, cat, cur), k0 = kindOf(cur);
  for (let k = at + dir; k >= 0 && k < ids.length; k += dir) {
    const id = ids[k];
    if (id === stock) { if (dir < 0) return id; continue; }
    if (cur !== stock && kindOf(id) !== k0) continue;
    if (DR.partDisc && DR.partDisc(cat, id) === 'circuit') continue;
    const p = b.price(o, cat, id);
    if (dir < 0 ? p >= p0 : p <= p0) continue;
    if (b.allow && !b.allow(o, cat, id)) continue;
    return id;
  }
  return dir < 0 && cur !== stock ? stock : null;
}
function trim(DR, b, o, e, target) {
  const G = DR.Game;
  // (Dec 9) both ways: one part a size down (or off), a psi less boost, or
  // (when the time sits between two part sizes, a Beetle between the 25 and
  // the 50 shot) one small part a size up that it may fit; whichever lands
  // nearest the time, while that gets nearer
  const UP = ['airfilter', 'intake', 'exhaust', 'headers', 'throttle', 'rtires', 'weight', 'nitrous', 'pulleys', 'ignition'];
  for (let n = 0; n < 30 && Math.abs(e - target) > TOL; n++) {
    const cands = [];
    Object.keys(o.parts).forEach(function (cat) {
      const down = stepPart(DR, b, o, cat, -1); if (!down) return;
      const c = JSON.parse(JSON.stringify(o));
      if (down === DR.stockPart(cat, G.oppInst(c))) delete c.parts[cat]; else c.parts[cat] = down;
      cands.push(c);
    });
    if (o.parts.fi && (o.tune.boost || 0) > 5) { const c = JSON.parse(JSON.stringify(o)); c.tune.boost -= 1; cands.push(c); }
    if (e > target + TOL) UP.forEach(function (cat) {
      if (!DR.partApplies(cat, G.oppInst(o))) return;
      const up = stepPart(DR, b, o, cat, 1); if (!up) return;
      const c = JSON.parse(JSON.stringify(o)); c.parts[cat] = up; cands.push(c);
    });
    // a smaller shot with one small part a size up (between two shot sizes:
    // the smaller one alone is too slow, the bigger too quick)
    if (o.parts.nitrous && e < target - TOL) {
      const down = stepPart(DR, b, o, 'nitrous', -1);
      if (down) UP.forEach(function (cat) {
        if (cat === 'nitrous' || !DR.partApplies(cat, G.oppInst(o))) return;
        const c = JSON.parse(JSON.stringify(o));
        if (down === DR.stockPart('nitrous', G.oppInst(c))) delete c.parts.nitrous; else c.parts.nitrous = down;
        const up = stepPart(DR, b, c, cat, 1); if (!up) return;
        c.parts[cat] = up; cands.push(c);
      });
    }
    let best = null;
    cands.forEach(function (c) { const e2 = b.ET(c); if (e2 < 90 && Math.abs(e2 - target) < Math.abs(e - target) - 0.005 && (!best || Math.abs(e2 - target) < Math.abs(best.e - target))) best = { o: c, e: e2 }; });
    if (!best) break;
    o = best.o; e = best.e;
  }
  return { o: o, e: e };
}

// ---------------------------------------------------------------- writing the files
function writeRoster(DR) {
  const src = fs.readFileSync(path.join(W, 'roster.js'), 'utf8'), head = src.slice(0, src.indexOf('DR.ROSTER = '));
  fs.writeFileSync(path.join(W, 'roster.js'), head + 'DR.ROSTER = ' + JSON.stringify(DR.ROSTER) + ';\n');
}
function writeRivals(DR) {
  const src = fs.readFileSync(path.join(W, 'rivals.js'), 'utf8'), head = src.slice(0, src.indexOf('DR.RIVAL_SET = '));
  fs.writeFileSync(path.join(W, 'rivals.js'), head + 'DR.RIVAL_SET = ' + JSON.stringify(DR.RIVAL_SET) + ';\n');
}

// ---------------------------------------------------------------- the circuit lap tables
// Computed in the game itself (headless Chromium on a little local server):
// each car's stock ideal lap on every track that has a table.
async function laps(write) {
  const http = require('http'), { chromium } = require('playwright');
  const root = path.join(__dirname, '..', 'www');
  const srv = http.createServer(function (req, res) {
    const f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
    if (f.indexOf(root) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    const ext = path.extname(f), type = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' }[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(function (r) { srv.listen(0, r); });
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:' + srv.address().port + '/index.html?noframe=1'); await p.waitForTimeout(2500);
  const got = await p.evaluate(function () {
    const out = {};
    Object.keys(DR.TRACKS).forEach(function (tid) {
      const t = DR.TRACKS[tid]; if (!t.stock) return; out[tid] = { now: t.stock, calc: {} };
      Object.keys(t.stock).forEach(function (c) { if (DR.CARS[c]) out[tid].calc[c] = +DR.Team.idealLap({ carId: c, engine: DR.CARS[c].engine, parts: {}, tune: {} }, tid).toFixed(2); });
    });
    return out;
  });
  await b.close(); srv.close();
  const moved = [];
  Object.keys(got).forEach(function (tid) { Object.keys(got[tid].calc).forEach(function (c) { const d = got[tid].calc[c] - got[tid].now[c]; if (Math.abs(d) >= 0.01) moved.push({ tid: tid, c: c, from: got[tid].now[c], to: got[tid].calc[c], d: d }); }); });
  if (write && moved.length) {
    [['tracks.js', function (tid) { return tid === 'pixel' ? 't.stock = ' : null; }], ['tracks2.js', function (tid) { return 'DR.TRACKS.' + tid + '.stock = '; }]].forEach(function (fw) {
      const f = path.join(W, fw[0]); let s = fs.readFileSync(f, 'utf8');
      Object.keys(got).forEach(function (tid) {
        const pre = fw[1](tid); if (!pre) return;
        const at = s.indexOf(pre); if (at < 0) return;
        const st = at + pre.length, en = s.indexOf('}', st) + 1, old = JSON.parse(s.slice(st, en)), upd = {};
        Object.keys(old).forEach(function (k) { upd[k] = got[tid].calc[k] != null ? got[tid].calc[k] : old[k]; });
        s = s.slice(0, st) + JSON.stringify(upd) + s.slice(en);
      });
      fs.writeFileSync(f, s);
    });
  }
  return moved;
}

// ---------------------------------------------------------------- commands
async function main() {
  const a = process.argv.slice(2), cmd = a[0], flag = function (f) { return a.indexOf(f) >= 0; }, arg = function (f) { const i = a.indexOf(f); return i >= 0 ? a[i + 1] : null; };
  if (cmd === 'laps') {
    const moved = await laps(flag('--write'));
    moved.sort(function (x, y) { return Math.abs(y.d) - Math.abs(x.d); });
    console.log(moved.length + ' stock laps differ from the game' + (flag('--write') && moved.length ? ' (rewritten)' : '') + (moved.length ? ':' : '.'));
    moved.slice(0, 30).forEach(function (m) { console.log('  ' + m.tid.padEnd(9) + m.c.padEnd(10) + m.from.toFixed(2) + ' -> ' + m.to.toFixed(2) + ' (' + (m.d > 0 ? '+' : '') + m.d.toFixed(2) + ')'); });
    return;
  }
  const DR = boot(), G = DR.Game, B = require('./lib/upto')(DR);
  if (cmd === 'build') {
    const car = a[1], et = +a[2], lv = arg('--level'), style = arg('--style');
    if (!DR.CARS[car] || !(et > 0)) { console.log('usage: build <car> <et> [--level C.S] [--style turbo|blower|nitrous|na]'); return; }
    const ci = lv ? +lv.split('.')[0] - 1 : null, s = lv ? +lv.split('.')[1] - 1 : null;
    const b = lv ? require('./lib/upto')(DR, { allow: allowAt(DR, ci, s) }) : B;
    // templates: every hand-made build and the shop's packages for this car
    const tpls = templates(DR, car);
    const styleOf = function (o) { const fi = o.parts.fi ? (DR.FI[o.parts.fi] || {}).type : 'none'; return fi === 'turbo' ? 'turbo' : fi && fi !== 'none' ? 'blower' : o.parts.nitrous ? 'nitrous' : 'na'; };
    const pool = tpls.filter(function (o) { return !style || styleOf(o) === style; });
    if (!pool.length) { console.log('no ' + (style || '') + ' builds known for the ' + DR.CARS[car].name + ' to start from'); return; }
    let best = null;
    pool.forEach(function (tpl) {
      const tune0 = JSON.parse(JSON.stringify(tpl.tune)); delete tune0.boost;
      const d = b.upTo({ carId: car, engine: DR.CARS[car].engine, parts: {}, tune: tune0 }, tpl, et);
      const miss = d.e <= et ? et - d.e : (d.e - et) * 1.5;
      if (!best || miss < best.miss) best = { d: d, miss: miss };
    });
    const o = best.d.o, S = DR.buildSpec(G.oppInst(o));
    console.log(DR.CARS[car].name + ': ' + best.d.e.toFixed(2) + ' (asked ' + et.toFixed(2) + '), ' + Math.round(S.peakHp + (S.nosHp || 0)) + ' hp' + (lv ? ', parts up to class ' + lv : ''));
    console.log(JSON.stringify({ carId: car, engine: o.engine, parts: o.parts, tune: o.tune }));
    return;
  }
  if (cmd === 'init') {
    let n = 0;
    rivals(DR).filter(function (x) { return x.kind === 'boss'; }).forEach(function (x) { x.g.et = +B.ET(x.o).toFixed(2); n++; });
    writeRivals(DR);
    console.log('stored ' + n + ' bosses\' times in rivals.js');
    return;
  }
  const all = rivals(DR);
  all.forEach(function (x) { x.now = B.ET(x.o); x.over = overLevel(DR, x.o, x.ci, x.s, x.plus); });
  if (cmd === 'check') {
    const drift = all.filter(function (x) { return x.et == null || Math.abs(x.now - x.et) > TOL; }), over = all.filter(function (x) { return x.over.length; });
    console.log(all.length + ' rival builds: ' + drift.length + ' off their time, ' + over.length + ' with parts over the player\'s level.');
    drift.slice(0, 40).forEach(function (x) { console.log('  ' + x.kind.padEnd(5) + x.key.padEnd(11) + (x.name || '').padEnd(22) + (x.et == null ? 'no time stored' : x.et.toFixed(2) + ' now ' + x.now.toFixed(2) + ' (' + (x.now > x.et ? '+' : '') + (x.now - x.et).toFixed(2) + ')')); });
    if (flag('--over')) over.forEach(function (x) { console.log('  over ' + x.key.padEnd(11) + (x.name || '').padEnd(22) + x.o.carId.padEnd(10) + x.over.join(', ')); });
    return;
  }
  if (cmd === 'fix' || cmd === 'set') {
    let todo;
    if (cmd === 'set') {
      const who = a[1], which = a[2], et = +a[3];
      todo = all.filter(function (x) { return (x.name === who || x.key.indexOf(who + '.') === 0) && (which === 'rung' ? x.kind === 'rung' : which === 'boss' ? x.kind === 'boss' : x.kind === 'reg' && x.s === +which - 1); });
      if (todo.length !== 1 || !(et > 0)) { console.log('usage: set <name> <1-5|rung|boss> <et>  (' + todo.length + ' matched)'); return; }
      todo[0].et = et;
    } else todo = all.filter(function (x) { return flag('--all') || (x.et != null && Math.abs(x.now - x.et) > TOL) || (flag('--over') && x.over.length); });
    const cap = !flag('--nocap'), log = [];
    todo.forEach(function (x, i) {
      const d = rebuild(DR, B, x, x.et, cap);
      log.push(x.kind.padEnd(5) + x.key.padEnd(11) + (x.name || '').padEnd(22) + x.o.carId.padEnd(10) + 'wanted ' + x.et.toFixed(2) + ', was ' + x.now.toFixed(2) + ', now ' + d.e.toFixed(2) + (Math.abs(d.e - x.et) > 0.05 ? '   MISSED' : ''));
      process.stderr.write('(' + (i + 1) + '/' + todo.length + ') ' + log[log.length - 1] + '\n');   // progress as it goes
      x.put(d.o, d.e, x.et);
    });
    if (todo.some(function (x) { return x.kind !== 'boss'; })) writeRoster(DR);
    if (todo.some(function (x) { return x.kind === 'boss'; })) writeRivals(DR);
    console.log('rebuilt ' + todo.length + (cap ? ' (parts up to the player\'s level)' : '') + ':'); log.forEach(function (l) { console.log('  ' + l); });
    return;
  }
  console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(0, 27).join('\n'));
}
if (require.main === module) main().catch(function (e) { console.error(e); process.exit(1); });
// (for other tools and probes)
module.exports = { boot: boot, perfAt: perfAt, allowAt: allowAt, overLevel: overLevel, rivals: rivals, rebuild: rebuild, trim: trim, templates: templates, writeRoster: writeRoster, writeRivals: writeRivals };
