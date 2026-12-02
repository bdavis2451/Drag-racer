// difficulty: mistake model v2: measure the time lost (speed against the
// clean lap's at that spot) and stop the slow phase when what's lost, plus
// what getting back up to speed will cost, reaches the planned time
const DR = require('./boot.js');
const D = DR.Drive, TRK = process.env.TRK || 'pixel', tr = DR.TRACKS[TRK], geo = D.trackGeo(tr), n = geo.n;
const id = process.argv[2] || "fox", MKP = +(process.env.MKP || 0.5), KR = +(process.env.KR || 1.15);
const inst = { carId: id, engine: DR.CARS[id].engine, parts: {}, tune: {} }, S = DR.buildSpec(inst), lap = DR.lapSim(inst, tr, S), P = D.carParams(inst, S), gh = D.ghostOf(tr, lap);
function aEst(v, vr) { const vm = Math.max(8, (v + vr) / 2), F = (S.peakHp || 200) * 745.7 * 0.8 / vm - 0.5 * DR.RHO * (P.cda || 0.7) * vm * vm; return Math.min(8, Math.max(1, F / P.m)); }
function race(mk, trace) {
  const i0 = n - 10, run = D.newRun(P, geo, { startIdx: i0, v: 0 }); const ap = { pace: 1 }, tm = D.newTimer(geo); let t = 0, cross = [], m = null, nx = null, rs = [], ratio = [];
  for (let k = 0; k < 240 * 600 && cross.length < 4; k++) {
    const v = Math.hypot(run.st.vx, run.st.vy), vr = ap.prof && ap.li != null ? ap.prof[ap.li] : v;
    if (!m && cross.length === 3 && ap.prof) ratio.push(v / vr);
    if (nx) { const a = ((run.st.sAlong || 0) - nx.a0 + geo.len) % geo.len; if (!m && a >= nx.at) { const pr = ap.prof, li = ap.li, nP = pr ? pr.length : 0, ah = nP ? Math.round(30 * nP / geo.len) : 0; if (!nP || li == null || pr[(li + ah) % nP] < pr[li] * 0.85 || a >= nx.at + 400) { m = { t: nx.t, lost: 0, slow: true, T: 0 }; nx = null; } } }
    if (m) {
      m.lost += D.DT * Math.max(0, 1 - v / vr); m.T += D.DT;
      if (m.slow) { const rec = v < vr ? KR * (vr - v) * (vr - v) / (2 * aEst(v, vr) * vr) : 0; if (m.lost + rec >= m.t || m.T > 15) { m.slow = false; m.end = m.lost; m.rec = rec; } }
      else if (v >= vr * 0.97 || m.T > 25) { rs.push([m.t, m.end, m.rec, m.lost]); m = null; }
    }
    ap.pace = m && m.slow ? MKP : 1;
    const ip = D.autopilot(run, gh, ap); D.step(run, ip, { steer: true, abs: true, tc: true, auto: true }, D.DT); t += D.DT;
    D.timerStep(tm, run, t);
    if (tm.lap > cross.length) { cross.push(t); if (mk && cross.length - 1 === 1) nx = { t: mk.t, at: geo.len * mk.f, a0: run.st.sAlong || 0 }; }
  }
  return { L: cross.slice(1).map((c, i) => c - cross[i]), rs, ratio };
}
const b = race(null), base = b.L; const rt = b.ratio.slice().sort((a, c) => a - c);
console.log(TRK, id, S.peakHp + ' hp', 'base laps', base.map(x => x.toFixed(2)).join(' '), '| clean v/vref median', rt[rt.length >> 1].toFixed(3), 'p10', rt[Math.floor(rt.length * 0.1)].toFixed(3), 'p90', rt[Math.floor(rt.length * 0.9)].toFixed(3));
const rows = [];
for (const t of [0.8, 1.5, 2.5, 3.5]) for (const f of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7]) { const r = race({ t, f }); const lost = r.L[1] - base[1]; rows.push(lost / t); if (process.env.V) console.log('t', t, 'at', f, 'lost', lost.toFixed(2), 'ratio', (lost / t).toFixed(2), 'measured', r.rs.map(x => x.slice(1).map(y => y.toFixed(2)).join('/')).join(' ')); }
rows.sort((a, c) => a - c);
console.log('ratio mean', (rows.reduce((a, c) => a + c, 0) / rows.length).toFixed(2), 'p10', rows[Math.floor(rows.length * 0.1)].toFixed(2), 'median', rows[rows.length >> 1].toFixed(2), 'p90', rows[Math.floor(rows.length * 0.9)].toFixed(2), 'min', rows[0].toFixed(2), 'max', rows[rows.length - 1].toFixed(2));
