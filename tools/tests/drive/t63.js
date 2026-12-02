// racing line: red right ahead on a straight? Drive a lap flat out where the
// lap sim is (autopilot pace PACE), colour the line as recolorLine does and
// list where red shows within 60 m ahead while the ideal lap isn't braking there
const DR = require('./boot.js');
const D = DR.Drive, TRK = process.env.TRK || 'downtown', tr = DR.TRACKS[TRK], geo = D.trackGeo(tr), n = geo.n;
const id = process.argv[2] || 'fox', PACE = +(process.env.PACE || 1);
const inst = { carId: id, engine: DR.CARS[id].engine, parts: {}, tune: {} }, S = DR.buildSpec(inst), lap = DR.lapSim(inst, tr, S), P = D.carParams(inst, S), gh = D.ghostOf(tr, lap);
const nl = tr.lx.length, ds = tr.len / nl;
const i0 = n - 10, run = D.newRun(P, geo, { startIdx: i0, v: 0 }); const ap = { pace: PACE, kb: 1 }, tm = D.newTimer(geo); let t = 0, out = {}, vmax = 0, lvmax = Math.max(...lap.v);
for (let k = 0; k < 240 * 400 && tm.lap < 3; k++) {
  const ip = D.autopilot(run, gh, ap); D.step(run, ip, { steer: true, abs: true, tc: true, auto: true }, D.DT); t += D.DT; D.timerStep(tm, run, t);
  if (tm.lap !== 2 || k % 24) continue;
  const st = run.st, v = Math.hypot(st.vx, st.vy), li = geo.toLine[st.idx], aBrk = DR.brakeLimit(lap.H, v) * 0.95; vmax = Math.max(vmax, v);
  for (let q = Math.ceil(2.7 / ds); q * ds < 60; q++) {
    const i = (li + q) % nl, d = Math.max(1, q * ds), vReq = lap.v[i] * 0.98;
    if (v <= vReq + 0.4) continue;
    const a = (v * v - vReq * vReq) / (2 * d);
    if (a >= 0.7 * aBrk && lap.state[i] !== 3 && ip.thr > 0.5) { const key = Math.round(li * ds / 50) * 50; out[key] = out[key] || { v: v.toFixed(1), vlap: lap.v[i].toFixed(1), d: d.toFixed(0), st: lap.state[i], thr: ip.thr.toFixed(2) }; }
  }
}
console.log(TRK, id, 'top speed driven', vmax.toFixed(1), 'm/s, lap sim top', lvmax.toFixed(1), '| red ahead on throttle (m into the lap: you v / lap v at the red point, its distance, lap state):');
Object.keys(out).forEach(k => console.log('  ' + k + ' m: ' + JSON.stringify(out[k])));
