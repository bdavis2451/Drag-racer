// racing line fix check: colour the line ahead as recolorLine does now (the
// ideal lap's full-throttle points stay green) on a lap driven at the ideal
// lap's pace. Count: red right ahead with no braking coming (false reds),
// and braking with no red ahead first (missed warnings); the lead time of
// the red before each braking point.
const DR = require('./boot.js');
const D = DR.Drive, TRK = process.env.TRK || 'downtown', tr = DR.TRACKS[TRK], geo = D.trackGeo(tr), n = geo.n;
const id = process.argv[2] || 'fox', NEW = process.env.OLD ? 0 : 1;
const inst = { carId: id, engine: DR.CARS[id].engine, parts: {}, tune: {} }, S = DR.buildSpec(inst), lap = DR.lapSim(inst, tr, S), P = D.carParams(inst, S), gh = D.ghostOf(tr, lap);
const nl = tr.lx.length, ds = tr.len / nl;
const i0 = n - 10, run = D.newRun(P, geo, { startIdx: i0, v: 0 }); const ap = { pace: 1, kb: 1 }, tm = D.newTimer(geo); let t = 0;
const samples = [];
for (let k = 0; k < 240 * 400 && tm.lap < 3; k++) {
  const ip = D.autopilot(run, gh, ap); D.step(run, ip, { steer: true, abs: true, tc: true, auto: true }, D.DT); t += D.DT; D.timerStep(tm, run, t);
  if (tm.lap !== 2 || k % 12) continue;
  const st = run.st, v = Math.hypot(st.vx, st.vy), li = geo.toLine[st.idx], aBrk = DR.brakeLimit(lap.H, v) * 0.95;
  let red = null;
  for (let q = Math.ceil(2.7 / ds); q < 140; q++) {
    const i = (li + q) % nl, d = Math.max(1, q * ds), vReq = lap.v[i] * 0.98;
    if ((NEW && lap.state[i] === 1) || v <= vReq + 0.4) continue;
    const a = (v * v - vReq * vReq) / (2 * d);
    if (a >= 0.7 * aBrk) { red = { d: +d.toFixed(0), st: lap.state[i] }; break; }
  }
  samples.push({ t, at: Math.round(li * ds), v, brk: ip.brk, thr: ip.thr, red });
}
let falseRed = 0, missed = 0, leads = [];
samples.forEach((s, j) => {
  if (s.red && s.brk < 0.05) { const soon = samples.slice(j, j + 40).some(x => x.t - s.t < 4 && x.brk > 0.2); if (!soon) { falseRed++; if (falseRed <= 4) console.log('  red, no braking within 4 s: at', s.at, 'm', s.v.toFixed(1), 'm/s, red', JSON.stringify(s.red)); } }
  if (s.brk > 0.3 && (j === 0 || samples[j - 1].brk <= 0.3)) { // a braking point: how long before was red showing?
    let k2 = j; while (k2 > 0 && samples[k2 - 1].red && s.t - samples[k2 - 1].t < 6) k2--;
    if (!samples[j].red && !(j > 0 && samples[j - 1].red)) { missed++; console.log('  braking at', s.at, 'm with no red ahead'); } else leads.push((s.t - samples[k2].t).toFixed(2));
  }
});
console.log(TRK, id, NEW ? 'NEW' : 'OLD', 'samples', samples.length, '| false reds', falseRed, '| braking points', leads.length + missed, 'missed', missed, '| red lead before braking (s):', leads.join(' '));
