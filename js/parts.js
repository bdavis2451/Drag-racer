// ===========================================================================
// PARTS CATALOG — every upgrade category and what each option does.
// A car instance stores inst.parts[cat] = optionId (missing = stock).
// ===========================================================================
(function () {
  var DR = globalThis.DR;

  // Forced-induction units. type: turbo | roots | screw | cent
  //  maxBoost psi, flow = max crank hp the unit can feed (where the
  //  compressor chokes), paras = supercharger drive loss.
  //  Turbos carry their real hardware: comp (compressor inducer mm), cex
  //  (compressor exducer mm), turb (turbine wheel mm), ar (turbine housing
  //  A/R), bb (ball bearing), twin (a pair). The physics works out where
  //  they come on boost for each engine (physics.js, turbo). Named like the
  //  real ones: compressor and turbine wheel sizes (6266 = 62mm / 66mm).
  //  A factory turbo's own hardware is on the engine (ENGINES fi.tb).
  DR.FI = {
    none:        { name: 'Naturally Aspirated', type: 'none' },
    fi_oem_s:    { name: 'Factory Turbo',             type: 'turbo', maxBoost: 20, flow: 380,  w: 15 },
    fi_oem_tt:   { name: 'Factory Twin Turbos',       type: 'turbo', maxBoost: 22, flow: 620,  w: 25 },
    fi_oem_sc:   { name: 'Factory Supercharger',      type: 'screw', maxBoost: 16, flow: 850,  paras: 0.10, w: 30 },
    fi_oem_vgt:  { name: 'Factory VGT Turbo',         type: 'turbo', maxBoost: 40, flow: 800,  w: 20 },
    t_budget:    { name: '5057 T3/T4 Turbo',          type: 'turbo', comp: 50, cex: 66,  turb: 57, ar: 0.63, maxBoost: 20, flow: 400,  w: 20, price: 1200,  desc: 'A cheap journal-bearing T3/T4 hybrid. Lazy and runs hot, but it is boost.' },
    t_gt28:      { name: '4847 Turbo',                type: 'turbo', comp: 48, cex: 60,  turb: 47, ar: 0.64, bb: true, maxBoost: 24, flow: 350,  w: 14, price: 2400,  desc: 'A small ball-bearing turbo for small engines: comes in early and answers quickly.' },
    t_small:     { name: '5558 Turbo',                type: 'turbo', comp: 55, cex: 72,  turb: 58, ar: 0.63, bb: true, maxBoost: 28, flow: 550,  w: 17, price: 3400,  desc: 'Quick spool on a four or six, runs out of air on a big engine.' },
    t_med:       { name: '6266 Turbo',                type: 'turbo', comp: 62, cex: 82,  turb: 66, ar: 0.82, bb: true, maxBoost: 35, flow: 800,  w: 21, price: 4800, lvl: 4, desc: 'The street/strip favorite.' },
    t_67:        { name: '7275 Turbo',                type: 'turbo', comp: 72, cex: 96,  turb: 75, ar: 0.96, bb: true, maxBoost: 40, flow: 1000, w: 24, price: 7000, lvl: 5, desc: 'Radial-tire power with street manners on a V8.' },
    t_large:     { name: '7685 Turbo',                type: 'turbo', comp: 76, cex: 101, turb: 85, ar: 1.00, bb: true, maxBoost: 45, flow: 1250, w: 27, price: 9500, lvl: 5, desc: 'Big power, big lag. Pairs well with a 2-step.' },
    t_huge:      { name: '8891 Turbo',                type: 'turbo', comp: 88, cex: 117, turb: 91, ar: 1.15, maxBoost: 70, flow: 1750, w: 32, price: 16000, lvl: 5, desc: 'Radial-tire monster. Needs revs, a big engine and a 2-step.' },
    // (Dec 3, the owner: both) sized for a 3.0-3.9 L six's record power:
    // a ~102 mm single and twin 8885s; shop only (the power packages keep
    // their picks: on a big V engine this one is weak)
    t_102:       { name: '102mm Turbo',               type: 'turbo', comp: 102, cex: 135, turb: 105, ar: 1.25, maxBoost: 80, flow: 3200, noPkg: true, w: 44, price: 28000, lvl: 5, desc: 'One big single for a big inline six: about 3,000 hp on a full-race 2JZ. Wakes up late; on a V engine the crossover pipes cost it a lot.' },
    t_9498:      { name: '9498 Turbo',                type: 'turbo', comp: 94, cex: 125, turb: 98, ar: 1.32, maxBoost: 80, flow: 2200, w: 38, price: 24000, lvl: 5, desc: 'A big-tire single for a big-inch engine.' },
    t_twin_sm:   { name: 'Twin 4847 Turbos',          type: 'turbo', comp: 48, cex: 60,  turb: 47, ar: 0.64, bb: true, twin: true, maxBoost: 24, flow: 700,  w: 30, price: 5200,  desc: 'Two small turbos, one per bank: quick response on a six or V8.' },
    t_twin:      { name: 'Twin 6266 Turbos',          type: 'turbo', comp: 62, cex: 82,  turb: 66, ar: 0.82, bb: true, twin: true, maxBoost: 35, flow: 1600, w: 44, price: 10500, desc: 'A pair of 62mm turbos: big power that still comes in early on a V8.' },
    t_twin76:    { name: 'Twin 7685 Turbos',          type: 'turbo', comp: 76, cex: 101, turb: 85, ar: 1.00, bb: true, twin: true, maxBoost: 60, flow: 2500, w: 56, price: 19000, lvl: 5, desc: 'Big twins for big-tire and radial cars.' },
    // (the 8891's compressor on an 85 mm, 0.90 A/R turbine: each turbo
    // gets half a six's exhaust, so the 91 mm turbine wouldn't spool)
    t_twin88:    { name: 'Twin 8885 Turbos',          type: 'turbo', comp: 88, cex: 117, turb: 85, ar: 0.90, twin: true, maxBoost: 70, flow: 3300, w: 62, price: 32000, lvl: 5, desc: 'Big twins sized for a 3.0-3.9 L six: close to 3,000 hp on a full-race VR38 or 2JZ, and they still spool.' },
    t_promod:    { name: 'Twin 9498 Pro Mod Turbos',  type: 'turbo', comp: 94, cex: 125, turb: 98, ar: 1.32, twin: true, maxBoost: 80, flow: 4400, w: 76, price: 45000, desc: 'Pro Mod power. Needs an anti-lag to leave.' },
    // diesel turbos (Cummins): S300 / S400-frame singles, a drop-in VGT,
    // compounds (a small high-pressure turbo fed by a big one: early spool
    // and big air) and race triples
    d_vgt63:     { name: 'Drop-In VGT Upgrade (63mm)', type: 'turbo', diesel: true, comp: 63, cex: 84,  turb: 66, ar: 0.8, vgt: true, maxBoost: 50, flow: 650, w: 22, price: 2800, desc: 'A bigger variable-vane turbo in the factory spot: still spools early, more air up top.' },
    d_s366:      { name: 'S366 Turbo',                type: 'turbo', diesel: true, comp: 66, cex: 91,  turb: 73, ar: 0.91, maxBoost: 50, flow: 650, w: 24, price: 2600, desc: 'The classic S300-frame single: quick to light, clean on 50-100% injectors.' },
    d_s480:      { name: 'S480 Turbo',                type: 'turbo', diesel: true, comp: 80, cex: 110, turb: 87, ar: 1.10, maxBoost: 55, flow: 900, w: 30, price: 3400, lvl: 4, desc: 'An S400-frame single: big air for 200% injectors. Lazy below about 2,000 rpm.' },
    d_cmp:       { name: 'S366 / S480 Compounds',     type: 'turbo', diesel: true, compound: true, comp: 66, cex: 91, turb: 73, ar: 0.91, comp2: 80, cex2: 110, turb2: 87, ar2: 1.10, maxBoost: 80, flow: 1150, w: 55, price: 6800, lvl: 5, desc: 'An S480 feeding an S366: the small one lights early, the big one brings the air. Up to 80 psi.' },
    d_tri:       { name: 'Race Triples (2x S400 over S500)', type: 'turbo', diesel: true, compound: true, comp: 75, cex: 100, turb: 83, ar: 1.0, comp2: 106, cex2: 140, turb2: 106, ar2: 1.32, maxBoost: 100, flow: 3300, w: 95, price: 14000, lvl: 5, desc: 'Competition triple turbos: two S400s blown into by an S500. 100 psi of air for 1,600+ hp. Lazy without a big converter.' },
    // retired sizes (older saves and rivals): the nearest current one
    t_61:        { alias: 't_med' },
    t_80:        { alias: 't_large' },
    sc_m90:      { name: 'Small Roots Blower (M90)',  type: 'roots', maxBoost: 10, flow: 430,  paras: 0.12, w: 22, price: 2600,  desc: 'Factory-style blower: torque off idle, modest top end.' },
    sc_street:   { name: 'Centrifugal Street Kit',    type: 'cent',  maxBoost: 14, flow: 620,  paras: 0.06, w: 18, price: 3800,  desc: 'A bolt-on street blower. Boost builds with rpm.' },
    sc_roots:    { name: 'Roots Blower 6-71',         type: 'roots', maxBoost: 16, flow: 900,  paras: 0.14, w: 40, price: 7000,  desc: 'Instant boost from idle. Sticks out of the hood.' },
    sc_screw:    { name: 'Twin-Screw 2.9L',           type: 'screw', maxBoost: 22, flow: 1250, paras: 0.10, w: 35, price: 9000, lvl: 5,  desc: 'Efficient positive-displacement blower.' },
    sc_cent:     { name: 'Centrifugal Supercharger',  type: 'cent',  maxBoost: 30, flow: 1350, paras: 0.07, w: 25, price: 8000, lvl: 5,  desc: 'Boost climbs with RPM. Gentle on tires off the line.' },
    sc_screw2:   { name: 'Twin-Screw 4.5L',           type: 'screw', maxBoost: 30, flow: 1800, paras: 0.11, w: 45, price: 14000, desc: 'Big-displacement screw blower. Huge torque everywhere.' },
    sc_cent2:    { name: 'Race Centrifugal F-Series', type: 'cent',  maxBoost: 40, flow: 2100, paras: 0.08, w: 30, price: 15000, desc: 'Gear-driven race blower. Builds boost hard up top.' },
    sc_1471:     { name: '14-71 Screw Blower',        type: 'roots', maxBoost: 40, flow: 3200, paras: 0.17, w: 60, price: 38000, desc: 'Pro Mod blower. Brutal, instant torque.' },
    // (owner, Dec 9: engine-audit.md section 8) OEM+ turbos: a higher model's
    // factory turbo on the factory manifold, intercooler and gate (so it
    // works like the factory turbo: the ECU sets boost), sold for one engine.
    // swap: no `price` (that marks an aftermarket kit), its shop price is
    // `cost`; boost: the donor car's factory boost, run once it's tuned
    fi_oem_k04:  { name: 'BorgWarner K04 (Audi S3 / GTI Edition 30)', type: 'turbo', swap: true, cost: 900, boost: 17, comp: 46, cex: 60, turb: 50, ar: 0.6, maxBoost: 22, flow: 400, w: 15, only: ['ea113'], from: 'the Audi S3 and the Golf GTI Edition 30',
      desc: 'The bigger factory turbo VW and Audi put on their hottest 2.0s: bolts on where the K03 was. With a tune it runs their 17 psi (about 230 hp, what a tuned K03 tops out at); it pulls ahead on race gas or E85, where the K03 runs out of air. On the stock tune it runs the old boost.' },
    fi_oem_t28bb: { name: 'Garrett T28 Ball-Bearing (S15)', type: 'turbo', swap: true, cost: 700, boost: 9, comp: 47, cex: 60, turb: 53, ar: 0.64, bb: true, maxBoost: 20, flow: 400, w: 14, only: ['sr20det'], from: 'the S15 Silvia Spec-R',
      desc: 'The S15 Spec-R\'s ball-bearing turbo: spools sooner and answers quicker. Bolts on with the intake pipe rerouted. With a tune it runs the S15\'s boost; on the stock tune the old boost.' }
  };
  // compressor efficiency at its sweet spot: cheap and small units and
  // roots blowers heat the air the most
  var ETA = { d_vgt63: 0.74, d_s366: 0.76, d_s480: 0.77, d_cmp: 0.74, d_tri: 0.75, fi_oem_s: 0.68, fi_oem_k04: 0.7, fi_oem_t28bb: 0.71, fi_oem_tt: 0.7, fi_oem_sc: 0.62, fi_oem_vgt: 0.72, t_budget: 0.62, t_gt28: 0.72, t_small: 0.74, t_twin_sm: 0.72,
    t_med: 0.75, t_67: 0.76, t_large: 0.77, t_twin: 0.75, t_twin76: 0.77, t_huge: 0.77, t_9498: 0.78, t_102: 0.78, t_twin88: 0.77, t_promod: 0.78,
    sc_m90: 0.55, sc_street: 0.68, sc_roots: 0.52, sc_screw: 0.66, sc_cent: 0.72, sc_screw2: 0.68, sc_cent2: 0.74, sc_1471: 0.6 };
  Object.keys(ETA).forEach(function (id) { if (DR.FI[id]) DR.FI[id].eta = ETA[id]; });
  Object.keys(DR.FI).forEach(function (id) { var u = DR.FI[id]; if (u.alias) DR.FI[id] = DR.FI[u.alias]; });
  DR.FI_ALIAS = { t_61: 't_med', t_80: 't_large' };
  // a diesel's factory unit
  DR.FI.fi_oem_vgt.flow = 550;
  // a turbo's hardware on this engine: a factory unit takes the engine's own
  DR.turboSpec = function (fiId, e) {
    var u = DR.FI[fiId];
    if (!u || u.type !== 'turbo') return null;
    if (u.swap) return Object.assign({ factory: true }, u);
    if (!u.price && e && e.fi && e.fi.tb) return Object.assign({ factory: true }, e.fi.tb);
    return u.comp ? u : { comp: 46, cex: 60, turb: 52, ar: 0.63 };
  };
  // a twin-scroll (divided) manifold pairs cylinders whose pulses would
  // collide: it works on fours and inline sixes, not on V engines (their
  // firing order doesn't pair up on one turbo) or rotaries
  DR.twinScrollFits = function (e) { return !e.rotary && !e.diesel && (e.cyl === 4 || (e.cyl === 6 && / I6/.test(e.name))); };
  DR.FI_SHOP = ['t_budget', 't_gt28', 't_small', 't_med', 't_67', 't_large', 't_huge', 't_9498', 't_102', 't_twin_sm', 't_twin', 't_twin76', 't_twin88', 't_promod',
    'd_vgt63', 'd_s366', 'd_s480', 'd_cmp', 'd_tri',
    'sc_m90', 'sc_street', 'sc_roots', 'sc_screw', 'sc_cent', 'sc_screw2', 'sc_cent2', 'sc_1471'];

  function opt(id, name, price, fx, desc) { var o = { id: id, name: name, price: price, desc: desc || '' }; for (var k in fx) o[k] = fx[k]; return o; }

  // Simple categories: fixed option lists. The first option is stock.
  // Engine-part prices are multiplied by DR.enginePriceMul(engine).
  var C = {};

  // Breathing parts. bw: the share of the engine's race-build headroom the
  // part unlocks (all race parts together = 1, see ENGINES bg / bp): power
  // AND the rpm of peak power move up together, and how much depends on the
  // engine (a Fox 5.0 on stock E7 heads gains far more than an LS3).
  // low: lost low-end torque (big cams, big runners).
  //   air filter .03 + manifold .07 + throttle .02 + headers .10 +
  //   exhaust .07 + heads .30 + cams .33 + ECU .08 = 1
  C.airfilter = { name: 'Air Filter / Cold Air', engineScaled: true, options: [
    opt('stock', 'Stock Airbox', 0, { bw: 0 }),
    opt('af1', 'High-Flow Panel Filter', 150, { bw: 0.01 }, 'Cotton gauze in the stock airbox.'),
    opt('af2', 'Cold Air Intake', 350, { bw: 0.02 }, 'Cone filter fed from outside the engine bay.'),
    opt('af3', 'Ram-Air Box / Velocity Stacks', 900, { bw: 0.03 }, 'Sealed cold-air box with smooth stacks.')
  ]};
  C.intake = { name: 'Intake Manifold', engineScaled: true, options: [
    opt('stock', 'Stock Intake Manifold', 0, { bw: 0 }),
    opt('i1', 'Port-Matched Stock Manifold', 500, { bw: 0.03 }, 'Gasket-matched and cleaned up.'),
    opt('i2', 'Performance Manifold', 1100, { bw: 0.05, low: 0.01 }, 'Bigger plenum and runners. Moves the torque up a little.'),
    opt('i3', 'Race Sheet-Metal Manifold', 2200, { bw: 0.07, low: 0.04 }, 'Short runners for high rpm. Gives up some low-end.'),
    // (owner, Dec 9: engine-audit.md section 8) OEM+ parts: a higher model's
    // factory part, for the engines it fits (only), at its real gain (fpw:
    // power, fpk: power-peak rpm) and its used / repro price (not scaled)
    opt('i_ls6', 'LS6 Intake Manifold (2001+)', 250, { oem: true, fpw: 1.025, only: ['v8_57'], from: 'the 2001 Corvette' }, 'GM\'s better-flowing intake that went on every LS1 from 2001: a bolt-on for the early engine. About +2.5% power.'),
    opt('i_lt1', 'LT-1 Aluminum High-Rise Intake (1970)', 450, { oem: true, fpw: 1.03, only: ['sbc350'], from: 'the 1970 Corvette LT-1' }, 'The LT-1\'s aluminum dual-plane intake: lighter and freer than the iron one. About +3% power.'),
    opt('i_gt40', 'GT-40 Intake (\'93 Cobra)', 350, { oem: true, fpw: 1.04, low: 0.02, only: ['v8_50'], from: 'the 1993 Mustang Cobra' }, 'Ford\'s GT-40 two-piece intake with longer, wider runners: about +4% power up top, a touch softer down low.'),
    opt('i_csl', 'CSL-Style Carbon Airbox', 2350, { oem: true, fpw: 1.04, fpk: 200, low: 0.03, tune: 'hard', only: ['i6_32'], from: 'the 2004 M3 CSL' }, 'A copy of the M3 CSL\'s carbon intake plenum, with its big snorkel and roar. About +4% power, all of it at the top of the revs. The air meter comes out, so it won\'t run right without a tune.'),
    // a carbureted engine converted to port fuel injection: the manifold
    // takes an injector at every port; the injectors, a throttle body and a
    // standalone ECU are bought in their own sections (it won't run without)
    opt('mpi', 'Multiport EFI Manifold', 2000, { lvl: 3, bw: 0, mpi: true }, 'Converts the carburetor to port fuel injection: an injector at every port, so every cylinder gets the same mixture. Needs fuel injectors, a throttle body, an ECU and an EFI fuel pump to run.')
  ]};
  C.throttle = { name: 'Throttle Body', engineScaled: true, options: [
    opt('stock', 'Stock Throttle Body', 0, { bw: 0 }),
    opt('tbm', 'EFI Throttle Body', 300, { bw: 0, mpiOnly: true }, 'A throttle body for a multiport conversion.'),
    opt('tb1', 'Ported Throttle Body', 200, { bw: 0.005 }),
    opt('tb2', 'Big-Bore Throttle Body', 450, { bw: 0.01 }, 'A bigger blade for big-cam and boosted builds.'),
    opt('tb3', 'Billet Race Throttle Body', 900, { bw: 0.02 }, 'Never the restriction.')
  ]};
  // (owner, Dec 7: docs/features/car-classes.md) a set of restrictor plates:
  // the air a plate lets in caps the engine's top-end power (low revs much
  // less), to fit a class. One plate for the car, its size picked in Setup
  // (DR.PLATE_STEPS: share of the engine's air at the top); it comes out
  // for drag races and goes back in for circuit races (wheelsets.js)
  C.restrictor = { name: 'Restrictor Plate', options: [
    opt('stock', 'No Restrictor Plate', 0, { rp: 0 }, 'The engine breathes all the air it can.'),
    opt('rp1', 'Restrictor Plate Set', 300, { rp: 1, lvl: 2 }, 'A set of plates that go in at the throttle body or the turbo inlet: each lets in less air, so the top-end power drops to fit a class. Pick the plate in Setup (Engine). It comes out for drag races and goes back in for circuit races, 10 minutes each.')
  ]};
  DR.PLATE_STEPS = [1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7, 0.65, 0.6, 0.55, 0.5];
  // the plate set is on the car (a player's car)
  DR.plateFitted = function (inst) { if (!inst || inst.ai) return false; var o = DR.getOption('restrictor', inst); return !!(o && o.rp); };
  // the plate picked in Setup (0: open)
  DR.plateStep = function (inst) { var v = inst && inst.tune && inst.tune.plate; return v > 0 ? Math.min(DR.PLATE_STEPS.length - 1, Math.round(v)) : 0; };
  // the share of the engine's top-end air it gets now (1: no plate in)
  DR.plateFrac = function (inst) { return DR.plateFitted(inst) && !inst.plateOut ? DR.PLATE_STEPS[DR.plateStep(inst)] : 1; };
  // (on a turbo car the turbo manifold takes the headers' place)
  C.headers = { name: 'Headers', engineScaled: true, notTurbo: true, options: [
    opt('stock', 'Stock Manifolds', 0, { bw: 0 }),
    opt('h1', 'Shorty Headers', 500, { bw: 0.03 }, 'Better than cast manifolds.'),
    opt('h2', 'Long-Tube Headers', 1200, { bw: 0.07 }, 'Real gains through the mid-range and up top.'),
    opt('h3', 'Race Headers', 2400, { bw: 0.10 }, 'Big primaries and a merge collector, for high rpm.')
  ]};
  C.exhaust = { name: 'Exhaust', engineScaled: true, options: [
    opt('stock', 'Stock Exhaust', 0, { bw: 0 }),
    opt('e1', 'Cat-Back Exhaust', 600, { bw: 0.02 }, 'A little less back pressure.'),
    opt('e2', 'Straight Pipes', 1100, { bw: 0.05 }, 'Less back pressure. Loud.'),
    opt('e3', 'Race Exhaust (Open)', 2000, { bw: 0.07 }, 'No restriction at all.')
  ]};

  // Top end. stress: how much rpm a cam's lift and ramps take off the valve
  // springs' float limit; vt: what the valvetrain parts add to it.
  C.heads = { name: 'Cylinder Heads', engineScaled: true, options: [
    opt('stock', 'Stock Heads', 0, { bw: 0 }),
    opt('hd1', 'Ported & Polished Heads', 1200, { bw: 0.10 }, 'Cleaned-up ports flow more air.'),
    opt('hd2', 'CNC Ported Heads', 3000, { bw: 0.20 }, 'Big airflow gains; the peak moves up.'),
    opt('hd3', 'Billet Race Heads', 8000, { lvl: 4, bw: 0.30 }, 'Race-port heads. The biggest single gain.'),
    opt('hd_243', 'Z06 Heads (243 Castings)', 700, { oem: true, fpw: 1.06, only: ['v8_57'], from: 'the 2002 Corvette Z06' }, 'The LS6\'s heads: bigger ports and smaller chambers (more compression). About +6% power.'),
    opt('hd_fuelie', 'Fuelie Heads (2.02 "Double Hump")', 800, { oem: true, fpw: 1.05, only: ['sbc350'], from: 'the 1960s fuel-injected Corvettes' }, 'Chevy\'s classic high-performance small-block heads with 2.02 in intake valves: the period-correct pick. About +5% power.'),
    opt('hd_vortec', 'Vortec Heads + Intake (L31)', 600, { oem: true, fpw: 1.04, fpwBy: { v8_57tbi: 1.08 }, only: ['sbc350', 'v8_57tbi'], from: 'the 1996-2002 Chevy trucks' }, 'The late Vortec truck heads with their own intake: better ports and chambers than the older heads, a cheap favorite.'),
    opt('hd_gt40', 'GT-40 Iron Heads (\'93 Cobra)', 600, { oem: true, fpw: 1.06, only: ['v8_50'], from: 'the 1993 Mustang Cobra' }, 'Ford\'s GT-40 iron heads with bigger valves. About +6% power.')
  ]};
  C.cams = { name: 'Camshafts', engineScaled: true, options: [
    opt('stock', 'Stock Cams', 0, { bw: 0, stress: 0 }),
    opt('c1', 'Stage 1 Cams', 800, { bw: 0.08, low: 0.05, stress: 0, tune: 'soft' }, 'Mild cams. Fine on stock valve springs.'),
    opt('c2', 'Stage 2 Cams', 1400, { bw: 0.16, low: 0.12, stress: 300, tune: 'hard' }, 'Moves the power peak up. More lift: floats stock springs 300 rpm sooner.'),
    opt('c3', 'Stage 3 Race Cams', 2600, { bw: 0.25, low: 0.22, stress: 600, tune: 'hard' }, 'Big power up top, lumpy idle. Needs real valve springs.'),
    opt('c4', 'Solid Roller Race Cams', 5000, { bw: 0.33, low: 0.30, stress: 900, tune: 'hard' }, 'All top end. Needs a race valvetrain to live.'),
    opt('c_z06', 'Z06 Cam + LS6 Springs', 450, { oem: true, fpw: 1.04, fpk: 200, stress: 0, only: ['v8_57'], from: 'the 2002 Corvette Z06', snd: 1 }, 'The 2002 Z06\'s cam with the LS6 valve springs: a little more lift and a higher peak. About +4% power.'),
    opt('c_lt1', '\'70 LT-1 Solid Lifter Cam', 500, { oem: true, fpw: 1.08, fpk: 400, low: 0.05, stress: 0, only: ['sbc350'], from: 'the 1970 Corvette LT-1', snd: 2 }, 'The LT-1\'s mechanical-lifter cam: pulls harder up top and idles with a lope. About +8% power, the peak 400 rpm higher.'),
    opt('c_097', 'Duntov "097" Solid Cam (1957)', 400, { oem: true, fpw: 1.10, fpk: 400, low: 0.03, stress: 0, only: ['v8_283'], from: 'the 1957 Corvette', snd: 1 }, 'Zora Arkus-Duntov\'s solid-lifter cam, the one that took the 1957 dual-quad 283 from 245 to 270 hp. About +10% power, the peak 400 rpm higher.')
  ]};
  C.valvetrain = { name: 'Valvetrain', engineScaled: true, options: [
    opt('stock', 'Stock Valve Springs', 0, { vt: 0 }),
    opt('vt1', 'Beehive Valve Springs', 450, { vt: 500 }, 'Valves float 500 rpm later.'),
    opt('vt2', 'Dual Springs + Ti Retainers', 1200, { vt: 1000 }, 'Valves float 1000 rpm later.'),
    opt('vt3', 'Race Valvetrain (Shaft Rockers, Ti Valves)', 3500, { vt: 1600 }, 'Valves float 1600 rpm later.'),
    opt('vt4', 'Pro Mod Valvetrain', 8000, { lvl: 5, vt: 2300 }, 'Valves float 2300 rpm later.'),
    opt('vt_cobra', '1.7 Roller Rockers (\'93 Cobra)', 300, { oem: true, fpw: 1.02, vt: 0, only: ['v8_50'], from: 'the 1993 Mustang Cobra' }, 'The Cobra\'s aluminum roller rockers: a 1.7 ratio opens the valves further on the same cam. About +2% power (stock valve springs).')
  ]};

  // Bottom end: the weakest link sets what the engine survives. Each part
  // holds `hold` x the engine's stock safe power and lets it spin `be` rpm
  // past the factory redline. cr: compression (+1 high: more power, less
  // boost before knock; -1 low: the other way round).
  C.pistons = { name: 'Pistons', engineScaled: true, options: [
    opt('stock', 'Stock Cast Pistons', 0, { hold: 1, be: 800, cr: 0 }, 'The first thing to break.'),
    opt('p1', 'Forged Pistons (Boost, Low Comp)', 1600, { hold: 2.0, be: 1200, cr: -1 }, 'Holds 2x stock power. Lower compression (about 1.5 points): -2% power, takes 4-5 psi more boost on pump gas.'),
    opt('p2', 'Forged Pistons (NA, High Comp)', 1600, { hold: 1.7, be: 1200, cr: 1 }, 'Holds 1.7x stock power. Higher compression (about 1 point): +4% power, takes about 3 psi less boost on pump gas.'),
    opt('p3', 'Billet Race Pistons', 4000, { lvl: 4, hold: 3.4, be: 1800, cr: 0 }, 'Holds 3.4x stock power.'),
    opt('p4', 'Pro Mod Pistons', 9000, { lvl: 5, hold: 6, be: 2600, cr: 0 }, 'Coated skirts and gas ports. Holds 6x stock power.'),
    // the Lima's own upgrade: the forged, low-compression pistons Ford put in
    // the 2.3 Turbo (SVO, Thunderbird Turbo Coupe) drop straight into the NA block
    opt('p_lima', 'Factory 2.3 Turbo Pistons (Forged)', 900, { lvl: 2, hold: 2.0, be: 1000, cr: -1, only: ['i4_23'] }, 'Ford\'s forged, low-compression pistons from the 2.3 Turbo, a drop-in for the NA Lima. Holds 2x stock power. -2% power, takes about 4 psi more boost on pump gas.')
  ]};
  C.rods = { name: 'Connecting Rods', engineScaled: true, options: [
    opt('stock', 'Stock Rods', 0, { hold: 1.3, be: 800 }, 'Good for 1.3x stock power.'),
    opt('rb0', 'Stock Rods + ARP Rod Bolts', 350, { hold: 1.6, be: 1000 }, 'The rod bolts are what stretch first. Holds 1.6x stock power.'),
    opt('r1', 'Forged I-Beam Rods', 900, { hold: 2.0, be: 1200 }, 'Holds 2x stock power.'),
    opt('r2', 'Forged H-Beam Rods', 1800, { hold: 2.8, be: 1600 }, 'Holds 2.8x stock power.'),
    opt('r3', 'Billet Aluminum Rods', 5000, { hold: 4.5, be: 2600 }, 'Light and shock-absorbing. Holds 4.5x stock power.'),
    opt('r4', 'Pro Billet Steel Rods', 9000, { lvl: 5, hold: 6.5, be: 2600 }, 'Holds 6.5x stock power.')
  ]};
  C.crank = { name: 'Crankshaft', engineScaled: true, options: [
    opt('stock', 'Stock Cast Crank', 0, { hold: 1.5, be: 800, ie: 1 }, 'Good for 1.5x stock power.'),
    opt('k1', 'Forged 4340 Crank', 2200, { hold: 2.8, be: 1400, ie: 1 }, 'Holds 2.8x stock power.'),
    opt('k2', 'Billet Crank', 6000, { hold: 4.5, be: 2200, ie: 0.97 }, 'Holds 4.5x stock power.'),
    opt('k3', 'Knife-Edged Pro Billet Crank', 11000, { lvl: 5, hold: 6.5, be: 2800, ie: 0.92 }, 'Holds 6.5x stock power and revs quicker.')
  ]};
  C.block = { name: 'Engine Block', engineScaled: true, options: [
    opt('stock', 'Stock Block', 0, { hold: 1.8 }, 'Splits the main webs around 1.8x stock power.'),
    opt('b1', 'Main Studs + Girdle', 800, { hold: 2.5 }, 'Holds 2.5x stock power.'),
    opt('b2', 'Sleeved & Filled Block', 4000, { lvl: 4, hold: 4 }, 'Holds 4x stock power.'),
    opt('b3', 'Billet Block', 15000, { lvl: 5, hold: 7 }, 'Holds 7x stock power.')
  ]};
  C.oiling = { name: 'Oiling', engineScaled: true, options: [
    opt('stock', 'Stock Oil Pump & Pan', 0, { be: 1000, pw: 0 }, 'Starves the bearings past +1000 rpm.'),
    opt('o1', 'High-Volume Pump + Baffled Pan', 500, { be: 1600, pw: 0 }, 'Bearings live to +1600 rpm.'),
    opt('o2', '3-Stage Dry Sump', 3500, { lvl: 4, be: 2600, pw: 0.015 }, 'Bearings live to +2600 rpm. Less windage: +1.5% power.'),
    opt('o3', '5-Stage Dry Sump + Vacuum Pump', 7000, { lvl: 5, be: 3200, pw: 0.03 }, 'Bearings live to +3200 rpm. +3% power.')
  ]};

  // Induction on an engine that came with a carburetor (engine.carb): the
  // carb's airflow (cfm) caps the power (about 0.82 hp per cfm on gasoline,
  // more when boost pushes air through it), its jets set the mixture for
  // the day's air (Tuning), and its secondaries how it hits off the line
  // (vs: vacuum, soft; dp: mechanical double pumper, sharp; air: a
  // Quadrajet / AFB air valve, in between). boost: the psi it can take
  // (blow: a sealed blow-through carb for a turbo or centrifugal; blower:
  // carbs on top of a Roots or screw blower). alc: made for E85 / methanol.
  // efi: 'tbi' (throttle-body EFI: self-tuning, no jets), 'mpfi' (port
  // injection: injectors, pump and ECU upgrades open up) or 'mech'
  // (mechanical injection: metered by nozzles and a pill, set like jets).
  // jet0: how far its out-of-the-box jetting sits from right for a stock
  // engine (+ rich). small: for a small engine (an air-cooled VW).
  C.carb = { name: 'Carburetor & Induction', options: [
    opt('stock', 'Factory Carburetor', 0, {}),
    opt('c600', 'Holley 600 Vacuum Secondary', 450, { cfm: 600, sec: 'vs', jet0: 0 }, 'The classic street carb: smooth and easy to live with, the secondaries open softly on the launch.'),
    opt('c750', 'Holley 750 Vacuum Secondary', 520, { cfm: 750, sec: 'vs', jet0: 0 }, 'Enough air for a mild 350-400 hp small block. Soft secondaries off the line.'),
    opt('c750dp', 'Holley 750 Double Pumper', 650, { cfm: 750, sec: 'dp', jet0: 1 }, 'Mechanical secondaries and two accelerator pumps: it hits hard the instant you floor it.'),
    opt('c850dp', 'Holley 850 Double Pumper', 760, { cfm: 850, sec: 'dp', jet0: 1 }, 'For a built small block or a big block. Too big for a mild engine: it bogs off the line.'),
    opt('c1050', 'Holley 1050 Dominator', 1300, { lvl: 3, cfm: 1050, sec: 'dp', jet0: 1 }, 'Four-barrel race carb with a bigger flange (and adapter): built big blocks and high-rpm small blocks.'),
    opt('c1250a', 'Alcohol Dominator 1250', 1800, { lvl: 4, cfm: 1250, sec: 'dp', alc: true, jet0: 1 }, 'Built for E85 or methanol: huge jets and needle-and-seats to flow the extra fuel. On gasoline it runs rich and slow.'),
    opt('ctr750', 'Dual 750s on a Tunnel Ram', 3400, { lvl: 4, cfm: 1500, sec: 'dp', dual: true, low: 0.06, jet0: 1 }, 'Two double pumpers on a tall tunnel-ram intake: a big top end, soft below 3500 rpm. Sticks through the hood.'),
    opt('ctr1050', 'Dual 1050 Dominators on a Tunnel Ram', 5800, { lvl: 5, cfm: 2100, sec: 'dp', dual: true, low: 0.08, jet0: 1 }, 'What carbureted Pro Stock engines ran until 2016: enough air for 1500+ hp.'),
    opt('cbt', 'Blow-Through 950 + Boost Regulator', 1600, { lvl: 3, cfm: 950, sec: 'dp', boost: 22, blow: true, jet0: 1 }, 'A sealed carb a turbo or centrifugal blower can blow through, with a boost-referenced fuel regulator. Good to about 22 psi.'),
    opt('cblow', 'Dual 750 Blower Carbs', 2400, { lvl: 3, cfm: 1500, sec: 'dp', dual: true, boost: 22, blower: true, jet0: 1 }, 'Two carbs set up to sit on top of a Roots or screw blower: the gasser look.'),
    opt('c2x4', 'Dual Carter WCFB 4-Barrels (1957)', 1800, { cfm: 1000, sec: 'air', dual: true, jet0: 0, only: ['v8_283'] }, 'The 1957 dual-quad option (245-270 hp in period) on its factory manifold.'),
    opt('c6pk', '440 Six Pack (Three Holley 2-Barrels)', 1900, { oem: true, cfm: 1000, sec: 'vs', jet0: 0, pw: 1.04, only: ['rb440'], from: 'the 1969-71 Six Pack Mopars' }, 'Mopar\'s three-carb setup on its aluminum intake: cruises on the center carb, the outer two open when you floor it. 390 hp advertised to the Magnum\'s 375.'),
    opt('ramjet', 'Rochester Ramjet Fuel Injection (1957)', 4000, { lvl: 3, cfm: 650, efi: 'mech', pw: 1.03, jet0: 0, only: ['v8_283'] }, 'GM\'s mechanical fuel injection, the "Fuelie" that made 283 hp from 283 cubic inches in 1957. Metered by a nozzle-and-pill setup you size like jets.'),
    opt('hilborn', 'Hilborn 8-Stack Mechanical Injection', 4500, { lvl: 4, cfm: 1800, efi: 'mech', pw: 1.015, low: 0.08, alc: true, boost: 40, blower: true, jet0: 0 }, 'A stack per cylinder and a constant-flow pump: a little more power than dual quads, a lot of top end, made for alcohol. Sits on a blower too. Sized by its pill, set like jets. Built for alcohol, and its constant-flow fuel needs a belt-driven pump.'),
    opt('tbi', 'Holley Sniper 2 Throttle-Body EFI', 1800, { lvl: 3, cfm: 1000, efi: 'tbi', fuel: 650, boost: 15, blow: true, blower: true, pw: 1.01 }, 'Bolts on where the carb was and tunes itself: no jets. Good for 650 hp (575 boosted). Needs an EFI fuel pump (Fuel Pump & Lines).'),
    opt('tbi2', 'Holley Super Sniper EFI (1200 hp)', 3200, { lvl: 4, cfm: 1700, efi: 'tbi', fuel: 1200, boost: 30, blow: true, blower: true, pw: 1.01 }, 'The big self-tuning throttle body, four huge injectors, good for 1200 hp. Needs an EFI fuel pump.'),
    // an air-cooled VW
    opt('cs1', 'Weber 34 ICT', 180, { cfm: 110, sec: 'dp', small: true, jet0: 0 }, 'A bigger single carb on the factory manifold.'),
    opt('cs2', 'Dual Kadron 40mm', 650, { cfm: 200, sec: 'dp', small: true, dual: true, jet0: 1 }, 'A carb on each head: what most built Beetles run.'),
    opt('cs3', 'Dual Weber IDF 44s', 1400, { lvl: 3, cfm: 290, sec: 'dp', small: true, dual: true, jet0: 1 }, 'Two big twin-choke Webers: the classic hot air-cooled setup.')
  ]};

  // what a multiport manifold makes the induction (V8 / air-cooled)
  var MPI_V8 = { id: 'mpi', name: 'Multiport EFI', efi: 'mpfi', fuel: 600, boost: 40, blow: true, blower: true, pw: 1.025 };
  var MPI_SMALL = { id: 'mpi', name: 'Multiport EFI', efi: 'mpfi', fuel: 300, boost: 30, blow: true, small: true, pw: 1.025 };

  // Fuel: the smaller of the injectors and the pump sets the power the fuel
  // system feeds (hp on gasoline; alcohol needs more flow).
  C.injectors = { name: 'Fuel Injectors', options: [
    opt('stock', 'Stock Injectors', 0, { fuel: 0 }),
    opt('inj0', '440cc Injectors', 250, { tune: 'hard', fuel: 420 }, 'Feeds 420 hp on gasoline.'),
    opt('inj1', '550cc Injectors', 400, { tune: 'hard', fuel: 600 }, 'Feeds 600 hp on gasoline.'),
    opt('inj2', '1000cc Injectors', 800, { tune: 'hard', fuel: 1000 }, 'Feeds 1000 hp on gasoline.'),
    opt('inj3', '1700cc Injectors', 1500, { tune: 'hard', fuel: 1800 }, 'Feeds 1800 hp on gasoline.'),
    opt('inj4', '2400cc Injectors', 3000, { tune: 'hard', lvl: 4, fuel: 2800 }, 'Feeds 2800 hp on gasoline.'),
    opt('inj5', 'Twin Injectors per Cylinder', 6000, { tune: 'hard', lvl: 5, fuel: 5000 }, 'Feeds 5000 hp on gasoline, about 2750 on methanol.'),
    // what ~3000 hp+ methanol engines run: 16 race injectors of 325-500 lb/hr
    opt('inj6', 'Twin 500 lb/hr Race Injectors', 9500, { tune: 'hard', lvl: 5, fuel: 9000 }, 'Two huge race injectors per cylinder, the kind 3000+ hp methanol Pro Mods run. Feeds 9000 hp on gasoline, about 4950 on methanol.'),
    // diesel common-rail injectors, sized by how much more they flow than
    // stock (the stock ones feed about 520 hp with a tune)
    opt('dinj25', '25% Over Injectors', 1200, { dsl: true, tune: 'soft', fuel: 600 }, 'A mild step over stock nozzles: feeds about 600 hp. Clean on the stock turbo.'),
    opt('dinj50', '50% Over Injectors', 2400, { dsl: true, tune: 'hard', fuel: 700 }, 'Feeds about 700 hp. Wants a tune and more air than the factory turbo makes up top, or it smokes.'),
    opt('dinj100', '100% Over Injectors', 3800, { dsl: true, tune: 'hard', lvl: 3, fuel: 850 }, 'Twice the stock nozzle flow: about 850 hp. Needs a bigger turbo and more pump.'),
    opt('dinj200', '200% Over Injectors', 5500, { dsl: true, tune: 'hard', lvl: 4, fuel: 1050 }, 'About 1050 hp of fuel. Needs a stroker or dual CP3 and big air (an S480 or compounds).'),
    opt('dinj300', '300% Over Injectors', 7000, { dsl: true, tune: 'hard', lvl: 5, fuel: 1250 }, 'About 1250 hp of fuel: compound-turbo territory, dual CP3s.'),
    opt('dinjr', 'Race Injectors (400%+)', 9500, { dsl: true, tune: 'hard', lvl: 5, fuel: 2600 }, 'Competition injectors: about 2600 hp of fuel. Only with race air and a race tune.')
  ]};
  C.fuelpump = { name: 'Fuel Pump & Lines', options: [
    opt('stock', 'Stock Fuel Pump', 0, { fuel: 0 }),
    // a carburetor wants 4-7 psi: an engine-driven mechanical pump, or a
    // low-pressure electric one with a regulator
    opt('fpm1', 'High-Volume Mechanical Pump', 150, { fuel: 450, carbPump: true }, 'A bigger engine-driven pump. Feeds 450 hp on gasoline.'),
    opt('fpe1', 'Carb Electric Pump + Regulator', 300, { fuel: 750, carbPump: true }, 'A low-pressure electric pump, regulated to 7 psi for the carb. Feeds 750 hp on gasoline.'),
    opt('fpe2', 'Billet Carb Electric Pump', 700, { fuel: 1200, carbPump: true }, 'A big low-pressure race pump. Feeds 1200 hp on gasoline.'),
    // fuel injection wants 40-60 psi
    opt('fp0', '190 lph Pump + Rising-Rate Regulator', 180, { fuel: 430, efiPump: true }, 'Feeds 430 hp on gasoline.'),
    opt('fp1', '255 lph In-Tank Pump', 300, { fuel: 650, efiPump: true }, 'Feeds 650 hp on gasoline.'),
    opt('fp2', 'Dual 450 lph Pumps', 900, { fuel: 1100, efiPump: true }, 'Feeds 1100 hp on gasoline.'),
    opt('fp3', 'Brushless Pump + -10AN Lines', 2000, { fuel: 1800, efiPump: true }, 'Feeds 1800 hp on gasoline.'),
    opt('fp4', 'Belt-Driven Mechanical Pump', 4500, { lvl: 5, fuel: 5000 }, 'About 12 gallons a minute. Feeds 5000 hp on gasoline, about 2750 on methanol.'),
    opt('fp5', 'Big Belt-Driven Pump (20 GPM)', 7500, { lvl: 5, fuel: 8500 }, 'About 20 gallons a minute, the size alcohol-burning Pro Mods run. Feeds 8500 hp on gasoline, about 4700 on methanol.'),
    // diesel: a lift pump feeds the high-pressure CP3, a bigger (stroker)
    // CP3 or two or three of them make the rail pressure big injectors need
    opt('dlift', 'Lift Pump (FASS / AirDog style)', 1000, { dsl: true, fuel: 650 }, 'Feeds the high-pressure pump a steady, clean supply: the stock CP3 holds rail pressure to about 650 hp.'),
    opt('dcp3s', 'Stroker CP3 + Lift Pump', 2300, { dsl: true, lvl: 3, fuel: 850 }, 'A bigger-stroke CP3: rail pressure for about 850 hp.'),
    opt('dcp3d', 'Dual CP3 Kit', 3800, { dsl: true, lvl: 4, fuel: 1250 }, 'A second CP3 on its own bracket: about 1250 hp of fuel.'),
    opt('dcp3t', 'Triple CP3 Race Kit', 7500, { dsl: true, lvl: 5, fuel: 2600 }, 'Three CP3s: about 2600 hp of fuel, for competition trucks.')
  ]};
  C.fueltype = { name: 'Fuel Type', options: [
    opt('stock', 'Pump Gas 93', 0, { knock: 20, fmul: 1, ff: 1 }, 'How much boost it takes depends on the engine: about 20 psi on a low-compression (8.5:1) turbo engine with a cool charge, about 3 psi less per point of compression, less with a hot charge.'),
    opt('e85', 'E85 Ethanol', 800, { tune: 'hard', knock: 40, fmul: 1.04, ff: 0.75, cool: 15 }, '+4% power, about twice the boost of pump gas (40 psi on an 8.5:1 engine with a cool charge), and it cools a hot one 15 C. Needs 33% more fuel flow.'),
    opt('race', 'Race Gas 116', 1200, { knock: 40, fmul: 1.03, ff: 1 }, '+3% power, about twice the boost of pump gas (40 psi on an 8.5:1 engine with a cool charge).'),
    opt('meth', 'Methanol', 2500, { tune: 'hard', knock: 80, fmul: 1.06, ff: 0.55, cool: 35 }, '+6% power, about four times the boost of pump gas (80 psi on an 8.5:1 engine), and it cools the charge 35 C: blown cars run it without an intercooler. Needs about 80% more fuel flow than gasoline: injectors and pumps feed only ~55% of their gasoline rating.')
  ]};
  // spark: extra psi of boost (and nitrous) the ignition can light before it
  // starts to misfire (stock ignition gives out a few psi past factory boost)
  C.ignition = { name: 'Ignition', options: [
    opt('stock', 'Stock Coils & Plugs', 0, { spark: 0 }, 'Blows out the spark at high boost or a big nitrous shot.'),
    opt('ig1', 'Hot Coils + Colder Plugs', 300, { spark: 8 }, 'Lights about 8 psi more boost and 100 hp more nitrous.'),
    opt('ig2', 'CDI Ignition Box', 900, { spark: 20 }, 'Lights about 20 psi more boost and 300 hp more nitrous. On a carbureted engine it has an adjustable rev limiter built in.'),
    opt('ig3', 'Race Ignition + Crank Trigger', 2500, { lvl: 4, spark: 60 }, 'Lights anything. On a carbureted engine it has an adjustable rev limiter built in.')
  ]};
  // (owner, Dec 4) a stock carbureted engine has no rev limiter: it revs
  // until the valves float. A rev control box on the ignition sets one you
  // can adjust (the CDI box and the race ignition have one built in).
  C.revlim = { name: 'Rev Limiter', options: [
    opt('stock', 'No Rev Limiter', 0, { rl: 0 }, 'A stock carbureted engine has none: it revs until the valves float.'),
    opt('rl1', 'Adjustable Rev Limiter', 200, { rl: 1 }, 'A rev control box on the ignition: set the limit in the tuner, so a missed shift or a long burnout can\'t float the valves.')
  ]};
  // (owner, Dec 6: docs/features/draw-through.md) a draw-through turbo kit:
  // the carb moves ahead of the turbo (or centrifugal blower) on a plenum,
  // so it only ever sees vacuum and the carb you have can run boost, up to
  // DR.DT_PSI. No intercooler on it (the fuel would drop out in one).
  DR.DT_PSI = 10;
  DR.DT_COOL = 25;     // C cooler charge: the fuel evaporating ahead of the compressor (owner, Dec 6)
  C.drawthru = { name: 'Draw-Through Kit', options: [
    opt('stock', 'No Draw-Through Kit', 0, { dt: 0 }, 'The carb sits on the intake as it came: a turbo or centrifugal blower can\'t blow into it.'),
    opt('dt1', 'Draw-Through Turbo Kit', 400, { dt: 1, lvl: 2 }, 'The carb moves ahead of the turbo on a plenum, with a richer power circuit: the turbo pulls air and fuel through it, so the carb only ever sees vacuum. Up to 10 psi on the carb you have (more is a blow-through carb\'s job), and its flow caps the power. No intercooler (the fuel would drop out in it), but the fuel cools the charge as it evaporates ahead of the turbo.')
  ]};
  // data acquisition: records every pass (Upgrade > Log). It doesn't
  // tell you what to change; it shows you what the car did.
  C.logger = { name: 'Data Logger', options: [
    opt('stock', 'No Data Logger', 0, { log: 0 }, 'Just the timeslip: you see the times, not why.'),
    opt('dl1', 'Basic Data Logger', 500, { log: 1 }, 'Records every pass. The timeslip tells you what went wrong (hit the limiter, bogged off the line, shifted early), the tuner reads your passes better, and a wideband gives carb jets an exact air/fuel. Graphs in the Logbook.'),
    opt('dl2', 'Race Data Logger', 1500, { lvl: 2, log: 2 }, 'Adds driveshaft speed: it shows exactly when and how long the tires spun (and when the boost came in). The tuner reads it better still and reruns a pass the tires spun on instead of being fooled by it.'),
    opt('dl3', 'Pro Data Acquisition', 4000, { lvl: 3, log: 3 }, 'Adds air/fuel through the pass, the timing the traction control pulled, g-force and shock travel. The slip warns of a lean engine; the tuner gets the most out of every pass.')
  ]};
  C.ecu = { name: 'ECU / Engine Management', options: [
    opt('stock', 'Stock ECU', 0, { bw: 0, ecu: 0 }, 'Factory rev limiter, whatever your parts can take.'),
    opt('ecu0', 'Performance Chip', 350, { bw: 0.015, ecu: 0 }, 'An off-the-shelf plug-in chip: a little more timing and fuel for a stock engine. It is not a tune: it can\'t scale new injectors, boost, alcohol fuel or cams, or get the full gain from bolt-ons. Keeps the factory limiter.'),
    opt('ecu1', 'Street Tune Flash', 600, { bw: 0.03, ecu: 1, tune: true }, 'A custom flash of the factory ECU for your parts: injectors, boost, E85, cams, and the full gain from your intake, headers and exhaust (about two-thirds on the stock ECU). Better fuel and timing, and the rev limiter goes as far as your engine parts safely allow (up to +800 rpm).'),
    opt('ecu2', 'Standalone ECU', 2000, { bw: 0.05, ecu: 2, tune: true }, 'Tuned for your parts. Fully adjustable rev limiter, launch throttle & throttle ramp tuning.'),
    // diesel: a handheld tuner re-flashes the factory ECU
    opt('dtune', 'Diesel Tune (Handheld)', 900, { dsl: true, bw: 0.03, ecu: 1, tune: true, dslTune: 1 }, 'More fuel and timing: about +100 hp on a stock truck, the low-gear torque limit off and the smoke limiter loosened (a little haze on the hit). Lets a manual truck run full power.'),
    opt('drace', 'Race Diesel Tune', 1600, { dsl: true, lvl: 3, bw: 0.05, ecu: 2, tune: true, dslTune: 2 }, 'No smoke limiter: all the fuel your injectors and pumps can deliver. Big black smoke and hot exhaust if the turbo can\'t keep up. Adjustable rev limiter.'),
    opt('ecu3', 'Race ECU + Traction Mgmt', 4500, { lvl: 4, bw: 0.08, ecu: 3, tune: true }, 'Tuned for your parts. Adjustable rev limiter and modern drag traction management: it pulls ignition timing smoothly when the tires spin, throttle left wide open.')
  ]};
  C.ic = { name: 'Intercooler', needsFI: true, options: [
    opt('stock', 'Stock Intercooling', 0, { ic: 0 }, 'Factory boosted engines come with a small intercooler (takes out 60% of the heat); a bolt-on kit has none, so the charge goes in hot.'),
    opt('ic0', 'Budget Front-Mount', 500, { ic: 0.55 }, 'A thin core and long pipes: takes out 55% of the heat. Better than nothing.'),
    opt('ic1', 'Front-Mount Intercooler', 1200, { ic: 0.72 }, 'Takes out 72% of the heat: a cooler, denser charge makes more power per psi and knocks later.'),
    opt('ic2', 'Large Race Intercooler', 2200, { ic: 0.82 }, 'Takes out 82% of the heat.'),
    opt('ic3', 'Air-to-Water + Ice Tank', 4000, { lvl: 4, ic: 0.88, sink: 5 }, 'Ice water in the core: the charge can go in colder than the air outside.')
  ]};
  // gate: share of the turbo's max boost the wastegate can hold steady
  // (an aftermarket turbo's little internal gate creeps and can't hold much)
  // spring: psi the gate opens at (the least boost it runs); ctrl: boost
  // controller ('none' stays at the spring, 'mbc' a manual bleed valve up
  // to 2x the spring, 'ebc' electronic, up to the turbo's limit); creep:
  // how much of the engine's boost creep the gate lets through (internal
  // gates). gate: the old share-of-max model, kept for rival builds.
  C.wastegate = { name: 'Wastegate & Boost Control', needsTurbo: true, options: [
    opt('stock', 'Internal Wastegate, 7 psi Spring', 0, { gate: 0.7, spring: 7, ctrl: 'none', creep: 1 }, 'What a bolt-on kit comes with: the gate opens at 7 psi, so it runs 7 psi and no more. On a big engine the small internal gate lets boost creep up near redline. Factory turbos use their own gate and the ECU.'),
    opt('ws1', 'Stiffer Actuator Spring (10 psi)', 150, { gate: 0.76, spring: 10, ctrl: 'none', creep: 1 }, 'A 10 psi spring: it runs 10 psi, no more, no less.'),
    opt('ws2', 'Manual Boost Controller', 300, { lvl: 2, gate: 0.82, spring: 7, ctrl: 'mbc', creep: 1 }, 'A bleed valve on the actuator line holds the gate shut longer: 7 psi spring, up to 14 psi.'),
    opt('ws3', 'Ported Gate + 10 psi Spring + Controller', 650, { lvl: 2, gate: 0.86, spring: 10, ctrl: 'mbc', creep: 0.5 }, 'A ported flapper flows more (half the boost creep), a 10 psi spring and a manual controller: 10 to 20 psi.'),
    opt('wg1', 'External Wastegate + Manual Controller', 900, { gate: 0.9, spring: 10, ctrl: 'mbc', creep: 0, ext: true }, 'A big external gate: no boost creep. Its spring is your pick in Setup (5 to 18 psi, 10 to start), and the manual controller runs up to twice the spring.'),
    opt('wg2', 'Dual Gates + Electronic Boost Controller', 2200, { gate: 1, spring: 10, ctrl: 'ebc', creep: 0, ext: true }, 'Two external gates and an electronic controller: any target from the spring (your pick in Setup, 5 to 18 psi) up to the turbo\'s limit, no creep, and boost by gear.')
  ]};
  // (owner, Dec 6) an external gate's spring, swapped in Setup: real gates
  // take springs from about 4 to 23 psi (docs/features/boost-creep.md)
  DR.WG_SPRINGS = [5, 7, 10, 14, 18];
  // bov: how long boost hangs on while the throttle is shut for a shift (s)
  C.bov = { name: 'Blow-Off Valve', needsTurbo: true, options: [
    opt('stock', 'No Blow-Off Valve', 0, { bov: 0.15 }, 'Compressor surge kills boost on every shift.'),
    opt('bov1', 'Blow-Off Valve', 350, { bov: 0.35 }, 'Vents on the shift: the turbo keeps spinning.'),
    opt('bov2', 'Dual Race Blow-Off Valves', 800, { bov: 0.55 }, 'Holds the most boost through a shift.')
  ]};
  C.launch = { name: 'Launch Control', options: [
    opt('stock', 'None', 0, { twostep: 0 }),
    opt('l1', '2-Step Rev Limiter', 900, { twostep: 1 }, 'Holds a set launch RPM on the line and builds some boost.'),
    opt('l2', '2-Step + Anti-Lag', 3000, { lvl: 4, twostep: 2 }, 'Builds near-full boost on the line and keeps turbos lit between shifts.')
  ]};
  C.nitrous = { name: 'Nitrous Oxide', options: [
    opt('stock', 'None', 0, { nos: 0 }),
    // where the extra fuel comes from: a dry kit adds it through your
    // injectors (and pump); a wet kit sprays its own but draws on your pump;
    // the big foggers come with their own pump and lines
    // (owner, Dec 9: docs/features/rival-builder.md) a gentle first shot for a
    // small engine, like ZEX's Safe Shot (a dry kit sold for 15-35 hp)
    opt('n25', '25 Shot Dry Kit', 450, { nos: 25, nosFuel: 'inj' }, 'Adds 25 hp when sprayed: a gentle first shot for a small engine, easy on stock parts and tires. Dry: the extra fuel comes through your injectors (on a carburetor it sprays its own through a plate).'),
    opt('n50', '50 Shot Dry Kit', 500, { nos: 50, nosFuel: 'inj' }, 'Adds 50 hp when sprayed. The cheapest horsepower there is. Dry: the extra fuel comes through your injectors, so they and the pump must feed the engine plus the shot.'),
    opt('n75', '75 Shot Wet Kit', 800, { nos: 75, nosFuel: 'pump' }, 'Adds 75 hp when sprayed. Wet: sprays its own fuel, drawn from your fuel pump.'),
    opt('n150', '150 Shot Wet Kit', 1500, { nos: 150, nosFuel: 'pump' }, 'Wet: sprays its own fuel, drawn from your fuel pump.'),
    opt('n250', '250 Shot Plate System', 2500, { nos: 250, nosFuel: 'pump' }, 'Wet: sprays its own fuel, drawn from your fuel pump.'),
    opt('n400', '400 Shot Fogger', 4500, { lvl: 4, nos: 400, nosFuel: 'own' }, 'Comes with its own fuel pump and lines.'),
    opt('n650', '650 Shot Dual-Stage Fogger', 8000, { lvl: 5, nos: 650, nosFuel: 'own' }, 'Pro nitrous with its own fuel system. Spray it carefully!')
  ]};
  // on a circuit: only the Unlimited races open the bottle (circuit-nitrous.md)
  C.nitrous.options.forEach(function (o) { if (o.nos) o.desc += (o.desc ? ' ' : '') + 'On a circuit: allowed only in the Unlimited races, where you tap ARM to spray.'; });
  C.nosctrl = { name: 'Nitrous Controller', needsNos: true, options: [
    opt('stock', 'On/Off Solenoid', 0, { prog: 0 }),
    opt('p1', 'Progressive Controller', 1200, { prog: 1 }, 'Auto-activates after a delay and ramps the shot in to save the tires.')
  ]};
  // nosk: share of the rated shot a cold bottle actually flows
  C.nosheat = { name: 'Bottle Heater', needsNos: true, options: [
    opt('stock', 'No Bottle Heater', 0, { nosk: 0.88 }, 'Bottle pressure drops: about 88% of the rated shot.'),
    opt('nh1', 'Bottle Heater + Blanket', 400, { nosk: 1 }, 'Holds 950 psi for the full shot.')
  ]};
  // the bottle: a 15 lb lasts half as long again (circuit) and loses less
  // pressure per pass (strip); ~4 kg more full (NX: 33.5 lb vs ~25 lb)
  C.nosbottle = { name: 'Nitrous Bottle', needsNos: true, options: [
    opt('stock', '10 lb Bottle', 0, { nosLb: 10, kg: 0 }, 'The bottle that comes with the kit.'),
    opt('nb15', '15 lb Bottle', 376, { nosLb: 15, kg: 4 }, 'Half as much again: lasts 50% longer on a circuit and loses less pressure on each pass at the strip. About 4 kg more when full.')
  ]};
  C.clutch = { name: 'Clutch', needsClutch: true, options: [
    opt('stock', 'Stock Clutch', 0, { cap: 0, engage: 0.32 }, 'Slips under big power.'),
    opt('cl1', 'Stage 1 Clutch', 600, { cap: 650, engage: 0.28 }, 'Holds 650 Nm.'),
    opt('cl2', 'Stage 2 Clutch', 1100, { cap: 950, engage: 0.24 }, 'Holds 950 Nm.'),
    opt('cl3', 'Twin-Disc Clutch', 2400, { cap: 1500, engage: 0.20 }, 'Holds 1500 Nm.'),
    opt('cls', 'Adjustable Slipper Clutch', 3600, { cap: 1700, engage: 0.22, slide: [0.6, 0.9] }, 'Holds 1700 Nm, and slips on purpose for the first second: a big turbo stays on boost instead of bogging.'),
    opt('cl4', 'Triple-Disc Clutch', 4200, { cap: 2400, engage: 0.17 }, 'Holds 2400 Nm.'),
    // diesel: clutches for a G56 (or a manual box behind a Cummins)
    opt('dcl1', 'South Bend Single-Disc Upgrade', 1550, { dsl: true, cap: 1356, engage: 0.28 }, 'Holds about 1,000 lb-ft (475 hp).'),
    opt('dcl2', 'South Bend Street Dual Disc', 1700, { dsl: true, cap: 1760, engage: 0.25 }, 'Holds about 1,300 lb-ft (650 hp). Still drives on the street.'),
    opt('dcl3', 'South Bend Competition Dual Disc', 2300, { dsl: true, lvl: 3, cap: 1900, engage: 0.21 }, 'Holds about 1,400 lb-ft (800-900 hp). Grabby: race use.'),
    opt('cl5', 'Pro Multi-Disc Slider Clutch', 9000, { lvl: 5, cap: 4500, engage: 0.22, slide: [0.55, 1.2] }, 'Holds anything; slips on purpose for smooth launches.')
  ]};
  C.converter = { name: 'Torque Converter', needsConverter: true, options: [
    opt('stock', 'Stock Converter (2200 stall)', 0, { stall: 2200, tr: 1.9 }, 'Tight street converter. Soft launches, little wheelspin.'),
    opt('tcl', 'Low Stall Converter (2800)', 800, { stall: 2800, tr: 1.95 }, 'A little more RPM on the hit. Good for mild builds and street tires.'),
    opt('tc32', 'Street/Strip Converter (3200)', 1100, { stall: 3200, tr: 2.0 }, 'A loose street converter: off the idle quickly, still drives on the street.'),
    opt('tcm', 'Medium Stall Converter (3800)', 1500, { stall: 3800, tr: 2.05 }, 'Gets the engine into its powerband before the car moves. Needs more grip.'),
    opt('tc44', 'Race Converter (4400)', 2000, { stall: 4400, tr: 2.1 }, 'Between a medium and a high stall: for a strong NA or nitrous combination on radials or slicks.'),
    opt('tch', 'High Stall Converter (5000)', 2600, { stall: 5000, tr: 2.15 }, 'Flashes high on the hit and spools big turbos. For big power and slicks.'),
    // turbo Pro Mods flash their converters well past 6000 so the big
    // turbos stay lit when the car leaves (a tight one drags the engine down
    // below the turbo's boost rpm and the car falls on its face)
    opt('tc55', 'Race Converter (5500)', 3000, { lvl: 4, stall: 5500, tr: 2.18 }, 'A loose race converter for a high-revving engine or a mid-size turbo.'),
    opt('tcp6', 'Pro Mod Converter (6000)', 3400, { lvl: 5, stall: 6000, tr: 2.2 }, 'Flashes to 6000 rpm: keeps big turbos spooled when the car leaves. On a small engine or a small turbo it just slips and wastes power.'),
    // diesel converters (68RFE / 48RE): tight by gas standards, a Cummins
    // makes its torque low; race stators go to about 3,000
    opt('dc22', 'Triple-Disc Converter (2200)', 1900, { dsl: true, stall: 2200, tr: 1.92 }, 'Billet cover and a triple-disc lockup: holds a tuned truck (about 1,000 hp). A little more stall for a bigger turbo.'),
    opt('dc26', 'Billet Converter (2600)', 2400, { dsl: true, lvl: 3, stall: 2600, tr: 1.97 }, 'For compounds and aggressive builds: flashes higher so a big turbo lights on the hit. Holds about 1,400 hp.'),
    opt('dc30', 'Race Billet Converter (3000)', 3000, { dsl: true, lvl: 4, stall: 3000, tr: 2.02 }, 'A race stator: as loose as diesel converters go. Race only.'),
    opt('tcp7', 'Pro Mod Converter (7000)', 3800, { lvl: 5, stall: 7000, tr: 2.25 }, 'Flashes to 7000 rpm, for the biggest turbos (full boost near 7000 rpm). Needs an engine that revs and makes power up there.'),
    // a clutch inside the converter locks engine to gearbox once the car is
    // moving: no slip, so more mph; the gear it locks in is set in Tuning
    opt('tclu', 'Lockup Race Converter (5000)', 4500, { lvl: 5, stall: 5000, tr: 2.15, lockup: true }, 'Flashes like a high stall on the hit, then a clutch inside it locks the engine to the gearbox from the gear you pick in Tuning: no converter slip, more mph. Lock too early and you lose the converter\'s torque multiplication and can shake the tires; most Pro Mod racers lock in high gear. Needs a lockup-capable automatic: a Powerglide or TH400 built to Stage 4, or a factory electronic automatic.'),
    opt('tclu7', 'Lockup Pro Mod Converter (7000)', 5500, { lvl: 5, stall: 7000, tr: 2.25, lockup: true }, 'The big-turbo Pro Mod converter: flashes to 7000 rpm to keep the turbos lit, then locks up from the gear you pick in Tuning. Needs a lockup-capable automatic.'),
    // bolt-together race converters: the shell comes apart, so the stall is
    // changed by fitting a different stator instead of buying a converter
    opt('tcbt', 'Bolt-Together Race Converter (adjustable)', 4800, { lvl: 4, stall: 5000, tr: 2.15, adj: true }, 'The shell bolts together, so racers change the stall by swapping the stator between rounds. Set the stall in Tuning (3000-7500 rpm).'),
    opt('tcbtlu', 'Bolt-Together Lockup Converter (adjustable)', 7200, { lvl: 5, stall: 5000, tr: 2.15, adj: true, lockup: true }, 'A bolt-together Pro Mod lockup converter: stall set in Tuning by the stator, and the lockup gear too. Needs a lockup-capable automatic.')
  ]};
  C.transbrake = { name: 'Transbrake', needsConverter: true, options: [
    opt('stock', 'None (Foot Brake)', 0, { tbrake: false }, 'The foot brake can only hold so much torque, so you have to ease into the throttle on the line, and the launch is softer.'),
    opt('tb1', 'Transbrake', 1200, { tbrake: true }, 'Locks the transmission so you can hold full throttle (and boost) on the line. Releases instantly at the launch.')
  ]};
  // the shifter on a manual; an automatic's shifts are set by its valve body
  C.shifter = { name: 'Shifter', needsShifter: true, options: [
    opt('stock', 'Factory Shifter', 0, { shiftK: 1 }),
    opt('ss1', 'Short-Throw Shifter', 300, { shiftK: 0.85 }, 'Shorter throws: 15% quicker shifts.'),
    opt('ss2', 'Race Lockout Shifter', 1000, { shiftK: 0.72 }, 'A drag shifter with lockouts so you can\'t miss a gear: 28% quicker shifts.')
  ]};
  C.valvebody = { name: 'Valve Body', needsConverter: true, options: [
    opt('stock', 'Factory Valve Body', 0, { shiftK: 1 }),
    opt('vb1', 'Shift Kit', 300, { shiftK: 0.85 }, 'Firmer, quicker shifts: 15% quicker. It still shifts itself.'),
    opt('vb2', 'Manual Valve Body + Ratchet Shifter', 1000, { shiftK: 0.72, mvb: true }, 'A full manual valve body: 28% quicker shifts, but it no longer shifts itself: you shift it, like a manual (Auto-shift in Settings can do it for you).')
  ]};
  C.flywheel = { name: 'Flywheel / Flexplate', options: [
    opt('stock', 'Stock Flywheel', 0, { fly: 1 }),
    opt('fw1', 'Lightweight Flywheel', 600, { fly: 0.8 }, 'Revs faster. Less stored energy for the launch.'),
    opt('fw2', 'Ultralight Aluminum Flywheel', 1200, { fly: 0.62 }, 'Very quick revving.')
  ]};
  C.driveshaft = { name: 'Driveshaft', notFwd: true, options: [
    opt('stock', 'Stock Driveshaft', 0, { shaft: 1 }),
    opt('ds1', 'Aluminum Driveshaft', 700, { shaft: 0.85 }, 'Less rotating mass.'),
    opt('ds2', 'Carbon Fiber Driveshaft', 1600, { shaft: 0.72 }, 'Even less rotating mass.')
  ]};
  // axle: engine torque (Nm, through first gear) the axles and housing hold;
  // 0 = the factory parts, sized for the stock engine
  C.rearend = { name: 'Rear End & Axles', options: [
    opt('stock', 'Factory Axles', 0, { axle: 0, am: 0 }, 'Built for the factory engine. Big torque snaps axles.'),
    opt('ra1', 'Chromoly Axles', 900, { axle: 1100, am: 0, onFwd: false }, 'Holds 1100 Nm of engine torque.'),
    opt('ra2', 'Built 9-inch + 35-Spline Axles', 2600, { axle: 2000, am: 12, onFwd: false }, 'Holds 2000 Nm. Heavy but bulletproof.'),
    opt('ra3', 'Fabricated Pro Rear End + 40-Spline', 6500, { lvl: 5, axle: 9000, am: 8, onFwd: false }, 'Holds 9000 Nm.'),
    // front-drive: the front halfshafts are what breaks (Driveshaft Shop
    // style levels, rated by power)
    opt('fa1', 'Level 2.9 Performance Axles', 900, { axle: 1100, am: 0, onFwd: true }, 'Upgraded front halfshafts and CV joints, good for about 475 hp: holds 1100 Nm of engine torque.'),
    opt('fa2', 'Level 5.9 Race Axles', 1600, { axle: 2000, am: 4, onFwd: true }, 'Race halfshafts with bigger CV joints, good for about 850 hp: holds 2000 Nm.'),
    opt('fa3', 'Pro-Level Drag Axles', 3500, { lvl: 5, axle: 9000, am: 6, onFwd: true }, 'Drag-only halfshafts for 1,000+ hp front-drive cars: holds 9000 Nm.')
  ]};
  C.diff = { name: 'Differential', options: [
    opt('open', 'Open Differential', 0, { dgrip: 0.88 }, 'One-wheel peel: loses traction easily.'),
    opt('lsd', 'Limited-Slip Diff', 900, { dgrip: 0.96 }, 'Splits power between both wheels.'),
    opt('spool', 'Spool (Locked)', 1800, { dgrip: 1.0 }, 'Both wheels locked together. Best for straight lines.')
  ]};
  C.layout = { name: 'Drivetrain Layout', options: [
    opt('stock', 'Factory Layout', 0, {}),
    // lw: a sideways-engined car is rebuilt with a lengthways driveline
    // (rear-drive gearbox, tunnel, driveshaft)
    opt('rwd', 'RWD Conversion', 9000, { layout: 'RWD', lw: true }, 'Rear-wheel drive: weight transfer works for you. A front-drive car gets a lengthways driveline and a rear-drive gearbox.'),
    // tv: AWD that keeps the sideways engine and its transaxle, like a Golf
    // R or an Evo: a transfer unit on the gearbox, a propshaft, and a rear
    // diff in a new rear subframe. Front-drive cars with sideways engines only.
    opt('awdt', 'Transverse AWD Conversion', 9500, { layout: 'AWD', tv: true, lvl: 4 }, 'All four wheels drive and the sideways engine stays: a transfer unit on the transaxle drives a propshaft to a rear diff in a new rear subframe, like a Golf R or an Evo. +75 kg, most of it at the back, and some power loss. Sideways engines (and either-way ones) still bolt in; a lengthways engine needs the lengthways conversion.'),
    opt('awd', 'AWD Conversion', 16000, { layout: 'AWD', lw: true }, 'All four wheels drive. +90 kg and some power loss. A front-drive car gets a lengthways driveline and a rear-drive gearbox.')
  ]};
  // front-drivers with a factory AWD sibling to take the transverse AWD
  // parts from (rear diff, transfer unit, propshaft): a bolt-in kit job.
  // Anything else gets fabricated rear diff mounts and a custom propshaft.
  DR.AWD_DONOR = {
    ronin: 'Civic Wagon / CR-V Real Time 4WD rear diff and AWD transaxle, on a bolt-in diff mount kit',
    kaze: 'CR-V Real Time 4WD rear diff and AWD transaxle, on a bolt-in diff mount kit',
    volta: 'R32 4Motion (same platform): Haldex rear diff, transfer unit and rear subframe',
    pip: 'Suzuki Swift 4WD (same platform): transfer unit, propshaft and rear axle'
  };
  // sk: spring rate multiplier. low: fixed drop (m). adjS: ride height and
  // spring rates adjustable within ride [lo, hi] (m) and rate [lo, hi] (x).
  C.springs = { name: 'Springs', options: [
    // hg: cornering grip on a circuit (body control and camber), x stock
    opt('stock', 'Stock Springs', 0, { sk: 1, adjS: false, hg: 1 }),
    opt('sp1', 'Lowering Springs', 500, { sk: 1.25, adjS: false, low: 0.03, hg: 1.02 }, 'Drops the car 30 mm and stiffens it. Lower CG, less weight transfer, less travel, and less room for tall tires.'),
    opt('sp2', 'Adjustable Coilovers', 1800, { sk: 1, adjS: true, ride: [-0.06, 0.03], rate: [0.6, 1.5], hg: 1.04 }, 'Set ride height and spring rate at each end (raise it to clear taller tires). Good on a circuit too.'),
    opt('sp3', 'Drag Coilovers', 2600, { sk: 0.9, adjS: true, ride: [-0.06, 0.07], rate: [0.35, 1.8], hg: 0.97, descFwd: 'Wide ride-height and spring range built for launching: on a front-drive car, stiff at the back so it doesn\'t squat and softer up front. Too soft for a road course.' }, 'Wide ride-height and spring range built for launching. Too soft for a road course.')
  ]};
  // z: damping ratio. adjD: 1 = front rebound + rear bump adjustable, 2 = bump
  // and rebound at both ends. lim: front travel (extension) limiter.
  C.shocks = { name: 'Shocks', options: [
    opt('stock', 'Stock Shocks', 0, { z: 0.42, adjD: 0, hg: 1 }),
    opt('sh1', 'Sport Shocks', 700, { z: 0.50, adjD: 0, hg: 1.02 }, 'Firmer damping: the car takes a set in corners sooner.'),
    opt('sh2', 'Adjustable Drag Shocks', 2500, { z: 0.45, adjD: 1, lim: true, hg: 0.98, descFwd: 'Adjust front rebound and rear bump, plus a front travel limiter. On a front-drive car, set them firm to keep the nose down and the rear from squatting. Built for the launch, not for corners.' }, 'Adjust front rebound and rear bump, plus a front travel limiter. Tuned to let the car squat, not to corner.'),
    opt('sh3', 'Double-Adjustable Race Shocks', 5000, { z: 0.45, adjD: 2, lim: true, pro: true, hg: 1.03 }, 'Bump and rebound at both ends, plus a front travel limiter. Works on a circuit too.')
  ]};
  // anti-roll bars: no use at the strip; on a circuit they hold the body
  // flat (hg) and, adjustable, set the balance (rollBal in Tuning)
  C.sway = { name: 'Anti-Roll Bars', options: [
    opt('stock', 'Stock Anti-Roll Bars', 0, { hg: 1 }),
    opt('sw1', 'Sport Anti-Roll Bars', 450, { hg: 1.02 }, 'Thicker bars: less body roll in corners. No effect at the drag strip.'),
    opt('sw2', 'Adjustable Race Anti-Roll Bars', 1300, { lvl: 2, hg: 1.03, adjR: true }, 'Less body roll, and you set the front/rear balance in Tuning: stiffer front = more understeer, stiffer rear = more oversteer.')
  ]};
  C.rearsusp = { name: 'Rear Suspension', options: [
    opt('stock', 'Stock Rear Suspension', 0, { as: 0.35, adjA: false }),
    opt('rs0', 'Poly Bushings + Lower Arms', 300, { as: 0.45, adjA: false, onFwd: false }, 'Less axle wrap: the rear plants a little harder.'),
    opt('rs1', 'Traction Bars', 600, { as: 0.6, adjA: false, onFwd: false }, 'Plants the rear tires harder.'),
    opt('rs2', 'Adjustable Ladder Bars', 2500, { as: 0.75, adjA: true, asMin: 0.3, asMax: 1.3, onFwd: false }, 'Adjustable instant center (anti-squat).'),
    opt('rs3', 'Adjustable 4-Link', 5500, { as: 0.85, adjA: true, asMin: 0.2, asMax: 1.6, pro: true, onFwd: false }, 'The ultimate drag suspension.'),
    // front-drive: the rear isn't driven; what matters is that it doesn't
    // squat, so the weight stays on the front tires
    opt('rf1', 'Stiff Rear Springs & Shocks', 600, { as: 0.35, adjA: false, krK: 2.5, cbRK: 2, onFwd: true }, 'Stiffer rear springs and firm rear shocks: the rear squats less on the launch, so more weight stays on the front (drive) tires.'),
    opt('rf2', 'Rear Lockout (Solid Links)', 350, { as: 0.35, adjA: false, krK: 20, cbRK: 6, crRK: 3, latR: 0.92, onFwd: true }, 'Solid links in place of the rear shocks: the rear can\'t squat at all and the nose stays down. Drag only: the rear lets go sooner in corners.')
  ]};
  // stiff: how much of the rear links' bite reaches the tires instead of
  // twisting the body; kg added
  C.chassis = { name: 'Chassis / Roll Cage', options: [
    opt('stock', 'Stock Unibody', 0, { stiff: 0.9, kg: 0, shellK: 1 }, 'The body twists on a hard launch.'),
    opt('cg1', 'Subframe Connectors', 400, { stiff: 0.95, kg: 7, shellK: 1.3 }, 'Ties the front and rear frame rails together: the shell takes 30% more power.'),
    opt('cg2', '8-Point Roll Bar', 1500, { stiff: 0.98, kg: 30, aiKg: 18, shellK: 1.8, tech: 1 }, 'Stiffer chassis, 80% more power before it twists, and tech lets you run quicker than 11.50.'),
    opt('cg3', '25.3 Chromoly Roll Cage', 4000, { stiff: 1, kg: 42, aiKg: 26, shellK: 3, tech: 2 }, 'A rigid chassis that takes 3x the power. Tech lets you run quicker than 10.00. Every bit of anti-squat goes to the tires.'),
    // a tube chassis takes any power, and it's as light as the car gets
    // (no weight reduction on top: it is the weight reduction)
    opt('ct', 'Tube Chassis', 35000, { tube: true, wr: 0.24, low: 0.03, stiff: 1, kg: 42, aiKg: 26, tech: 2 }, '-24% chassis weight and a lower CG, with a certified cage: it takes any power. Replaces the weight reduction stages.')
  ]};
  C.frontsusp = { name: 'Front Suspension', options: [
    opt('stock', 'Stock K-Member & Arms', 0, { fkg: 0 }),
    opt('fs1', 'Tubular K-Member', 1200, { fkg: -12 }, '-12 kg off the nose.'),
    opt('fs2', 'Tubular K-Member + Arms + Drag Struts', 2800, { fkg: -22 }, '-22 kg off the nose.'),
    // front-drive: a bar from the subframe to the gearbox stops the engine
    // rocking and the front tires hopping on the launch
    opt('ff1', 'Front Traction Bar', 350, { fkg: 3, tbar: true, onFwd: true }, 'Ties the engine and gearbox to the subframe so they can\'t rock: stops the front tires hopping (less tire shake) on a front-drive launch.')
  ]};
  C.wheeliebar = { name: 'Wheelie Bars', options: [
    opt('stock', 'None', 0, { bar: 0 }),
    opt('wb1', 'Adjustable Wheelie Bars', 1500, { bar: 1 }, 'Stops big wheelies. On a front-drive car, set low, they hold the nose down and keep weight on the front tires. Set the height in Tuning.')
  ]};
  C.aero = { name: 'Aero', options: [
    // cla: downforce (lift coefficient x area, m^2); claF: share on the
    // front axle (circuit balance; the drag sim puts it all on the rear)
    opt('stock', 'Stock Body', 0, { cla: 0, dcda: 0 }),
    opt('a1', 'Rear Spoiler', 600, { cla: 0.25, dcda: 0.02, claF: 0 }, 'A little rear downforce at speed.'),
    opt('a3', 'Front Splitter + Rear Wing', 2200, { lvl: 2, cla: 0.8, dcda: 0.06, claF: 0.4 }, 'Balanced downforce front and rear: built for a road course.'),
    opt('a2', 'Big Rear Wing', 1400, { cla: 0.55, dcda: 0.05, claF: 0 }, 'More rear downforce, more drag. On a circuit, rear-only downforce pushes the car toward understeer.')
  ]};
  C.wheels = { name: 'Wheels', options: [
    opt('stock', 'Stock Wheels', 0, { wm: 0, bead: false }),
    opt('wh1', 'Lightweight Wheels', 800, { wm: -8, bead: false }, '-8 kg of rotating mass.'),
    opt('wh2', 'Forged Wheels', 2000, { wm: -14, bead: false }, '-14 kg of rotating mass.'),
    opt('wh3', 'Beadlock Drag Wheels', 2600, { wm: -16, aiWm: -10, bead: true }, '-16 kg of rotating mass, and the bead is locked to the rim: you can run very low tire pressure on slicks or radials (Tuning: Tire Pressure) without the tire spinning on the wheel.')
  ]};
  C.brakes = { name: 'Brakes', options: [
    // bcap: the most braking (g) the brakes can make (grip permitting);
    // bias: how close the front/rear balance gets to ideal
    opt('stock', 'Stock Brakes', 0, { bkg: 0, bcap: 1.3, bias: 0.95 }),
    opt('br0', 'Performance Pads + Race Fluid', 250, { bkg: 0, bcap: 1.45, bias: 0.97 }, 'Track pads and high-temperature fluid on the stock calipers: more bite, a better front\/rear balance, much less fade lap after lap.'),
    opt('br1', 'Lightweight Drag Brakes', 900, { bkg: -10, bcap: 0.8, bias: 0.93 }, '-10 kg of rotating mass. Small rotors made to stop once from the end of a strip: weak on a circuit. They clear 15 in drag wheels on most cars.'),
    opt('br3', 'Big Brake Kit', 1600, { lvl: 2, bkg: 4, bcap: 1.8, bias: 0.98 }, 'Big rotors and calipers with track pads and a better front/rear balance. +4 kg. Needs 18 in wheels or bigger.'),
    opt('br2', 'Carbon Race Brakes', 3000, { bkg: -16, bcap: 2.2, bias: 0.98 }, '-16 kg of rotating mass, and they stop hard lap after lap. Needs 19 in wheels or bigger.')
  ]};
  C.ftires = { name: 'Front Tires', options: [
    // circuit: what the tires on the axle that isn't driven are. stock: the
    // car's factory tire; skinny runners: barely any grip; match: the same
    // tire as the drive tires (road tires only, not drag tires)
    opt('stock', 'Stock Front Tires', 0, { fm: 0, roll: 1 }, 'The factory tires on the wheels that aren\'t driven.'),
    opt('ft1', 'Skinny Front Runners', 700, { fm: -14, roll: 0.75, lat: 0.6 }, 'Less weight & rolling resistance. Almost no cornering or braking grip.'),
    opt('ft2', 'Matching Tires All Round', 600, { fm: 0, roll: 1, match: true }, 'The wheels that aren\'t driven get the same road tire as the drive wheels (street, track or race slick). No use with drag tires.')
  ]};
  // the wheels on the axle that isn't driven (the drive axle's are
  // 'wheels'); options are listed per car (sizes over its brakes)
  C.fwheels = { name: 'Wheels', options: [opt('stock', 'Factory Wheels', 0, {})] };
  // rear wheel tubs: room for wider rear tires
  C.tubs = { name: 'Rear Wheel Wells', options: [
    opt('stock', 'Factory Wheel Wells', 0, { tubW: 0 }),
    opt('rw1', 'Rolled & Pulled Rear Fenders', 400, { tubW: 0, wellR: 1.2, lvl: 2 }, 'The rear fender lips rolled and the fenders pulled out: about an inch wider room for the rear tires, and half an inch taller.'),
    opt('tub1', 'Mini-Tubs', 2500, { tubW: 16.5, lvl: 3, onFwd: false }, 'The inner wheel wells cut out and widened about 2-3 inches each side: room for a 315 radial, and about 2 in taller tires (a 29.5 in slick in a Fox-size car). Taller still takes full tubs.'),
    opt('tub2', 'Full Tubs (Back-Half)', 6000, { tubW: 99, lvl: 4, kg: -10, onFwd: false }, 'The rear floor and wells rebuilt around a narrowed rear end: any slick fits, as wide and as tall as it comes. -10 kg.')
  ]};
  // front wheel wells on a front-drive car: room for a wider drive tire
  // (wellF: inches over the factory wells; 99: rebuilt, room to 13 in)
  C.fwells = { name: 'Front Wheel Wells', options: [
    opt('stock', 'Factory Fenders', 0, { wellF: 0 }),
    opt('fw1', 'Rolled & Pulled Fenders', 600, { wellF: 1.2, lvl: 3 }, 'The fender lips rolled and the fenders pulled out: about an inch wider and 1.5 in taller room for the front tires (a 26x8.5 slick on a front-drive compact).'),
    opt('fw2', 'Wide One-Piece Front End', 6000, { wellF: 99, lvl: 4, kg: -8, fwdCar: true }, 'A fiberglass one-piece front end (hood, fenders and bumper in one, flipped up for service) with the inner wells rebuilt: room for a 28x10.5 slick. -8 kg.')
  ]};
  C.weight = { name: 'Weight Reduction', options: [
    opt('stock', 'Stock', 0, { wr: 0 }),
    // wr: share of the body & chassis (the car without its engine and
    // driver) that comes out; each stage includes the ones before (real
    // weigh-ins, docs/features/weight-reduction.md). aiWr: what rival
    // builds were timed with.
    opt('w0', 'Spare, Jack & A/C Delete', 250, { wr: 0.035, aiWr: 0.02 }, 'The spare, the jack and the whole A/C system out: -3.5% of the body and chassis weight (about 30 kg on a compact, 40 on a muscle car).'),
    opt('w1', 'Stage 1: Interior Strip', 1000, { wr: 0.085, aiWr: 0.05 }, 'Plus the interior: rear seat, passenger seat, carpet, headliner, sound deadener and trim: -8.5% of the body and chassis weight (about 75-100 kg).'),
    opt('w2', 'Stage 2: Lightweight Panels', 4000, { wr: 0.15, aiWr: 0.10 }, 'Plus a fiberglass hood, fenders, bumpers, hatch or decklid, and doors with Lexan door glass: -15% of the body and chassis weight (about 130-175 kg).'),
    opt('w3', 'Stage 3: Carbon Body & Lexan', 12000, { wr: 0.19, aiWr: 0.16 }, 'Plus carbon panels, Lexan windows all round, the dash and heater box out: -19% of the body and chassis weight (about 165-220 kg).'),
    // (rival builds only: the tube chassis is a chassis part now)
    opt('w4', 'Stage 4: Tube Chassis', 35000, { wr: 0.24, low: 0.03, aiOnly: true }, '-24% chassis weight and a lower CG. A tube chassis with a certified cage: it takes any power.')
  ]};
  // bat: kg moved from the nose to the trunk; bkgW: kg saved
  // A trailer hitch: a receiver bolted to the frame. A car's (Class II:
  // 3,500 lb, 350 lb on the tongue) pulls a small trailer, Drag Week style
  // (tires, tools, spares); a truck's (Class IV: 10,000 lb) a car trailer,
  // up to what the truck itself is rated to tow. U-Haul's hitch classes;
  // installed $180-550 (U-Haul, This Old House).
  C.hitch = { name: 'Trailer Hitch', options: [
    opt('stock', 'No Hitch', 0, {}),
    opt('hc2', 'Class II Receiver Hitch', 250, { lvl: 1, kg: 10, hitch: 3500, truck: false }, 'Pulls a small trailer (a 4x8 utility or cargo trailer) for tires, tools and spares: up to 3,500 lb.'),
    opt('hc4', 'Class IV Receiver Hitch', 400, { lvl: 1, kg: 18, hitch: 10000, truck: true }, 'Pulls a car trailer, up to what the truck is rated to tow.')
  ]};
  C.battery = { name: 'Battery', options: [
    opt('stock', 'Stock Battery (Engine Bay)', 0, { bat: 0, batkg: 0 }),
    opt('bt1', 'Trunk Battery Relocation', 250, { bat: 20, batkg: 3, onFwd: false }, 'Moves the 20 kg battery to the back of the car, over the drive wheels (+3 kg of cable and box).'),
    opt('bt2', 'Lightweight Race Battery (Trunk)', 650, { bat: 20, batkg: -12, aiBat: 8, onFwd: false }, 'A small race battery mounted in the trunk: 12 kg lighter, and its weight moves over the drive wheels.'),
    // (front drive: the battery stays over the drive wheels)
    opt('bt3', 'Lightweight Race Battery (Front)', 500, { bat: 0, batkg: 0, nose: 12, onFwd: true }, 'A small race battery in the factory spot: 12 kg lighter, and what\'s left stays over the front (drive) wheels.')
  ]};
  // Ballast: bolted-in weight ahead of the front axle. On a front-drive car
  // it puts more load on the drive tires, at the cost of more weight.
  C.ballast = { name: 'Front Ballast', fwdOnly: true, options: [
    opt('stock', 'No Ballast', 0, { blkg: 0 }),
    opt('bl1', 'Front Ballast 25 kg', 150, { blkg: 25, lvl: 2 }, '25 kg (55 lb) of steel bolted in behind the front bumper: about 32 kg more on the front tires, 25 kg more to accelerate.'),
    opt('bl2', 'Front Ballast 50 kg', 250, { blkg: 50, lvl: 3 }, '50 kg (110 lb) behind the front bumper: about 65 kg more on the front tires, 50 kg more to accelerate.')
  ]};
  // ---- more of what real builds use
  // Accessory drive: the water pump, alternator and power steering pump take
  // a few percent of the crank's power (underdrive pulleys ~1%, an electric
  // water pump on top ~1% more, deleting the lot ~3%)
  C.pulleys = { name: 'Pulleys & Accessories', options: [
    opt('stock', 'Stock Pulleys & Accessories', 0, { pk: 1, kg: 0 }),
    opt('pu1', 'Underdrive Pulleys', 250, { pk: 1.01, kg: 0 }, 'A smaller crank pulley slows the water pump, alternator and power steering pump: about 1% more power at the wheels.'),
    opt('pu2', 'Underdrive Pulleys + Electric Water Pump', 700, { lvl: 2, pk: 1.02, kg: -2 }, 'The water pump comes off the belt and runs on electricity: about 2% more power.'),
    opt('pu3', 'Race Accessory Delete', 1400, { lvl: 3, pk: 1.03, kg: -8, aiKg: -14 }, 'Power steering and the belt-driven alternator gone, electric water pump: about 3% more power and 8 kg lighter. Not a street car any more. (The A/C comes out with Weight Reduction, the battery in its own slot.)')
  ]};
  // Cooling: the radiator is sized for the factory engine. Make far more
  // power and it runs hot over a long circuit race, and the ECU pulls timing
  // (drag passes are too short to notice). cap: extra hp it can cool.
  C.cooling = { name: 'Radiator & Oil Cooler', options: [
    opt('stock', 'Factory Radiator', 0, { cap: 0 }),
    opt('co1', 'Aluminum Radiator + Electric Fans', 500, { cap: 250 }, 'A two-core aluminum radiator with electric fans: cools about 250 hp more than the factory one. Only matters in circuit races.'),
    opt('co2', 'Race Radiator + Oil Cooler', 1100, { lvl: 2, cap: 600, kg: 3 }, 'A big three-core radiator and an engine oil cooler: about 600 hp more.'),
    opt('co3', 'Endurance Cooling Package', 2200, { lvl: 3, cap: 1500, kg: 6 }, 'Radiator, oil, transmission and diff coolers, ducted: about 1500 hp more, lap after lap.')
  ]};
  // Head studs: factory head bolts stretch under high cylinder pressure and
  // the head lifts off the gasket. psi: the boost it holds (dpsi: on a
  // diesel, whose factory head already holds ~45: Cummins studs are the
  // usual fix past ~45-50 psi, O-rings / fire rings for 100 psi compounds).
  C.headstud = { name: 'Head Studs & Gasket', options: [
    opt('stock', 'Factory Head Bolts', 0, { psi: 0 }),
    opt('hs1', 'ARP Head Studs + MLS Gasket', 450, { psi: 40, dpsi: 65 }, 'Chromoly studs clamp the head harder than stretch-to-yield bolts, with a multi-layer steel gasket: good to about 40 psi.'),
    opt('hs2', 'Studs + O-Ringed Block + Copper Gasket', 1800, { lvl: 3, psi: 75, dpsi: 100 }, 'Stainless O-rings in the deck bite into a copper gasket: the race way to seal big boost, to about 75 psi.')
  ]};
  // Water-methanol injection: a fine mist after the intercooler cools the
  // charge as it evaporates and acts like more octane, so a pump-gas car can
  // run more boost (needs the tune to use it)
  C.wmi = { name: 'Water-Methanol Injection', needsFI: true, options: [
    opt('stock', 'None', 0, { knock: 0, cool: 0 }),
    opt('wm1', 'Water-Meth Injection Kit', 900, { knock: 2, cool: 18, kg: 6 }, 'A 50/50 water-methanol mist into the charge: about 18 C cooler and worth roughly 4 psi more before knock on pump gas. Little help on E85 or methanol, which already run cool.'),
    opt('wm2', 'Progressive Dual-Nozzle Water-Meth', 1700, { lvl: 3, knock: 3, cool: 28, kg: 8 }, 'Two nozzles and a controller that matches the spray to boost: about 28 C cooler and 6 psi more before knock.')
  ]};
  // Engine and transmission mounts: soft rubber mounts let the engine roll
  // and the driveline wind up on the hit; stiffer ones put it straight to
  // the tires (racers report a few hundredths in the 60 ft)
  C.mounts = { name: 'Engine & Trans Mounts', options: [
    opt('stock', 'Factory Rubber Mounts', 0, { mk: 1 }),
    opt('mm1', 'Polyurethane Mounts', 250, { mk: 1.015 }, 'Stiffer poly mounts: less engine roll and wind-up on the launch, a little more vibration.'),
    opt('mm2', 'Solid Engine & Trans Mounts', 500, { lvl: 2, mk: 1.03 }, 'Solid mounts: the engine can\'t roll at all, every bit of the hit goes to the tires. Shakes the whole car at idle.')
  ]};
  // ---- the turbo system, part by part (a turbo kit is the turbo plus all
  // of these; the kit's own are the 'stock' ones). man: share of the
  // exhaust energy the manifold delivers to the turbine (a short cast log
  // keeps the most; long tubular runners cool it but flow more up top,
  // Holdener's LS log-vs-header test); ts: a divided twin-scroll manifold
  // (with its divided turbine housing and a gate on each scroll); c4: the
  // downpipe's back pressure (kPa per (kg/s)^2 of exhaust); heat: exhaust
  // heat kept for the turbine; bw: exhaust flow, cool: heat kept out of the
  // intake charge (C).
  C.tmanifold = { name: 'Turbo Manifold', needsTurbo: true, engineScaled: true, options: [
    opt('stock', 'Kit Cast Log Manifold', 0, { bw: 0, man: 1 }, 'Short and compact: it keeps the exhaust hot and fast, so the turbo answers quickly. Runs out of flow on a big build.'),
    opt('tm1', 'Tubular Turbo Manifold', 900, { lvl: 2, bw: 0.05, man: 0.95 }, 'Welded steel tubes instead of a cast log: more flow and power up top, a touch slower to spool (the longer runners cool the gas).'),
    opt('tm2', 'Equal-Length Race Manifold', 2200, { lvl: 3, bw: 0.09, man: 0.92 }, 'Equal-length runners and a big merge: the most flow and top-end power. A little slower to spool than a log.'),
    opt('tmts', 'Twin-Scroll Divided Manifold', 2600, { lvl: 3, bw: 0.06, man: 1, ts: true }, 'Splits the cylinders whose exhaust pulses would collide into two scrolls (with a divided turbine housing and a gate on each): boost comes in a few hundred rpm sooner and answers faster. The divided housing chokes a little sooner at big power. Fours and inline sixes only.')
  ]};
  C.downpipe = { name: 'Downpipe', needsTurbo: true, options: [
    opt('stock', 'Kit Downpipe (2.5 in)', 0, { bw: 0, c4: 40 }),
    opt('dp1', '3 in Downpipe', 400, { bw: 0.03, c4: 20 }, 'Less back pressure after the turbine: it spools a little sooner and breathes better, more so the more power it makes. The cheapest turbo upgrade there is.'),
    opt('dp2', '4 in Race Downpipe', 900, { lvl: 2, bw: 0.05, c4: 9 }, 'A big straight downpipe (or a dump tube at the strip): as little back pressure as possible.')
  ]};
  C.theat = { name: 'Turbo Heat Management', needsTurbo: true, options: [
    opt('stock', 'No Heat Shielding', 0, { heat: 1, cool: 0 }),
    opt('th1', 'Turbo Blanket + Header Wrap', 300, { heat: 1.02, cool: 3 }, 'Keeps the heat in the exhaust (where it drives the turbine) and out of the engine bay: a little quicker spool and a cooler intake.'),
    opt('th2', 'Ceramic-Coated Manifold + Blanket', 700, { lvl: 2, heat: 1.04, cool: 5 }, 'Ceramic coating inside and out plus a blanket: the most exhaust energy for the turbine, the least heat in the bay.')
  ]};
  // Ring & pinion: the final drive is a gear set in the axle (or transaxle).
  // fdk: ratio vs the car's factory gears. A quick-change rear end swaps
  // its gears in minutes, so the ratio is set in Tuning (racers carry a
  // box of gear sets to the track); a little heavier and less efficient.
  C.gears = { name: 'Ring & Pinion', options: [
    opt('stock', 'Factory Gears', 0, { fdk: 1 }),
    opt('rp0', 'Highway Gear Set (taller)', 600, { fdk: 0.88 }, 'About 12% taller than the factory gears: lower revs and a higher top speed in every gear, softer acceleration. For long straights and the freeway.'),
    opt('rp1', 'Performance Gear Set', 600, { fdk: 1.12 }, 'About 12% steeper than the factory gears: quicker in every gear, a little less top speed.'),
    opt('rp2', 'Drag Gear Set', 700, { lvl: 2, fdk: 1.25 }, 'About 25% steeper: hard acceleration for the strip, shorter gears all round.'),
    opt('rp3', 'Steep Drag Gear Set', 750, { lvl: 3, fdk: 1.38 }, 'About 38% steeper: for big tires and big power, or a car that has to get off the line in a hurry.'),
    // taller sets: a high-power quarter-mile car runs out of gear on steep ones
    opt('rpt1', 'Tall Drag Gear Set', 750, { lvl: 3, fdk: 0.80 }, 'About 20% taller than the factory gears: for a high-power car that hits the limiter before the stripe. Softer off the line.'),
    opt('rpt2', 'Big-Power Gear Set', 800, { lvl: 4, fdk: 0.72 }, 'About 28% taller: for a big-power car that runs out of gear in the quarter. Needs the power to pull it.'),
    opt('qc', 'Quick-Change Rear End', 4500, { lvl: 4, fdk: 1, qc: true, eff: 0.99, kg: 9 }, 'A race rear end with the gears in a quick-release cover: change the ratio in minutes, so it is set in Tuning (2.20 to 6.50). Racers bring a box of gear sets to the track. A little heavier and a hair less efficient.')
  ]};
  // Safety equipment: NHRA wants a parachute on cars over 150 mph
  C.safety = { name: 'Safety Equipment', options: [
    opt('stock', 'Factory Seats & Belts', 0, { kg: 0, chute: false }),
    opt('sf1', 'Race Seat + 5-Point Harness', 600, { kg: -9, chute: false }, 'A light fixed-back race seat and harness: 9 kg lighter, and you stay put on the launch.'),
    opt('sf2', 'Seat, Harness + Parachute', 1500, { lvl: 2, kg: -1, chute: true }, 'Adds a drag parachute: tech requires one on cars that trap over 150 mph.'),
    opt('sf3', 'Full Safety: Chute, Fire System, Window Net', 2600, { lvl: 3, kg: 4, chute: true }, 'Parachute, on-board fire suppression, window net and a head-and-neck restraint: everything tech asks of a 150 mph car.')
  ]};
  DR.PART_CATS = C;
  // a group's slots in the order they're shown: wheels and tires front
  // axle first (the drive axle isn't named)
  DR.groupCats = function (g, inst) {
    if (g.id !== 'tires' || !inst || !DR.CAR_WT || !DR.CAR_WT[inst.carId]) return g.cats;
    return DR.axleOf(inst, 'wheels') === 'front' ? ['wheels', 'rtires', 'fwheels', 'ftires', 'brakes'] : ['fwheels', 'ftires', 'wheels', 'rtires', 'brakes'];
  };

  // Shop groups. unlock: which career unlock track the group's parts use.
  DR.PART_GROUPS = [
    { id: 'engine', name: 'Bolt-Ons',      icon: 'intake',  cats: ['engine', 'airfilter', 'intake', 'throttle', 'restrictor', 'headers', 'exhaust', 'pulleys', 'cooling'] },
    { id: 'top',    name: 'Top End',       icon: 'heads',   unlock: 'engine', cats: ['heads', 'cams', 'valvetrain', 'headstud'] },
    { id: 'bottom', name: 'Bottom End',    icon: 'pistons', unlock: 'engine', cats: ['pistons', 'rods', 'crank', 'block', 'oiling'] },
    { id: 'fuel',   name: 'Fuel & Spark',  icon: 'fuelsys', unlock: 'engine', cats: ['carb', 'drawthru', 'injectors', 'fuelpump', 'fueltype', 'ignition', 'revlim', 'ecu', 'logger'] },
    { id: 'power',  name: 'Power Adders',  icon: 'fi',      cats: ['fi', 'tmanifold', 'downpipe', 'theat', 'ic', 'wastegate', 'bov', 'wmi', 'launch', 'nitrous', 'nosctrl', 'nosheat', 'nosbottle'] },
    { id: 'drive',  name: 'Drivetrain',    icon: 'trans',   cats: ['trans', 'clutch', 'converter', 'transbrake', 'shifter', 'valvebody', 'flywheel', 'driveshaft', 'diff', 'gears', 'rearend', 'mounts', 'layout'] },
    { id: 'susp',   name: 'Suspension',    icon: 'springs', cats: ['springs', 'shocks', 'sway', 'rearsusp', 'frontsusp', 'chassis', 'tubs', 'fwells', 'wheeliebar', 'aero'] },
    { id: 'tires',  name: 'Wheels & Tires',icon: 'rtires',  cats: ['wheels', 'rtires', 'fwheels', 'ftires', 'brakes'] },
    { id: 'body',   name: 'Weight & Safety', icon: 'weight', cats: ['weight', 'battery', 'ballast', 'safety', 'hitch'] }
  ];
  // Which side of the career opens a part (anything not listed is shared:
  // either discipline opens it). Drag racing opens the launch and straight-
  // line hardware, circuit racing what a road course rewards: brakes, bars,
  // aero, cooling, sequential boxes and grip tires. cat: { optionId: disc }
  // or a whole category: '*'.
  DR.PART_DISC = {
    converter: { '*': 'drag' }, transbrake: { '*': 'drag' }, launch: { '*': 'drag' }, nosctrl: { '*': 'drag' }, nosheat: { '*': 'drag' }, wheeliebar: { '*': 'drag' },
    nitrous: { n250: 'drag', n400: 'drag', n650: 'drag' },
    rearsusp: { rs1: 'drag', rs2: 'drag', rs3: 'drag' }, frontsusp: { fs2: 'drag' },
    springs: { sp3: 'drag', sp2: 'circuit' }, shocks: { sh2: 'drag', sh3: 'circuit' },
    sway: { sw1: 'circuit', sw2: 'circuit' }, aero: { a1: 'circuit', a2: 'circuit', a3: 'circuit' },
    gears: { rp2: 'drag', rp3: 'drag', qc: 'drag' }, diff: { spool: 'drag' },
    clutch: { cls: 'drag', cl5: 'drag' }, rearend: { ra2: 'drag', ra3: 'drag' },
    trans: { pg2: 'drag', pg_pm: 'drag', a3_pm: 'drag', a3_400: 'drag', dog4: 'drag', cl5: 'drag', lenco5: 'drag', dct7: 'circuit', seq6: 'circuit', seq6_hd: 'circuit' },
    wheels: { wh3: 'drag' }, brakes: { br1: 'drag', br3: 'circuit', br2: 'circuit' },
    ftires: { ft1: 'drag', ft2: 'circuit' },
    rtires: { dr_245: 'drag', dr_275: 'drag', dr_315: 'drag', ets_28: 'drag', sl_31: 'drag', sl_33: 'drag', sl_36: 'drag',
      dr_255: 'drag', dr_295: 'drag', dr_315b: 'drag', dr_315c: 'drag', dr_305t: 'drag', sl_265: 'drag', sl_28: 'drag', sl_295: 'drag', sl_32: 'drag', tr_205: 'circuit', tr_255: 'circuit', tr_315: 'circuit', tr_305: 'circuit', rr_slk: 'circuit' },
    cooling: { co2: 'circuit', co3: 'circuit' }, oiling: { o2: 'circuit' },
    fueltype: { meth: 'drag' }, safety: { sf2: 'drag' }, weight: { w4: 'drag' }, chassis: { ct: 'drag' }
  };
  // a tire opens the same way on either axle (the front set is the same tire)
  DR.PART_DISC.ftires = DR.PART_DISC.rtires;
  DR.partDisc = function (cat, id) { var t = DR.PART_DISC[cat]; return t ? t[id] || t['*'] || '' : ''; };
  DR.UNLOCK_NAMES = { engine: 'Engine', power: 'Power adder', drive: 'Drivetrain', susp: 'Suspension', tires: 'Wheel & tire', body: 'Weight' };
  DR.CAT_NAMES = { engine: 'Engine Swap', fi: 'Turbo / Supercharger', trans: 'Transmission', rtires: 'Drive Tires' };

  DR.enginePriceMul = function (engId) {
    var e = DR.ENGINES[engId];
    return Math.max(0.6, Math.min(3, 0.5 + e.hp / 400));
  };

  // What it takes to put an engine in this car, on top of the engine:
  // { install: $, lines: [[what, $]], block: reason it can't go in yet }.
  // Same orientation and a bay big enough is a bolt-in job; a transverse
  // engine in a rear-drive car needs an adapter kit; a longitudinal engine
  // in a front-drive car needs the car converted first; every size over
  // what the bay takes means cutting and fabricating.
  DR.swapFit = function (inst, engId) {
    var car = DR.CARS[inst.carId], e = DR.ENGINES[engId], out = { install: 0, lines: [], block: '' };
    if (engId === car.engine) return out;
    var carMount = DR.converted(inst) ? 'L' : car.mount;
    function add(what, $) { out.lines.push([what, $]); out.install += $; }
    add('Labour, mounts & wiring harness', 550 + 250 * e.size);
    if (e.diesel && !DR.ENGINES[car.engine].diesel) add('Cummins swap kit: mounts, crossmember, big radiator, ECM wiring, transmission adapter', 3500);
    if (e.mount !== 'B' && e.mount !== carMount) {
      if (e.mount === 'T') add('Rear-drive adapter: bellhousing, custom mounts, driveshaft', 2500);
      else if (car.drive === 'FWD') out.block = 'A longitudinal engine needs a RWD or lengthways AWD conversion first (Drivetrain)';
      else add('Longitudinal conversion: transfer case & tunnel', 8000);
    }
    // (owner, Dec 7) the gearbox: a sideways engine brings its own transaxle;
    // a rear-drive box from another engine family needs an adapter
    if (!inst.ai && DR.TFAM) {
      var tmp = { carId: inst.carId, engine: engId, parts: inst.parts || {}, tune: {}, facTrans: inst.facTrans };
      var oldBox = DR.stockPart('trans', inst), newBox = DR.stockPart('trans', tmp), cb = DR.TRANS[DR.partId('trans', inst)];
      if (newBox !== oldBox && DR.TRANS[newBox] && DR.TRANS[newBox].mount === 'T') add('Its transaxle: the ' + DR.TRANS[newBox].name, DR.TRANS[newBox].price);
      else if (cb && cb.fam && !e.diesel && cb.mount !== 'T') { var tob = DR.transOffer(tmp, cb.fam); if (tob.ok && tob.adapter) add('Gearbox adapter for it (your ' + cb.name.replace(/ · Stage \d$/, '') + ')', tob.adapter); }
    }
    var over = e.size - car.bay;
    if (over === 1) add('Fabrication: crossmember notch, shock-tower & header clearance', 1800);
    else if (over === 2) add('Fabrication: tube front clip, firewall set back', 6000);
    else if (over >= 3) add('Fabrication: tube front half, engine set back', 12000);
    return out;
  };

  // "2.0L inline-4, turbocharged" style summary of an engine
  DR.engineLayout = function (e) {
    var lay = e.rotary ? 'twin-rotor Wankel' : (e.name.indexOf('Flat') >= 0 || e.name.indexOf('Boxer') >= 0 ? 'flat-' : e.cyl >= 6 && e.name.indexOf(' I6') < 0 ? 'V' : 'inline-') + (e.rotary ? '' : e.cyl);
    var fi = e.fi ? DR.FI[e.fi.part] : null;
    var asp = !fi ? 'naturally aspirated' : fi.type === 'turbo' ? (fi.name.indexOf('Twin') >= 0 ? 'twin-turbo' : fi.name.indexOf('VGT') >= 0 ? 'variable-geometry turbo' : 'turbocharged') : 'supercharged';
    return e.disp.toFixed(1) + 'L ' + lay + ', ' + asp + (e.diesel ? ' diesel' : '');
  };

  // Which gearboxes fit: a transverse car on its factory layout takes a
  // transaxle (T); anything rear- or all-wheel drive from a lengthways
  // driveline, including a car converted to one, takes a rear-drive box
  // (L). A transverse AWD conversion keeps the transaxle.
  DR.converted = function (inst) { var l = inst.parts && inst.parts.layout; return !!l && l !== 'stock' && !!(C.layout.options.filter(function (o) { return o.id === l; })[0] || {}).lw; };
  DR.transMount = function (inst) { return DR.CARS[inst.carId].mount === 'T' && !DR.converted(inst) ? 'T' : 'L'; };
  // (owner, Dec 7: docs/features/trans-system.md) a box from the gearbox
  // families fits when this car can take it (its own engine's boxes, any
  // other rear-drive box with an adapter); the older boxes (rivals' builds,
  // old saves) only need the right kind (rear-drive or transaxle)
  DR.transFits = function (inst, id) {
    var t = DR.TRANS[id];
    if (!t) return false;
    if (!t.fam || inst.ai) return (t.mount || 'L') === DR.transMount(inst);
    if (id === DR.stockPart('trans', inst)) return true;
    var o = DR.transOffer(inst, t.fam);
    return o.ok && (t.stage || 0) >= (o.minStage || 0);
  };
  // the engine's bellhousing family (a shared engine follows its car)
  DR.bellOf = function (inst) {
    var eng = inst.engine || DR.CARS[inst.carId].engine, cb = DR.CAR_BELL[inst.carId];
    return (cb && cb[eng]) || DR.BELL[eng] || '';
  };
  // Can this car take a box of this family? { ok, adapter $, group, why,
  // minStage }: its engine's own boxes fit as they are; a rear-drive car
  // takes any other rear-drive box with an adapter; a transaxle only goes
  // on its own engine; the rear- and mid-engine cars and the GT-R keep
  // their own box; a factory AWD car takes its own and the sequential
  // (others after the RWD conversion); behind a Cummins, the diesel boxes
  // and the race boxes diesel drag trucks run.
  DR.transOffer = function (inst, fid) {
    var f = DR.TFAM[fid], car = DR.CARS[inst.carId], E = DR.ENGINES[inst.engine || car.engine], mount = DR.transMount(inst);
    if (!f) return { ok: false, why: 'Not sold' };
    if ((f.m || 'L') !== mount) return { ok: false, why: mount === 'T' ? 'A rear-drive gearbox: this car takes a transaxle' : 'A transaxle: it only fits a car with a sideways engine and its factory driveline' };
    var native = f.bell.indexOf(DR.bellOf(inst)) >= 0, ad = f.t === 'auto' ? 700 : 600;
    if (E.diesel) {
      if (f.dsl) return { ok: true, adapter: native ? 0 : ad, group: 'Fits your engine' };
      if (f.dslRace) return { ok: true, adapter: ad, group: 'Race boxes', minStage: f.dslRace > 1 ? f.dslRace : 0 };
      return { ok: false, why: 'Not made to go behind a diesel' };
    }
    if (f.dsl) return { ok: false, why: 'A diesel truck\'s box' };
    if (mount === 'T') return native ? { ok: true, adapter: 0, group: 'Fits your engine' } : { ok: false, why: 'Made for another engine (a transaxle only bolts to its own)' };
    // a box that only goes in its own car goes in it with any engine (an
    // adapter when the engine isn't its own: a Beetle's transaxle behind a
    // Subaru); the rear- and mid-engine cars and the GT-R take only theirs
    var facFam = (DR.TRANS[DR.facTrans(inst)] || {}).fam;
    if (f.own) {
      if (fid === facFam) return { ok: true, adapter: native ? 0 : ad, group: 'Fits your engine' };
      return { ok: false, why: 'Only goes in its own car (' + (fid === 'ty856' || fid === 'g233' ? 'its AWD transfer is built in' : fid === 'smg' ? 'BMW\'s own computer and hydraulics' : 'it sits at the back with the drive') + ')' };
    }
    if (DR.OWN_BOX_ONLY[inst.carId]) return { ok: false, why: 'The ' + car.name + '\'s gearbox sits at the back' + (inst.carId === 'gtr' ? ' (a rear transaxle)' : ' with the engine') + ': only its own fits' };
    if (car.drive === 'AWD' && DR.driveOf(inst) === 'AWD' && !native && !f.awd) return { ok: false, why: 'An AWD car: other boxes need the RWD conversion first (Drivetrain > Drivetrain Layout)' };
    if (native) return { ok: true, adapter: 0, group: f.race ? 'Race boxes' : 'Fits your engine' };
    return { ok: true, adapter: ad, group: f.race ? 'Race boxes' : 'With an adapter' };
  };
  DR.TRANS_ADAPTER = 'an adapter for your engine (a bellhousing on a manual; an adapter plate, flexplate and converter spacer on an automatic)';
  // the parts inside a box, weakest first: [{ part, name, holds, stage }]
  DR.transInside = function (id) {
    var i = DR.TINSIDE[id]; if (!i) return [];
    return Object.keys(i.p).map(function (p) { return { part: p, name: DR.TPART_NAMES[p], holds: i.p[p], stage: i.lab[p] || 0 }; })
      .sort(function (a, b) { return a.holds - b.holds; });
  };
  DR.transWeak = function (id) { var l = DR.transInside(id); return l.length ? l[0] : null; };
  // the next stages for the box in this car (none behind a diesel below the
  // race stages)
  DR.transNext = function (inst) {
    var id = DR.partId('trans', inst), t = DR.TRANS[id];
    if (!t || !t.fam) return [];
    var o = DR.transOffer(inst, t.fam), min = (o && o.minStage) || 0;
    return DR.transStages(id).filter(function (sid) { return DR.TRANS[sid].stage >= min; });
  };
  // what a stage costs on the box you have (the box is yours: just the build)
  DR.transStep = function (fromId, toId) { return Math.max(0, (DR.TRANS[toId].stagePrice || 0) - (DR.TRANS[fromId].stagePrice || 0)); };
  // When a box breaks: its weakest part goes, and what that part takes with
  // it (a snapped input shaft can take its drum, or grenade the box).
  DR.transBreak = function (inst, rnd) {
    rnd = rnd || Math.random;
    var id = DR.partId('trans', inst), t = DR.TRANS[id], w = DR.transWeak(id);
    if (!t || !t.fam || !w) return { trans: true };
    var took = [w.part], gren = false, k = t.kind;
    var takes = ((DR.TPART_TAKES_KIND[k] || {})[w.part]) || DR.TPART_TAKES[w.part] || [];
    takes.forEach(function (x) {
      if (gren || rnd() >= x[1]) return;
      if (x[0] === '*') gren = true;
      else if (DR.TINSIDE[id].p[x[0]] != null && took.indexOf(x[0]) < 0) took.push(x[0]);
    });
    return gren ? { trans: true, tbox: id, tparts: took, grenade: true } : { trans: true, tbox: id, tparts: took };
  };
  // "The input shaft snapped and took the drums and hubs" / "grenaded"
  var BROKE_VERB = { clutch: 'burnt up', packs: 'burnt up', synchro: 'gave out', dogs: 'rounded off', gears: 'stripped', rp: 'stripped', input: 'snapped', sprag: 'shattered', drum: 'split', case: 'cracked' };
  DR.transBreakText = function (d) {
    if (!d || !d.tparts) return 'Transmission broken.';
    var n = function (p) { return (DR.TPART_NAMES[p] || p).toLowerCase(); }, first = d.tparts[0];
    var s = 'The ' + n(first) + ' ' + (BROKE_VERB[first] || 'broke');
    if (d.tparts.length > 1) s += ' and took the ' + d.tparts.slice(1).map(n).join(' and the ');
    return s + (d.grenade ? ': the box grenaded.' : '.');
  };
  // the nearest box of the other kind (rear-drive box -> transaxle and back)
  var TX_EQUIV = { m5_light: 'tx5', m5_t5_4: 'tx5', m5_t5_v6: 'tx5', m5_t5_v8: 'tx5', m5_hd: 'tx5_hd', m4_cl: 'tx5_hd', m6: 'tx6', m6_hd: 'tx6_hd',
    a4: 'tx4a', a6: 'tx4a', a4_hd: 'tx4a', a6_hd: 'tx4a', m6_tr: 'tx6_hd', a8: 'tx4a', a3_400: 'tx4a', pg2: 'tx4a', a2_pg: 'tx4a', dct6: 'txdct', dct7: 'txdct', seq6: 'txseq', lenco5: 'txseq', pg_pm: 'tx4a', a3_pm: 'tx4a', dog4: 'tx6_hd', seq6_hd: 'txseq', cl5: 'txseq',
    a5_z: 'tx4a', a3_th: 'tx4a', a3_727: 'tx4a', m3_col: 'tx5', m5_nv: 'tx5', a10: 'tx4a', a10_b: 'tx4a', a6_68b: 'tx4a', a4_48re: 'tx4a', m6_g56: 'tx6_hd',
    tx5: 'm5_light', tx5_hd: 'm5_hd', tx6: 'm6', tx6_hd: 'm6_hd', tx4a: 'a4', txdct: 'dct7', txseq: 'seq6' };
  DR.transEquiv = function (id) { return TX_EQUIV[id] || id; };
  // a build (an opponent's, an old save's) with a gearbox that can't fit
  // gets the matching box of the right kind
  DR.fitTrans = function (inst) {
    var t = inst.parts && inst.parts.trans;
    if (t && !DR.transFits(inst, t)) { var q = DR.transEquiv(t); if (q === DR.stockPart('trans', inst)) delete inst.parts.trans; else inst.parts.trans = q; }
    return inst;
  };
  // Stock option id for a category on this car instance.
  // the gearbox the car came with: the one picked at the dealer, or the car's
  // (rivals keep the older boxes: their builds and times stay as they were)
  DR.facTrans = function (inst) { var car = DR.CARS[inst.carId]; if (inst.ai) return car.transAi || car.trans; return inst.facTrans && DR.TRANS[inst.facTrans] ? inst.facTrans : car.trans; };
  // a front-driver converted to a lengthways driveline gets a rear-drive box
  // with the conversion (and the adapter for its engine)
  DR.TX_REAR_BOX = { manual: 't5', auto: '4l60e', dct: '4l60e', seq: 't5' };
  // the transaxle a sideways engine comes with (an engine swap brings it)
  DR.ENGINE_TX = { hondak: 'hondak', hondab: 'hondab', hondad: 'hondad', toy3s: 'e153', neon: 'neon5', geo: 'metro5', vw20: '02q', gm20: 'f35', mitsu: 'w5m' };
  DR.stockPart = function (cat, inst) {
    var car = DR.CARS[inst.carId];
    if (cat === 'engine') return car.engine;
    if (cat === 'trans') {
      var ft = DR.facTrans(inst);
      if (!DR.converted(inst)) {
        // a sideways engine swapped in brings its own transaxle
        var fT = DR.TRANS[ft];
        if (!inst.ai && fT && fT.fam && fT.mount === 'T') { var bl = DR.bellOf(inst); if (DR.TFAM[fT.fam].bell.indexOf(bl) < 0 && DR.ENGINE_TX[bl]) return DR.ENGINE_TX[bl]; }
        return ft;
      }
      if (inst.ai || !DR.TRANS[ft].fam) return DR.TX_REAR[ft] || ft;
      return DR.TRANS[ft].mount === 'T' ? DR.TX_REAR_BOX[DR.TRANS[ft].type] || 't5' : ft;
    }
    if (cat === 'rtires') return car.tire;
    if (cat === 'diff') return car.diff;
    if (cat === 'fi') { var e = DR.ENGINES[inst.engine || car.engine]; return e.fi ? e.fi.part : 'none'; }
    return 'stock';
  };
  DR.partId = function (cat, inst) {
    if (cat === 'engine') return inst.engine || DR.stockPart(cat, inst);
    return (inst.parts && inst.parts[cat]) || DR.stockPart(cat, inst);
  };

  // Part level (0 stock, 1 Street .. 5 Pro Mod): set on the part, or from
  // its base price (before engine scaling, so a part is the same level on
  // every car).
  DR.partLevel = function (price) { return !price ? 0 : price <= 700 ? 1 : price <= 1300 ? 2 : price <= 4500 ? 3 : price <= 12000 ? 4 : 5; };
  function lvlOf(o) { return !o.price ? 0 : o.lvl || DR.partLevel(o.price); }
  DR.partOptions = function (cat, inst) {
    var list = listOptions(cat, inst).map(function (o) { if (o.lvl == null) o.lvl = lvlOf(o); return o; });
    // options only for (or never for) a front-drive car (what's fitted now
    // always stays listed)
    if (!inst.ai && list.some(function (o) { return o.onFwd != null || o.fwdCar; })) {
      var fwdNow = DR.driveOf(inst) === 'FWD', curO = inst.parts && inst.parts[cat];
      var fwdCarNow = DR.CARS[inst.carId].drive === 'FWD' && DR.driveOf(inst) !== 'RWD';
      list = list.filter(function (o) { return o.id === curO || ((o.onFwd == null || o.onFwd === fwdNow) && (!o.fwdCar || fwdCarNow)); });
    }
    // (Dec 8) a car's own factory part stands in for "Stock" while it runs its factory engine
    var cf = DR.CAR_FACTORY && DR.CAR_FACTORY[inst.carId];
    if (cf && cf[cat] && list[0] && list[0].id === 'stock' && (inst.engine || DR.CARS[inst.carId].engine) === DR.CARS[inst.carId].engine) list[0] = Object.assign({}, list[0], cf[cat], { factory: true });
    // the Beetle's stock distributor rotor cuts the spark at its redline
    if (cat === 'revlim' && list[0] && list[0].id === 'stock' && DR.ENGINES[inst.engine || DR.CARS[inst.carId].engine].revRotor) list[0] = Object.assign({}, list[0], { name: 'Factory Rev-Limiting Rotor', desc: 'The distributor rotor cuts the spark at the factory redline. A rev limiter box lets you set your own.' });
    // a hitch: the car's or the truck's kind
    if (cat === 'hitch') { var isTruck = DR.CARS[inst.carId].cat === 'Truck', curH = inst.parts && inst.parts.hitch; list = list.filter(function (o) { return o.id === curH || o.truck == null || o.truck === isTruck; }); }
    // an engine built to rev (e.rx: a 4G63, an SR20) gets more from race
    // valve springs and oiling than the plain figure: say its real number
    if (cat === 'valvetrain' || cat === 'oiling') {
      var e = DR.ENGINES[inst.engine || DR.CARS[inst.carId].engine], rx = e && !e.rotary ? e.rx || 0 : 0;
      if (rx) list = list.map(function (o) {
        var n = cat === 'valvetrain' ? (o.vt ? o.vt + rx * Math.min(1, o.vt / 2300) : 0) : (o.be ? o.be + rx * Math.max(0, Math.min(1, (o.be - 800) / 1800)) : 0);
        if (!n || !o.desc) return o;
        n = Math.round(n / 50) * 50;
        return Object.assign({}, o, { desc: cat === 'valvetrain' ? o.desc.replace(/Valves float \d+ rpm later/, 'Valves float ' + n + ' rpm later') : o.desc.replace(/\+\d+ rpm/, '+' + n + ' rpm') });
      });
    }
    // an automatic has a flexplate, not a flywheel: a lighter one does far
    // less (the converter is the big spinning mass)
    if (cat === 'flywheel' && !inst.ai && DR.TRANS[DR.partId('trans', inst)].type === 'auto') {
      var FX = { stock: ['Stock Flexplate', null], fw1: ['Lightweight Flexplate', 'A lighter flexplate: the engine revs a little quicker. Small next to the torque converter, which is the big spinning mass.'], fw2: ['Billet Aluminum Flexplate', 'A billet flexplate: a touch quicker revving still; most of what spins is the converter.'] };
      list = list.map(function (o) { return FX[o.id] ? Object.assign({}, o, { name: FX[o.id][0], desc: FX[o.id][1] || o.desc }) : o; });
    }
    // a front-drive car's own wording (drag suspension works the other way)
    if (!inst.ai && list.some(function (o) { return o.descFwd; }) && DR.driveOf(inst) === 'FWD') list = list.map(function (o) { return o.descFwd ? Object.assign({}, o, { desc: o.descFwd }) : o; });
    // head studs on a diesel: its own numbers
    if (cat === 'headstud') {
      var de = DR.ENGINES[inst.engine || DR.CARS[inst.carId].engine];
      if (de && de.diesel) list = list.map(function (o) { return o.dpsi && o.desc ? Object.assign({}, o, { desc: o.desc.replace(/about \d+ psi/, 'about ' + o.dpsi + ' psi on this diesel (its factory head holds about 45)') }) : o; });
    }
    return list;
  };
  // Full option list for a category on this car instance.
  // ---------------------------------------------------------------- wheels & tires
  // Four slots: each axle's wheel and tire. The drive axle's are 'wheels'
  // and 'rtires' (the drive tires, whichever end they're on), the other
  // axle's 'fwheels' and 'ftires'; the shop names them Front / Rear.
  var LEGACY_W = { wh1: 1, wh2: 1, wh3: 1 }, LEGACY_FT = { ft1: 1, ft2: 1 };
  DR.driveOf = function (inst) { var l = DR.getOption('layout', inst); return (l && l.layout) || DR.CARS[inst.carId].drive; };
  // 'front' or 'rear' for a wheel/tire slot on this car as it's built
  DR.axleOf = function (inst, cat, drive) {
    var fwd = (drive || DR.driveOf(inst)) === 'FWD', isDrive = cat === 'wheels' || cat === 'rtires';
    return isDrive === fwd ? 'front' : 'rear';
  };
  function parseWS(s) { var m = /^(\d+)x([\d.]+)$/.exec(s); return m ? [+m[1], +m[2]] : [15, 7]; }
  function facOf(inst, axle) {
    var w = DR.CAR_WT[inst.carId], i = axle === 'front' ? 0 : 1, ws = parseWS(w[i]);
    return { d: ws[0], w: ws[1], size: w[2 + i], sec: DR.sizeSec(w[2 + i]) };
  }
  DR.factoryWT = facOf;
  // a wheel id -> { style, d, w, bead, lb, factory }
  DR.wheelSpec = function (inst, cat, id) {
    id = id || (inst.parts && inst.parts[cat]) || 'stock';
    var axle = DR.axleOf(inst, cat), f = facOf(inst, axle);
    if (id === 'stock' || LEGACY_W[id]) return { id: id, style: 'factory', d: f.d, w: f.w, bead: id === 'wh3', lb: DR.wheelLb('street', f.d, f.w), factory: true, legacy: !!LEGACY_W[id] };
    var m = /^(street|forged|drag|bead)(\d+)x([\d.]+)$/.exec(id);
    if (!m) return { id: 'stock', style: 'factory', d: f.d, w: f.w, lb: DR.wheelLb('street', f.d, f.w), factory: true };
    var st = DR.WHEEL_STYLES[m[1]];
    return { id: id, style: m[1], d: +m[2], w: +m[3], bead: !!st.bead, lb: DR.wheelLb(m[1], +m[2], +m[3]) };
  };
  // the smallest wheel diameter over the brakes on an axle
  DR.minWheel = function (inst, axle) {
    var w = DR.CAR_WT[inst.carId], i = axle === 'front' ? 0 : 1, b = DR.partId('brakes', inst);
    if (b === 'br1') return w[6][i];
    var m = Math.min(w[5][i], facOf(inst, axle).d);   // (the factory wheel always clears its own brakes)
    return b === 'br3' ? Math.max(m, 18) : b === 'br2' ? Math.max(m, 19) : m;
  };
  // why no wheel of this diameter goes on an axle ('' when one does):
  // 'drag' = drag brakes would clear it, 'small' = nothing clears it
  DR.brakeBlock = function (inst, axle, d) {
    if (!DR.CAR_WT[inst.carId] || d >= DR.minWheel(inst, axle)) return '';
    return DR.partId('brakes', inst) !== 'br1' && DR.CAR_WT[inst.carId][6][axle === 'front' ? 0 : 1] <= d ? 'drag' : 'small';
  };
  DR.brakeText = function (inst, axle, d) {
    var b = DR.brakeBlock(inst, axle, d);
    return !b ? '' : 'no ' + d + ' in wheel clears your ' + axle + ' brakes (' + DR.minWheel(inst, axle) + ' in or bigger)' + (b === 'drag' ? ': Lightweight Drag Brakes (Brakes) clear it' : '');
  };
  // (tire shop steps, Dec 4) a tire's width and height as the shop's steps
  // show them: 245/40R17 -> 245 and /40; 28x10.5-15 -> 10.5 in and 28 in
  // tall; a road-race slick's 265/650R18 -> 265 and 650 mm tall
  DR.tireSize = function (t) {
    var n = t.name, m;
    if ((m = n.match(/(\d{3})\/(\d{2})R\d{2}/))) return { w: m[1], wk: +m[1], h: '/' + m[2], hk: +m[2] };
    if ((m = n.match(/(\d{3})\/(\d{3})R\d{2}/))) return { w: m[1], wk: +m[1], h: m[2] + ' mm tall', hk: +m[2] };
    if ((m = n.match(/(\d{2}(?:\.\d+)?)[x\/](\d{1,2}(?:\.\d+)?)/))) return { w: (+m[2]) + ' in', wk: +m[2], h: (+m[1]) + ' in tall', hk: +m[1] };
    return { w: t.sec + ' in', wk: t.sec, h: DR.tireOD(t) + ' in tall', hk: DR.tireOD(t) };
  };
  // why a tire won't go on this car's axle as it is ('' if it will)
  DR.tireWhy = function (inst, cat, t) {
    var ax = DR.axleOf(inst, cat);
    if (t.rim < DR.minWheel(inst, ax)) return 'doesn\'t clear the brakes';
    if (t.sec > DR.wellLimit(inst, ax) + 0.01) return ax === 'rear' && DR.partApplies('tubs', inst) ? 'too wide: needs tubs' : 'too wide for the wells';
    var hi = DR.heightIssue(inst, ax, t);
    return hi ? 'too tall' : '';
  };
  // the widest tire (section, in) an axle's wells take
  DR.wellLimit = function (inst, axle) {
    var w = DR.CAR_WT[inst.carId], fwd = DR.CARS[inst.carId].drive === 'FWD';
    // (the undriven end: the factory tire plus about 50 mm, as on real cars)
    // fender work: rolled & pulled fenders add about an inch; a front-drive
    // car's rebuilt one-piece front end takes up to 13 in; tubs at the back
    if (axle === 'front') {
      var fw = DR.partApplies('fwells', inst) ? DR.getOption('fwells', inst).wellF || 0 : 0;
      if (!fwd) return Math.round((facOf(inst, 'front').sec + 2 + Math.min(fw, 1.2)) * 10) / 10;
      return fw >= 99 ? Math.max(w[4], 13) : Math.round((w[4] + fw) * 10) / 10;
    }
    var tb = DR.partApplies('tubs', inst) ? DR.getOption('tubs', inst) : {};
    var lim = (fwd ? facOf(inst, 'rear').sec + 2 : w[4]) + (tb.wellR || 0);
    return Math.max(Math.round(lim * 10) / 10, tb.tubW || 0);
  };
  // the ride height at an axle against stock (in): lowering springs' fixed
  // drop, or the coilovers as tuned
  DR.rideIn = function (inst, axle) {
    var sp = DR.getOption('springs', inst), t = inst.tune || {};
    var v = !sp.adjS ? -(sp.low || 0) : Math.max(sp.ride[0], Math.min(sp.ride[1], ((axle === 'front' ? t.rideF : t.rideR) || 0) / 1000));
    return v / 0.0254;
  };
  // the tallest tire (in) an axle's wells take as the car is built (99: any):
  // the car's stock wells (DR.WELL_HT), fender work or tubs, and the ride
  // height: raising gives 2 in of tire per inch (up to 3 in), lowering takes
  // 1 in per inch (the bump stops, not the ride height, set how far a tire
  // comes up into the well: a Spec Miata on its lowered kit runs a
  // 205/50R15); a skinny front runner clears 1.5 in more
  DR.RAISE_MAX = 3; DR.LOWER_K = 1;
  DR.tireRoom = function (inst, axle, runner) {
    var h = DR.WELL_HT[inst.carId], i = axle === 'front' ? 0 : 1;
    if (!h || h[i] >= 99) return 99;
    var add = 0;
    if (axle === 'rear') {
      var tb = DR.partApplies('tubs', inst) ? DR.getOption('tubs', inst) : {};
      if (tb.tubW >= 99) return 99;
      add += tb.tubW ? 2 : tb.wellR ? 0.5 : 0;
    } else {
      var fw = DR.partApplies('fwells', inst) ? DR.getOption('fwells', inst).wellF || 0 : 0;
      if (fw >= 99) return 99;
      add += fw ? 1.5 : 0;
    }
    var ride = DR.rideIn(inst, axle);
    add += ride > 0 ? Math.min(DR.RAISE_MAX, 2 * ride) : DR.LOWER_K * ride;
    return Math.round((h[i] + add + (runner ? 1.5 : 0)) * 10) / 10;
  };
  // a tire that's too tall for an axle as built: what fixes it ('' if it fits;
  // the factory tires always fit)
  DR.heightIssue = function (inst, axle, t) {
    if (t.factory) return null;
    var room = DR.tireRoom(inst, axle, t.kind === 'Front Runner'), od = DR.tireOD(t);
    if (od <= room + 0.05) return null;
    var AX = axle === 'front' ? 'Front' : 'Rear', fixes = [], cat = null;
    var sp = DR.getOption('springs', inst), ride = DR.rideIn(inst, axle) * 25.4, need = (od - room) / 2 * 25.4;
    var up = Math.ceil((ride + need) / 5) * 5, raiseTop = DR.RAISE_MAX / 2 * 25.4 + 0.01;
    if (sp.adjS) {
      if (up <= Math.min(sp.ride[1] * 1000, raiseTop)) fixes.push('raise the ' + axle + ' to ' + (up === 0 ? 'stock height' : (up > 0 ? '+' : '') + up + ' mm') + ' (Tune: ' + AX + ' Ride Height)');
    } else if (up <= raiseTop) fixes.push((sp.low ? 'the lowering springs take ' + Math.round(sp.low * DR.LOWER_K / 0.0254 * 10) / 10 + ' in of it: ' : '') + 'coilovers (Suspension: Springs) let you raise the car');
    if (axle === 'rear' && DR.partApplies('tubs', inst) && !(DR.getOption('tubs', inst).tubW >= 99)) {
      var fwdR = DR.driveOf(inst) === 'FWD';
      if (!fwdR || !DR.getOption('tubs', inst).wellR) { fixes.push((fwdR ? 'rolled fenders' : 'tubs') + ' (Suspension: Rear Wheel Wells)'); cat = 'tubs'; }
    }
    if (axle === 'front' && DR.partApplies('fwells', inst) && !(DR.getOption('fwells', inst).wellF > 0)) { fixes.push('fender work (Suspension: Front Wheel Wells)'); cat = 'fwells'; }
    fixes.push('shorter tires');
    return { cat: cat, text: AX + ' tires too tall for the wheel wells (' + od + ' in, room for ' + room + ' as the car sits): ' + fixes.slice(0, -1).join(', ') + (fixes.length > 1 ? ' or ' : '') + fixes[fixes.length - 1] };
  };
  // the tire on a slot -> its data (a factory tire: the car's own, at its
  // real size)
  DR.tireSpec = function (inst, cat, id) {
    var car = DR.CARS[inst.carId], isDrive = cat === 'rtires';
    id = id || (inst.parts && inst.parts[cat]) || (isDrive ? car.tire : 'stock');
    var fac = isDrive ? id === car.tire && !(inst.parts && inst.parts.rtires && inst.parts.rtires !== car.tire) : id === 'stock';
    if (fac || LEGACY_FT[id]) {
      var f = facOf(inst, DR.axleOf(inst, cat));
      return Object.assign({}, DR.TIRES[car.tire], { id: id, factory: true, rim: f.d, sec: f.sec, size: f.size, wmin: f.w - 1.5, wmax: f.w + 1.5, legacy: !!LEGACY_FT[id] });
    }
    return Object.assign({ id: id }, DR.TIRES[id]);
  };
  // does a tire go on a wheel?
  DR.tireFits = function (t, wh) {
    if (t.factory) return wh.factory || (wh.d === t.rim && wh.w >= t.wmin && wh.w <= t.wmax);
    return wh.d === t.rim && wh.w >= t.wmin - 0.01 && wh.w <= t.wmax + 0.01;
  };
  var KG = 0.4536;
  DR.wheelsTires = function (inst, drive) {
    var car = DR.CARS[inst.carId];
    if (!DR.CAR_WT[inst.carId]) return null;
    var p = inst.parts || {};
    var legacy = !!(LEGACY_W[p.wheels] || LEGACY_FT[p.ftires]);
    var axD = DR.axleOf(inst, 'wheels', drive), axO = axD === 'front' ? 'rear' : 'front';
    var wD = DR.wheelSpec(inst, 'wheels'), wO = DR.wheelSpec(inst, 'fwheels');
    var tD = DR.tireSpec(inst, 'rtires'), tO = DR.tireSpec(inst, 'ftires');
    var facD = facOf(inst, axD), facO = facOf(inst, axO), base = DR.TIRES[car.tire];
    var lbD = DR.wheelLb('street', facD.d, facD.w), lbO = DR.wheelLb('street', facO.d, facO.w);
    var wmD = 2 * (wD.lb - lbD) * KG, wmO = 2 * (wO.lb - lbO) * KG;
    // the drive tire's sidewall (in) and how far its wheel stretches it
    var od = tD.r / 0.0127, side = (od - tD.rim) / 2;
    var stretch = tD.factory ? 0.5 : Math.max(0, Math.min(1, (wD.w - tD.wmin) / Math.max(0.5, tD.wmax - tD.wmin)));
    var issues = [];
    [[axD, 'wheels', 'rtires', wD, tD], [axO, 'fwheels', 'ftires', wO, tO]].forEach(function (a) {
      var ax = a[0], wh = a[3], t = a[4], AX = ax === 'front' ? 'Front' : 'Rear';
      if (wh.d < DR.minWheel(inst, ax)) issues.push({ cat: a[1], text: AX + ' wheels (' + wh.d + ' in) don\'t clear the brakes: ' + DR.minWheel(inst, ax) + ' in or bigger' + (DR.partId('brakes', inst) !== 'br1' && DR.CAR_WT[inst.carId][6][ax === 'front' ? 0 : 1] < wh.d + 1 ? ', or drag brakes' : '') });
      if (!DR.tireFits(t, wh)) issues.push({ cat: a[2], text: AX + ' tires don\'t fit the ' + AX.toLowerCase() + ' wheels (' + (t.factory ? t.size : t.name) + ' on ' + wh.d + 'x' + wh.w + ')' + (!t.factory && DR.brakeBlock(inst, ax, t.rim) ? ', and ' + DR.brakeText(inst, ax, t.rim) : '') });
      var fender = ax === 'front' && DR.partApplies('fwells', inst), tubOK = DR.partApplies('tubs', inst);
      if (t.sec > DR.wellLimit(inst, ax) + 0.01) issues.push({ cat: ax === 'rear' && tubOK ? 'tubs' : fender ? 'fwells' : a[2], text: AX + ' tires too wide for the wheel wells (' + t.sec + ' in, room for ' + DR.wellLimit(inst, ax) + ')' + (ax === 'rear' && tubOK ? (DR.driveOf(inst) === 'FWD' ? ': fender work fixes it (Suspension: Rear Wheel Wells)' : ': fender work or tubs fix it (Suspension: Rear Wheel Wells)') : fender ? ': fender work fixes it (Suspension: Front Wheel Wells)' : '') });
      // (and too tall: the wells, the fender work or tubs, the ride height)
      var hi = DR.heightIssue(inst, ax, t);
      if (hi) issues.push({ cat: hi.cat || a[2], text: hi.text });
      if (a[1] === 'wheels' && t.kind === 'Front Runner') issues.push({ cat: 'rtires', text: 'Front runners can\'t drive the car' });
    });
    return {
      legacy: legacy, axD: axD, axO: axO, wD: wD, wO: wO, tD: tD, tO: tO,
      wmD: wmD, massD: (tD.m - base.m) + wmD, massO: (tO.m - base.m) + wmO,
      roll: tO.roll || 1, side: side, sideRel: Math.max(-0.6, Math.min(0.8, (side - 5.5) / 2.5)), stretch: stretch, issues: issues
    };
  };
  function tireOptions(cat, inst) {
    var car = DR.CARS[inst.carId], drive = cat === 'rtires', list = [], cur = DR.partId(cat, inst);
    var f = DR.CAR_WT[inst.carId] ? facOf(inst, DR.axleOf(inst, cat)) : null;
    list.push(drive ? { id: car.tire, name: 'Factory Tires' + (f ? ' ' + f.size : ''), price: 0, desc: tireDesc(car.tire, f), factory: true }
      : { id: 'stock', name: 'Factory Tires' + (f ? ' ' + f.size : ''), price: 0, fm: 0, roll: 1, factory: true, desc: 'The car\'s own tires on its factory wheels.' });
    if (!drive && LEGACY_FT[cur]) C.ftires.options.forEach(function (o) { if (o.id === cur) list.push(o); });
    DR.TIRE_SHOP.forEach(function (t) {
      var x = DR.TIRES[t];
      if (drive && (t === car.tire || x.kind === 'Front Runner')) return;
      list.push({ id: t, name: x.name, price: x.price, lvl: x.lvl, group: x.kind, rim: x.rim, desc: tireDesc(t), fm: 0, roll: x.roll || 1 });
    });
    return list;
  }
  function wheelOptions(cat, inst) {
    var list = [], cur = DR.partId(cat, inst), drive = cat === 'wheels';
    if (!DR.CAR_WT[inst.carId]) return C.wheels.options.slice();
    var ax = DR.axleOf(inst, cat), f = facOf(inst, ax), min = DR.minWheel(inst, ax);
    list.push({ id: 'stock', name: 'Factory Wheels ' + f.d + 'x' + f.w, price: 0, wm: 0, bead: false, factory: true, desc: 'The wheels the car came with.' });
    if (LEGACY_W[cur]) C.wheels.options.forEach(function (o) { if (o.id === cur) list.push(o); });
    Object.keys(DR.WHEEL_STYLES).forEach(function (k) {
      var st = DR.WHEEL_STYLES[k];
      st.sizes.forEach(function (sz) {
        var id = k + sz[0] + 'x' + sz[1];
        if (id !== cur && (sz[0] < min || (drive && sz[1] < 6))) return;
        list.push({ id: id, name: st.name + ' ' + sz[0] + 'x' + sz[1], price: DR.wheelPrice(k, sz[0]), lvl: st.lvl, group: st.name, style: k, d: sz[0], w: sz[1], bead: !!st.bead, wm: 0,
          desc: st.desc + ' ' + DR.wheelLb(k, sz[0], sz[1]) + ' lb each.' + (sz[1] < 6 ? ' A skinny front-runner size.' : '') });
      });
    });
    return list;
  }

  // (Dec 8, engine audit) a pre-1972 engine's advertised (gross) rating,
  // shown beside its real crank power where you buy it
  DR.advLabel = function (e) { return e && e.adv ? ' (advertised ' + e.adv + ')' : ''; };

  function listOptions(cat, inst) {
    var car = DR.CARS[inst.carId], i, list = [];
    if (cat === 'engine') {
      var ids = Object.keys(DR.ENGINES).sort(function (a, b) { return DR.ENGINES[a].hp - DR.ENGINES[b].hp; });
      for (i = 0; i < ids.length; i++) {
        var e = DR.ENGINES[ids[i]];
        // (Dec 8) a retired stand-in engine (the generic 2.0 turbo) stays only on the cars that have it
        if (e.retired && ids[i] !== car.engine && ids[i] !== inst.engine) continue;
        var fit = DR.swapFit(inst, ids[i]);
        list.push({ id: ids[i], name: e.name, price: ids[i] === car.engine ? 0 : e.price, lvl: ids[i] === car.engine ? 0 : e.lvl, install: fit.install, fit: fit,
          desc: e.hp + ' hp at ' + e.pk + ' rpm' + DR.advLabel(e) + '. ' + DR.engineLayout(e) + '. Weighs ' + e.w + ' kg (' + Math.round(e.w * 2.2046) + ' lb) dressed.' +
            (fit.block ? ' ' + fit.block + '.' : fit.install ? ' Install in this car: $' + fit.install.toLocaleString('en-US') + '.' : '') });
      }
      return list;
    }
    if (cat === 'trans') {
      var fac = DR.stockPart('trans', inst);
      list.push({ id: fac, name: DR.TRANS[fac].name + (fac === DR.facTrans(inst) ? ' (Factory)' : ' (with the conversion)'), price: 0, desc: transDesc(fac) });
      var dslE = !!DR.ENGINES[inst.engine || car.engine].diesel;
      if (inst.ai) {
        // (rivals' builds: the older boxes, as they always were)
        var DSL_RACE = { a3_400: 1, a3_pm: 1, pg_pm: 1, lenco5: 1 };
        DR.TRANS_SHOP.forEach(function (t) { if (t !== fac && DR.transFits(inst, t) && (dslE ? DR.TRANS[t].dsl || DSL_RACE[t] : !DR.TRANS[t].dsl)) list.push({ id: t, name: DR.TRANS[t].name, price: DR.TRANS[t].price, desc: transDesc(t) }); });
        return list;
      }
      // (owner, Dec 7) every real box once: the ones this car can take, by
      // family. The shop shows a family's stock box; its stages are built on
      // the box in the car (the Build row in its window). A stage of the
      // car's own box costs just the build.
      var cur = DR.partId('trans', inst), curFam = (DR.TRANS[cur] || {}).fam, facFam = DR.TRANS[fac].fam, seen = {};
      seen[fac] = 1;
      Object.keys(DR.TFAM).forEach(function (fid) {
        var f = DR.TFAM[fid], o = DR.transOffer(inst, fid);
        if (!o.ok) return;
        var ids = [fid].concat((f.st || []).map(function (x, i) { return fid + '_s' + (i + 1); }))
          .concat(Object.keys(DR.TGRADE).filter(function (g) { return DR.TGRADE[g][0] === fid; }));
        ids.forEach(function (id) {
          if (seen[id]) return; seen[id] = 1;
          var T = DR.TRANS[id], st = T.stage || 0, own = fid === facFam, min = o.minStage || 0;
          if (st < min) return;
          var show = id === cur || (fid !== curFam && !own && (id === fid || st === min && min > 0));
          var ad = own ? 0 : o.adapter || 0;
          list.push({ id: id, name: T.name, price: own ? DR.transStep(curFam === fid ? cur : fac, id) : T.price, lvl: own ? T.lvl : Math.max(T.lvl, f.lv), install: ad, group: o.group, build: own && st > 0, hide: !show,
            desc: transDesc(id) + (ad ? ' Needs ' + DR.TRANS_ADAPTER + ': $' + ad.toLocaleString('en-US') + ', fitted.' : '') });
        });
      });
      // a box no longer sold, still on the car (an older save's)
      if (!seen[cur]) list.push({ id: cur, name: DR.TRANS[cur].name, price: DR.TRANS[cur].price, desc: transDesc(cur) });
      return list;
    }
    if (cat === 'rtires' || cat === 'ftires') return tireOptions(cat, inst);
    if (cat === 'wheels' || cat === 'fwheels') return wheelOptions(cat, inst);
    if (cat === 'fi') {
      var st = DR.stockPart('fi', inst);
      list.push({ id: st, name: st === 'none' ? 'None (Naturally Aspirated)' : DR.FI[st].name + ' (Factory)', price: 0, desc: st === 'none' ? '' : 'Max ' + DR.FI[st].maxBoost + ' psi, feeds ~' + DR.FI[st].flow + ' hp.' });
      var fEng = inst.engine || car.engine, fCur = DR.partId('fi', inst), fCb = DR.carbOf ? DR.carbOf(inst) : null, onCarb = !!fCb && fCb.efi !== 'mpfi';
      if (st !== 'none' && DR.FI[st].type === 'turbo') { var tbf = DR.turboSpec(st, DR.ENGINES[fEng]); if (tbf && tbf.name) list[0].name = tbf.name + ' (Factory)'; }
      // (Dec 9) a factory turbo upgrade for this engine (OEM+), first
      Object.keys(DR.FI).forEach(function (f) {
        var u = DR.FI[f];
        if (!u.swap || !u.only || u.only.indexOf(fEng) < 0 || st !== (DR.ENGINES[fEng].fi || {}).part) return;
        list.push({ id: f, name: u.name, price: u.cost, oem: true, tune: 'hard', from: u.from, group: 'Factory upgrades', desc: u.desc + ' A factory part, from ' + u.from + '.' });
      });
      DR.FI_SHOP.forEach(function (f) {
        var u = DR.FI[f], dE = !!DR.ENGINES[fEng].diesel;
        // only the turbos that suit this engine, built (the one fitted always
        // shows; the spec sheet says when it's too big for it as it is);
        // a diesel gets diesel turbos, no blowers; blowers sized to the engine
        if (f !== fCur && (u.type !== 'turbo' ? dE || (DR.blowerFits && !DR.blowerFits(f, fEng)) : (!!u.diesel !== dE || (DR.turboFitsBuilt && !DR.turboFitsBuilt(f, fEng))))) return;
        list.push({ id: f, name: u.name, price: u.price, lvl: u.lvl, tune: 'hard', group: u.type !== 'turbo' ? 'Superchargers' : u.compound ? 'Compound turbos' : u.twin ? 'Twin turbos' : 'Single turbos',
          desc: u.desc + ' Max ' + u.maxBoost + ' psi, feeds ~' + u.flow + ' hp. ' + (onCarb ? 'On a carb it makes boost only with ' + DR.carbNeeds(u.type) + '.' : 'Needs an ECU tune: the stock one can only run ~5 psi. Plan on injectors and a pump too.') });
      });
      return list;
    }
    if (cat === 'diff') {
      return C.diff.options.map(function (o) { return Object.assign({}, o, { price: o.id === car.diff ? 0 : o.price, name: o.name + (o.id === car.diff ? ' (Factory)' : '') }); });
    }
    if (cat === 'gears') {
      var trA = DR.converted(inst) || DR.CARS[inst.carId].mount !== 'T';
      return C.gears.options.map(function (o) {
        var x = Object.assign({}, o);
        if (o.qc) { if (!trA) { x.name = 'Race Transaxle Final Drive'; x.desc = 'A race final drive with quick-swap gears: the ratio is set in Tuning (2.20 to 6.50). A little heavier and a hair less efficient.'; } return x; }
        var r = Math.round(car.fd * o.fdk * 100) / 100;
        x.name = (o.id === 'stock' ? 'Factory Gears' : o.name) + ' (' + r.toFixed(2) + ')';
        return x;
      });
    }
    if (cat === 'layout') {
      var tvCar = car.mount === 'T' && car.drive === 'FWD', donor = DR.AWD_DONOR[inst.carId];
      return C.layout.options.filter(function (o) { return o.id === 'stock' || (o.layout !== car.drive && (!o.tv || tvCar)); })
        .map(function (o) {
          if (o.id === 'stock') return Object.assign({}, o, { name: 'Factory ' + car.drive });
          if (o.tv) return Object.assign({}, o, donor ? { desc: o.desc + ' Parts from the ' + donor + '.' } : { price: 14000, desc: o.desc + ' There was never an AWD version of this car, so the rear diff mounts, propshaft and subframe are fabricated.' });
          if (o.id === 'awd' && tvCar) return Object.assign({}, o, { name: 'Lengthways AWD Conversion' });
          return o;
        });
    }
    if (cat === 'carb') {
      var ce = DR.ENGINES[inst.engine || car.engine], fc = ce.carb || {}, ceId = inst.engine || car.engine;
      // only what fits this engine and its power adder (the one fitted always shows)
      var fiT = DR.FI[DR.partId('fi', inst)].type, curC = DR.partId('carb', inst);
      return C.carb.options.filter(function (o) {
        if (o.id === 'stock' || o.id === curC) return true;
        if (!!o.small !== !!fc.small || (o.only && o.only.indexOf(ceId) < 0)) return false;
        if (o.id === 'cbt') return fiT === 'turbo' || fiT === 'cent';
        if (o.id === 'cblow') return fiT === 'roots' || fiT === 'screw';
        return true;
      }).map(function (o) {
        if (o.id === 'stock') return Object.assign({}, o, fc, { id: 'stock', name: (fc.name || 'Factory Carburetor') + ' (Factory)', price: 0, lvl: 0, factory: true,
          desc: 'What it came with: about ' + Math.round((fc.cfm || 0) * DR.CARB_HP) + ' hp of airflow.' });
        var x = Object.assign({}, o, { lvl: lvlOf(o) });
        if (o.cfm && !o.efi) x.desc += ' Flows about ' + Math.round(o.cfm * DR.CARB_HP) + ' hp.';
        if (o.from) x.desc += ' A factory part, from ' + o.from + '.';
        return x;
      });
    }
    var c = C[cat], mul = c.engineScaled ? DR.enginePriceMul(inst.engine || car.engine) : 1;
    var eng = DR.ENGINES[inst.engine || car.engine], rot = eng.rotary && ROTARY[cat];
    var engId = inst.engine || car.engine;
    var cbE = !inst.ai && eng.carb, mpiOn = DR.hasMpi(inst), curId = DR.partId(cat, inst), fedCarb = cbE && DR.carbFed(inst);
    return c.options.map(function (o, i) {
      if (o.only && o.only.indexOf(engId) < 0) return null;   // made for one engine
      if (o.ts && o.id !== curId && !DR.twinScrollFits(eng)) return null;
      // diesel parts only on a diesel, and a diesel shows its own (gas
      // injectors, pumps, ECUs, clutches and converters don't fit it)
      if (DSL_CATS[cat] && o.id !== 'stock' && o.id !== curId && !!o.dsl !== !!eng.diesel) return null;
      // carbureted engines: the multiport manifold; after it, no factory
      // injectors / throttle body / ECU to keep (the cheapest is the base);
      // carb pumps for a carb, EFI pumps for injection
      if (mpiOn && o.id === 'stock' && (cat === 'injectors' || cat === 'throttle' || cat === 'ecu')) return null;
      if (o.aiOnly && o.id !== curId) return null;
      if (o.id !== curId) {
        if (o.mpi && !cbE) return null;
        if (o.mpiOnly && !mpiOn) return null;
        if (mpiOn && o.id === 'stock' && (cat === 'injectors' || cat === 'throttle' || cat === 'ecu')) return null;
        if (mpiOn && cat === 'ecu' && (o.id === 'ecu0' || o.id === 'ecu1')) return null;
        if (cat === 'fuelpump' && (fedCarb ? o.efiPump : o.carbPump)) return null;
      }
      if (rot) { var r = rot.options[i]; o = Object.assign({}, o, { name: r[0], desc: r[1] }, r[2] || {}); }
      // (Dec 9) an OEM+ part costs what it costs, whatever the engine; its gain can be per engine
      var x = Object.assign({}, o, { price: o.oem ? o.price : Math.round(o.price * mul / 50) * 50, lvl: lvlOf(o) });
      if (o.fpwBy && o.fpwBy[engId]) x.fpw = o.fpwBy[engId];
      if (o.from) x.desc = (x.desc ? x.desc + ' ' : '') + 'A factory part, from ' + o.from + '.';
      if (o.hold) x.desc = (o.desc ? o.desc + ' ' : '') + 'About ' + Math.round(eng.safe * o.hold / 10) * 10 + ' hp on this engine.';
      if (cat === 'fuelpump' && o.id === 'stock' && cbE) { x.name = 'Stock Mechanical Pump'; x.desc = 'The engine-driven pump it came with.'; }
      if (o.tune === 'hard' || (o.tune === true && cat !== 'ecu')) x.desc = (x.desc ? x.desc + ' ' : '') + 'Needs an ECU tune (flash or standalone).';
      if (o.tune === 'soft') x.desc = (x.desc ? x.desc + ' ' : '') + 'Runs on the stock tune, but only makes about half its gain without one.';
      return x;
    }).filter(Boolean).sort(function (a, b) { return (a.price ? 1 : 0) - (b.price ? 1 : 0) || (b.only ? 1 : 0) - (a.only ? 1 : 0); });
  }

  // (Dec 9) the stage a factory OEM+ cam sounds like (its `snd`), for the engine voice
  DR.camSound = function (id) { var o = C.cams.options.filter(function (x) { return x.id === id; })[0]; return (o && o.snd) || 0; };

  // Whether a category applies to this car right now (e.g. clutch vs converter).
  // ---------------------------------------------------------------- engine kinds
  // A rotary has no pistons, rods, crank, cams or valves: it breathes through
  // ports in its housings, and its rotors, apex seals, eccentric shaft and
  // housings take the place of the bottom end. A diesel has no spark, no
  // throttle body and does not run gasoline or alcohol.
  DR.engineKind = function (inst) { var e = DR.ENGINES[inst.engine || DR.CARS[inst.carId].engine]; return e.rotary ? 'rotary' : e.diesel ? 'diesel' : 'piston'; };
  var NOT_FOR = { rotary: { rods: 1, cams: 1, valvetrain: 1 }, diesel: { ignition: 1, throttle: 1, fueltype: 1, bov: 1, wastegate: 1, launch: 1, wmi: 1 } };   // (water-meth on a diesel: later)
  var DSL_CATS = { injectors: 1, fuelpump: 1, ecu: 1, clutch: 1, converter: 1 };
  // rotary versions of the bottom-end and head categories: same jobs (hold,
  // be, bw), rotary parts. Porting carries the breathing heads and cams give
  // a piston engine (0.30 + 0.33).
  var ROTARY = {
    heads: { name: 'Porting', options: [
      ['Factory Ports', 'Stock port timing.'],
      ['Street Port', 'Enlarged side ports: more air up top, a little lumpier idle.', { bw: 0.2, low: 0.05 }],
      ['Bridge Port', 'A second port bridged over each side port. Big top end, rough idle.', { bw: 0.42, low: 0.15 }],
      ['Peripheral Port', 'Race ports through the rotor housings: all top end.', { bw: 0.63, low: 0.3 }]] },
    pistons: { name: 'Rotors & Apex Seals', options: [
      ['Factory Rotors, 2mm Seals', 'The thin factory apex seals are the first thing to let go.'],
      ['Low-Comp Rotors + 3mm Seals', 'Holds 2x stock power. Lower compression: -2% power, +3 psi before detonation.'],
      ['High-Comp Rotors + 3mm Seals', 'Holds 1.7x stock power. Higher compression: +4% power, 3 psi less before detonation.'],
      ['Ceramic Apex Seals', 'Holds 3.4x stock power.'],
      ['Billet Rotors + Race Seals', 'Holds 6x stock power.']] },
    crank: { name: 'Eccentric Shaft', options: [
      ['Factory E-Shaft', 'Good for 1.5x stock power.'], ['Lightened E-Shaft', 'Holds 2.8x stock power.'],
      ['Billet E-Shaft', 'Holds 4.5x stock power.'], ['Pro Billet E-Shaft', 'Holds 6.5x stock power and revs quicker.']] },
    block: { name: 'Housings & Irons', options: [
      ['Factory Housings', 'The irons flex and the housings walk around 1.8x stock power.'], ['Studded Irons + Dowels', 'Holds 2.5x stock power.'],
      ['Studded Billet Plates', 'Holds 4x stock power.'], ['Billet Housings & Irons', 'Holds 7x stock power.']] }
  };
  // false for parts this kind of engine simply does not have (hidden, not
  // just 'does not fit')
  DR.partExists = function (cat, inst) { var nf = NOT_FOR[DR.engineKind(inst)]; return !(nf && nf[cat]); };
  // icon for a category on this car (a rotary's 'pistons' are rotors)
  DR.iconCat = function (cat, inst) { return cat === 'pistons' && inst && DR.engineKind(inst) === 'rotary' ? 'rotor' : cat; };
  // the engine's induction: its factory carb (null for a fuel-injected
  // engine) and what's on it now ({ carb: the option, efi: '' | 'tbi' |
  // 'mpfi' | 'mech' })
  DR.CARB_HP = 0.82;
  DR.hasMpi = function (inst) { return !inst.ai && !!inst.parts && inst.parts.intake === 'mpi' && !!DR.ENGINES[inst.engine || DR.CARS[inst.carId].engine].carb; };
  // fed like a carb (a carb or mechanical injection), or by EFI pressure
  DR.carbFed = function (inst) { var cb = DR.carbOf(inst); return !!cb && cb.efi !== 'tbi' && cb.efi !== 'mpfi'; };
  // what a multiport conversion still needs before the engine runs
  DR.mpiMissing = function (inst) {
    var cb = DR.carbOf(inst); if (!cb || !cb.efi || cb.efi === 'mech') return [];
    var miss = [];
    if (cb.efi === 'mpfi') {
      if (DR.partId('injectors', inst) === 'stock') miss.push('fuel injectors');
      if (DR.partId('throttle', inst) === 'stock') miss.push('a throttle body');
      if (!DR.getOption('ecu', inst).tune || DR.partId('ecu', inst) === 'ecu1') miss.push('a standalone ECU');
    }
    var pid = DR.partId('fuelpump', inst);
    if (!DR.getOption('fuelpump', inst).efiPump && pid !== 'fp4' && pid !== 'fp5') miss.push('an EFI fuel pump');
    return miss;
  };
  DR.noRunText = function (S) { if (!S.noRun && S.noRunFit) return 'It can\'t race like this: ' + S.noRunFit + '.'; var m = S.noRun || []; return 'It won\'t run yet: the fuel injection needs ' + (m.length > 1 ? m.slice(0, -1).join(', ') + ' and ' + m[m.length - 1] : m[0]) + '.'; };
  DR.carbOf = function (inst) {
    var e = DR.ENGINES[inst.engine || DR.CARS[inst.carId].engine];
    if (!e.carb) return null;
    if (DR.hasMpi(inst)) { var mo = e.carb.small ? MPI_SMALL : MPI_V8; return { factory: e.carb, opt: mo, efi: 'mpfi' }; }
    var o = DR.getOption('carb', inst);
    return { factory: e.carb, opt: o, efi: o.efi || '' };
  };
  DR.RACE_CAR_NO = ['weight', 'chassis', 'battery', 'tubs', 'fwells', 'hitch'];
  DR.partApplies = function (cat, inst) {
    var nf = NOT_FOR[DR.engineKind(inst)];
    if (nf && nf[cat]) return false;
    // (rival builds come set up as if fuel-injected)
    if (cat === 'carb') return !inst.ai && !!DR.ENGINES[inst.engine || DR.CARS[inst.carId].engine].carb && !DR.hasMpi(inst);
    // a carbureted engine has no injectors, throttle body or ECU until it's
    // converted to port injection (a multiport manifold)
    if ((cat === 'injectors' || cat === 'ecu' || cat === 'throttle') && !inst.ai && DR.ENGINES[inst.engine || DR.CARS[inst.carId].engine].carb && !DR.hasMpi(inst)) return false;
    // a rev limiter box: a carbureted engine's (a fuel-injected one has its
    // ECU's), not after a throttle-body or port EFI conversion
    if (cat === 'revlim') { var cbR = !inst.ai && DR.carbOf ? DR.carbOf(inst) : null; return !!cbR && !cbR.efi; }
    // the draw-through kit: a carb (not EFI) that can't take boost, with a turbo or centrifugal blower on
    if (cat === 'drawthru') {
      var cbD = !inst.ai && DR.carbOf ? DR.carbOf(inst) : null, fiD = DR.FI[DR.partId('fi', inst)] || {};
      return !!cbD && !cbD.efi && !(cbD.opt && cbD.opt.blow) && (fiD.type === 'turbo' || fiD.type === 'cent');
    }
    // a Pro Mod or a dragster is a tube-chassis race car already (players;
    // rival builds list theirs)
    if (!inst.ai && DR.RACE_CAR_NO.indexOf(cat) >= 0 && DR.CARS[inst.carId].shell === Infinity) return false;
    var c = C[cat];
    if (!c) return true;
    var tr = DR.TRANS[DR.partId('trans', inst)];
    if (c.needsClutch) return tr.type !== 'auto';
    if (c.needsConverter) return tr.type === 'auto' && !(cat === 'valvebody' && tr.tcm);
    if (c.needsFI) return DR.partId('fi', inst) !== 'none';
    if (c.needsTurbo) return DR.FI[DR.partId('fi', inst)].type === 'turbo';
    if (c.needsShifter) return tr.type === 'manual';
    if (c.needsNos) return DR.partId('nitrous', inst) !== 'stock';
    if (c.notTurbo) return !!inst.ai || DR.FI[DR.partId('fi', inst)].type !== 'turbo';
    // front-drive cars: front wells and ballast instead of rear tubs
    if (c.notFwd) return !!inst.ai || DR.driveOf(inst) !== 'FWD';
    if (c.fwdOnly) return DR.driveOf(inst) === 'FWD';
    if (c.fwdCar) return DR.CARS[inst.carId].drive === 'FWD' && DR.driveOf(inst) !== 'RWD';
    return true;
  };

  // what sets the shift speed: the shifter on a manual, the valve body on an
  // automatic (older builds kept the automatic's shift kit / manual valve
  // body under the shifter)
  var VB_OF = { ss1: 'vb1', ss2: 'vb2' };
  DR.shiftOpt = function (inst) {
    var tr = DR.TRANS[DR.partId('trans', inst)];
    if (tr.type === 'manual') return DR.getOption('shifter', inst);
    if (tr.type !== 'auto') return null;
    var p = inst.parts || {}, id = tr.tcm ? 'stock' : p.valvebody || VB_OF[p.shifter] || 'stock';
    return DR.getOption('valvebody', inst, id);
  };
  DR.VB_OF = VB_OF;
  var WT_NAME = { wheels: 'Wheels', fwheels: 'Wheels', rtires: 'Tires', ftires: 'Tires' };
  DR.catName = function (cat, inst) {
    if (inst && ROTARY[cat] && DR.engineKind(inst) === 'rotary') return ROTARY[cat].name;
    // a front-drive car's axles are its front halfshafts
    if (cat === 'rearend' && inst && inst.carId && DR.driveOf(inst) === 'FWD') return 'Axles (Halfshafts)';
    // wheels and tires go by the axle they're on (the drive axle isn't named)
    if (WT_NAME[cat] && inst && DR.CAR_WT && DR.CAR_WT[inst.carId]) return (DR.axleOf(inst, cat) === 'front' ? 'Front ' : 'Rear ') + WT_NAME[cat];
    return DR.CAT_NAMES[cat] || (C[cat] && C[cat].name) || cat;
  };

  DR.getOption = function (cat, inst, id) {
    id = id || DR.partId(cat, inst);
    var opts = DR.partOptions(cat, inst);
    for (var i = 0; i < opts.length; i++) if (opts[i].id === id) return opts[i];
    return opts[0];
  };

  function transDesc(t) {
    var x = DR.TRANS[t];
    if (x.fam) {
      var f = DR.TFAM[x.fam], w = DR.transWeak(t), kd = { manual: 'Manual', auto: 'Automatic', seq: 'Sequential', dct: 'Dual-clutch' }[x.type];
      if (x.fam === 'smg' || x.fam === 'isr') kd = 'Automated manual';
      return (x.stage ? 'Stage ' + x.stage + ': ' + x.adds + '. ' : '') + f.d + ' ' + kd + ', ' + x.ratios.length + ' gears, ' + Math.round(x.shift * 1000) + ' ms shifts. Holds ' +
        x.holds + ' lb-ft' + (x.est ? ' (estimated: no published figure)' : '') + (w ? '; the ' + w.name.toLowerCase() + ' go first' : '') + '.' +
        (x.adj ? ' Adjustable gear ratios.' : '') + (x.mount === 'T' ? ' A transaxle, for a sideways engine.' : '');
    }
    var kind = { manual: 'Manual', auto: 'Automatic', seq: 'Sequential', dct: 'Dual-clutch' }[x.type];
    return kind + ', ' + x.ratios.length + ' gears, ' + Math.round(x.shift * 1000) + ' ms shifts, holds ' + x.maxTq + ' Nm' +
      (x.adj ? '. Adjustable gear ratios.' : '.') + (x.mount === 'T' ? ' A transaxle, for a sideways engine.' : '') +
      (x.tcm ? ' Computer-shifted: it always shifts itself (no manual valve body exists for it); a transbrake works.' : '');
  }
  function tireDesc(t, fac) {
    var x = DR.TIRES[t];
    // (a car's factory tires: its own size, e.g. 185/60R14)
    if (fac) {
      var mm = /(\d+)\/(\d+)[A-Z]*R(\d+)/.exec(fac.size || ''), od = mm ? +mm[3] + 2 * mm[1] * mm[2] / 100 / 25.4 : x.r * 2 / 0.0254;
      x = Object.assign({}, x, { rim: fac.d, wmin: Math.max(4, fac.w - 1.5), wmax: fac.w + 1.5, r: od * 0.0254 / 2 });
    }
    if (x.kind === 'Front Runner') return 'A skinny front runner: light, rolls easy, ' + (x.r * 2 / 0.0254).toFixed(1) + '" tall, for a ' + x.rim + ' in wheel ' + x.wmin + '-' + x.wmax + ' in wide. Almost no cornering or braking grip; not a drive tire.';
    return x.kind + '. Launch grip ' + x.mu.toFixed(2) + ', cornering grip ' + x.lat.toFixed(2) + ', best at ' + x.optP + ' psi & ' + x.topt + '°C. ' + (x.r * 2 / 0.0254).toFixed(1) + '" tall' +
      (x.rim ? ', fits a ' + x.rim + ' in wheel ' + x.wmin + '-' + x.wmax + ' in wide' : '') + '.' +
      (x.kind === 'Drag Radial' ? ' Soft sidewalls: weak in corners.' : x.kind === 'Slick' ? ' A bias-ply drag slick: wrinkles and forgives a rough track, grows taller at speed; almost no cornering grip.' : x.kind === 'Radial Slick' ? ' A radial drag slick: stiff sidewalls that don\'t wrinkle, runs 15-17 psi, rolls easier and repeats pass after pass; best behind an automatic. Almost no cornering grip.' : x.kind === 'Track' ? ' A road-course tire: sticky in corners.' : x.kind === 'Race Slick' ? ' A road-race slick: the most cornering grip there is.' : '');
  }

  // Engine-related categories that get removed on an engine swap.
  // (is the draw-through kit on and working: it applies and it's fitted)
  DR.drawThruOn = function (inst) { return !inst.ai && DR.partApplies('drawthru', inst) && !!(DR.getOption('drawthru', inst) || {}).dt; };
  DR.ENGINE_BOUND = ['drawthru', 'airfilter', 'intake', 'throttle', 'restrictor', 'exhaust', 'headers', 'heads', 'cams', 'valvetrain',
    'pistons', 'rods', 'crank', 'block', 'oiling', 'fi', 'ic', 'wastegate', 'bov', 'tmanifold', 'headstud', 'pulleys',
    // made for the engine too: its injectors and coils, the ECU's calibration,
    // the turbo's downpipe and heat wrap, the flywheel bolted to its crank
    'injectors', 'ignition', 'revlim', 'ecu', 'downpipe', 'theat', 'flywheel', 'carb'];
  // Made for the car (its suspension pickup points, body, frame, driveline
  // length): they only go back on the same model.
  DR.CAR_BOUND = ['springs', 'shocks', 'sway', 'rearsusp', 'frontsusp', 'chassis', 'wheeliebar', 'aero', 'brakes', 'driveshaft', 'mounts', 'cooling', 'rearend', 'layout', 'fwells'];

  // ---------------------------------------------------------------- packages
  // Quick upgrade packages (like Need for Speed: Underground 2's Street / Pro
  // / Extreme kits): a matched set of parts per shop group, bought and fitted
  // in one go at a discount. An entry is [cat, id] or [cat, fn(inst) -> id]
  // so a package can suit the car (automatic vs manual, boosted vs NA).
  // a diesel's power packages: tune, injectors, pump and turbo
  DR.PACKAGES_DSL = { power: [
    [['ecu', 'dtune'], ['injectors', 'dinj25']],
    [['ecu', 'dtune'], ['injectors', 'dinj50'], ['fuelpump', 'dlift'], ['fi', 'd_vgt63']],
    // (race-tuned diesels: injectors the turbo can burn clean, or the
    // exhaust runs past 1,700 F)
    [['ecu', 'drace'], ['injectors', 'dinj50'], ['fuelpump', 'dcp3s'], ['fi', 'd_s366']],
    [['ecu', 'drace'], ['injectors', 'dinj100'], ['fuelpump', 'dcp3d'], ['fi', 'd_cmp']]] };
  DR.PKG_TIERS = [{ id: 'budget', name: 'Budget', lvl: 1 }, { id: 'street', name: 'Street', lvl: 2 }, { id: 'pro', name: 'Pro', lvl: 3 }, { id: 'extreme', name: 'Extreme', lvl: 4 }];
  DR.PKG_DISCOUNT = 0.1;
  function auto(inst) { return DR.TRANS[DR.partId('trans', inst)].type === 'auto'; }
  function boosted(inst) { return DR.partId('fi', inst) !== 'none'; }
  function aftermarketFI(inst) { var f = DR.FI[DR.partId('fi', inst)]; return !!f.price || f.type === 'none'; }
  // parts sized to the car rather than fixed: a turbo that suits the
  // engine, fuel that feeds the power, a gearbox / clutch / axles that hold
  // the torque
  // a turbo that feeds about k x the engine's stock power; only the
  // Extreme kit (replace) swaps out a factory turbo, and only for a bigger one
  function turboFor(k, replace) { return function (inst) {
    if (!aftermarketFI(inst) && !replace) return null;
    var want = DR.ENGINES[inst.engine].hp * k, cur = DR.FI[DR.partId('fi', inst)];
    var t = DR.FI_SHOP.filter(function (f) { return DR.FI[f].type === 'turbo' && !DR.FI[f].twin && !DR.FI[f].noPkg && (!DR.turboFits || DR.turboFits(f, inst.engine)); }).sort(function (a, b) { return DR.FI[a].flow - DR.FI[b].flow; });
    if (!t.length) return null;
    var pick = t[t.length - 1];
    for (var i = 0; i < t.length; i++) if (DR.FI[t[i]].flow >= want) { pick = t[i]; break; }
    if (DR.FI[pick].flow <= (cur.flow || 0)) return null;
    // A factory turbo is only swapped for one that really makes more power
    // where the engine lives (sized from the stock power of an engine that
    // already has boost, "k x" would pick a turbo that never spools): try
    // the bigger turbos smallest first, at the package's boost
    if (cur.type !== 'none' && !cur.price) {
      var base = bandPower(inst), best = null, bestP = base * 1.08;
      t.forEach(function (id) {
        if (DR.FI[id].flow <= cur.flow) return;
        var c = withParts(inst, { fi: id }); c.tune = Object.assign({}, c.tune); delete c.tune.boost;
        var S0 = DR.buildSpec(c); c.tune.boost = Math.max(S0.boostSet, Math.min(DR.PKG_BOOST[DR.PKG_BOOST.length - 1], DR.knockSafe(S0) - 1, S0.sparkPsi, S0.maxBoost));
        var pw = bandPower(c);
        if (pw > bestP) { bestP = pw; best = id; }
      });
      return best;
    }
    return pick;
  }; }
  // average power over the top half of the rev range (where a drag car lives)
  function bandPower(inst) {
    var S = DR.buildSpec(inst), d = DR.dyno(S), sum = 0, n = 0;
    d.pts.forEach(function (q) { if (q.rpm >= S.red * 0.5 && q.rpm <= S.red) { sum += q.hp; n++; } });
    return n ? sum / n : d.peakHp;
  }
  // a converter that flashes to a useful rpm for this engine: never past
  // about 60% of the redline (a diesel or a low-revving big block bogs on a
  // converter made for a high-revving engine)
  function converterFor(maxId) { return function (inst) {
    var S = DR.buildSpec(inst), red = S.red, opts = C.converter.options, pick = null;
    // a turbo wants it to flash to about where it makes boost
    var want = S.fiType === 'turbo' ? (S.spoolHi || 0) * 0.9 : 0;
    for (var i = 1; i < opts.length; i++) {
      if (opts[i].lockup || opts[i].adj) continue;
      if (opts[i].stall <= Math.max(red * 0.62, Math.min(want, red * 0.75))) pick = opts[i].id;
      if (opts[i].id === maxId || (want && opts[i].stall >= want && pick === opts[i].id)) break;
    }
    return pick;
  }; }
  function withParts(inst, p) { var c = JSON.parse(JSON.stringify(inst)); for (var k in p) c.parts[k] = p[k]; return c; }
  function fuelFor(cat, min) { return function (inst) {
    // power the engine would make with unlimited fuel, plus a margin
    var S = DR.buildSpec(withParts(inst, { injectors: 'inj6', fuelpump: 'fp5', ecu: DR.getOption('ecu', inst).tune ? DR.partId('ecu', inst) : 'ecu1' }));
    // nitrous that takes its fuel from this part counts too (dry: injectors
    // and pump; wet: the pump)
    var spray = S.nosHp && (S.nosFuel === 'inj' || (S.nosFuel === 'pump' && cat === 'fuelpump')) ? S.nosHp : 0;
    var need = (S.peakHp * 1.12 + spray) / (S.diesel ? 1 : DR.getOption('fueltype', inst).ff);
    // nothing to do if what's fitted already feeds it
    var now = DR.buildSpec(inst);
    if ((cat === 'injectors' ? now.fuelInj : now.fuelPump) >= need) return null;
    if (!DR.partApplies(cat, inst)) return null;
    var fed = DR.carbFed(inst), opts = C[cat].options.filter(function (o) { return o.id !== 'stock' && !(cat === 'fuelpump' && (fed ? o.efiPump : o.carbPump)); });
    for (var i = Math.max(0, min - 1); i < opts.length; i++) if (opts[i].fuel >= need) return opts[i].id;
    return opts[opts.length - 1].id;
  }; }
  // E85 only through something that can flow it (an alcohol carb or EFI)
  function e85For(inst) { var cb = DR.carbOf(inst); return !cb || cb.opt.alc || cb.efi === 'tbi' || cb.efi === 'mpfi' ? 'e85' : null; }
  // a carbureted engine's fuel package: a bigger carb, an alcohol carb for
  // the E85 tier, then port EFI; never a smaller carb than it has
  function carbFor(tier) { return function (inst) {
    var cb = DR.carbOf(inst); if (!cb) return null;
    if (cb.efi === 'mpfi') return null;   // already converted
    var list = cb.factory.small ? ['cs1', 'cs2', 'cs3', 'cs3'] : ['c750dp', 'c850dp', 'c1250a', 'c1250a'], id = list[tier];
    var o = DR.getOption('carb', inst, id);
    if (o.cfm && (cb.opt.cfm || 0) >= o.cfm && !cb.opt.efi) return tier === 2 && !cb.opt.alc ? 'c1250a' : null;
    return id;
  }; }
  // the gear set that runs the quickest quarter with the rest of the build
  // the fixed gear set that runs this car's quickest quarter right now
  // (factory gears included), for the shop's tag; cached per build
  var bestGearMemo = {};
  DR.bestGears = function (inst, ok) {
    if (inst.ai || DR.getOption('gears', inst).qc) return null;
    var key = JSON.stringify([inst.carId, inst.engine, inst.parts, inst.tune, ok ? C.gears.options.map(function (o) { return ok(o) ? 1 : 0; }) : 0]);
    if (bestGearMemo[key] !== undefined) return bestGearMemo[key];
    var best = null, bestEt = 1e9;
    C.gears.options.forEach(function (o) {
      if (o.qc || (ok && o.price && !ok(o))) return;
      var c = withParts(inst, { gears: o.id }); delete c.tune.fd;
      var et = DR.playerPass(DR.buildSpec(c), 60, true);
      if (et < bestEt - 0.005) { bestEt = et; best = o.id; }
    });
    return (bestGearMemo[key] = best);
  };
  function gearsFor(inst) {
    var cur = DR.partId('gears', inst);
    if (DR.getOption('gears', inst).qc) return null;
    var best = null, bestEt = 1e9;
    ['stock', 'rp1', 'rp2', 'rp3'].forEach(function (id) {
      var c = withParts(inst, { gears: id }); delete c.tune.fd;
      var et = DR.playerPass(DR.buildSpec(c), 60, true);
      if (et < bestEt - 0.01) { bestEt = et; best = id; }
    });
    return best && best !== cur && best !== 'stock' ? best : null;
  }
  function torqueNm(inst) { var S = DR.buildSpec(inst); return S.peakTq / 0.7376 + (S.nosW ? S.nosW / (4000 * Math.PI / 30) : 0); }
  // the battery: to the trunk over the drive wheels, but a front-drive car
  // keeps it up front (the race battery in the factory spot)
  function batFor(lvl) {
    return function (inst) { return DR.driveOf(inst) === 'FWD' ? (lvl >= 2 ? 'bt3' : null) : lvl >= 2 ? 'bt2' : 'bt1'; };
  }
  function transFor(inst) {
    var tr = DR.TRANS[DR.partId('trans', inst)], need = torqueNm(inst) * 1.08;
    if (tr.maxTq >= need) return null;
    // same kind of box if one holds it, else a manual steps up to a
    // sequential (still on a clutch); the strongest of its kind otherwise
    // (a dual-clutch only ever steps up to a sequential: a manual shifts slower)
    var fam = tr.type === 'auto' ? ['auto'] : tr.type === 'dct' ? ['dct', 'seq'] : [tr.type, 'manual', 'seq'];
    if (inst.ai || !tr.fam) {
      for (var f = 0; f < fam.length; f++) {
        var ok = DR.TRANS_SHOP.filter(function (t) { return DR.transFits(inst, t) && DR.TRANS[t].type === fam[f] && DR.TRANS[t].maxTq >= need; }).sort(function (a, b) { return DR.TRANS[a].price - DR.TRANS[b].price; });
        if (ok.length) return ok[0];
      }
      return DR.TRANS_SHOP.filter(function (t) { return DR.transFits(inst, t) && fam.indexOf(DR.TRANS[t].type) >= 0; }).sort(function (a, b) { return DR.TRANS[b].maxTq - DR.TRANS[a].maxTq; })[0];
    }
    // (owner, Dec 7) the cheapest box or stage that holds it: building up
    // the box in the car first, then another box (with its adapter)
    var cur = DR.partId('trans', inst), opts = DR.partOptions('trans', inst).filter(function (o) { var T = DR.TRANS[o.id]; return o.id !== cur && T && T.fam && (o.price || o.build) && DR.transFits(inst, o.id) && T.holds >= tr.holds; });
    var cost = function (o) { return (o.price || 0) + (o.install || 0); };
    for (var k = 0; k < fam.length; k++) {
      var hold = opts.filter(function (o) { return DR.TRANS[o.id].type === fam[k] && DR.TRANS[o.id].maxTq >= need; }).sort(function (a, b) { return cost(a) - cost(b); });
      if (hold.length) return hold[0].id;
    }
    var best = opts.filter(function (o) { return fam.indexOf(DR.TRANS[o.id].type) >= 0; }).sort(function (a, b) { return DR.TRANS[b.id].maxTq - DR.TRANS[a.id].maxTq; })[0];
    return best ? best.id : null;
  }

  function clutchFor(min) { return function (inst) {
    var need = torqueNm(inst) * 1.1, opts = C.clutch.options;
    for (var i = min; i < opts.length; i++) if (opts[i].cap >= need) return opts[i].id;
    return opts[opts.length - 1].id;
  }; }
  // front-drive cars get their own part in a slot (a FWD rear suspension,
  // a front traction bar)
  function fwdOr(f, r) { return function (inst) { return DR.driveOf(inst) === 'FWD' ? f : r; }; }
  function axleFor(min) { return function (inst) {
    var S = DR.buildSpec(inst), need = S.risk.hit * 1.05, opts = DR.partOptions('rearend', inst);
    for (var i = min; i < opts.length; i++) if (opts[i].axle >= need) return opts[i].id;
    return opts[opts.length - 1].id;
  }; }
  // the lightest chassis brace that keeps the body in one piece
  function chassisFor(inst) {
    var S = DR.buildSpec(inst), need = (S.peakHp + S.nosHp) / (S.shell / (DR.getOption('chassis', inst).shellK || 1)), opts = C.chassis.options;
    for (var i = 1; i < opts.length; i++) if (opts[i].shellK >= need) return opts[i].id;
    return opts[opts.length - 1].id;
  }
  DR.PACKAGES = {
    engine: [
      [['airfilter', 'af2'], ['intake', 'i1'], ['throttle', 'tb1'], ['headers', 'h1']],
      [['airfilter', 'af2'], ['intake', 'i1'], ['throttle', 'tb1'], ['headers', 'h1'], ['exhaust', 'e1']],
      [['airfilter', 'af2'], ['intake', 'i2'], ['throttle', 'tb2'], ['headers', 'h2'], ['exhaust', 'e2'], ['pulleys', 'pu1']],
      [['airfilter', 'af3'], ['intake', 'i3'], ['throttle', 'tb3'], ['headers', 'h3'], ['exhaust', 'e3'], ['pulleys', 'pu2']]],
    top: [
      [['cams', 'c1'], ['valvetrain', 'vt1']],
      [['heads', 'hd1'], ['cams', 'c1'], ['valvetrain', 'vt1']],
      [['heads', 'hd2'], ['cams', 'c2'], ['valvetrain', 'vt2']],
      [['heads', 'hd3'], ['cams', 'c3'], ['valvetrain', 'vt3']]],
    bottom: [
      [['rods', 'rb0'], ['oiling', 'o1']],
      [['pistons', function (i) { return boosted(i) ? 'p1' : 'p2'; }], ['rods', 'r1'], ['oiling', 'o1']],
      [['pistons', function (i) { return boosted(i) ? 'p1' : 'p2'; }], ['rods', 'r2'], ['crank', 'k1'], ['block', 'b1'], ['oiling', 'o1']],
      [['pistons', 'p3'], ['rods', 'r3'], ['crank', 'k2'], ['block', 'b2'], ['oiling', 'o2']]],
    fuel: [
      [['carb', carbFor(0)], ['ignition', 'ig1'], ['ecu', 'ecu1'], ['injectors', fuelFor('injectors', 1)], ['fuelpump', fuelFor('fuelpump', 1)]],
      [['carb', carbFor(1)], ['ignition', 'ig1'], ['ecu', 'ecu1'], ['injectors', fuelFor('injectors', 2)], ['fuelpump', fuelFor('fuelpump', 2)]],
      [['carb', carbFor(2)], ['fueltype', e85For], ['ignition', 'ig2'], ['ecu', 'ecu2'], ['injectors', fuelFor('injectors', 3)], ['fuelpump', fuelFor('fuelpump', 3)]],
      [['carb', carbFor(3)], ['fueltype', e85For], ['ignition', 'ig3'], ['ecu', 'ecu3'], ['injectors', fuelFor('injectors', 4)], ['fuelpump', fuelFor('fuelpump', 4)]]],
    power: [
      [['fi', turboFor(1.3)], ['ic', 'ic0'], ['wastegate', 'ws2'], ['bov', 'bov1']],
      [['fi', turboFor(1.5)], ['downpipe', 'dp1'], ['ic', 'ic1'], ['wastegate', 'wg1'], ['bov', 'bov1'], ['launch', 'l1']],
      [['fi', turboFor(2.5)], ['tmanifold', 'tm1'], ['downpipe', 'dp1'], ['theat', 'th1'], ['ic', 'ic2'], ['wastegate', 'wg2'], ['bov', 'bov1'], ['launch', 'l1']],
      [['fi', turboFor(4, true)], ['tmanifold', 'tm2'], ['downpipe', 'dp2'], ['theat', 'th2'], ['ic', 'ic3'], ['wastegate', 'wg2'], ['bov', 'bov2'], ['launch', 'l2']]],
    drive: [
      [['trans', transFor], ['clutch', clutchFor(1)], ['converter', converterFor('tcl')], ['shifter', 'ss1'], ['valvebody', 'vb1'], ['rearend', axleFor(1)]],
      [['trans', transFor], ['clutch', clutchFor(1)], ['converter', converterFor('tcl')], ['shifter', 'ss1'], ['valvebody', 'vb1'], ['flywheel', 'fw1'], ['diff', 'lsd'], ['driveshaft', 'ds1'], ['rearend', axleFor(1)]],
      [['trans', transFor], ['clutch', clutchFor(2)], ['converter', converterFor('tcm')], ['transbrake', 'tb1'], ['shifter', 'ss2'], ['valvebody', 'vb2'], ['flywheel', 'fw1'], ['diff', 'lsd'], ['driveshaft', 'ds1'], ['rearend', axleFor(1)], ['mounts', 'mm1'], ['gears', gearsFor]],
      [['trans', transFor], ['clutch', clutchFor(3)], ['converter', converterFor('tcp7')], ['transbrake', 'tb1'], ['shifter', 'ss2'], ['valvebody', 'vb2'], ['flywheel', 'fw2'], ['diff', 'spool'], ['driveshaft', 'ds2'], ['rearend', axleFor(2)], ['mounts', 'mm2'], ['gears', gearsFor],
        // (a front-driver stays front-drive: the RWD conversion is its own
        // choice in the shop, owner Nov 14)
        ]],
    susp: [
      [['springs', 'sp1'], ['rearsusp', fwdOr(null, 'rs0')], ['chassis', 'cg1']],
      [['springs', 'sp1'], ['shocks', 'sh1'], ['rearsusp', fwdOr('rf1', 'rs1')], ['chassis', 'cg1']],
      [['springs', 'sp2'], ['shocks', 'sh2'], ['rearsusp', fwdOr('rf2', 'rs2')], ['chassis', 'cg2'], ['frontsusp', fwdOr('ff1', 'fs1')]],
      [['springs', 'sp3'], ['shocks', 'sh3'], ['rearsusp', fwdOr('rf2', 'rs3')], ['chassis', 'cg3'], ['frontsusp', fwdOr('ff1', 'fs2')], ['wheeliebar', 'wb1']]],
    tires: [
      [['rtires', 'dr_245']],
      [['rtires', 'dr_275'], ['wheels', 'wh1']],
      [['rtires', 'dr_315'], ['wheels', 'wh2'], ['brakes', 'br1']],
      [['rtires', 'sl_31'], ['wheels', 'wh3'], ['brakes', 'br2'], ['ftires', 'ft1']]],
    body: [
      [['weight', 'w0'], ['battery', batFor(1)]],
      [['weight', 'w1'], ['battery', batFor(1)]],
      [['weight', 'w2'], ['battery', batFor(2)], ['safety', 'sf1']],
      [['weight', 'w3'], ['battery', batFor(2)], ['safety', 'sf2']]]
  };
  // boost a package leaves the car on, if it fits a turbo / blower
  DR.PKG_BOOST = [8, 10, 15, 20];
  // the full-car package fits the power adders first, so the bottom end
  // and fuel pick parts for a boosted engine
  DR.PKG_ORDER = ['power', 'engine', 'top', 'bottom', 'fuel', 'drive', 'susp', 'tires', 'body'];

  // where an option ranks in its category (higher = better), for 'never
  // downgrade' checks
  function rank(cat, inst, id) {
    if (cat === 'fi') { var f = DR.FI[id]; return f.type === 'none' ? 0 : f.flow; }
    if (cat === 'rtires') return DR.TIRES[id] ? DR.TIRES[id].mu : -1;   // (by launch grip)
    if (cat === 'diff') return ['open', 'lsd', 'spool'].indexOf(id);
    if (cat === 'trans') return DR.TRANS[id].maxTq;
    var opts = DR.partOptions(cat, inst);
    for (var i = 0; i < opts.length; i++) if (opts[i].id === id) return i;
    return -1;
  }
  // The parts a package would fit to this car: [{cat, id, opt}], plus the
  // car as it would be afterwards. Skips parts that do not fit and anything
  // already as good or better.
  DR.packagePlan = function (inst, groups, tier, anyLevel) {
    var copy = JSON.parse(JSON.stringify(inst)), steps = [];
    copy.parts = copy.parts || {}; copy.tune = copy.tune || {};
    // the boost it ran before, if the player never set one (a diesel's
    // default follows its turbo)
    var boost0 = inst.tune && inst.tune.boost != null ? null : DR.buildSpec(inst).boostSet;
    // A package fits the best parts you have unlocked up to its tier's pick
    // (so it can always be bought, and gets better as the career opens up)
    function unl(cat, opt) { return anyLevel || !DR.Game || !DR.Game.partUnlocked || DR.Game.partUnlocked(cat, opt.lvl, opt.id); }
    function pick(cat, id) {
      var want = DR.getOption(cat, copy, id);
      if (!want || want.id !== id) return null;
      if (unl(cat, want)) return id;
      var wr = rank(cat, copy, id), cr = rank(cat, copy, DR.partId(cat, copy)), best = null, br = -1;
      DR.partOptions(cat, copy).forEach(function (o) {
        var r = rank(cat, copy, o.id);
        if (o.price && unl(cat, o) && r <= wr && r > cr && r > br) { best = o.id; br = r; }
      });
      return best;
    }
    // capacity parts only go on if they hold more than what's fitted now
    // (a race car's factory fuel system, clutch or axles can out-rate the
    // early aftermarket ones)
    function weaker(cat, opt) {
      var cap = { injectors: 'fuel', fuelpump: 'fuel', clutch: 'cap', rearend: 'axle' }[cat];
      if (!cap || opt[cap] == null) return false;
      var S = DR.buildSpec(copy), now = cat === 'injectors' ? S.fuelInj : cat === 'fuelpump' ? S.fuelPump : cat === 'clutch' ? S.clCap : S.axleTq;
      return now != null && opt[cap] <= now;
    }
    function fit(cat, id) {
      var opt = DR.getOption(cat, copy, id);
      if (!opt || opt.id !== id || weaker(cat, opt)) return false;
      if (cat === 'fi') delete copy.tune.boost;
      if (id === DR.stockPart(cat, copy)) delete copy.parts[cat]; else copy.parts[cat] = id;
      steps.push({ cat: cat, id: id, opt: opt });
      if (cat !== 'ecu') ensureTune();
      return true;
    }
    // a part that needs a tune brings the tune with it (the cheapest ECU
    // flash unlocked), so the rest of the package is sized for a tuned car
    function ensureTune() {
      var S = DR.buildSpec(copy);
      if (S.tuned || !S.untuned.length) return;
      var t = DR.partOptions('ecu', copy).filter(function (o) { return o.tune && (unl('ecu', o) || anyLevel); }).sort(function (a, b) { return a.price - b.price; })[0];
      if (t) fit('ecu', t.id);
    }
    function risky(fuelLater) {
      var c = copy;
      // the fuel system is added after the power parts: judge as if fed
      if (fuelLater) { c = JSON.parse(JSON.stringify(copy)); c.parts.injectors = 'inj6'; c.parts.fuelpump = 'fp5'; if (!DR.getOption('ecu', c).tune) c.parts.ecu = 'ecu1'; }
      var r = DR.buildSpec(c).risk; return r.engine > 0 || r.trans > 0 || r.axle > 0;
    }
    // power packages turn the boost up to suit, within the fuel's knock
    // limit, the ignition and the turbo (never below what it was); done
    // straight after the power parts so the rest is sized for it
    function setBoost() {
      var S = DR.buildSpec(copy);
      if (S.fiType === 'none') return;
      // (a diesel runs its turbo near flat out - more air burns its fuel
      // cleaner and cooler - up to what the head gasket holds)
      var want = S.diesel ? Math.min(S.maxBoost, S.headPsi - 1) : Math.min(DR.PKG_BOOST[tier], DR.knockSafe(S) - 1, S.sparkPsi, S.maxBoost);
      var was = S.diesel && boost0 != null ? Math.min(S.boostSet, boost0) : S.boostSet;
      copy.tune.boost = Math.max(was, Math.round(want * 2) / 2);
      // more boost heats the charge and lowers the knock limit: back off
      // until it is a psi under it again
      while (copy.tune.boost > was && DR.knockSafe(DR.buildSpec(copy)) - 1 < copy.tune.boost) copy.tune.boost -= 0.5;
      // and no more than the engine's internals take (that's the bottom-end
      // package's job)
      if (!S.diesel) { while (copy.tune.boost > was && DR.buildSpec(copy).risk.engine > 0) copy.tune.boost -= 0.5; return; }
      // (a diesel: only while that really lowers the risk - less air runs
      // it hotter, not safer)
      var rNow = DR.buildSpec(copy).risk.engine;
      while (copy.tune.boost > was && rNow > 0) {
        copy.tune.boost -= 0.5;
        var rLess = DR.buildSpec(copy).risk.engine;
        if (rLess >= rNow) { copy.tune.boost += 0.5; break; }
        rNow = rLess;
      }
    }
    // Wheels & Tires (owner, Nov 14): each tier the biggest tire of its kind
    // that fits this car's wells and brakes. Street: a drag radial on drag
    // wheels; Sport: drag brakes and a bigger radial or a 28x10.5 radial
    // slick; Race: a 28x10.5 slick or radial slick on beadlocks, front
    // runners, mini-tubs if needed; Extreme: a 31x13 slick on beadlocks,
    // mini-tubs (full tubs where the slick is too tall for them), drag
    // brakes, front runners. (Nov 28: the wells' height counts too.)
    function tiresPkg() {
      // (the bigger-brake sizes last: they only come in where nothing
      // before them fits)
      // (Nov 28: and the 17-22 in drag radials and radial slicks after them)
      var CAND = [['dr_275s', 'dr_275', 'dr_305', 'dr_255', 'dr_245', 'dr_225', 'dr_315b', 'dr_315c', 'dr_305t', 'dr_305s', 'dr_325', 'dr_285', 'dr_315d', 'dr_305x'],
        ['rsl_28', 'dr_315', 'dr_295', 'dr_275s', 'dr_275', 'dr_305', 'dr_255', 'dr_245', 'dr_225', 'dr_315c', 'dr_315b', 'dr_305t', 'rsl_28b', 'rsl_29', 'rsl_29b', 'dr_305s', 'dr_325', 'dr_285', 'dr_315d', 'dr_305x'],
        ['rsl_28', 'ets_28', 'dr_315', 'dr_295', 'dr_275s', 'dr_275', 'dr_305', 'sl_265', 'sl_28', 'sl_26', 'sl_24', 'dr_225', 'dr_315c', 'dr_315b', 'dr_305t', 'rsl_28b', 'rsl_29', 'rsl_29b', 'dr_305s', 'dr_325', 'dr_285', 'dr_315d', 'dr_305x'],
        ['sl_31', 'sl_295', 'rsl_28', 'ets_28', 'dr_315', 'dr_295', 'dr_275s', 'dr_305', 'dr_275', 'sl_26', 'sl_265', 'sl_28', 'sl_24', 'dr_315c', 'dr_315b', 'dr_305t', 'rsl_28b', 'rsl_29', 'rsl_29b', 'dr_305s', 'dr_325', 'dr_285', 'dr_315d', 'dr_305x']][tier];
      var axD = DR.axleOf(copy, 'wheels'), axO = axD === 'front' ? 'rear' : 'front';
      var curMu = DR.TIRES[DR.partId('rtires', copy)].mu, awd = DR.driveOf(copy) === 'AWD';
      function ok(cat, id) { var o = DR.getOption(cat, copy, id); return o && o.id === id && unl(cat, o) ? o : null; }
      // (the tire goes in the axle's wells: width and height)
      function wellOk(ax, t) { return t.sec <= DR.wellLimit(copy, ax) + 0.01 && !DR.heightIssue(copy, ax, t); }
      // fender work up front (Race: rolled fenders; Extreme: a front-drive
      // car's one-piece front end) or tubs at the back (Race: mini-tubs;
      // Extreme: full tubs) where the wells need it; null: nothing does
      function wellFix(ax, t) {
        if (wellOk(ax, t)) return '';
        if (tier < 2) return null;
        var cat = ax === 'front' ? 'fwells' : 'tubs', ids = ax === 'front' ? ['fw1', 'fw2'] : ['tub1', 'tub2'], was = copy.parts[cat], got = null;
        if (ax === 'front' && !DR.partApplies('fwells', copy)) return null;
        ids.forEach(function (fid, n) {
          if (got || (n === 1 && tier < 3) || !ok(cat, fid)) return;
          copy.parts[cat] = fid;
          if (wellOk(ax, t)) got = fid;
        });
        if (was) copy.parts[cat] = was; else delete copy.parts[cat];
        return got;
      }
      function wheelFor(t, styles, wcat) {
        for (var i = 0; i < styles.length; i++) {
          var st = DR.WHEEL_STYLES[styles[i]];
          var z = st.sizes.filter(function (q) { return q[0] === t.rim && q[1] >= t.wmin && q[1] <= t.wmax && q[1] >= 6; })
            .sort(function (a, b) { return Math.abs(a[1] - (t.wmin + t.wmax) / 2) - Math.abs(b[1] - (t.wmin + t.wmax) / 2); })[0];
          if (z && ok(wcat || 'wheels', styles[i] + z[0] + 'x' + z[1])) return styles[i] + z[0] + 'x' + z[1];
        }
        // (a big-brake size the drag wheels don't come in: forged)
        if (styles.indexOf('forged') < 0) return wheelFor(t, ['forged'], wcat);
        return null;
      }
      function search() {
      var plan = null;
      for (var i = 0; i < CAND.length && !plan; i++) {
        var tid = CAND[i], t = DR.TIRES[tid];
        if (!ok('rtires', tid) || t.mu <= curMu) continue;
        // brakes: drag brakes from Sport up, if the wheel needs them
        var brk = null, minNow = DR.minWheel(copy, axD);
        if (t.rim < minNow) {
          if (tier < 1 || !ok('brakes', 'br1') || DR.CAR_WT[copy.carId][6][axD === 'front' ? 0 : 1] > t.rim) continue;
          brk = 'br1';
        }
        // (the wheels on sale depend on the brakes)
        var brWas = copy.parts.brakes; if (brk) copy.parts.brakes = brk;
        var wid = wheelFor(t, tier >= 2 ? ['bead', 'drag'] : ['drag', 'street']);
        if (brWas) copy.parts.brakes = brWas; else delete copy.parts.brakes;
        if (!wid) continue;
        // wells (width and height): tubs or fender work from Race up (mini-
        // tubs always at Extreme), if needed
        var tub = null, fend = null, fx = wellFix(axD, t);
        if (fx === null) continue;
        if (fx) { if (axD === 'front') fend = fx; else tub = fx; }
        // AWD: the same tire has to fit the other axle too (its wells, its
        // brakes with the same brake kit)
        var owid = null;
        if (awd) {
          if (!ok('ftires', tid)) continue;
          // (a front-drive car converted to AWD: fender work up front, as on
          // the front-drive car)
          if (!wellOk(axO, t)) {
            if (axO !== 'front' || fend) continue;
            var fxO = wellFix(axO, t);
            if (!fxO) continue;
            fend = fxO;
          }
          if (!brk && t.rim < DR.minWheel(copy, axO)) {
            if (tier < 1 || !ok('brakes', 'br1') || DR.CAR_WT[copy.carId][6][axO === 'front' ? 0 : 1] > t.rim) continue;
            brk = 'br1';
          }
          if (brk) copy.parts.brakes = brk;
          if (t.rim >= DR.minWheel(copy, axO)) owid = wheelFor(t, tier >= 2 ? ['bead', 'drag'] : ['drag', 'street'], 'fwheels');
          if (brWas) copy.parts.brakes = brWas; else delete copy.parts.brakes;
          if (!owid) continue;
        }
        if (tier === 3 && axD === 'rear' && !awd && !tub && DR.partId('tubs', copy) === 'stock' && ok('tubs', 'tub1')) tub = 'tub1';
        plan = { tire: tid, wheel: wid, brk: brk, tub: tub, fend: fend, owheel: owid };
      }
      return plan;
      }
      var plan = search();
      // (Nov 28) the package's own lowering springs come off if they cost the
      // drive tire (a lower car has less room for a tall one)
      var lowStep = steps.filter(function (x) { return x.cat === 'springs' && x.opt.low; })[0];
      if (lowStep) {
        var spNow = copy.parts.springs, spWas = inst.parts && inst.parts.springs;
        if (spWas) copy.parts.springs = spWas; else delete copy.parts.springs;
        var plan2 = search();
        if (plan2 && (!plan || DR.TIRES[plan2.tire].mu > DR.TIRES[plan.tire].mu + 1e-9)) { plan = plan2; steps.splice(steps.indexOf(lowStep), 1); }
        else copy.parts.springs = spNow;
      }
      if (plan) {
        if (plan.brk) fit('brakes', plan.brk);
        if (plan.tub) fit('tubs', plan.tub);
        if (plan.fend) fit('fwells', plan.fend);
        fit('wheels', plan.wheel); fit('rtires', plan.tire);
      }
      // AWD: the front axle drives too, so it gets the same tire (an AWD
      // driveline wants the same size front and rear)
      if (plan && plan.owheel) { fit('fwheels', plan.owheel); fit('ftires', plan.tire); }
      // front runners (not on AWD: both axles drive there)
      if (plan && tier >= 2 && DR.driveOf(copy) !== 'AWD' && DR.tireSpec(copy, 'ftires').kind !== 'Front Runner') {
        // (the tallest that clears its wells: short ones for small cars)
        var mO = DR.minWheel(copy, axO), rws = mO <= 15 ? [['drag15x3.5', 'fr_26'], ['drag15x3.5', 'fr_24'], ['drag15x3.5', 'fr_22']] : mO <= 17 ? [['drag17x4', 'fr_26b']] : mO <= 18 ? [['drag18x5', 'fr_18']] : [];
        var rw = rws.filter(function (x) { return ok('fwheels', x[0]) && ok('ftires', x[1]) && !DR.heightIssue(copy, axO, DR.TIRES[x[1]]); })[0];
        if (rw) { fit('fwheels', rw[0]); fit('ftires', rw[1]); }
      }
    }
    var boostPkg = groups.indexOf('power') >= 0;
    groups.forEach(function (gid) {
      if (gid !== 'power' && boostPkg && steps.length) setBoost();
      if (gid === 'tires' && DR.CAR_WT[copy.carId]) { tiresPkg(); return; }
      var dslPk = gid === 'power' && DR.ENGINES[copy.engine || DR.CARS[copy.carId].engine].diesel;
      ((dslPk ? DR.PACKAGES_DSL : DR.PACKAGES)[gid] || [])[tier].forEach(function (e) {
        var cat = e[0], id = typeof e[1] === 'function' ? e[1](copy) : e[1];
        if (!id || !DR.partApplies(cat, copy)) return;
        var cur = DR.partId(cat, copy);
        if (rank(cat, copy, id) <= rank(cat, copy, cur)) return;
        id = pick(cat, id);
        if (!id || !fit(cat, id)) return;
        if (boostPkg && (cat === 'ignition' || cat === 'fueltype' || cat === 'wastegate')) setBoost();
      });
      // no turbo or blower unlocked yet: the power package is a nitrous kit
      if (gid === 'power' && DR.partId('fi', copy) === 'none' && DR.partApplies('nitrous', copy)) {
        var shots = DR.partOptions('nitrous', copy).filter(function (o) { return o.price && unl('nitrous', o); });
        var want = ['n50', 'n75', 'n150', 'n250'][tier];
        shots = shots.filter(function (o) { return rank('nitrous', copy, o.id) <= rank('nitrous', copy, want) && rank('nitrous', copy, o.id) > rank('nitrous', copy, DR.partId('nitrous', copy)); });
        for (var k = shots.length - 1; k >= 0; k--) {
          var keep = JSON.stringify(copy.parts);
          copy.parts.nitrous = shots[k].id;
          if (!risky(true)) { delete copy.parts.nitrous; copy.parts = JSON.parse(keep); fit('nitrous', shots[k].id); if (DR.partId('nosheat', copy) === 'stock') { var nh = pick('nosheat', 'nh1'); if (nh) fit('nosheat', nh); } break; }
          copy.parts = JSON.parse(keep);
        }
      }
    });
    if (boostPkg && steps.length) setBoost();
    // a package that adds power brings what that power needs: fuel to make
    // it, and a gearbox, clutch and axles to hold it (never a car one launch
    // away from breaking, or a turbo the injectors can't feed)
    if (steps.length) {
      // the ignition first: the coils set how much of the package's boost
      // can actually be used
      if (boostPkg) {
        var Sb = DR.buildSpec(copy);
        if (Sb.fiType !== 'none' && Sb.sparkPsi < Math.min(DR.PKG_BOOST[tier], DR.knockSafe(Sb) - 1, Sb.maxBoost)) {
          var ig = DR.partOptions('ignition', copy).filter(function (o) { return o.id !== 'stock' && unl('ignition', o) && rank('ignition', copy, o.id) > rank('ignition', copy, DR.partId('ignition', copy)); })
            .filter(function (o) { return Sb.sparkPsi - (DR.getOption('ignition', copy).spark || 0) + (o.spark || 0) >= Math.min(DR.PKG_BOOST[tier], DR.knockSafe(Sb) - 1, Sb.maxBoost); })[0];
          if (ig) { copy.parts.ignition = ig.id; steps.push({ cat: 'ignition', id: ig.id, opt: ig }); setBoost(); }
        }
      }
      var need = function (cat) {
        var S = DR.buildSpec(copy);
        if (cat === 'injectors' || cat === 'fuelpump') { var f = DR.fuelShort(S); return (cat === 'injectors' ? f.ri : f.rp) > 0.98; }
        if (cat === 'clutch') return S.clCap && S.peakTq / 0.7376 > S.clCap;
        if (cat === 'rearend') return S.risk.axle > 0;
        if (cat === 'trans') return S.risk.trans > 0;
        if (cat === 'chassis') return S.risk.chassis > 0;
        return true;
      };
      [['injectors', fuelFor('injectors', 1)], ['fuelpump', fuelFor('fuelpump', 1)], ['trans', transFor], ['clutch', clutchFor(1)], ['rearend', axleFor(1)], ['chassis', chassisFor]].forEach(function (e) {
        if (!need(e[0])) return;
        var id = e[1](copy);
        if (!id || !DR.partApplies(e[0], copy) || id === DR.partId(e[0], copy)) return;
        if (rank(e[0], copy, id) <= rank(e[0], copy, DR.partId(e[0], copy))) return;
        id = pick(e[0], id);
        if (id) fit(e[0], id);
      });
      // the fuel may have uncapped the power, or a strong enough gearbox
      // isn't unlocked yet: boost back within what the car can hold
      if (boostPkg && copy.tune.boost != null && DR.buildSpec(copy).diesel) {
        // a diesel's power is its fuel, not its boost (less air only runs it
        // hotter): step the package's injectors down a size until the build
        // is safe, never below what the truck already had
        var INJ = ['dinjr', 'dinj300', 'dinj200', 'dinj100', 'dinj50', 'dinj25'], inj0 = INJ.indexOf(DR.partId('injectors', inst));
        // (less fuel is less torque too: the engine's, gearbox's and axles'
        // risk, and only while a smaller size really lowers it)
        var rsk = function () { var r = DR.buildSpec(copy).risk; return r.engine + r.trans + (r.axle || 0); };
        var st = steps.filter(function (x) { return x.cat === 'injectors'; })[0], rE = rsk();
        while (st && rE > 0) {
          var cur = INJ.indexOf(DR.partId('injectors', copy)), nx = INJ[cur + 1];
          if (cur < 0 || !nx || (inj0 >= 0 && cur + 1 > inj0)) break;
          copy.parts.injectors = nx;
          var rN = rsk();
          if (rN >= rE) { copy.parts.injectors = INJ[cur]; break; }
          st.id = nx; st.opt = DR.getOption('injectors', copy, nx); rE = rN;
        }
      } else if (boostPkg && copy.tune.boost != null) {
        var floor = DR.buildSpec(inst).boostSet;
        while (copy.tune.boost > floor && risky()) copy.tune.boost -= 0.5;
      }
    }
    var price = steps.reduce(function (a, s) { return a + (s.opt.price || 0); }, 0);
    return { steps: steps, after: copy, full: price, price: Math.round(price * (1 - DR.PKG_DISCOUNT) / 50) * 50 };
  };

  // A usable (not refined) setup for a build: the rear gear, then a coarse
  // sweep of the 2-step rpm, plus launch throttle / ramp and traction
  // control where the ECU has them, each tried as a player would drive it (gas held on the
  // line, flat out after the hit). Only settings the parts allow.
  var launchMemo = {};
  DR.launchTune = function (inst) {
    var key = JSON.stringify([inst.carId, inst.engine, inst.parts, inst.tune && inst.tune.boost, !!inst.ai]);
    if (launchMemo[key]) return launchMemo[key];
    var S0 = DR.buildSpec(inst), out = {};
    // the rear gear first: keep the launch gear about where the factory had
    // it (a swapped gearbox brings its own ratios), whichever runs the
    // quicker quarter
    var car = DR.CARS[inst.carId], first0 = DR.boxRatios(car.trans, car)[0] * car.fd;
    var fds = !S0.qc ? [] : [S0.fd, first0 / S0.ratios[0], first0 / S0.ratios[0] * 1.1, first0 / S0.ratios[0] * 0.9].map(function (f) { return Math.round(clampN(f, 2.2, 6.5) * 100) / 100; });
    var bestFd = S0.fd, bestEt = 1e9;
    fds.forEach(function (f) {
      var t = {}; for (var k in inst.tune) t[k] = inst.tune[k]; t.fd = f;
      var et = DR.playerPass(DR.buildSpec(inst, t), 60, true);
      if (et < bestEt - 0.02) { bestEt = et; bestFd = f; }
    });
    if (bestFd !== S0.fd) { out.fd = bestFd; inst = JSON.parse(JSON.stringify(inst)); inst.tune.fd = bestFd; S0 = DR.buildSpec(inst); }
    var rpms = [null], thr = [null], tcs = [null];
    if (S0.twostep) { rpms = []; var lo = S0.idle + 1200, hi = S0.red - 400; for (var i = 0; i < 6; i++) rpms.push(Math.round((lo + (hi - lo) * i / 5) / 100) * 100); }
    if (S0.ecu >= 2) thr = [[100, 0], [70, 0.5], [45, 0.9], [35, 1.6], [30, 2]];
    if (S0.ecu >= 3) tcs = [0, 20];
    if (rpms.length * thr.length * tcs.length <= 1) return (launchMemo[key] = out);
    var best = -1, fdOut = out.fd;
    rpms.forEach(function (rpm) { thr.forEach(function (th) { tcs.forEach(function (tc) {
      var t = {}; for (var k in inst.tune) t[k] = inst.tune[k];
      if (rpm != null) t.launchRpm = rpm;
      if (th) { t.launchThr = th[0]; t.thrRamp = th[1]; }
      if (tc != null) t.tcSlip = tc;
      // scored on a prepped strip and on the street, so it isn't a setup that
      // only works with perfect grip
      var St = DR.buildSpec(inst, t), x = DR.playerPass(St, 3) + DR.playerPass(St, 3, false, 0.85);
      if (x > best) { best = x; out = {}; if (fdOut != null) out.fd = fdOut; if (rpm != null) out.launchRpm = rpm; if (th) { out.launchThr = th[0]; out.thrRamp = th[1]; } if (tc != null) out.tcSlip = tc; }
    }); }); });
    return (launchMemo[key] = out);
  };
  // metres covered `secs` after the hit, driven like a player: gas held on
  // the line (eased against a foot brake), flat out, shifting at the tune's
  // shift point
  function clampN(x, a, b) { return Math.max(a, Math.min(b, x)); }
  DR.playerPass = function (S, secs, quarterEt, grip) {
    var sim = new DR.Sim(S, { grip: grip || 1, dist: DR.QUARTER, tireT: S.tire.topt }), dt = 1 / 200, brk = 1;
    for (var i = 0; i < 300; i++) {
      if (S.trType === 'auto' && !S.tbrake) brk = sim.brakeLimited ? Math.max(0.1, brk - dt * 3) : Math.min(1, brk + dt * 1.5);
      sim.step(dt, { throttle: brk });
    }
    sim.launch();
    while (sim.t < secs && !sim.crashed && !sim.finished) {
      if (!sim.shifting && sim.sinceShift > 0.25 && sim.t > 0.6) {
        var line = sim.ww * S.ratios[sim.gear] * S.fd * 30 / Math.PI;
        var trig = S.trType === 'auto' ? Math.max(line / 0.95, sim.rpm() >= S.limit - 60 ? sim.rpm() : 0) : sim.locked ? sim.rpm() : line;
        if (trig >= S.tune.shiftRpm) sim.shiftUp();
      }
      sim.step(dt, { throttle: 1 });
    }
    if (quarterEt) return sim.finished ? sim.et : 99;
    return sim.crashed ? 0 : sim.x;
  };

  // Older builds used combined parts (engine internals, fuel system, cams
  // with springs). Expands a parts map to today's catalog, keeping what the
  // old part did. Also used for the rivals' builds.
  var LEGACY = {
    internals: { n1: { pistons: 'p1' }, n2: { pistons: 'p1', rods: 'r2', crank: 'k1', block: 'b1' },
      n3: { pistons: 'p3', rods: 'r3', crank: 'k2', block: 'b2', oiling: 'o1' },
      n4: { pistons: 'p4', rods: 'r4', crank: 'k3', block: 'b3', oiling: 'o2' } },
    fuelsys: { f1: { injectors: 'inj1', fuelpump: 'fp1' }, f2: { injectors: 'inj2', fuelpump: 'fp2' },
      f3: { injectors: 'inj3', fuelpump: 'fp3' }, f4: { injectors: 'inj5', fuelpump: 'fp4' } },
    intake: { i1: { airfilter: 'af2', throttle: 'tb1' }, i2: { airfilter: 'af2', intake: 'i1', throttle: 'tb2' }, i3: { airfilter: 'af3', intake: 'i3', throttle: 'tb3' } },
    cams: { c1: { valvetrain: 'vt1' }, c2: { valvetrain: 'vt2' }, c3: { valvetrain: 'vt3' }, c4: { valvetrain: 'vt4' } }
  };
  DR.expandParts = function (parts, fresh) {
    var out = {}, k;
    for (k in parts) out[k] = parts[k];
    for (var cat in LEGACY) {
      var add = LEGACY[cat][parts[cat]];
      if (!add) continue;
      if (cat !== 'cams') delete out[cat];
      for (k in add) if (!out[k] || k === cat) out[k] = add[k];
    }
    // rivals (fresh): the support parts their power needs
    if (fresh) {
      var fi = DR.FI[parts.fi];
      if (fi && fi.type === 'turbo' && fi.price) { out.wastegate = out.wastegate || 'wg2'; out.bov = out.bov || 'bov1'; }
      if (fi && fi.price || parts.nitrous) out.ignition = out.ignition || (fi && fi.flow > 1500 || parts.nitrous === 'n650' ? 'ig3' : 'ig2');
      if (parts.nitrous) out.nosheat = out.nosheat || 'nh1';
      if (parts.rearsusp === 'rs3') out.chassis = out.chassis || 'cg3';
      else if (parts.rearsusp === 'rs2') out.chassis = out.chassis || 'cg2';
    }
    return out;
  };
})();
