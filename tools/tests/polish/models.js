// The polish pass (step 5), car models: the rail dragster built by hand (a narrow rail, big slicks outside it,
// skinny fronts, a tall wing), the pickups' open beds, a hood scoop or a blower drawn narrow (the gasser, the Pro
// Mod), the gasser's frame rails no longer read as its body (no false wing), the real wings kept, no other car
// gets a scoop. Every car's model builds without errors; rivals use the same models. Dashboards: four kinds (modern,
// classic, race car, truck) by the car, each drawn in the cockpit view, the eyes higher in a truck.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(2000);
  const bad = [];
  // ---- the side-view reading: scoops and wings
  const sh = await p.evaluate(() => {
    const out = {};
    Object.keys(DR.CARS).filter(id => DR.CARS[id].body !== 'dragster').forEach(id => {
      const inst = { uid: 1, carId: id, engine: DR.CARS[id].engine, parts: {}, tune: {} }, s = DR.Drive.carShape(inst, DR.Drive.carParams(inst));
      out[id] = { n: s.cols.filter(c => c.top >= 0).length, wing: !!s.wing, scoop: s.scoop ? (s.scoop.metal ? 'metal' : 'paint') : '' };
    });
    return out;
  });
  const scoops = Object.keys(sh).filter(id => sh[id].scoop).map(id => id + ':' + sh[id].scoop), wings = Object.keys(sh).filter(id => sh[id].wing);
  console.log('SCOOPS', scoops.join(' '), '| WINGS', wings.join(' '));
  if (scoops.sort().join(' ') !== 'promod:paint willys:metal') bad.push('scoops ' + scoops.join(' '));
  if (sh.willys.wing || !['cobaltss', 'lambo', 'viper'].every(id => sh[id].wing)) bad.push('wings ' + wings.join(' '));
  if (Object.keys(sh).some(id => sh[id].n < 20)) bad.push('thin shapes ' + Object.keys(sh).filter(id => sh[id].n < 20).join(' '));
  // ---- the meshes (THREE loads with the drive)
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.state = G.defaults(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; DR.SCHED_OFF = true; DR.Drive.open(G.car(), 'pixel'); });
  await p.waitForTimeout(4000);
  const ms = await p.evaluate(() => {
    const D = DR.Drive.debug3d, T = D.THREE, out = {}, bedC = new T.Color('#2a2622');
    Object.keys(DR.CARS).forEach(id => {
      const inst = { uid: 4000, carId: id, engine: DR.CARS[id].engine, parts: {}, tune: {} };
      let m; try { m = D.carMesh(inst, '#c03030'); } catch (e) { out[id] = { err: e.message }; return; }
      const body = m.grp.children.filter(c => c.isMesh)[0], pos = body.geometry.attributes.position, col = body.geometry.attributes.color;
      const bb = new T.Box3().setFromObject(body);
      let bed = 0; for (let i = 0; i < col.count; i++) if (Math.abs(col.getX(i) - bedC.r) < 0.001 && Math.abs(col.getY(i) - bedC.g) < 0.001 && Math.abs(col.getZ(i) - bedC.b) < 0.001) bed++;
      // the body's half width just behind the front axle (a rail's is narrow)
      const P = DR.Drive.carParams(inst); let wNose = 0; for (let i = 0; i < pos.count; i++) if (pos.getX(i) > P.a - 1 && pos.getX(i) < P.a - 0.15) wNose = Math.max(wNose, Math.abs(pos.getZ(i)));
      out[id] = { h: +bb.max.y.toFixed(2), w: +(bb.max.z - bb.min.z).toFixed(2), wNose: +wNose.toFixed(2), bed: bed, wheels: m.wheels.length, rR: +m.wheels[0].r.toFixed(2), rF: +m.wheels[2].r.toFixed(2), lamps: !!(m.lamps && m.lamps.head.length && m.lamps.tail.length) };
    });
    return out;
  });
  const errsM = Object.keys(ms).filter(id => ms[id].err);
  console.log('RAIL', JSON.stringify(ms.rail), 'HAULER', JSON.stringify(ms.hauler), 'FOX', JSON.stringify(ms.fox));
  if (errsM.length) bad.push('mesh errors ' + errsM.map(id => id + ' ' + ms[id].err).join('; '));
  const r = ms.rail || {};
  if (!(r.h > 1.8 && r.wNose > 0.05 && r.wNose < 0.2 && r.rR > 0.4 && r.rF < 0.3 && r.wheels === 4 && r.lamps)) bad.push('rail ' + JSON.stringify(r));
  const beds = Object.keys(ms).filter(id => ms[id].bed > 0).sort().join(' ');
  if (beds !== 'diesel hauler lightning') bad.push('beds ' + beds);
  if (Object.keys(ms).some(id => !ms[id].err && (ms[id].wheels !== 4 || !ms[id].lamps))) bad.push('wheels or lamps');
  await p.evaluate(() => DR.Drive.close && DR.Drive.close()); await p.waitForTimeout(500);
  // ---- the dashboards: the kind by car, drawn in the cockpit view
  const kinds = await p.evaluate(() => { const k = {}; Object.keys(DR.CARS).forEach(id => { const d = DR.Drive.dashKind({ carId: id }); (k[d] = k[d] || []).push(id); }); return k; });
  console.log('KINDS', Object.keys(kinds).map(k => k + ' ' + kinds[k].length).join(', '), '| race', kinds.race.join(' '), '| truck', kinds.truck.join(' '), '| classic', kinds.classic.join(' '));
  if (kinds.race.sort().join(' ') !== 'promod rail' || kinds.truck.sort().join(' ') !== 'diesel hauler lightning' || kinds.classic.sort().join(' ') !== 'beetle belair charger chevelle cuda nova willys') bad.push('dash kinds');
  for (const car of ['fox', 'chevelle', 'promod', 'hauler', 'rail']) {
    await p.evaluate((car) => { const G = DR.Game, inst = G.car(); inst.carId = car; inst.engine = DR.CARS[car].engine; inst.parts = {}; inst.tune = {}; DR.Drive.open(inst, 'pixel'); setTimeout(() => { DR.Drive.debug.cfg().cam = 'cockpit'; }, 300); }, car);
    await p.waitForTimeout(3500);
    const d = await p.evaluate(() => {
      const cv = document.querySelector('.drvdash'), c = cv.getContext('2d'), im = c.getImageData(0, 0, cv.width, cv.height).data;
      let n = 0, green = 0; for (let i = 0; i < im.length; i += 4) { if (im[i + 3] > 0) n++; if (im[i] === 0x58 && im[i + 1] === 0xe0 && im[i + 2] === 0x70) green++; }
      return { kind: DR.Drive.dashKind(DR.Game.car()), fill: +(n / (cv.width * cv.height)).toFixed(2), green: green, eye: +DR.Drive.debug3d.cam.position.y.toFixed(2) };
    });
    console.log('DASH', car, JSON.stringify(d));
    if (!(d.fill > 0.15 && d.fill < 0.6)) bad.push('dash fill ' + car + ' ' + d.fill);
    if ((car === 'hauler') !== (d.eye > 1.3)) bad.push('eye ' + car + ' ' + d.eye);
    await p.evaluate(() => DR.Drive.close && DR.Drive.close()); await p.waitForTimeout(400);
  }
  console.log('bad:', bad.join(' | ') || 'none');
  console.log(errs.length ? errs.join('\n') : 'no errors');
  if (bad.length || errs.length) process.exitCode = 2;
  await b.close();
})();
