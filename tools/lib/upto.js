// The part-by-part builder shared by tools/roster.js and tools/rivals.js:
// builds a car up from where it is toward a template build (an engine swap,
// then part by part, the boost a psi at a time) until it runs a target ET.
//
//   const B = require('./lib/upto')(DR, { allow })
//   B.ET(o)                 the car's estimated 1/4 (prepped strip)
//   B.upTo(cur, tpl, target) -> { o, e }   the build and its ET
//
// allow(o, cat, id) (optional, Dec 9 rival builder): whether the builder may
// fit that part (cat 'engine' for a swap) to the car o. Without it every
// part the template has is fair game, exactly as the roster always built.
// With it, a template part it may not fit is replaced by the biggest step
// toward it that it may.
module.exports = function (DR, opts) {
  opts = opts || {};
  const G = DR.Game, allow = opts.allow || null;
  function ET(o) { const e = G.estimate(G.oppInst(o), DR.QUARTER).et; return e > 90 ? 99 : e; }
  function price(o, cat, id) { const opt = DR.getOption(cat, G.oppInst(o), id); return opt && opt.price || 100; }
  // the options of a category in order (stock first) for this car as it is
  function optIds(o, cat) { const l = DR.partOptions ? DR.partOptions(cat, G.oppInst(o)) : null; return l ? l.map(function (x) { return x.id; }) : null; }
  // build up from the bare car toward the template: the engine swap (if
  // the template has one), then part by part (a category's options one
  // size at a time: a smaller turbo or shot before the big one) and the
  // boost a psi at a time; each step the change landing nearest the target
  // (short of it counts a bit worse than past it), else (a part that only
  // pays off with another) the cheapest one left. Past the target with
  // boost to spare: back the boost off toward it.
  function upTo(cur, tpl, target) {
    let e = ET(cur), best = { o: cur, e: e };
    for (let n = 0; n < 80 && e > target; n++) {
      const cands = [];
      if (cur.engine !== tpl.engine && (!allow || allow(cur, 'engine', tpl.engine))) {
        const c = JSON.parse(JSON.stringify(cur)); c.engine = tpl.engine;
        // parts that don't exist for the new engine go back to stock
        Object.keys(c.parts).forEach(function (cat) { const o = DR.getOption(cat, G.oppInst(c), c.parts[cat]); if (!o || o.id !== c.parts[cat]) delete c.parts[cat]; });
        cands.push({ o: c, cost: (DR.ENGINES[tpl.engine] || {}).price || 8000 });
      }
      Object.keys(tpl.parts).forEach(function (cat) {
        if (cur.parts[cat] === tpl.parts[cat]) return;
        const want = DR.getOption(cat, G.oppInst(cur), tpl.parts[cat]);
        if (!want || want.id !== tpl.parts[cat]) return;          // not with this engine (yet)
        const ids = optIds(cur, cat), at = ids ? ids.indexOf(cur.parts[cat] || ids[0]) : -1, to = ids ? ids.indexOf(tpl.parts[cat]) : -1;
        let steps = [tpl.parts[cat]];
        if (ids && at >= 0 && to > at + 1) steps.unshift(ids[at + 1]);
        if (allow) {
          // (same kind of part as the template's: the lists are grouped by
          // type, so the one before a drag radial can be a road-race slick)
          const kind = function (id) { return String(id).replace(/^([a-z]+).*$/, '$1'); };
          steps = steps.filter(function (id) { return (id === tpl.parts[cat] || kind(id) === kind(tpl.parts[cat])) && allow(cur, cat, id); });
          // the template's part is out of reach: the biggest allowed step toward it
          if (!steps.length && ids && at >= 0 && to > at) for (let k = to - 1; k > at; k--) if (kind(ids[k]) === kind(tpl.parts[cat]) && allow(cur, cat, ids[k])) { steps = [ids[k]]; break; }
        }
        steps.forEach(function (id) {
          const c = JSON.parse(JSON.stringify(cur)); c.parts[cat] = id;
          if (cat === 'fi' && tpl.tune.boost && !cur.parts.fi) c.tune.boost = Math.min(tpl.tune.boost, 5);
          cands.push({ o: c, cost: price(c, cat, id) });
        });
      });
      if (cur.parts.fi && tpl.tune.boost && (cur.tune.boost || 0) < tpl.tune.boost) { const c = JSON.parse(JSON.stringify(cur)); c.tune.boost = Math.min(tpl.tune.boost, (cur.tune.boost || 5) + 1); cands.push({ o: c, cost: 80 }); }
      if (!cands.length) break;
      cands.forEach(function (c) { c.e = ET(c.o); });
      const better = cands.filter(function (c) { return c.e < e - 0.003 && c.e < 90; });
      const miss = function (c) { return c.e <= target ? target - c.e : (c.e - target) * 1.5; };
      better.sort(function (a, b) { return miss(a) - miss(b) || a.cost - b.cost; });
      // nothing better alone: the engine swap if it's still to come (its
      // parts wait on it), else the cheapest part left (one that pays off
      // with another)
      const swap = cands.filter(function (c) { return c.o.engine !== cur.engine; })[0];
      const pick = better[0] || swap || cands.slice().sort(function (a, b) { return a.cost - b.cost; })[0];
      // (with a filter a step can repeat a part already on: nothing new to try)
      if (allow && JSON.stringify(pick.o) === JSON.stringify(cur)) break;
      cur = pick.o; e = pick.e > 90 ? ET(cur) : pick.e;
      if (e < best.e) best = { o: cur, e: e };
    }
    // never slower than the best on the way there (a part that only hurt)
    if (e > best.e + 0.005) { cur = best.o; e = best.e; }
    // well past it on boost: back off toward the target (staying under it)
    while (cur.parts.fi && cur.tune.boost > 5 && e < target * 0.985) {
      const c = JSON.parse(JSON.stringify(cur)); c.tune.boost -= 1; const e2 = ET(c);
      if (e2 > target || e2 >= 90) break;
      cur = c; e = e2;
    }
    return { o: cur, e: e };
  }
  return { ET: ET, upTo: upTo, price: price, optIds: optIds, allow: allow };
};
