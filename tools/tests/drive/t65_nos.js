// circuit nitrous, the numbers: lap model with a full bottle vs without, and the 3D drive (autopilot, armed) on the same car
const DR = require('./boot.js');
const D = DR.Drive, TRK = process.env.TRK || 'pixel', tr = DR.TRACKS[TRK], geo = D.trackGeo(tr), n = geo.n;
function car(id, nos, extra) { const parts = Object.assign({ nitrous: nos }, extra || {}); return { carId: id, engine: DR.CARS[id].engine, parts, tune: {} }; }
for (const [id, nos, ex] of [['fox', 'n75'], ['fox', 'n150'], ['fox', 'n150', { nosheat: 'nh1' }], ['fox', 'n150', { nosbottle: 'nb15' }], ['camaro', 'n150'], ['supra', 'n150']]) {
  if (!DR.CARS[id]) continue;
  const inst = car(id, nos, ex), S = DR.buildSpec(inst), L0 = DR.lapSim(inst, tr, S), L1 = DR.lapSim(inst, tr, S, { nos: true });
  console.log(TRK, id, nos, JSON.stringify(ex || {}), 'nosHp', S.nosHp, 'bottle', S.nosLb, 'lb, heater', S.nosHeater, 'mass', Math.round(S.m), '| lap', L0.time.toFixed(2), 'with N2O', L1.time.toFixed(2), '(-' + (L0.time - L1.time).toFixed(2) + ' s)', 'spray', L1.nosT.toFixed(0) + ' s', L1.nosLb.toFixed(1), 'lb/lap => bottle lasts', (S.nosLb / L1.nosLb).toFixed(1), 'laps');
}
// the 3D drive: 3 laps on autopilot, armed vs not
function drive(inst, armed) {
  const S = DR.buildSpec(inst), lap = DR.lapSim(inst, tr, S), P = D.carParams(inst, S), gh = D.ghostOf(tr, lap);
  const run = D.newRun(P, geo, { startIdx: n - 10, v: 0 }); D.nosSetup(run, true); if (armed) run.nos.armed = true;
  const ap = { pace: 1 }, tm = D.newTimer(geo); let t = 0, cross = [], lbAt = [];
  for (let k = 0; k < 240 * 500 && cross.length < 4; k++) { const ip = D.autopilot(run, gh, ap); D.step(run, ip, { steer: true, abs: true, tc: true, auto: true }, D.DT); t += D.DT; D.timerStep(tm, run, t); if (tm.lap > cross.length) { cross.push(t); lbAt.push(run.st.nosLb); } }
  return { laps: cross.slice(1).map((c, i) => (c - cross[i]).toFixed(2)), lb: lbAt.map(x => x == null ? '-' : x.toFixed(1)) };
}
const inst = car('fox', 'n150');
console.log('3D fox n150 not armed:', JSON.stringify(drive(inst, false)));
console.log('3D fox n150 armed    :', JSON.stringify(drive(inst, true)));
console.log('3D fox n150+heater+15lb armed:', JSON.stringify(drive(car('fox', 'n150', { nosheat: 'nh1', nosbottle: 'nb15' }), true)));
console.log('power curve no heater:', [1, 0.8, 0.6, 0.4, 0.2, 0.05, 0].map(f => f + ':' + DR.cnosPower(f, false).toFixed(2)).join(' '), '| heater:', [1, 0.4, 0.2, 0.1, 0].map(f => f + ':' + DR.cnosPower(f, true).toFixed(2)).join(' '));
// a driver who uses it fully: the autopilot on the nitrous lap's speeds
(function () {
  const inst = car('fox', 'n150'), S = DR.buildSpec(inst), lapN = DR.lapSim(inst, tr, S, { nos: true }), P = D.carParams(inst, S), gh = D.ghostOf(tr, lapN);
  const run = D.newRun(P, geo, { startIdx: n - 10, v: 0 }); D.nosSetup(run, true); run.nos.armed = true; run.nos.cap = 100; run.st.nosLb = 100;
  const ap = { pace: 1 }, tm = D.newTimer(geo); let t = 0, cross = [], lbAt = [];
  for (let k = 0; k < 240 * 500 && cross.length < 4; k++) { const ip = D.autopilot(run, gh, ap); D.step(run, ip, { steer: true, abs: true, tc: true, auto: true }, D.DT); t += D.DT; D.timerStep(tm, run, t); if (tm.lap > cross.length) { cross.push(t); lbAt.push(run.st.nosLb); } }
  console.log('3D fox n150, a 100 lb bottle, driven on the nitrous lap:', cross.slice(1).map((c, i) => (c - cross[i]).toFixed(2)).join(' '), '| lb used per lap', lbAt.slice(1).map((x, i) => (lbAt[i] - x).toFixed(1)).join(' '), '| lap model', lapN.time.toFixed(2), lapN.nosLb.toFixed(1) + ' lb');
})();
