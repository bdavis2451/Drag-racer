const DR = require('./lboot.js')(); const G = DR.Game;
function buildCost(o) { const inst = G.oppInst(o); let t = DR.CARS[o.carId].price; Object.keys(o.parts || {}).forEach(cat => { const op = DR.getOption(cat, inst, o.parts[cat]); t += op && op.price || 0; }); if (o.engine !== DR.CARS[o.carId].engine) t += (DR.ENGINES[o.engine] || {}).price || 0; return t; }
let oldTot = 0, newTot = 0;
DR.STAGES.forEach((st, si) => {
  const old = st.oldEvents.reduce((a, e) => a + e.cash, 0) + st.boss.cash;
  const evs = st.events, all20 = evs.reduce((a, e) => a + e.cash, 0);
  // 3 per section: the cheapest three of each section's four
  let min15 = 0; for (let s = 0; s < DR.secCount(si); s++) { const c = evs.filter(e => e.sec === s).map(e => e.cash).sort((a, b) => a - b); min15 += c[0] + c[1] + c[2]; }
  const rungs = st.ladder.reduce((a, e) => a + e.cash, 0), king = st.boss.cash, bonus = st.base * 3;
  const entries = evs.reduce((a, e) => a + e.entry, 0);
  const top = DR.regOpp(si, 0, 4), topCost = buildCost(top), r2 = buildCost(DR.regOpp(si, 4, 4));
  const nw = min15 + rungs + king + bonus;
  oldTot += old; newTot += nw;
  console.log('C' + (si + 1), st.name.padEnd(18), 'old $' + old, '| new (3 events a section once + King night + #1 bonus) $' + nw, '(all ' + evs.length + ': $' + all20 + ', entries $' + entries + ')', '| top regular car+parts $' + topCost + ', #5 $' + r2, '| W range', evs[0].cash + '-' + evs[evs.length - 1].cash);
});
console.log('TOTAL old $' + oldTot + ' new $' + newTot);
