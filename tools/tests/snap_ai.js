// ETs of every stock car, every roster regular's builds and the rival builds, from a www tree
const W = require('path').resolve(process.argv[2] || require('path').join(__dirname, '../../www')) + '/js/';
global.window = global;
for (const f of ['data.js', 'parts.js', 'physics.js', 'game.js', 'rivals.js', 'career.js', 'season.js', 'roster.js']) require(W + f);
const DR = globalThis.DR, out = [];
function et(inst) { const S = DR.buildSpec(inst); const r = DR.simulate(S, {}); return r.et.toFixed(4) + '@' + r.trap.toFixed(2); }
Object.keys(DR.CARS).forEach(id => out.push('car ' + id + ' ' + et({ carId: id, engine: DR.CARS[id].engine, parts: {}, tune: {} })));
DR.ROSTER.forEach((cls, ci) => cls.forEach((r, ri) => (r.b || []).concat(r.rung ? [r.rung] : []).forEach((b, k) => out.push('reg ' + ci + '.' + ri + '.' + k + ' ' + et({ ai: true, carId: r.carId, engine: b.engine, parts: DR.fitTrans({ carId: r.carId, parts: Object.assign({}, b.parts) }).parts, tune: b.tune || {} })))));
Object.keys(DR.RIVAL_SET || {}).forEach(k => DR.RIVAL_SET[k].forEach((r, i) => out.push('rival ' + k + '.' + i + ' ' + et(Object.assign({}, r, { ai: true, parts: DR.fitTrans({ carId: r.carId, parts: Object.assign({}, r.parts) }).parts })))));
console.log(out.join('\n'));
