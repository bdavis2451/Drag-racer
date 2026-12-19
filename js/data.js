// ===========================================================================
// BUILD SEASON (was Pixel Drag) — core game data: engines, transmissions, tires and vehicles.
// All physics values are SI (kg, m, N, Nm) unless named otherwise.
// Horsepower figures are crank hp at stock tune.
// ===========================================================================
var DR = (typeof globalThis !== 'undefined' ? globalThis : window).DR || {};
(typeof globalThis !== 'undefined' ? globalThis : window).DR = DR;

DR.G = 9.81;
DR.RHO = 1.2;
DR.HP = 745.7;              // watts per hp
DR.QUARTER = 402.336;       // m
DR.EIGHTH = 201.168;        // m
DR.FT = 0.3048;

// ---------------------------------------------------------------------------
// ENGINES (stock figures are the published ratings of the real engine)
//  hp      : stock crank hp (with stock forced induction if any)
//  pk      : rpm of peak hp        tq : rpm of peak torque
//  red     : redline rpm           w  : weight kg, dressed (accessories,
//            manifolds and factory turbos / blower; no transmission)
//  safe    : hp the stock internals survive
//  fi      : factory forced induction {part, boost}
//  bg, bp  : the race-build potential. With every breathing upgrade
//            (intake, exhaust, headers, cams, heads, ECU) the engine makes
//            bg x its stock power (naturally aspirated equivalent) with the
//            power peak at bp rpm. Engines with poor stock heads and cams
//            (Fox 5.0, 454, 350) have far more to gain than modern ones.
// ---------------------------------------------------------------------------
DR.ENGINES = {
  i3_10:   { name: '1.0L I3 (Geo G10)', cr: 9.5,           cyl: 3,  disp: 1.0, hp: 55,   pk: 5700, tq: 3300, red: 6000, w: 68,  price: 800, lvl: 2, safe: 120, bg: 1.85, bk: 1.14, bp: 7600 },
  f4_16:   { name: '1.6L Air-Cooled Flat-4', revRotor: true, cr: 7.5, kd: -4,      cyl: 4,  disp: 1.6, hp: 50,   pk: 4400, tq: 2800, red: 5000, w: 105,  price: 900, lvl: 2, safe: 150, bg: 2.28, bk: 0.88,  bp: 6600, carb: { name: 'Solex 34 PICT-3', cfm: 85, sec: 'dp', small: true, val: 80 } },
  i4_15:   { name: '1.5L I4 SOHC (D15)', cr: 9.2, kd: -3,          cyl: 4,  disp: 1.5, hp: 102,  pk: 5900, tq: 4900, red: 6800, w: 110, price: 1400, lvl: 2, safe: 220, bg: 1.5, bk: 1.11,  bp: 8000 },
  i4_23:   { name: '2.3L I4 SOHC (Lima)', cr: 9.5, kd: -3,         cyl: 4,  disp: 2.3, hp: 90,   pk: 3800, tq: 2600, red: 5000, w: 145, price: 1000, lvl: 2, safe: 170, bg: 1.85, bk: 0.73, bp: 6400, soundAs: 'i4_20' },
  i4_16:   { name: '1.6L I4 DOHC (4A-GE)', cr: 9.4,        cyl: 4,  disp: 1.6, hp: 116,  pk: 6600, tq: 5200, red: 7600, w: 120, price: 2000, lvl: 3, safe: 240, bg: 1.66, bk: 0.53,  bp: 8800 },
  // budget swaps (lvl: shop level they open at, earlier than their price says)
  i4_16sc: { name: '1.6L I4 Supercharged (4A-GZE)', cr: 8.9, cyl: 4, disp: 1.6, hp: 165, pk: 6400, tq: 4400, red: 7400, w: 132, price: 2900, lvl: 2, safe: 260, fi: { part: 'fi_oem_sc', boost: 9 }, bg: 1.4, bk: 0.85, bp: 7800, soundAs: 'i4_16' },
  i4_16b:  { name: '1.6L I4 20V (4A-GE Blacktop)', cr: 11.0, cyl: 4, disp: 1.6, hp: 165, pk: 7800, tq: 6400, red: 8200, w: 125, price: 2900, lvl: 2, safe: 260, bg: 1.35, bk: 0.55, bp: 8800, soundAs: 'i4_16' },
  i4_23t:  { name: '2.3L I4 Turbo (Lima SVO)', cr: 8.0, kd: -3,    cyl: 4,  disp: 2.3, hp: 205,  pk: 5000, tq: 3000, red: 6000, w: 165, price: 4300, lvl: 2, safe: 340, fi: { part: 'fi_oem_s', boost: 14, tb: { name: 'Garrett T3 (SVO)', comp: 46, cex: 60, turb: 54, ar: 0.63 } }, bg: 1.35, bk: 0.89, bp: 6800, soundAs: 'i4_20t' },
  i4_20k:  { name: '2.0L I4 i-VTEC (K20A)', cr: 11.0,       cyl: 4,  disp: 2.0, hp: 220,  pk: 8000, tq: 7000, red: 8600, w: 140, price: 4900, lvl: 3, safe: 400, bg: 1.3, bk: 1,  bp: 9200, vtec: 5800, soundAs: 'i4_20hi' },
  i4_20t3s:{ name: '2.0L I4 Turbo (3S-GTE)', cr: 8.8,      cyl: 4,  disp: 2.0, hp: 245,  pk: 6000, tq: 4000, red: 7200, w: 165, price: 6200, lvl: 3, safe: 500, fi: { part: 'fi_oem_s', boost: 13, tb: { name: 'Toyota CT26 (twin-entry)', comp: 44, cex: 60, turb: 51, ar: 0.6, ts: true } }, bg: 1.3, bk: 1.13, bp: 8800, rx: 500, soundAs: 'i4_20t' },
  i4_18:   { name: '1.8L I4 DOHC VTEC (B18C)', cr: 10.6, kd: -2,    cyl: 4,  disp: 1.8, hp: 195,  pk: 8000, tq: 7500, red: 8400, w: 130, price: 4500, lvl: 3, safe: 330, bg: 1.3, rk: 3.5, bk: 1.03, bp: 9200, vtec: 5200 },   // (owner, Dec 12: tune-and-imports.md) rk, bg: fitted to real B18C dyno tests (bolt-ons + tune ~+15%, a full NA build ~+30%)
  i4_20:   { name: '2.0L I4 SOHC (Neon R/T)', cr: 10.0,                cyl: 4,  disp: 2.0, hp: 150,  pk: 6500, tq: 5500, red: 6800, w: 135, price: 2500, lvl: 3, safe: 300, bg: 1.45, bk: 0.71, bp: 8000 },
  i4_20hi: { name: '2.0L I4 High-Rev (F20C)', cr: 11.7,     cyl: 4,  disp: 2.0, hp: 240,  pk: 8300, tq: 7500, red: 9000, w: 150, price: 9000, lvl: 4, safe: 380, bg: 1.25, rk: 3.5, bk: 1.23,  bp: 9500, vtec: 6000 },   // (owner, Dec 12: tune-and-imports.md) rk, bg: fitted to real F20C dyno tests (bolt-ons + tune ~+12%, a full NA build ~+25%)
  i4_20t:  { name: '2.0L I4 Turbo', retired: true, cr: 8.5,               cyl: 4,  disp: 2.0, hp: 220,  pk: 6000, tq: 3800, red: 7000, w: 160, price: 7000, lvl: 4, safe: 480, fi: { part: 'fi_oem_s', boost: 15, tb: { name: 'Factory turbo (T25 / K04 class)', comp: 45, cex: 58, turb: 48, ar: 0.55 } }, bg: 1.48, bk: 1.7, bp: 9200, rx: 1100 },
  // (Dec 8, engine audit: docs/features/engine-audit.md) the real factory
  // engines of the cars that ran a stand-in. tqx: the real peak torque (lb-ft,
  // crank); the curve holds near its peak to match it (physics.js plateauOf)
  b6ze:    { name: '1.6L I4 DOHC (Mazda B6ZE)', cr: 9.4,       cyl: 4,  disp: 1.6, hp: 116,  pk: 6500, tq: 5500, red: 7200, w: 115, price: 1600, lvl: 2, safe: 220, bg: 1.55, bk: 0.7, bp: 8000, tqx: 100 },
  bpze:    { name: '1.8L I4 DOHC (Mazda BP)', cr: 9.0,         cyl: 4,  disp: 1.8, hp: 133,  pk: 6500, tq: 5500, red: 7000, w: 120, price: 2400, lvl: 2, safe: 280, bg: 1.5, bk: 0.95, bp: 7800, tqx: 114 },
  sr20det: { name: '2.0L I4 Turbo (SR20DET)', cr: 8.5,         cyl: 4,  disp: 2.0, hp: 217,  pk: 6000, tq: 4800, red: 7500, w: 165, price: 6800, lvl: 3, safe: 480, fi: { part: 'fi_oem_s', boost: 8, tb: { name: 'Garrett T28', comp: 46, cex: 60, turb: 53, ar: 0.64 } }, bg: 1.4, bk: 1.6, bp: 9000, rx: 900, tqx: 202 },
  ea113:   { name: '2.0L I4 Turbo FSI (VW EA113)', cr: 10.3, kd: 2, di: true, cyl: 4, disp: 2.0, hp: 197, pk: 5500, tq: 2200, red: 6500, w: 150, price: 5800, lvl: 3, safe: 330, fi: { part: 'fi_oem_s', boost: 13, tb: { name: 'BorgWarner K03', comp: 42, cex: 52, turb: 45, ar: 0.5 } }, bg: 1.3, bk: 1.3, bp: 7200, tqx: 207 },
  lnf:     { name: '2.0L I4 Turbo DI (GM LNF)', cr: 9.2, kd: 2, di: true, cyl: 4, disp: 2.0, hp: 260, pk: 5300, tq: 2500, red: 6300, w: 155, price: 8500, lvl: 4, safe: 450, fi: { part: 'fi_oem_s', boost: 19, tb: { name: 'BorgWarner K04 (twin-scroll)', comp: 46, cex: 60, turb: 50, ar: 0.6, ts: true } }, bg: 1.3, bk: 1.4, bp: 7000, tqx: 260 },
  i4_20tev:{ name: '2.0L I4 Turbo (4G63)', cr: 8.8,        cyl: 4,  disp: 2.0, hp: 286,  pk: 6500, tq: 3500, red: 7000, w: 180, price: 9000, lvl: 4, safe: 520, fi: { part: 'fi_oem_s', boost: 19, tb: { name: 'Mitsubishi TD05HR-16G6 (twin-scroll)', comp: 49, cex: 68, turb: 56, ar: 0.6, ts: true } }, bg: 1.3, bk: 1.89, bp: 9800, rx: 1600 },
  f4_25t:  { name: '2.5L Boxer-4 Turbo (EJ257)', cr: 8.2, kd: -1,  cyl: 4,  disp: 2.5, hp: 300,  pk: 6000, tq: 4000, red: 7000, w: 175, price: 8600, lvl: 4, safe: 460, fi: { part: 'fi_oem_s', boost: 15, tb: { name: 'IHI VF43 (twin-scroll)', comp: 47, cex: 62, turb: 50, ar: 0.6, ts: true } }, bg: 1.25, bk: 0.74, bp: 8200, rx: 300 },
  rot_13t: { name: '1.3L Twin-Rotor Turbo (13B)', cr: 9.0, kd: -2, tqx: 217, cyl: 2,  disp: 1.3, hp: 255,  pk: 6500, tq: 5000, red: 8000, w: 180, price: 9000, lvl: 4, safe: 420, fi: { part: 'fi_oem_tt', boost: 10, tb: { name: 'Hitachi HT-12 sequential twins', comp: 40, cex: 52, turb: 45, ar: 0.5, twin: true, seq: 4500 } }, rotary: true, bg: 1.7, bk: 0.75, bp: 9200 },
  i6_30:   { name: '3.0L I6 DOHC (2JZ-GE)', cr: 10.0,       cyl: 6,  disp: 3.0, hp: 220,  pk: 5800, tq: 4800, red: 6800, w: 200, price: 5100, lvl: 3, safe: 450, bg: 1.4, bk: 0.79,  bp: 8500, rx: 800 },
  i6_32:   { name: '3.2L I6 High-Rev (S54)', cr: 11.5,      cyl: 6,  disp: 3.2, hp: 333,  pk: 7900, tq: 4900, red: 8000, w: 210, price: 10400, lvl: 4, safe: 480, bg: 1.35, rk: 3, bk: 0.39,  bp: 8600 },   // (owner, Dec 12: tune-and-imports.md) rk, bg: fitted to real S54 dyno tests (bolt-ons + tune ~+15%, cams ~+35%)
  i6_26tt: { name: '2.6L I6 Twin-Turbo (RB26)', cr: 8.5,   cyl: 6,  disp: 2.6, hp: 320,  pk: 6800, tq: 4400, red: 8000, w: 255, price: 14000, lvl: 5, safe: 650, fi: { part: 'fi_oem_tt', boost: 12, tb: { name: 'Garrett T25-based twins (ceramic)', comp: 42, cex: 56, turb: 47, ar: 0.64, twin: true, ceramic: true } }, bg: 1.14, bk: 1.96, bp: 9200, rx: 300 },
  i6_30tt: { name: '3.0L I6 Twin-Turbo (2JZ-GTE)', cr: 8.5, tqx: 315, cyl: 6, disp: 3.0, hp: 320,  pk: 5600, tq: 4000, red: 6800, w: 240, price: 17800, lvl: 5, safe: 900, fi: { part: 'fi_oem_tt', boost: 12, tb: { name: 'Toyota CT20B sequential twins', comp: 42, cex: 56, turb: 47, ar: 0.6, twin: true, seq: 4000 } }, bg: 1.35, bk: 1.79, bp: 8800, rx: 800 },
  v6_35:   { name: '3.5L V6 DOHC (VQ35)', cr: 10.3, kd: -2,         cyl: 6,  disp: 3.5, hp: 287,  pk: 6200, tq: 4800, red: 6600, w: 190, price: 8000, lvl: 3, safe: 420, bg: 1.3, bk: 0.34,  bp: 7600 },
  v6_38:   { name: '3.8L V6 (3800 Series II)', cr: 9.4, kd: -3,    cyl: 6,  disp: 3.8, hp: 200,  pk: 5200, tq: 4000, red: 6000, w: 190, price: 4200, lvl: 3, safe: 320, bg: 1.5, bk: 0.21,  bp: 6600, soundAs: 'v6_35' },
  v6_38sc: { name: '3.8L V6 Supercharged (L67 3800)', cr: 8.5, kd: -3, cyl: 6, disp: 3.8, hp: 240, pk: 5200, tq: 3600, red: 6000, w: 205, price: 5800, lvl: 2, safe: 420, fi: { part: 'fi_oem_sc', boost: 8 }, bg: 1.3, bk: 0.44, bp: 6400, soundAs: 'v6_35', scSound: 'roots' },
  v6_38t:  { name: '3.8L V6 Turbo (Buick)', cr: 8.0, kd: -3,       cyl: 6,  disp: 3.8, hp: 245,  pk: 4400, tq: 3000, red: 5500, w: 215, price: 6700, lvl: 4, safe: 520, fi: { part: 'fi_oem_s', boost: 15, tb: { name: 'Garrett T3 (Buick)', comp: 46, cex: 60, turb: 54, ar: 0.63 } }, bg: 1.45, bk: 1.17, bp: 6200 },
  v6_38gnx:{ name: '3.8L V6 Turbo (GNX)', cr: 8.0, kd: -3,         cyl: 6,  disp: 3.8, hp: 300,  pk: 4400, tq: 3000, red: 5500, w: 220, price: 8600, lvl: 4, safe: 560, fi: { part: 'fi_oem_s', boost: 15, tb: { name: 'Garrett T3 ceramic (GNX)', comp: 50, cex: 66, turb: 54, ar: 0.63, ceramic: true } }, bg: 1.33, bk: 0.98, bp: 6200 },
  v6_38tt: { name: '3.8L V6 Twin-Turbo (VR38)', cr: 9.0,   tqx: 463, cyl: 6,  disp: 3.8, hp: 545,  pk: 6400, tq: 3200, red: 7100, w: 265, price: 28000, lvl: 5, safe: 900, fi: { part: 'fi_oem_tt', boost: 14, tb: { name: 'IHI twins (VR38)', comp: 46, cex: 60, turb: 50, ar: 0.6, twin: true } }, bg: 1.2, bk: 1.06, bp: 8000 },
  f6_38tt: { name: '3.8L Flat-6 Twin-Turbo (997.2 Turbo)', cr: 9.8, kd: 2, di: true,      tqx: 479, cyl: 6,  disp: 3.8, hp: 493,  pk: 6000, tq: 2500, red: 7000, w: 225, price: 30000, lvl: 5, safe: 850, fi: { part: 'fi_oem_tt', boost: 15, tb: { name: 'BorgWarner VTG twins (variable vanes)', comp: 46, cex: 60, turb: 54, ar: 0.8, twin: true, vgt: true } }, bg: 1.2, bk: 0.62, bp: 7800 },
  v8_46sc: { name: '4.6L V8 Supercharged (Terminator)', cr: 8.5, kd: -1, tqx: 390, cyl: 8, disp: 4.6, hp: 390, pk: 6000, tq: 3500, red: 6500, w: 270, price: 13800, lvl: 4, safe: 650, fi: { part: 'fi_oem_sc', boost: 12 }, bg: 1.3, bk: 1.14, bp: 7200, scSound: 'roots' },
  v8_54sc: { name: '5.4L V8 Supercharged (Lightning)', cr: 8.4, kd: -1, cyl: 8, disp: 5.4, hp: 380, pk: 4750, tq: 3250, red: 5250, w: 310, price: 12500, lvl: 4, safe: 600, fi: { part: 'fi_oem_sc', boost: 8.5 }, bg: 1.25, bk: 1.0, bp: 6000, scSound: 'roots', tqx: 450 },
  v8_305:  { name: '5.0L Small Block 305', cr: 9.3, kd: -4,        cyl: 8,  disp: 5.0, hp: 180,  pk: 4000, tq: 2400, red: 5200, w: 250, price: 3800, lvl: 3, safe: 380, bg: 2.2, bk: 1.03,  bp: 6800, carb: { name: 'Rochester Quadrajet E4ME 750 (feedback)', cfm: 750, sec: 'air', fb: true, val: 150 } },
  v8_50:   { name: '5.0L V8 Pushrod (302 HO)', cr: 9.0, kd: -4,    tqx: 300, cyl: 8,  disp: 5.0, hp: 225,  pk: 4200, tq: 3200, red: 6250, w: 210, price: 5100, lvl: 2, safe: 450, bg: 2.2, bk: 1.33,  bp: 7200 },
  v8_50d:  { name: '5.0L V8 DOHC (Coyote)', cr: 11.0,       cyl: 8,  disp: 5.0, hp: 460,  pk: 7000, tq: 4600, red: 7500, w: 202, price: 18600, lvl: 4, safe: 750, bg: 1.3, rk: 2.5, bk: 0.96,  bp: 8000 },   // (owner, Dec 12: the V8 parts check) rk: street parts as on a real Coyote (combo ~+27%)
  v8_283:  { name: '4.6L Small Block 283', cr: 8.5, kd: -4,        adv: 185, cyl: 8,  disp: 4.6, hp: 160,  pk: 4800, tq: 3000, red: 5500, w: 240, price: 4200, lvl: 3, safe: 400, bg: 2.44, bk: 0.82,  bp: 6800, carb: { name: 'Rochester 2GC 2-Barrel', cfm: 350, sec: 'dp', val: 150 } },
  sbc350:  { name: '5.7L Small Block 350', cr: 9.0, kd: -4,        adv: 295, cyl: 8,  disp: 5.7, hp: 240,  pk: 4800, tq: 3200, red: 5800, w: 250, price: 6700, lvl: 3, safe: 520, bg: 2.46, bk: 1.14,  bp: 7000, carb: { name: 'Rochester Quadrajet 750', cfm: 750, sec: 'air', val: 300 } },
  v8_57tbi:{ name: '5.7L V8 TBI (truck)', cr: 9.3, kd: -4,         cyl: 8,  disp: 5.7, hp: 210,  pk: 4000, tq: 2800, red: 5000, w: 260, price: 5100, lvl: 3, safe: 450, bg: 2.4, bk: 0.64,  bp: 6800 },
  v8_57:   { name: '5.7L V8 Pushrod (LS1)', cr: 10.1, kd: -2,       tqx: 350, cyl: 8,  disp: 5.7, hp: 345,  pk: 5600, tq: 4000, red: 6200, w: 207, price: 11100, lvl: 4, safe: 650, bg: 1.68, rk: 1.75, bk: 1.14, bp: 7200 },   // (owner, Dec 9: the LS1 check) bg: a full NA build ~580 hp; rk: answers street parts like the real LS1 (mild factory cam)
  v8_62:   { name: '6.2L V8 Pushrod (LS3)', cr: 10.7, kd: -2,       tqx: 420, cyl: 8,  disp: 6.2, hp: 426,  pk: 5900, tq: 4600, red: 6600, w: 210, price: 16500, lvl: 4, safe: 750, bg: 1.45, rk: 2, bk: 1.03, bp: 7200 },   // (owner, Dec 12: the V8 parts check, v8-parts-check.md) rk: street parts as on a real LS3 / L99 (combo ~+39%)
  v8_70:   { name: '7.0L V8 Pushrod (LS7)', cr: 11.0, kd: -2,       tqx: 470, cyl: 8,  disp: 7.0, hp: 505,  pk: 6300, tq: 4800, red: 7100, w: 208, price: 22000, lvl: 5, safe: 800, bg: 1.3, rk: 2.5, bk: 1.08,  bp: 7400 },   // (owner, Dec 12: the V8 parts check) rk: street parts as on a real LS7 (combo ~+27%)
  v8_62sc: { name: '6.2L Hemi Supercharged (Hellcat)', cr: 9.5, kd: -1,      tqx: 650, cyl: 8,  disp: 6.2, hp: 707,  pk: 6000, tq: 4800, red: 6200, w: 290, price: 40400, lvl: 5, safe: 1000, fi: { part: 'fi_oem_sc', boost: 11.6 }, bg: 1.25, bk: 0.96, bp: 7000 },
  hemi_70: { name: '7.0L Hemi V8 (426)', cr: 10.25, kd: -2,          adv: 425, tqx: 390, cyl: 8,  disp: 7.0, hp: 350,  pk: 5000, tq: 4000, red: 6000, w: 340, price: 20000, lvl: 5, safe: 800, bg: 1.82, bk: 1.45,  bp: 7000, carb: { name: 'Twin Carter AFB 4-Barrels (Street Hemi)', cfm: 1140, sec: 'air', dual: true, val: 2500 } },
  // adv: the advertised (gross) rating of a pre-1972 engine; hp is its
  // realistic crank output as installed (owner, Dec 8: "go with the 350")
  rb440:   { name: '7.2L Big Block V8 (440 Magnum)', cr: 10.1, kd: -4, cyl: 8, disp: 7.2, hp: 310, pk: 4600, tq: 3200, red: 5200, w: 315, price: 9500, lvl: 4, safe: 650, bg: 2.0, bk: 1.2, bp: 6400, adv: 375, carb: { name: 'Carter AVS 4-Barrel (440 Magnum)', cfm: 750, sec: 'air', val: 600 } },
  bb_74:   { name: '7.4L Big Block V8 (454 LS6)', cr: 11.25, kd: -4, adv: 450, cyl: 8,  disp: 7.4, hp: 350,  pk: 5600, tq: 3600, red: 6000, w: 310, price: 12900, lvl: 4, safe: 750, bg: 2.00, bk: 1.26,  bp: 6800, carb: { name: 'Holley 4150 800 (LS6)', cfm: 800, sec: 'vs', val: 1200 } },
  bb_94:   { name: '9.4L Big Block V8 (572)', cr: 9.6, kd: -3,     cyl: 8,  disp: 9.4, hp: 720,  pk: 6000, tq: 4500, red: 6800, w: 300, price: 41700, lvl: 5, safe: 1400, bg: 1.25, bk: 1.03, bp: 7200, carb: { name: 'Holley 1050 Dominator', cfm: 1050, sec: 'dp', val: 600 } },
  v10_84:  { name: '8.4L V10 (Viper)', cr: 10.2, kd: -2,                    cyl: 10, disp: 8.4, hp: 645,  pk: 6200, tq: 5000, red: 6400, w: 290, price: 34200, lvl: 5, safe: 900, bg: 1.25, bk: 0.34, bp: 7200 },
  v12_65:  { name: '6.5L V12 (Lamborghini L539)', cr: 11.8,                    tqx: 531, cyl: 12, disp: 6.5, hp: 759,  pk: 8500, tq: 6750, red: 8700, w: 235, price: 60000, lvl: 5, safe: 1000, bg: 1.12, bk: 0.33, bp: 9000 },
  // 2013-18 Ram 2500 with the 68RFE: 370 hp / 800 lb-ft (the G56 truck's
  // calibration: 350 / 660); stock rods are good for ~850 hp
  d_67:    { name: '6.7L I6 Turbo Diesel (Cummins)', cr: 17.3, cyl: 6, disp: 6.7, hp: 370, pk: 2800, tq: 1600, red: 3200, w: 522, price: 12500, lvl: 5, safe: 850, fi: { part: 'fi_oem_vgt', boost: 30, tb: { name: 'Holset HE300VG (variable vanes)', comp: 60, cex: 80, turb: 62, ar: 0.8, vgt: true } }, diesel: true, bg: 1.4, bp: 4400 },
  v8_86b:  { name: '8.6L Billet Pro Mod V8', cr: 9.0,      cyl: 8,  disp: 8.6, hp: 1250, pk: 7800, tq: 6500, red: 8800, w: 260, price: 120000, lvl: 5, safe: 4500, bg: 1.15, bp: 8600 }
};
Object.keys(DR.ENGINES).forEach(function (k) { DR.ENGINES[k].id = k; });

// ---------------------------------------------------------------------------
// TRANSMISSIONS
//  type: manual | auto | seq | dct     shift: seconds of torque interruption
//  maxTq: input torque the box holds (Nm)  adj: individual ratios adjustable
// ---------------------------------------------------------------------------
DR.TRANS = {
  m5_light: { name: '5-Speed Manual',            type: 'manual', ratios: [3.59, 2.06, 1.36, 1.03, 0.83], shift: 0.38, maxTq: 460,  eff: 0.86, price: 1500 },
  m5_t5_4:  { name: '5-Speed T5 (4-cyl)',        type: 'manual', ratios: [3.97, 2.34, 1.46, 1.00, 0.79], shift: 0.38, maxTq: 380,  eff: 0.86, price: 1200 },
  m5_t5_v6: { name: '5-Speed T5 (V6)',           type: 'manual', ratios: [3.75, 2.19, 1.41, 1.00, 0.72], shift: 0.38, maxTq: 420,  eff: 0.86, price: 1300 },
  m5_t5_v8: { name: '5-Speed T5 World Class (V8)', type: 'manual', ratios: [3.35, 1.93, 1.29, 1.00, 0.68], shift: 0.38, maxTq: 470,  eff: 0.86, price: 1200 },
  m5_hd:    { name: '5-Speed Manual HD',         type: 'manual', ratios: [2.95, 1.94, 1.34, 1.00, 0.73], shift: 0.36, maxTq: 650,  eff: 0.86, price: 2500 },
  m4_cl:    { name: '4-Speed Close Ratio',       type: 'manual', ratios: [2.32, 1.69, 1.29, 1.00],       shift: 0.40, maxTq: 900,  eff: 0.87, price: 2200 },
  m6:       { name: '6-Speed Manual',            type: 'manual', ratios: [2.66, 1.78, 1.30, 1.00, 0.80, 0.63], shift: 0.33, maxTq: 750,  eff: 0.86, price: 3500 },
  m6_hd:    { name: '6-Speed Manual (Built)',    type: 'manual', ratios: [2.97, 2.07, 1.43, 1.00, 0.84, 0.56], shift: 0.30, maxTq: 1300, eff: 0.86, price: 6000 },
  a4:       { name: '4-Speed Automatic',         type: 'auto',   ratios: [3.06, 1.63, 1.00, 0.70],       shift: 0.28, maxTq: 550,  eff: 0.83, price: 1800, lu: true },
  a6:       { name: '6-Speed Automatic',         type: 'auto',   ratios: [4.03, 2.36, 1.53, 1.15, 0.85, 0.67], shift: 0.22, maxTq: 800,  eff: 0.84, price: 4000, lu: true },
  a8:       { name: '8-Speed Automatic',         type: 'auto',   ratios: [4.71, 3.14, 2.10, 1.67, 1.29, 1.00, 0.84, 0.67], shift: 0.14, maxTq: 1100, eff: 0.85, price: 7000, lu: true },
  // Ford's 10R80 ('18-up Mustang GT, F-150): computer-shifted, so no
  // manual valve body; the factory clutch packs hold ~600 rwhp, built ones
  // (McLeod / Raybestos kits) ~1,500 hp
  a10:      { name: '10-Speed Automatic (10R80)', type: 'auto',  ratios: [4.70, 2.99, 2.15, 1.77, 1.52, 1.28, 1.00, 0.85, 0.69, 0.64], shift: 0.10, maxTq: 900, eff: 0.85, price: 6500, lu: true, tcm: true },
  a10_b:    { name: '10-Speed Automatic (10R80, Built)', type: 'auto', ratios: [4.70, 2.99, 2.15, 1.77, 1.52, 1.28, 1.00, 0.85, 0.69, 0.64], shift: 0.10, maxTq: 1800, eff: 0.85, price: 9500, lu: true, tcm: true },
  a3_400:   { name: '3-Speed Turbo 400 (Built)', type: 'auto',   ratios: [2.48, 1.48, 1.00],             shift: 0.20, maxTq: 2000, eff: 0.85, price: 3500 },
  pg2:      { name: 'Powerglide 2-Speed',        type: 'auto',   ratios: [1.76, 1.00],                   shift: 0.18, maxTq: 2600, eff: 0.87, price: 4500 },
  a2_pg:    { name: '2-Speed Powerglide',        type: 'auto',   ratios: [1.82, 1.00],                   shift: 0.30, maxTq: 450,  eff: 0.82, price: 900 },
  dct6:     { name: '6-Speed Dual-Clutch',       type: 'dct',    ratios: [4.06, 2.30, 1.60, 1.25, 1.00, 0.80], shift: 0.10, maxTq: 800,  eff: 0.88, price: 10000 },
  dct7:     { name: '7-Speed Dual-Clutch',       type: 'dct',    ratios: [3.36, 2.10, 1.49, 1.13, 0.92, 0.75, 0.63], shift: 0.06, maxTq: 900,  eff: 0.88, price: 12000 },
  seq6:     { name: '6-Speed Sequential',        type: 'seq',    ratios: [2.90, 2.00, 1.50, 1.20, 1.00, 0.86], shift: 0.08, maxTq: 1500, eff: 0.90, price: 14000, adj: true },
  // heavy-duty factory boxes for the cars that make the most torque stock
  m6_tr:    { name: '6-Speed Manual (TR6060)',   type: 'manual', ratios: [2.26, 1.58, 1.19, 1.00, 0.77, 0.63], shift: 0.33, maxTq: 950,  eff: 0.86, price: 4500 },
  a4_hd:    { name: '4-Speed Automatic HD (4R100)', type: 'auto', ratios: [2.71, 1.54, 1.00, 0.71],    shift: 0.28, maxTq: 900,  eff: 0.83, price: 2800, lu: true },
  a6_hd:    { name: '6-Speed Automatic HD (68RFE)', type: 'auto', ratios: [3.23, 1.84, 1.41, 1.00, 0.82, 0.63], shift: 0.24, maxTq: 1600, eff: 0.83, price: 6000, lu: true },
  // behind a Cummins (dsl: offered only behind a diesel): a built 68RFE
  // (~900 hp), the 4-speed 48RE the 1,000-1,400+ hp trucks run, and the
  // G56 manual (the box holds; its clutch is the weak link)
  a6_68b:   { name: '6-Speed Automatic (68RFE, Built)', type: 'auto', ratios: [3.23, 1.84, 1.41, 1.00, 0.82, 0.63], shift: 0.22, maxTq: 2600, eff: 0.84, price: 6500, lu: true, dsl: true },
  a4_48re:  { name: '4-Speed Automatic (48RE, Built)', type: 'auto', ratios: [2.45, 1.45, 1.00, 0.69], shift: 0.20, maxTq: 4200, eff: 0.85, price: 9500, lu: true, dsl: true },
  m6_g56:   { name: '6-Speed Manual (G56)',      type: 'manual', ratios: [5.94, 3.28, 1.98, 1.32, 1.00, 0.74], shift: 0.5, maxTq: 1700, eff: 0.87, price: 3500, dsl: true },
  // factory boxes offered only at the dealer (the other choice when buying)
  a5_z:     { name: '5-Speed Automatic (RE5R05A)', type: 'auto', ratios: [3.83, 2.36, 1.53, 1.00, 0.83], shift: 0.30, maxTq: 650, eff: 0.83, price: 2500, lu: true },
  a3_th:    { name: '3-Speed Automatic (Turbo 400)', type: 'auto', ratios: [2.48, 1.48, 1.00],         shift: 0.30, maxTq: 900, eff: 0.83, price: 1500 },
  a3_727:   { name: '3-Speed Automatic (TorqueFlite 727)', type: 'auto', ratios: [2.45, 1.45, 1.00],   shift: 0.30, maxTq: 900, eff: 0.83, price: 1500 },
  m3_col:   { name: '3-Speed Manual (Column Shift)', type: 'manual', ratios: [2.47, 1.53, 1.00],       shift: 0.55, maxTq: 500, eff: 0.88, price: 600 },
  m5_nv:    { name: '5-Speed Manual (NV3500)',   type: 'manual', ratios: [4.02, 2.32, 1.40, 1.00, 0.73], shift: 0.45, maxTq: 450, eff: 0.86, price: 1800 },
  // Transaxles: gearbox and differential in one case, for an engine that
  // sits sideways (front-drive, and AWD cars built from them). Smaller
  // gears and a diff in the case: they hold less than a rear-drive box.
  tx5:      { name: '5-Speed Manual Transaxle',  type: 'manual', ratios: [3.25, 1.90, 1.27, 0.94, 0.76], shift: 0.38, maxTq: 400,  eff: 0.86, price: 1200, mount: 'T' },
  tx5_hd:   { name: 'HD 5-Speed Transaxle',      type: 'manual', ratios: [3.38, 1.76, 1.18, 0.89, 0.71], shift: 0.37, maxTq: 600,  eff: 0.86, price: 2500, mount: 'T' },
  tx6:      { name: '6-Speed Manual Transaxle',  type: 'manual', ratios: [3.36, 2.09, 1.47, 1.10, 0.89, 0.73], shift: 0.35, maxTq: 550, eff: 0.86, price: 3500, mount: 'T' },
  tx6_hd:   { name: '6-Speed Transaxle (Built, Straight-Cut)', type: 'manual', ratios: [2.92, 2.05, 1.52, 1.17, 0.94, 0.78], shift: 0.30, maxTq: 1000, eff: 0.86, price: 6500, mount: 'T' },
  tx4a:     { name: '4-Speed Automatic Transaxle', type: 'auto', ratios: [2.92, 1.57, 1.00, 0.71],   shift: 0.28, maxTq: 450,  eff: 0.82, price: 1800, lu: true, mount: 'T' },
  txdct:    { name: '6-Speed DSG Transaxle',     type: 'dct',    ratios: [3.46, 2.05, 1.30, 0.90, 0.91, 0.76], shift: 0.10, maxTq: 700, eff: 0.88, price: 9000, mount: 'T' },
  txseq:    { name: '6-Speed Sequential Transaxle', type: 'seq', ratios: [2.92, 2.05, 1.58, 1.26, 1.04, 0.88], shift: 0.08, maxTq: 1200, eff: 0.90, price: 15000, adj: true, mount: 'T' },
  // lu: has the hydraulic circuit for a lockup converter (electronic factory
  // automatics and the billet race boxes; a plain Powerglide or TH400 doesn't)
  // what the fastest cars really run (maxTq ~ the builders' hp ratings):
  // converter automatics for turbo/blown Pro Mod and Radial vs Tire (ATI
  // SuperGlide 4 past 2500 hp, Max Duty Outlaw TH400 3500 hp), clutchless
  // 5-speeds (Liberty, G-Force) for Pro Stock and nitrous cars, a clutched
  // dog box for heavy sportsman cars, and big sequentials for the 2000 hp
  // import builds
  pg_pm:    { name: 'Pro Mod Powerglide (Billet Case)', type: 'auto', ratios: [1.65, 1.00],              shift: 0.15, maxTq: 3900, eff: 0.88, price: 8500, lu: true },
  a3_pm:    { name: 'Pro Mod 3-Speed TH400 (Billet)', type: 'auto',   ratios: [1.86, 1.31, 1.00],        shift: 0.16, maxTq: 4300, eff: 0.86, price: 9500, lu: true },
  dog4:     { name: 'Clutched 4-Speed Dog Box',  type: 'manual', ratios: [2.48, 1.75, 1.33, 1.00],       shift: 0.14, maxTq: 2300, eff: 0.90, price: 9000 },
  seq6_hd:  { name: 'Heavy-Duty 6-Speed Sequential', type: 'seq', ratios: [2.66, 1.86, 1.43, 1.17, 1.00, 0.86], shift: 0.06, maxTq: 2400, eff: 0.90, price: 22000, adj: true },
  cl5:      { name: 'Clutchless 5-Speed (Pro Stock)', type: 'seq', ratios: [2.60, 1.90, 1.50, 1.22, 1.00], shift: 0.03, maxTq: 3200, eff: 0.92, price: 26000, adj: true },
  lenco5:   { name: 'Lenco 5-Speed Air-Shift',   type: 'seq',    ratios: [2.39, 1.69, 1.31, 1.12, 1.00], shift: 0.04, maxTq: 4500, eff: 0.91, price: 30000, adj: true }
};
// The other gearbox a car could be ordered with, and what the factory
// charged for it over (or under) the one the game gives it
DR.TRANS_CHOICE = {
  stang15: [['a10', 1595]], fox: [['a4', 600]], fox23: [['a4', 600]],
  camaro6: [['a4', 750]], camaro: [['a4', 750]], vette5: [['a4', 0]],
  camss: [['m6_tr', -1185]], hellcat: [['m6_tr', -1995]], supra: [['a4', 0]],
  ronin: [['tx4a', 800]], pip: [['tx4a', 800]], mira: [['a4', 900]], silvia: [['a4', 900]], rx7: [['a4', 900]],
  volta: [['txdct', 1100]], z35: [['a5_z', 1000]],
  chevelle: [['a3_th', 250]], cuda: [['a3_727', 250]], charger: [['m4_cl', 0]], nova: [['m4_cl', 0]], belair: [['m3_col', -190]],
  hauler: [['m5_nv', -900]],
  // the G56 was the standard box; the 68RFE cost $2,695 more
  diesel: [['m6_g56', -2695]]
};
DR.TRANS_SHOP = ['m5_t5_v8', 'm5_hd', 'm4_cl', 'm6', 'm6_hd', 'dog4', 'a4', 'a6', 'a8', 'a10', 'a10_b', 'a3_400', 'pg2', 'pg_pm', 'a3_pm', 'dct7', 'seq6', 'seq6_hd', 'cl5', 'lenco5',
  'a6_68b', 'a4_48re', 'm6_g56',
  'tx5', 'tx5_hd', 'tx6', 'tx6_hd', 'tx4a', 'txdct', 'txseq'];

// ---------------------------------------------------------------------------
// TIRES (driven axle)
//  mu: peak friction on a prepped strip   optP: ideal pressure psi
//  slip: slip ratio at peak grip          fall: grip lost when spinning hard
//  fk: how fast grip falls away past the peak (slip ratio for ~63% of fall;
//      street tires fade gently like the textbook dry-tarmac curve, drag
//      radials are 'hook or spin')
//  r: rolling radius m   m: rotating mass kg (pair)
//  topt: ideal temp C    cold: grip lost when stone cold
// ---------------------------------------------------------------------------
DR.TIRES = {
  st_195: { name: 'Economy 195/60R15',         kind: 'Street',     lat: 0.84, mu: 1.25, optP: 32, slip: 0.11, fall: 0.20, fk: 1.2, r: 0.300, m: 18, topt: 45, cold: 0.03, price: 300 },
  st_225: { name: 'Sport 225/45R17',           kind: 'Street',     lat: 0.90, mu: 1.35, optP: 32, slip: 0.11, fall: 0.20, fk: 1.2, r: 0.317, m: 20, topt: 50, cold: 0.04, price: 500 },
  st_255: { name: 'Performance 255/40R18',     kind: 'Street',     lat: 1.00, mu: 1.42, optP: 32, slip: 0.12, fall: 0.20, fk: 1.2, r: 0.330, m: 22, topt: 55, cold: 0.05, price: 800 },
  st_305: { name: 'Performance 305/30R20',     kind: 'Street',     lat: 1.06, mu: 1.48, optP: 32, slip: 0.12, fall: 0.20, fk: 1.2, r: 0.346, m: 26, topt: 55, cold: 0.06, price: 1100 },
  dr_245: { name: 'Budget Drag Radial 245/50R16', kind: 'Drag Radial',lat: 0.82, mu: 1.65, optP: 20, slip: 0.13, fall: 0.25, fk: 0.75, r: 0.317, m: 22, topt: 55, cold: 0.12, price: 650 },
  dr_275: { name: 'Drag Radial 275/40R17',     kind: 'Drag Radial',lat: 0.84, mu: 1.85, optP: 18, slip: 0.13, fall: 0.26, fk: 0.7, r: 0.330, m: 24, topt: 60, cold: 0.15, price: 900 },
  dr_315: { name: 'Drag Radial 315/60R15',     kind: 'Drag Radial',lat: 0.85, mu: 2.10, optP: 17, slip: 0.13, fall: 0.26, fk: 0.7, r: 0.345, m: 26, topt: 60, cold: 0.16, price: 1300, lvl: 3 },
  ets_28: { name: 'ET Street Slick 28x10.5',   kind: 'Slick',      lat: 0.76, mu: 2.40, optP: 14, slip: 0.15, fall: 0.28, fk: 0.9, r: 0.356, m: 24, topt: 70, cold: 0.24, price: 1600, lvl: 3 },
  sl_31:  { name: 'Drag Slick 31x13',          kind: 'Slick',      lat: 0.72, mu: 2.80, optP: 11, slip: 0.17, fall: 0.30, fk: 1.0, r: 0.394, m: 28, topt: 75, cold: 0.28, price: 2600, lvl: 4 },
  sl_33:  { name: 'Drag Slick 33x16',          kind: 'Slick',      lat: 0.70, mu: 3.20, optP: 9,  slip: 0.18, fall: 0.32, fk: 1.0, r: 0.419, m: 32, topt: 78, cold: 0.30, price: 4200, lvl: 4 },
  sl_36:  { name: 'Pro Slick 36x17',           kind: 'Slick',      lat: 0.66, mu: 3.60, optP: 7,  slip: 0.19, fall: 0.32, fk: 1.0, r: 0.457, m: 38, topt: 80, cold: 0.32, price: 7500, lvl: 5 },
  // road-course tires: stiff sidewalls and sticky tread for corners. lat:
  // peak cornering grip (mu) on a dry, unprepped circuit; mu: the drag
  // launch grip on a prepped strip (as the drag tires)
  tr_255: { name: 'Track Tire 255/40R17 (R-Compound)', kind: 'Track', lat: 1.10, mu: 1.55, optP: 30, slip: 0.10, fall: 0.22, fk: 1.1, r: 0.320, m: 21, topt: 70, cold: 0.12, price: 1200, lvl: 2 },
  tr_315: { name: 'Track Tire 315/30R18 (R-Compound)', kind: 'Track', lat: 1.15, mu: 1.62, optP: 30, slip: 0.10, fall: 0.22, fk: 1.1, r: 0.335, m: 24, topt: 72, cold: 0.14, price: 1800, lvl: 3 },
  rr_slk: { name: 'Road Race Slick 300/680R18',        kind: 'Race Slick', lat: 1.42, mu: 1.75, optP: 26, slip: 0.10, fall: 0.24, fk: 1.0, r: 0.340, m: 22, topt: 80, cold: 0.25, price: 3200, lvl: 4 },
};
// Wheels & tires (Nov 14 rework): every tire's real size (M/T / Hoosier
// spec sheets: rim diameter, the wheel widths it is approved for, section
// width in inches). Tires added in the rework follow the same fields.
(function () {
  var SZ = {
    st_195: [15, 5.5, 7, 7.7], st_225: [17, 7, 8.5, 8.9], st_255: [18, 8.5, 9.5, 10.0], st_305: [20, 10, 11, 12.0],
    dr_245: [16, 7, 8.5, 9.6], dr_275: [17, 9, 11, 10.9], dr_315: [15, 8.5, 11, 13.3],
    ets_28: [15, 9, 11, 12.5], sl_31: [15, 12, 14, 15.7], sl_33: [15, 15, 17, 20.0], sl_36: [16, 15, 16, 19.0],
    tr_255: [17, 8.5, 9.5, 10.0], tr_315: [18, 10.5, 11.5, 12.4], rr_slk: [18, 10.5, 12, 11.8]
  };
  for (var k in SZ) { var t = DR.TIRES[k]; t.rim = SZ[k][0]; t.wmin = SZ[k][1]; t.wmax = SZ[k][2]; t.sec = SZ[k][3]; }
  DR.TIRES.sl_33.name = 'Drag Slick 33x16.5';
  // new in the rework
  var add = {
    dr_275s: { name: 'Drag Radial 275/60R15', kind: 'Drag Radial', lat: 0.84, mu: 1.90, optP: 17, slip: 0.13, fall: 0.26, fk: 0.7, r: 0.358, m: 27, topt: 60, cold: 0.15, price: 850, rim: 15, wmin: 7.5, wmax: 9.5, sec: 11.1 },
    rsl_28: { name: 'Radial Slick 28x10.5R15', kind: 'Radial Slick', lat: 0.78, mu: 2.35, optP: 16, slip: 0.14, fall: 0.27, fk: 0.8, r: 0.356, m: 26, topt: 65, cold: 0.2, price: 1900, lvl: 3, rim: 15, wmin: 10, wmax: 12, sec: 12.2 },
    rsl_31: { name: 'Radial Slick 31x13.5R15', kind: 'Radial Slick', lat: 0.76, mu: 2.75, optP: 16, slip: 0.15, fall: 0.28, fk: 0.85, r: 0.405, m: 37, topt: 68, cold: 0.24, price: 2800, lvl: 4, rim: 15, wmin: 12, wmax: 14, sec: 16.3 },
    // (front-drive compacts: the narrow drag radial and the 24.5 slick they
    // run; Brembo cars: an 18 in drag radial)
    dr_225: { name: 'Drag Radial 225/50R15', kind: 'Drag Radial', lat: 0.82, mu: 1.60, optP: 20, slip: 0.13, fall: 0.25, fk: 0.75, r: 0.306, m: 19, topt: 55, cold: 0.12, price: 600, rim: 15, wmin: 6, wmax: 8, sec: 9.1 },
    sl_24: { name: 'Drag Slick 24.5x8.0-15', kind: 'Slick', lat: 0.72, mu: 2.00, optP: 12, slip: 0.15, fall: 0.28, fk: 0.9, r: 0.311, m: 15, topt: 70, cold: 0.22, price: 1400, lvl: 3, rim: 15, wmin: 7, wmax: 8.5, sec: 9.6 },
    // (the classic front-drive drag slick: it needs the fenders rolled
    // and pulled, or a wide front end, on a compact)
    sl_26: { name: 'Drag Slick 26x10.0-15', kind: 'Slick', lat: 0.72, mu: 2.25, optP: 12, slip: 0.15, fall: 0.28, fk: 0.9, r: 0.330, m: 20, topt: 70, cold: 0.23, price: 1500, lvl: 3, rim: 15, wmin: 8.5, wmax: 10, sec: 11.6 },
    // more real sizes (Nov 15, Mickey Thompson ET Street R / S/S and ET
    // Drag specs: section, outside diameter, approved rims, weight a pair)
    dr_255: { name: 'Drag Radial 255/60R15', kind: 'Drag Radial', lat: 0.83, mu: 1.75, optP: 18, slip: 0.13, fall: 0.26, fk: 0.72, r: 0.349, m: 24, topt: 58, cold: 0.14, price: 750, rim: 15, wmin: 7, wmax: 9, sec: 10.3 },
    dr_295: { name: 'Drag Radial 295/65R15', kind: 'Drag Radial', lat: 0.84, mu: 2.00, optP: 17, slip: 0.13, fall: 0.26, fk: 0.7, r: 0.384, m: 31, topt: 60, cold: 0.16, price: 1100, lvl: 2, rim: 15, wmin: 8, wmax: 10.5, sec: 12.1 },
    dr_315b: { name: 'Drag Radial 315/35R17', kind: 'Drag Radial', lat: 0.86, mu: 2.00, optP: 18, slip: 0.13, fall: 0.26, fk: 0.7, r: 0.329, m: 27, topt: 60, cold: 0.15, price: 1250, lvl: 2, rim: 17, wmin: 10.5, wmax: 12.5, sec: 12.4 },
    dr_315c: { name: 'Drag Radial 315/40R18', kind: 'Drag Radial', lat: 0.86, mu: 2.05, optP: 18, slip: 0.13, fall: 0.26, fk: 0.7, r: 0.359, m: 29, topt: 60, cold: 0.15, price: 1400, lvl: 3, rim: 18, wmin: 10.5, wmax: 12.5, sec: 12.6 },
    dr_305t: { name: 'Drag Radial 305/35R20', kind: 'Drag Radial', lat: 0.86, mu: 1.95, optP: 18, slip: 0.13, fall: 0.26, fk: 0.7, r: 0.367, m: 31, topt: 60, cold: 0.15, price: 1600, lvl: 3, rim: 20, wmin: 10, wmax: 12, sec: 11.8 },
    sl_265: { name: 'Drag Slick 26x8.5-15', kind: 'Slick', lat: 0.72, mu: 2.10, optP: 12, slip: 0.15, fall: 0.28, fk: 0.9, r: 0.329, m: 17, topt: 70, cold: 0.22, price: 1450, lvl: 3, rim: 15, wmin: 7, wmax: 9, sec: 9.9 },
    sl_28: { name: 'Drag Slick 28x9.0-15', kind: 'Slick', lat: 0.72, mu: 2.30, optP: 12, slip: 0.15, fall: 0.28, fk: 0.9, r: 0.347, m: 20, topt: 70, cold: 0.23, price: 1500, lvl: 3, rim: 15, wmin: 7.5, wmax: 9.5, sec: 10.8 },
    sl_295: { name: 'Drag Slick 29.5x10.5-15', kind: 'Slick', lat: 0.71, mu: 2.55, optP: 11, slip: 0.16, fall: 0.29, fk: 0.95, r: 0.380, m: 23, topt: 72, cold: 0.25, price: 1900, lvl: 4, rim: 15, wmin: 9, wmax: 12, sec: 13.1 },
    sl_32: { name: 'Drag Slick 32x14.0-15', kind: 'Slick', lat: 0.70, mu: 3.00, optP: 10, slip: 0.18, fall: 0.31, fk: 1.0, r: 0.404, m: 30, topt: 76, cold: 0.29, price: 3200, lvl: 4, rim: 15, wmin: 13, wmax: 15, sec: 17.2 },
    dr_305: { name: 'Drag Radial 305/45R18', kind: 'Drag Radial', lat: 0.85, mu: 1.95, optP: 18, slip: 0.13, fall: 0.26, fk: 0.7, r: 0.369, m: 29, topt: 60, cold: 0.15, price: 1250, lvl: 3, rim: 18, wmin: 9.5, wmax: 11.5, sec: 11.8 },
    fr_26: { name: 'Front Runner 26x4.0-15', kind: 'Front Runner', lat: 0.6, mu: 0.9, optP: 30, slip: 0.12, fall: 0.3, fk: 1, r: 0.331, m: 11, topt: 40, cold: 0.05, price: 500, rim: 15, wmin: 3.5, wmax: 4, sec: 6.2, roll: 0.75 },
    fr_26b: { name: 'Front Runner 26x4.0-17', kind: 'Front Runner', lat: 0.6, mu: 0.9, optP: 30, slip: 0.12, fall: 0.3, fk: 1, r: 0.337, m: 10, topt: 40, cold: 0.05, price: 550, rim: 17, wmin: 3.5, wmax: 4, sec: 5.4, roll: 0.75 },
    fr_28: { name: 'Front Runner 28x4.5-15', kind: 'Front Runner', lat: 0.6, mu: 0.9, optP: 30, slip: 0.12, fall: 0.3, fk: 1, r: 0.356, m: 12, topt: 40, cold: 0.05, price: 600, rim: 15, wmin: 3.5, wmax: 4.5, sec: 7.2, roll: 0.75 },
    fr_18: { name: 'Front Runner 26x6.0R18', kind: 'Front Runner', lat: 0.66, mu: 1.0, optP: 32, slip: 0.12, fall: 0.3, fk: 1, r: 0.330, m: 14, topt: 40, cold: 0.05, price: 650, rim: 18, wmin: 4.5, wmax: 6, sec: 7.0, roll: 0.8 },
    // road-course R-compounds in the sizes the spec series run (Hoosier R7,
    // tiresize.com Nov 2026): the Spec Miata 205/50R15 (15 x 5.5-7.5 in,
    // 22.8 in tall, 17 lb, $225 a tire) and a 20 in one for big-brake cars
    // (305/30R20: 20 x 10-11 in, 27.1 in tall, 27 lb, $586)
    tr_205: { name: 'Track Tire 205/50R15 (R-Compound)', kind: 'Track', lat: 1.06, mu: 1.45, optP: 30, slip: 0.10, fall: 0.22, fk: 1.1, r: 0.290, m: 16, topt: 68, cold: 0.11, price: 900, lvl: 2, rim: 15, wmin: 5.5, wmax: 7.5, sec: 8.5 },
    tr_305: { name: 'Track Tire 305/30R20 (R-Compound)', kind: 'Track', lat: 1.15, mu: 1.60, optP: 30, slip: 0.10, fall: 0.22, fk: 1.1, r: 0.344, m: 25, topt: 72, cold: 0.14, price: 2300, lvl: 3, rim: 20, wmin: 10, wmax: 11, sec: 12.2 },
    // the pickups' own factory tires (Nov 28; factory only, not in the shop):
    // the SVT Lightning's P295/45ZR18 performance tire (Mavis, Goodyear
    // fitment), the Ram 2500's LT265/70R17 all-season light-truck tire (Big O
    // fitment, 2010 SLT crew cab) and the C1500's P235/75R15 all-season
    // (Goodyear fitment); their real height (r) gears the trucks as built
    pf_295: { name: 'Performance 295/45ZR18', kind: 'Street', lat: 1.00, mu: 1.42, optP: 32, slip: 0.12, fall: 0.20, fk: 1.2, r: 0.361, m: 24, topt: 55, cold: 0.05, price: 900, rim: 18, wmin: 9.5, wmax: 11, sec: 11.6, factory: true },
    lt_265: { name: 'All-season LT265/70R17', kind: 'Street', lat: 0.80, mu: 1.20, optP: 50, slip: 0.11, fall: 0.20, fk: 1.2, r: 0.401, m: 25, topt: 40, cold: 0.03, price: 600, rim: 17, wmin: 7, wmax: 9, sec: 10.4, factory: true },
    as_235: { name: 'All-season P235/75R15', kind: 'Street', lat: 0.82, mu: 1.22, optP: 35, slip: 0.11, fall: 0.20, fk: 1.2, r: 0.367, m: 17, topt: 40, cold: 0.03, price: 300, rim: 15, wmin: 6, wmax: 8, sec: 9.3, factory: true },
    // ---- the full range (Nov 28, docs/features/big-wheels.md): real sizes,
    // heights (r), section widths, approved wheel widths and weights from the
    // makers' spec tables; grip from the type and width, between the tires
    // above. Street: Yokohama A052 (195/50R15), Falken RT660 (15-16), Nitto NT555 G2 (17-18), Michelin
    // Pilot Sport 4S (19-21), Nitto Invo (22-24); trucks: Nitto NT420V.
    st_205: { name: 'Sport 205/50R15', kind: 'Street', lat: 0.86, mu: 1.28, optP: 32, slip: 0.11, fall: 0.20, fk: 1.2, r: 0.293, m: 18, topt: 48, cold: 0.03, price: 400, rim: 15, wmin: 5.5, wmax: 7.5, sec: 8.4 },
    st_195b: { name: 'Sport 195/50R15', kind: 'Street', lat: 0.88, mu: 1.30, optP: 32, slip: 0.11, fall: 0.20, fk: 1.2, r: 0.287, m: 16, topt: 50, cold: 0.03, price: 350, rim: 15, wmin: 5.5, wmax: 7, sec: 8.0 },
    st_225b: { name: 'Sport 225/50R16', kind: 'Street', lat: 0.90, mu: 1.35, optP: 32, slip: 0.11, fall: 0.20, fk: 1.2, r: 0.316, m: 23, topt: 50, cold: 0.04, price: 450, rim: 16, wmin: 6, wmax: 8, sec: 9.2 },
    st_275: { name: 'Performance 275/40R17', kind: 'Street', lat: 1.02, mu: 1.44, optP: 32, slip: 0.12, fall: 0.20, fk: 1.2, r: 0.326, m: 27, topt: 55, cold: 0.05, price: 700, rim: 17, wmin: 9, wmax: 11, sec: 10.9 },
    st_225c: { name: 'Sport 225/40R18', kind: 'Street', lat: 0.90, mu: 1.35, optP: 32, slip: 0.11, fall: 0.20, fk: 1.2, r: 0.319, m: 22, topt: 50, cold: 0.04, price: 600, rim: 18, wmin: 7.5, wmax: 9, sec: 9.1 },
    st_285: { name: 'Performance 285/35R18', kind: 'Street', lat: 1.03, mu: 1.45, optP: 32, slip: 0.12, fall: 0.20, fk: 1.2, r: 0.329, m: 28, topt: 55, cold: 0.05, price: 900, rim: 18, wmin: 9.5, wmax: 11, sec: 11.4 },
    st_245: { name: 'Sport 245/35R19', kind: 'Street', lat: 0.97, mu: 1.40, optP: 32, slip: 0.12, fall: 0.20, fk: 1.2, r: 0.328, m: 22, topt: 52, cold: 0.05, price: 800, rim: 19, wmin: 8, wmax: 9.5, sec: 9.8 },
    st_295: { name: 'Performance 295/30R19', kind: 'Street', lat: 1.05, mu: 1.47, optP: 32, slip: 0.12, fall: 0.20, fk: 1.2, r: 0.330, m: 26, topt: 55, cold: 0.06, price: 1000, rim: 19, wmin: 10, wmax: 11, sec: 11.9 },
    st_275b: { name: 'Performance 275/40R20', kind: 'Street', lat: 1.02, mu: 1.44, optP: 32, slip: 0.12, fall: 0.20, fk: 1.2, r: 0.364, m: 29, topt: 55, cold: 0.05, price: 1000, rim: 20, wmin: 9, wmax: 11, sec: 10.9 },
    st_325: { name: 'Performance 325/25R21', kind: 'Street', lat: 1.08, mu: 1.50, optP: 32, slip: 0.12, fall: 0.20, fk: 1.2, r: 0.348, m: 26, topt: 55, cold: 0.06, price: 1300, rim: 21, wmin: 11.5, wmax: 12.5, sec: 13.2 },
    st_245b: { name: 'Sport 245/30R22', kind: 'Street', lat: 0.97, mu: 1.40, optP: 32, slip: 0.12, fall: 0.20, fk: 1.2, r: 0.353, m: 24, topt: 52, cold: 0.05, price: 1000, rim: 22, wmin: 8, wmax: 9, sec: 9.6 },
    st_285b: { name: 'Performance 285/30R22', kind: 'Street', lat: 1.03, mu: 1.45, optP: 32, slip: 0.12, fall: 0.20, fk: 1.2, r: 0.366, m: 30, topt: 55, cold: 0.05, price: 1200, rim: 22, wmin: 9.5, wmax: 10.5, sec: 11.2 },
    st_275c: { name: 'Performance 275/25R24', kind: 'Street', lat: 1.02, mu: 1.44, optP: 32, slip: 0.12, fall: 0.20, fk: 1.2, r: 0.374, m: 27, topt: 55, cold: 0.05, price: 1300, rim: 24, wmin: 10, wmax: 10, sec: 10.6 },
    tk_285: { name: 'Truck 285/45R22', kind: 'Street', lat: 0.88, mu: 1.30, optP: 35, slip: 0.11, fall: 0.20, fk: 1.2, r: 0.408, m: 38, topt: 45, cold: 0.03, price: 1000, rim: 22, wmin: 9, wmax: 10.5, sec: 11.2 },
    tk_305: { name: 'Truck 305/35R24', kind: 'Street', lat: 0.88, mu: 1.30, optP: 35, slip: 0.11, fall: 0.20, fk: 1.2, r: 0.412, m: 43, topt: 45, cold: 0.03, price: 1300, rim: 24, wmin: 10, wmax: 12, sec: 12.3 },
    // track R-compounds (Nitto NT01, Toyo R888R: made 13-20 in, none bigger;
    // the 195/50R15 is the R888R)
    tr_195: { name: 'Track Tire 195/50R15 (R-Compound)', kind: 'Track', lat: 1.05, mu: 1.43, optP: 30, slip: 0.10, fall: 0.22, fk: 1.1, r: 0.288, m: 17, topt: 68, cold: 0.11, price: 850, lvl: 2, rim: 15, wmin: 5.5, wmax: 7, sec: 7.9 },
    tr_225: { name: 'Track Tire 225/45R16 (R-Compound)', kind: 'Track', lat: 1.07, mu: 1.48, optP: 30, slip: 0.10, fall: 0.22, fk: 1.1, r: 0.304, m: 20, topt: 68, cold: 0.11, price: 1000, lvl: 2, rim: 16, wmin: 7, wmax: 8.5, sec: 8.9 },
    tr_225b: { name: 'Track Tire 225/45R17 (R-Compound)', kind: 'Track', lat: 1.07, mu: 1.48, optP: 30, slip: 0.10, fall: 0.22, fk: 1.1, r: 0.315, m: 21, topt: 68, cold: 0.11, price: 1100, lvl: 2, rim: 17, wmin: 7, wmax: 8.5, sec: 8.9 },
    tr_225c: { name: 'Track Tire 225/40R18 (R-Compound)', kind: 'Track', lat: 1.08, mu: 1.49, optP: 30, slip: 0.10, fall: 0.22, fk: 1.1, r: 0.319, m: 22, topt: 68, cold: 0.11, price: 1300, lvl: 2, rim: 18, wmin: 7.5, wmax: 9, sec: 9.1 },
    tr_275: { name: 'Track Tire 275/35R18 (R-Compound)', kind: 'Track', lat: 1.12, mu: 1.57, optP: 30, slip: 0.10, fall: 0.22, fk: 1.1, r: 0.324, m: 26, topt: 70, cold: 0.12, price: 1500, lvl: 3, rim: 18, wmin: 9, wmax: 11, sec: 10.9 },
    tr_285: { name: 'Track Tire 285/35R19 (R-Compound)', kind: 'Track', lat: 1.13, mu: 1.58, optP: 30, slip: 0.10, fall: 0.22, fk: 1.1, r: 0.341, m: 28, topt: 70, cold: 0.13, price: 1900, lvl: 3, rim: 19, wmin: 9.5, wmax: 11, sec: 11.4 },
    tr_325: { name: 'Track Tire 325/30R19 (R-Compound)', kind: 'Track', lat: 1.16, mu: 1.63, optP: 30, slip: 0.10, fall: 0.22, fk: 1.1, r: 0.339, m: 29, topt: 72, cold: 0.14, price: 2100, lvl: 3, rim: 19, wmin: 11, wmax: 12, sec: 13.0 },
    tr_285b: { name: 'Track Tire 285/35R20 (R-Compound)', kind: 'Track', lat: 1.13, mu: 1.58, optP: 30, slip: 0.10, fall: 0.22, fk: 1.1, r: 0.354, m: 30, topt: 70, cold: 0.13, price: 2100, lvl: 3, rim: 20, wmin: 9.5, wmax: 11, sec: 11.4 },
    // drag radials (Mickey Thompson ET Street R / S/S; Nitto NT555RII for the
    // 315/35R20 and the 305/40R22, the only 22 in drag radial made)
    dr_305s: { name: 'Drag Radial 305/45R17', kind: 'Drag Radial', lat: 0.85, mu: 1.95, optP: 18, slip: 0.13, fall: 0.26, fk: 0.7, r: 0.357, m: 30, topt: 60, cold: 0.15, price: 1150, lvl: 2, rim: 17, wmin: 9.5, wmax: 11.5, sec: 11.7 },
    dr_285: { name: 'Drag Radial 285/35R19', kind: 'Drag Radial', lat: 0.86, mu: 1.90, optP: 18, slip: 0.13, fall: 0.26, fk: 0.7, r: 0.343, m: 29, topt: 60, cold: 0.15, price: 1500, lvl: 3, rim: 19, wmin: 9.5, wmax: 11, sec: 11.6 },
    dr_325: { name: 'Drag Radial 325/30R19', kind: 'Drag Radial', lat: 0.86, mu: 2.05, optP: 18, slip: 0.13, fall: 0.26, fk: 0.7, r: 0.343, m: 33, topt: 60, cold: 0.15, price: 1700, lvl: 3, rim: 19, wmin: 11, wmax: 12, sec: 12.9 },
    dr_315d: { name: 'Drag Radial 315/35R20', kind: 'Drag Radial', lat: 0.86, mu: 2.05, optP: 18, slip: 0.13, fall: 0.26, fk: 0.7, r: 0.364, m: 31, topt: 60, cold: 0.15, price: 1700, lvl: 3, rim: 20, wmin: 10.5, wmax: 12.5, sec: 12.6 },
    dr_305x: { name: 'Drag Radial 305/40R22', kind: 'Drag Radial', lat: 0.86, mu: 2.00, optP: 18, slip: 0.13, fall: 0.26, fk: 0.7, r: 0.401, m: 35, topt: 60, cold: 0.15, price: 1700, lvl: 3, rim: 22, wmin: 10, wmax: 12, sec: 12.3 },
    // radial slicks for big-brake cars (M/T Pro Bracket Radial 17, 18, 20 in)
    rsl_28b: { name: 'Radial Slick 28x10.5R17', kind: 'Radial Slick', lat: 0.78, mu: 2.30, optP: 16, slip: 0.14, fall: 0.27, fk: 0.8, r: 0.356, m: 28, topt: 65, cold: 0.2, price: 2100, lvl: 3, rim: 17, wmin: 9, wmax: 11, sec: 11.7 },
    rsl_29: { name: 'Radial Slick 29x10.5R18', kind: 'Radial Slick', lat: 0.78, mu: 2.32, optP: 16, slip: 0.14, fall: 0.27, fk: 0.8, r: 0.368, m: 29, topt: 65, cold: 0.2, price: 2400, lvl: 3, rim: 18, wmin: 9, wmax: 11, sec: 11.8 },
    rsl_29b: { name: 'Radial Slick 29x11.5R20', kind: 'Radial Slick', lat: 0.78, mu: 2.33, optP: 16, slip: 0.14, fall: 0.27, fk: 0.8, r: 0.364, m: 31, topt: 65, cold: 0.2, price: 2600, lvl: 3, rim: 20, wmin: 9, wmax: 11, sec: 12.0 },
    // short front runners for small cars (M/T ET Front 22.5x4.5-15, 24x4.5-15)
    fr_22: { name: 'Front Runner 22.5x4.5-15', kind: 'Front Runner', lat: 0.6, mu: 0.9, optP: 30, slip: 0.12, fall: 0.3, fk: 1, r: 0.286, m: 10, topt: 40, cold: 0.05, price: 450, rim: 15, wmin: 3.5, wmax: 5, sec: 5.1, roll: 0.75 },
    fr_24: { name: 'Front Runner 24x4.5-15', kind: 'Front Runner', lat: 0.6, mu: 0.9, optP: 30, slip: 0.12, fall: 0.3, fk: 1, r: 0.307, m: 10, topt: 40, cold: 0.05, price: 470, rim: 15, wmin: 3.5, wmax: 4, sec: 5.8, roll: 0.75 }
  };
  for (k in add) DR.TIRES[k] = add[k];
  DR.TIRE_SHOP = ['st_195', 'st_225', 'st_255', 'st_305', 'tr_205', 'tr_255', 'tr_315', 'tr_305', 'rr_slk', 'dr_225', 'dr_245', 'dr_255', 'dr_275s', 'dr_275', 'dr_295', 'dr_305', 'dr_315', 'dr_315b', 'dr_315c', 'dr_305t', 'rsl_28', 'rsl_31', 'sl_24', 'sl_265', 'sl_26', 'sl_28', 'ets_28', 'sl_295', 'sl_31', 'sl_32', 'sl_33', 'sl_36', 'fr_26', 'fr_26b', 'fr_28', 'fr_18',
    'st_205', 'st_195b', 'st_225b', 'st_275', 'st_225c', 'st_285', 'st_245', 'st_295', 'st_275b', 'st_325', 'st_245b', 'st_285b', 'st_275c', 'tk_285', 'tk_305',
    'tr_195', 'tr_225', 'tr_225b', 'tr_225c', 'tr_275', 'tr_285', 'tr_325', 'tr_285b', 'dr_305s', 'dr_285', 'dr_325', 'dr_315d', 'dr_305x', 'rsl_28b', 'rsl_29', 'rsl_29b', 'fr_22', 'fr_24'];
  // ---- the tire shop rework (owner, Dec 4: docs/features/tire-shop.md):
  // about 150 sizes from the makers' tables (tire-sizes-data.md). type: the
  // shop's card (Economy, Sport, Performance, Extreme, R-Compound, Road
  // Race Slick, Drag Radial, Street Slick, Radial Slick, Drag Slick, Front
  // Runner, Truck); kind stays what the physics reads. life: how long it
  // lasts against its kind's (the 200-treadwear Extreme 0.75, Economy 1.25).
  // Grip from the game's ladder by width; weight (m, the pair's kg) the
  // makers' where published, else by size; price by the shop's ladder.
  var add2 = {
    ec_19565r15: { name: 'Economy 195/65R15', kind: 'Street', type: 'Economy', lat: 0.84, mu: 1.25, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.318, m: 18, topt: 45, cold: 0.03, price: 300, rim: 15, wmin: 5.5, wmax: 7.0, sec: 7.9, life: 1.25 },
    ec_20555r16: { name: 'Economy 205/55R16', kind: 'Street', type: 'Economy', lat: 0.84, mu: 1.25, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.316, m: 19, topt: 45, cold: 0.03, price: 340, rim: 16, wmin: 5.5, wmax: 7.5, sec: 8.4, life: 1.25 },
    ec_21560r16: { name: 'Economy 215/60R16', kind: 'Street', type: 'Economy', lat: 0.84, mu: 1.25, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.331, m: 20, topt: 45, cold: 0.03, price: 340, rim: 16, wmin: 6.0, wmax: 7.5, sec: 8.7, life: 1.25 },
    ec_21555r17: { name: 'Economy 215/55R17', kind: 'Street', type: 'Economy', lat: 0.84, mu: 1.25, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.334, m: 21, topt: 45, cold: 0.03, price: 380, rim: 17, wmin: 6.0, wmax: 7.5, sec: 8.9, life: 1.25 },
    ec_22550r17: { name: 'Economy 225/50R17', kind: 'Street', type: 'Economy', lat: 0.84, mu: 1.25, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.325, m: 21, topt: 45, cold: 0.03, price: 380, rim: 17, wmin: 6.0, wmax: 8.0, sec: 9.2, life: 1.25 },
    ec_22555r18: { name: 'Economy 225/55R18', kind: 'Street', type: 'Economy', lat: 0.84, mu: 1.25, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.353, m: 23, topt: 45, cold: 0.03, price: 420, rim: 18, wmin: 6.0, wmax: 8.0, sec: 9.2, life: 1.25 },
    ec_23545r18: { name: 'Economy 235/45R18', kind: 'Street', type: 'Economy', lat: 0.84, mu: 1.25, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.334, m: 22, topt: 45, cold: 0.03, price: 420, rim: 18, wmin: 7.5, wmax: 9.0, sec: 9.3, life: 1.25 },
    ec_23550r19: { name: 'Economy 235/50R19', kind: 'Street', type: 'Economy', lat: 0.84, mu: 1.25, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.359, m: 25, topt: 45, cold: 0.03, price: 460, rim: 19, wmin: 6.5, wmax: 8.5, sec: 9.7, life: 1.25 },
    ec_24550r20: { name: 'Economy 245/50R20', kind: 'Street', type: 'Economy', lat: 0.84, mu: 1.25, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.377, m: 27, topt: 45, cold: 0.03, price: 500, rim: 20, wmin: 7.0, wmax: 8.5, sec: 10.0, life: 1.25 },
    sp_20555r16: { name: 'Sport 205/55R16', kind: 'Street', type: 'Sport', lat: 0.86, mu: 1.31, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.319, m: 19, topt: 50, cold: 0.04, price: 400, rim: 16, wmin: 5.5, wmax: 7.5, sec: 8.3 },
    sp_21545r17: { name: 'Sport 215/45R17', kind: 'Street', type: 'Sport', lat: 0.86, mu: 1.31, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.314, m: 19, topt: 50, cold: 0.04, price: 400, rim: 17, wmin: 7.0, wmax: 8.0, sec: 8.4 },
    sp_23545r17: { name: 'Sport 235/45R17', kind: 'Street', type: 'Sport', lat: 0.93, mu: 1.37, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.324, m: 21, topt: 50, cold: 0.04, price: 550, rim: 17, wmin: 7.5, wmax: 9.0, sec: 9.3 },
    sp_24540r17: { name: 'Sport 245/40R17', kind: 'Street', type: 'Sport', lat: 0.97, mu: 1.4, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.319, m: 22, topt: 50, cold: 0.04, price: 650, rim: 17, wmin: 8.0, wmax: 9.5, sec: 9.9 },
    sp_23540r18: { name: 'Sport 235/40R18', kind: 'Street', type: 'Sport', lat: 0.97, mu: 1.4, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.324, m: 22, topt: 50, cold: 0.04, price: 700, rim: 18, wmin: 8.0, wmax: 9.5, sec: 9.8 },
    sp_25535r18: { name: 'Sport 255/35R18', kind: 'Street', type: 'Sport', lat: 0.97, mu: 1.4, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.319, m: 23, topt: 50, cold: 0.04, price: 800, rim: 18, wmin: 8.5, wmax: 10.0, sec: 10.2 },
    sp_25535r19: { name: 'Sport 255/35R19', kind: 'Street', type: 'Sport', lat: 0.97, mu: 1.4, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.33, m: 24, topt: 50, cold: 0.04, price: 850, rim: 19, wmin: 8.5, wmax: 10.0, sec: 10.2 },
    sp_24535r20: { name: 'Sport 245/35R20', kind: 'Street', type: 'Sport', lat: 0.97, mu: 1.4, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.34, m: 23, topt: 50, cold: 0.04, price: 850, rim: 20, wmin: 8.0, wmax: 9.5, sec: 9.7 },
    sp_27535r20: { name: 'Sport 275/35R20', kind: 'Street', type: 'Sport', lat: 0.97, mu: 1.4, optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.353, m: 28, topt: 50, cold: 0.04, price: 1100, rim: 20, wmin: 9.0, wmax: 11.0, sec: 11.0 },
    pf_24540r17: { name: 'Performance 245/40R17', kind: 'Street', type: 'Performance', lat: 0.99, mu: 1.41, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.314, m: 22, topt: 55, cold: 0.05, price: 650, rim: 17, wmin: 8.0, wmax: 9.5, sec: 9.8 },
    pf_27535r18: { name: 'Performance 275/35R18', kind: 'Street', type: 'Performance', lat: 1.03, mu: 1.45, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.325, m: 25, topt: 55, cold: 0.05, price: 850, rim: 18, wmin: 9.0, wmax: 11.0, sec: 11.0 },
    pf_26535r19: { name: 'Performance 265/35R19', kind: 'Street', type: 'Performance', lat: 1.02, mu: 1.44, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.334, m: 25, topt: 55, cold: 0.05, price: 900, rim: 19, wmin: 9.0, wmax: 10.5, sec: 10.7 },
    pf_27535r19: { name: 'Performance 275/35R19', kind: 'Street', type: 'Performance', lat: 1.03, mu: 1.45, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.338, m: 26, topt: 55, cold: 0.05, price: 950, rim: 19, wmin: 9.0, wmax: 11.0, sec: 11.0 },
    pf_28535r20: { name: 'Performance 285/35R20', kind: 'Street', type: 'Performance', lat: 1.04, mu: 1.46, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.354, m: 29, topt: 55, cold: 0.05, price: 1050, lvl: 2, rim: 20, wmin: 9.5, wmax: 11.0, sec: 11.4 },
    ex_22545r17: { name: 'Extreme 200 225/45R17', kind: 'Street', type: 'Extreme', lat: 1.02, mu: 1.44, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.318, m: 20, topt: 62, cold: 0.08, price: 900, lvl: 2, rim: 17, wmin: 7.0, wmax: 8.5, sec: 8.9, life: 0.75 },
    ex_24540r17: { name: 'Extreme 200 245/40R17', kind: 'Street', type: 'Extreme', lat: 1.04, mu: 1.46, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.314, m: 22, topt: 62, cold: 0.08, price: 1000, lvl: 2, rim: 17, wmin: 8.0, wmax: 9.5, sec: 9.8, life: 0.75 },
    ex_25540r17: { name: 'Extreme 200 255/40R17', kind: 'Street', type: 'Extreme', lat: 1.05, mu: 1.48, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.318, m: 23, topt: 62, cold: 0.08, price: 1000, lvl: 2, rim: 17, wmin: 8.5, wmax: 10.0, sec: 10.2, life: 0.75 },
    ex_22540r18: { name: 'Extreme 200 225/40R18', kind: 'Street', type: 'Extreme', lat: 1.03, mu: 1.44, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.319, m: 21, topt: 62, cold: 0.08, price: 1050, lvl: 2, rim: 18, wmin: 7.5, wmax: 9.0, sec: 9.1, life: 0.75 },
    ex_24540r18: { name: 'Extreme 200 245/40R18', kind: 'Street', type: 'Extreme', lat: 1.04, mu: 1.46, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.326, m: 23, topt: 62, cold: 0.08, price: 1100, lvl: 2, rim: 18, wmin: 8.0, wmax: 9.5, sec: 9.8, life: 0.75 },
    ex_26535r18: { name: 'Extreme 200 265/35R18', kind: 'Street', type: 'Extreme', lat: 1.06, mu: 1.5, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.321, m: 24, topt: 62, cold: 0.08, price: 1200, lvl: 2, rim: 18, wmin: 9.0, wmax: 10.5, sec: 10.7, life: 0.75 },
    ex_27535r18: { name: 'Extreme 200 275/35R18', kind: 'Street', type: 'Extreme', lat: 1.07, mu: 1.5, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.325, m: 25, topt: 62, cold: 0.08, price: 1250, lvl: 2, rim: 18, wmin: 9.0, wmax: 11.0, sec: 10.9, life: 0.75 },
    ex_29530r18: { name: 'Extreme 200 295/30R18', kind: 'Street', type: 'Extreme', lat: 1.09, mu: 1.54, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.318, m: 27, topt: 62, cold: 0.08, price: 1300, lvl: 2, rim: 18, wmin: 10.0, wmax: 11.0, sec: 11.9, life: 0.75 },
    ex_31530r18: { name: 'Extreme 200 315/30R18', kind: 'Street', type: 'Extreme', lat: 1.11, mu: 1.56, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.325, m: 29, topt: 62, cold: 0.08, price: 1400, lvl: 2, rim: 18, wmin: 10.5, wmax: 11.5, sec: 12.6, life: 0.75 },
    ex_24535r19: { name: 'Extreme 200 245/35R19', kind: 'Street', type: 'Extreme', lat: 1.04, mu: 1.46, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.328, m: 23, topt: 62, cold: 0.08, price: 1200, lvl: 2, rim: 19, wmin: 8.0, wmax: 9.5, sec: 9.8, life: 0.75 },
    ex_27535r19: { name: 'Extreme 200 275/35R19', kind: 'Street', type: 'Extreme', lat: 1.07, mu: 1.5, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.338, m: 26, topt: 62, cold: 0.08, price: 1350, lvl: 2, rim: 19, wmin: 9.0, wmax: 11.0, sec: 10.9, life: 0.75 },
    ex_28535r19: { name: 'Extreme 200 285/35R19', kind: 'Street', type: 'Extreme', lat: 1.08, mu: 1.52, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.342, m: 28, topt: 62, cold: 0.08, price: 1400, lvl: 2, rim: 19, wmin: 9.5, wmax: 11.0, sec: 11.4, life: 0.75 },
    ex_28535r20: { name: 'Extreme 200 285/35R20', kind: 'Street', type: 'Extreme', lat: 1.08, mu: 1.52, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.354, m: 29, topt: 62, cold: 0.08, price: 1550, lvl: 2, rim: 20, wmin: 9.5, wmax: 11.0, sec: 11.4, life: 0.75 },
    ex_29530r20: { name: 'Extreme 200 295/30R20', kind: 'Street', type: 'Extreme', lat: 1.09, mu: 1.52, optP: 32, slip: 0.12, fall: 0.2, fk: 1.2, r: 0.343, m: 28, topt: 62, cold: 0.08, price: 1600, lvl: 2, rim: 20, wmin: 10.0, wmax: 11.0, sec: 11.7, life: 0.75 },
    trx_22545r15: { name: 'Track Tire 225/45R15 (R-Compound)', kind: 'Track', type: 'R-Compound', lat: 1.08, mu: 1.5, optP: 30, slip: 0.1, fall: 0.22, fk: 1.1, r: 0.29, m: 20, topt: 70, cold: 0.12, price: 900, lvl: 2, rim: 15, wmin: 7.0, wmax: 8.5, sec: 9.3 },
    trx_24540r15: { name: 'Track Tire 245/40R15 (R-Compound)', kind: 'Track', type: 'R-Compound', lat: 1.1, mu: 1.53, optP: 30, slip: 0.1, fall: 0.22, fk: 1.1, r: 0.292, m: 22, topt: 70, cold: 0.12, price: 1050, lvl: 2, rim: 15, wmin: 7.0, wmax: 9.0, sec: 10.2 },
    trx_27535r17: { name: 'Track Tire 275/35R17 (R-Compound)', kind: 'Track', type: 'R-Compound', lat: 1.12, mu: 1.57, optP: 30, slip: 0.1, fall: 0.22, fk: 1.1, r: 0.314, m: 26, topt: 70, cold: 0.12, price: 1500, lvl: 3, rim: 17, wmin: 9.0, wmax: 11.0, sec: 11.2 },
    trx_29530r18: { name: 'Track Tire 295/30R18 (R-Compound)', kind: 'Track', type: 'R-Compound', lat: 1.14, mu: 1.6, optP: 30, slip: 0.1, fall: 0.22, fk: 1.1, r: 0.321, m: 28, topt: 70, cold: 0.12, price: 1800, lvl: 3, rim: 18, wmin: 10.0, wmax: 12.0, sec: 12.0 },
    trx_34535r18: { name: 'Track Tire 345/35R18 (R-Compound)', kind: 'Track', type: 'R-Compound', lat: 1.17, mu: 1.64, optP: 30, slip: 0.1, fall: 0.22, fk: 1.1, r: 0.34, m: 35, topt: 70, cold: 0.12, price: 2050, lvl: 3, rim: 18, wmin: 11.0, wmax: 13.0, sec: 14.0 },
    trx_34530r19: { name: 'Track Tire 345/30R19 (R-Compound)', kind: 'Track', type: 'R-Compound', lat: 1.17, mu: 1.64, optP: 30, slip: 0.1, fall: 0.22, fk: 1.1, r: 0.34, m: 34, topt: 70, cold: 0.12, price: 2200, lvl: 3, rim: 19, wmin: 12.0, wmax: 13.0, sec: 13.8 },
    trx_24540r18: { name: 'Track Tire 245/40R18 (R-Compound)', kind: 'Track', type: 'R-Compound', lat: 1.1, mu: 1.52, optP: 30, slip: 0.1, fall: 0.22, fk: 1.1, r: 0.323, m: 23, topt: 70, cold: 0.12, price: 1500, lvl: 2, rim: 18, wmin: 8.0, wmax: 9.5, sec: 10.0 },
    trx_27530r18: { name: 'Track Tire 275/30R18 (R-Compound)', kind: 'Track', type: 'R-Compound', lat: 1.12, mu: 1.56, optP: 30, slip: 0.1, fall: 0.22, fk: 1.1, r: 0.315, m: 25, topt: 70, cold: 0.12, price: 1650, lvl: 3, rim: 18, wmin: 9.0, wmax: 11.0, sec: 10.9 },
    trx_29530r19: { name: 'Track Tire 295/30R19 (R-Compound)', kind: 'Track', type: 'R-Compound', lat: 1.14, mu: 1.6, optP: 30, slip: 0.1, fall: 0.22, fk: 1.1, r: 0.331, m: 29, topt: 70, cold: 0.12, price: 1950, lvl: 3, rim: 19, wmin: 10.0, wmax: 12.0, sec: 11.9 },
    trx_31530r19: { name: 'Track Tire 315/30R19 (R-Compound)', kind: 'Track', type: 'R-Compound', lat: 1.16, mu: 1.63, optP: 30, slip: 0.1, fall: 0.22, fk: 1.1, r: 0.331, m: 31, topt: 70, cold: 0.12, price: 2050, lvl: 3, rim: 19, wmin: 11.0, wmax: 12.0, sec: 12.7 },
    rrx_215580r15: { name: 'Road Race Slick 215/580R15', kind: 'Race Slick', type: 'Road Race Slick', lat: 1.42, mu: 1.75, optP: 26, slip: 0.1, fall: 0.24, fk: 1, r: 0.291, m: 15, topt: 80, cold: 0.25, price: 2550, lvl: 4, rim: 15, wmin: 7.0, wmax: 9.0, sec: 9.7 },
    rrx_240580r15: { name: 'Road Race Slick 240/580R15', kind: 'Race Slick', type: 'Road Race Slick', lat: 1.42, mu: 1.75, optP: 26, slip: 0.1, fall: 0.24, fk: 1, r: 0.291, m: 15, topt: 80, cold: 0.25, price: 2500, lvl: 4, rim: 15, wmin: 6.5, wmax: 7.5, sec: 9.6 },
    rrx_235610r17: { name: 'Road Race Slick 235/610R17', kind: 'Race Slick', type: 'Road Race Slick', lat: 1.42, mu: 1.75, optP: 26, slip: 0.1, fall: 0.24, fk: 1, r: 0.305, m: 18, topt: 80, cold: 0.25, price: 2750, lvl: 4, rim: 17, wmin: 8.0, wmax: 9.5, sec: 10.5 },
    rrx_265650r18: { name: 'Road Race Slick 265/650R18', kind: 'Race Slick', type: 'Road Race Slick', lat: 1.42, mu: 1.75, optP: 26, slip: 0.1, fall: 0.24, fk: 1, r: 0.324, m: 19, topt: 80, cold: 0.25, price: 2900, lvl: 4, rim: 18, wmin: 9.0, wmax: 10.0, sec: 10.9 },
    rrx_285650r18: { name: 'Road Race Slick 285/650R18', kind: 'Race Slick', type: 'Road Race Slick', lat: 1.42, mu: 1.75, optP: 26, slip: 0.1, fall: 0.24, fk: 1, r: 0.324, m: 21, topt: 80, cold: 0.25, price: 3250, lvl: 4, rim: 18, wmin: 10.0, wmax: 12.0, sec: 11.9 },
    drx_32550r15: { name: 'Drag Radial 325/50R15', kind: 'Drag Radial', type: 'Drag Radial', lat: 0.87, mu: 2.15, optP: 20, slip: 0.13, fall: 0.25, fk: 0.75, r: 0.352, m: 32, topt: 55, cold: 0.12, price: 1300, lvl: 3, rim: 15, wmin: 9.0, wmax: 11.0, sec: 13.5 },
    drx_29555r15: { name: 'Drag Radial 295/55R15', kind: 'Drag Radial', type: 'Drag Radial', lat: 0.85, mu: 1.97, optP: 20, slip: 0.13, fall: 0.25, fk: 0.75, r: 0.356, m: 29, topt: 55, cold: 0.12, price: 1050, lvl: 2, rim: 15, wmin: 8.0, wmax: 10.0, sec: 12.0 },
    drx_27550r15: { name: 'Drag Radial 275/50R15', kind: 'Drag Radial', type: 'Drag Radial', lat: 0.84, mu: 1.82, optP: 20, slip: 0.13, fall: 0.25, fk: 0.75, r: 0.325, m: 24, topt: 55, cold: 0.12, price: 800, rim: 15, wmin: 8.0, wmax: 10.0, sec: 10.8 },
    drx_32535r18: { name: 'Drag Radial 325/35R18', kind: 'Drag Radial', type: 'Drag Radial', lat: 0.86, mu: 2.1, optP: 20, slip: 0.13, fall: 0.25, fk: 0.75, r: 0.348, m: 31, topt: 55, cold: 0.12, price: 1550, lvl: 3, rim: 18, wmin: 11.0, wmax: 13.0, sec: 13.1 },
    drx_24545r17: { name: 'Drag Radial 245/45R17', kind: 'Drag Radial', type: 'Drag Radial', lat: 0.83, mu: 1.72, optP: 20, slip: 0.13, fall: 0.25, fk: 0.75, r: 0.33, m: 22, topt: 55, cold: 0.12, price: 850, rim: 17, wmin: 7.5, wmax: 9.0, sec: 10.0 },
    drx_28540r18: { name: 'Drag Radial 285/40R18', kind: 'Drag Radial', type: 'Drag Radial', lat: 0.85, mu: 1.95, optP: 20, slip: 0.13, fall: 0.25, fk: 0.75, r: 0.345, m: 28, topt: 55, cold: 0.12, price: 1300, lvl: 2, rim: 18, wmin: 10.0, wmax: 12.0, sec: 11.9 },
    ss_26x95015lt: { name: 'Street Slick 26x9.50-15', kind: 'Slick', type: 'Street Slick', lat: 0.76, mu: 2.0, optP: 14, slip: 0.15, fall: 0.28, fk: 0.9, r: 0.331, m: 16, topt: 70, cold: 0.24, price: 1150, lvl: 3, rim: 15, wmin: 6.0, wmax: 8.0, sec: 10.0, dot: true },
    ss_27x115015lt: { name: 'Street Slick 27x11.50-15', kind: 'Slick', type: 'Street Slick', lat: 0.76, mu: 2.18, optP: 14, slip: 0.15, fall: 0.28, fk: 0.9, r: 0.344, m: 19, topt: 70, cold: 0.24, price: 1400, lvl: 3, rim: 15, wmin: 8.0, wmax: 10.0, sec: 11.3, dot: true },
    ss_28x115015lt: { name: 'Street Slick 28x11.50-15', kind: 'Slick', type: 'Street Slick', lat: 0.76, mu: 2.16, optP: 14, slip: 0.15, fall: 0.28, fk: 0.9, r: 0.354, m: 19, topt: 70, cold: 0.24, price: 1350, lvl: 3, rim: 15, wmin: 8.0, wmax: 10.0, sec: 11.2, dot: true },
    ss_29x135015lt: { name: 'Street Slick 29x13.50-15', kind: 'Slick', type: 'Street Slick', lat: 0.76, mu: 2.44, optP: 14, slip: 0.15, fall: 0.28, fk: 0.9, r: 0.368, m: 24, topt: 70, cold: 0.24, price: 1750, lvl: 3, rim: 15, wmin: 10.0, wmax: 12.0, sec: 13.3, dot: true },
    ss_31x145015lt: { name: 'Street Slick 31x14.50-15', kind: 'Slick', type: 'Street Slick', lat: 0.76, mu: 2.57, optP: 14, slip: 0.15, fall: 0.28, fk: 0.9, r: 0.389, m: 27, topt: 70, cold: 0.24, price: 1950, lvl: 4, rim: 15, wmin: 10.0, wmax: 12.0, sec: 14.3, dot: true },
    ss_33x185015lt: { name: 'Street Slick 33x18.50-15', kind: 'Slick', type: 'Street Slick', lat: 0.76, mu: 2.9, optP: 14, slip: 0.15, fall: 0.28, fk: 0.9, r: 0.419, m: 37, topt: 70, cold: 0.24, price: 2750, lvl: 4, rim: 15, wmin: 14.0, wmax: 15.0, sec: 18.5, dot: true },
    ss_28x115017lt: { name: 'Street Slick 28x11.50-17', kind: 'Slick', type: 'Street Slick', lat: 0.76, mu: 2.4, optP: 14, slip: 0.15, fall: 0.28, fk: 0.9, r: 0.354, m: 22, topt: 70, cold: 0.24, price: 1900, lvl: 3, rim: 17, wmin: 8.0, wmax: 10.0, sec: 13.0, dot: true },
    rsx_2685r15: { name: 'Radial Slick 26/8.5R15', kind: 'Radial Slick', type: 'Radial Slick', lat: 0.79, mu: 2.2, optP: 16, slip: 0.14, fall: 0.27, fk: 0.8, r: 0.333, m: 23, topt: 65, cold: 0.2, price: 1500, lvl: 3, rim: 15, wmin: 8.0, wmax: 9.0, sec: 10.2 },
    rsx_2610r15: { name: 'Radial Slick 26/10R15', kind: 'Radial Slick', type: 'Radial Slick', lat: 0.78, mu: 2.3, optP: 16, slip: 0.14, fall: 0.27, fk: 0.8, r: 0.333, m: 26, topt: 65, cold: 0.2, price: 1800, lvl: 3, rim: 15, wmin: 9.0, wmax: 11.0, sec: 11.7 },
    rsx_289r15: { name: 'Radial Slick 28/9R15', kind: 'Radial Slick', type: 'Radial Slick', lat: 0.78, mu: 2.24, optP: 16, slip: 0.14, fall: 0.27, fk: 0.8, r: 0.356, m: 26, topt: 65, cold: 0.2, price: 1700, lvl: 3, rim: 15, wmin: 8.0, wmax: 10.0, sec: 11.1 },
    rsx_295105r17: { name: 'Radial Slick 29.5/10.5R17', kind: 'Radial Slick', type: 'Radial Slick', lat: 0.78, mu: 2.34, optP: 16, slip: 0.14, fall: 0.27, fk: 0.8, r: 0.38, m: 31, topt: 65, cold: 0.2, price: 2200, lvl: 3, rim: 17, wmin: 9.5, wmax: 12.0, sec: 12.1 },
    rsx_31105wr15: { name: 'Radial Slick 31/10.5WR15', kind: 'Radial Slick', type: 'Radial Slick', lat: 0.76, mu: 2.72, optP: 16, slip: 0.14, fall: 0.27, fk: 0.8, r: 0.399, m: 43, topt: 65, cold: 0.2, price: 2750, lvl: 4, rim: 15, wmin: 12.0, wmax: 14.0, sec: 16.0 },
    slx_28010515w: { name: 'Drag Slick 28.0/10.5-15W', kind: 'Slick', type: 'Drag Slick', lat: 0.71, mu: 2.51, optP: 11, slip: 0.17, fall: 0.3, fk: 1, r: 0.357, m: 24, topt: 75, cold: 0.28, price: 2050, lvl: 3, rim: 15, wmin: 10.0, wmax: 12.0, sec: 13.1 },
    slx_32016015s: { name: 'Drag Slick 32.0/16.0-15S', kind: 'Slick', type: 'Drag Slick', lat: 0.69, mu: 3.22, optP: 11, slip: 0.17, fall: 0.3, fk: 1, r: 0.407, m: 38, topt: 75, cold: 0.28, price: 3550, lvl: 4, rim: 15, wmin: 15.0, wmax: 16.0, sec: 18.5 },
    slx_29513515: { name: 'Drag Slick 29.5/13.5-15', kind: 'Slick', type: 'Drag Slick', lat: 0.7, mu: 2.89, optP: 11, slip: 0.17, fall: 0.3, fk: 1, r: 0.384, m: 26, topt: 75, cold: 0.28, price: 2800, lvl: 4, rim: 15, wmin: 12.0, wmax: 14.0, sec: 16.0 },
    slx_33015015s: { name: 'Drag Slick 33.0/15.0-15S', kind: 'Slick', type: 'Drag Slick', lat: 0.69, mu: 3.17, optP: 11, slip: 0.17, fall: 0.3, fk: 1, r: 0.426, m: 34, topt: 75, cold: 0.28, price: 3450, lvl: 4, rim: 15, wmin: 14.0, wmax: 16.0, sec: 18.1 },
    slx_34013516w: { name: 'Drag Slick 34.0/13.5-16W', kind: 'Slick', type: 'Drag Slick', lat: 0.69, mu: 3.2, optP: 11, slip: 0.17, fall: 0.3, fk: 1, r: 0.439, m: 34, topt: 75, cold: 0.28, price: 3500, lvl: 5, rim: 16, wmin: 15.5, wmax: 16.5, sec: 18.3 },
    slx_35015016: { name: 'Drag Slick 35.0/15.0-16', kind: 'Slick', type: 'Drag Slick', lat: 0.69, mu: 3.24, optP: 11, slip: 0.17, fall: 0.3, fk: 1, r: 0.447, m: 37, topt: 75, cold: 0.28, price: 3600, lvl: 5, rim: 16, wmin: 15.5, wmax: 16.5, sec: 18.6 },
    tkx_27555r20: { name: 'Truck 275/55R20', kind: 'Street', type: 'Truck', lat: 0.88, mu: 1.3, optP: 38, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.405, m: 39, topt: 45, cold: 0.03, price: 700, rim: 20, wmin: 7.5, wmax: 9.5, sec: 11.2 },
    tkx_30550r20: { name: 'Truck 305/50R20', kind: 'Street', type: 'Truck', lat: 0.88, mu: 1.3, optP: 38, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.407, m: 42, topt: 45, cold: 0.03, price: 750, rim: 20, wmin: 8.5, wmax: 11.0, sec: 12.4 },
    tkx_27545r22: { name: 'Truck 275/45R22', kind: 'Street', type: 'Truck', lat: 0.88, mu: 1.3, optP: 38, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.403, m: 35, topt: 45, cold: 0.03, price: 1000, rim: 22, wmin: 8.5, wmax: 10.5, sec: 10.8 },
    tkx_30545r22: { name: 'Truck 305/45R22', kind: 'Street', type: 'Truck', lat: 0.88, mu: 1.3, optP: 38, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.417, m: 42, topt: 45, cold: 0.03, price: 1050, rim: 22, wmin: 9.5, wmax: 11.5, sec: 11.9 },
    tkx_30540r22: { name: 'Truck 305/40R22', kind: 'Street', type: 'Truck', lat: 0.88, mu: 1.3, optP: 38, slip: 0.11, fall: 0.2, fk: 1.2, r: 0.401, m: 40, topt: 45, cold: 0.03, price: 1050, rim: 22, wmin: 10.0, wmax: 12.0, sec: 12.3 },
  };
  for (k in add2) { DR.TIRES[k] = add2[k]; DR.TIRE_SHOP.push(k); }
  // ---- tire sizes, round 2 (owner, Dec 8: docs/features/tire-sizes-2.md):
  // the most-run drag sizes that were missing (the 28x10 and 28x10.5-15, the
  // 30x9, the 10.5W, the Pro Mod slick, the outlaw radials), the street
  // slicks and drag radials between the ones we had, and the classics' 15 in
  // street tires. Sizes from Mickey Thompson's and Hoosier's charts; grip and
  // life from the type at that width, prices next to their neighbours.
  var add3 = {
    slx_28010015: { name: 'Drag Slick 28.0/10.0-15', kind: 'Slick', type: 'Drag Slick', optP: 11, slip: 0.17, fall: 0.3, fk: 1, topt: 75, cold: 0.28, lat: 0.72, mu: 2.35, r: 0.356, m: 21, price: 1550, lvl: 3, rim: 15, wmin: 8.0, wmax: 10.0, sec: 11.3 },
    slx_28010515: { name: 'Drag Slick 28.0/10.5-15', kind: 'Slick', type: 'Drag Slick', optP: 11, slip: 0.17, fall: 0.3, fk: 1, topt: 75, cold: 0.28, lat: 0.71, mu: 2.45, r: 0.357, m: 21, price: 1650, lvl: 3, rim: 15, wmin: 9.0, wmax: 11.0, sec: 12.5 },
    slx_30009015: { name: 'Drag Slick 30.0/9.0-15', kind: 'Slick', type: 'Drag Slick', optP: 11, slip: 0.17, fall: 0.3, fk: 1, topt: 75, cold: 0.28, lat: 0.72, mu: 2.4, r: 0.381, m: 21, price: 1700, lvl: 3, rim: 15, wmin: 8.0, wmax: 10.0, sec: 11.5 },
    slx_31010515w: { name: 'Drag Slick 31.0/10.5-15W', kind: 'Slick', type: 'Drag Slick', optP: 11, slip: 0.17, fall: 0.3, fk: 1, topt: 75, cold: 0.28, lat: 0.7, mu: 2.7, r: 0.398, m: 30, price: 2300, lvl: 4, rim: 15, wmin: 10.0, wmax: 12.0, sec: 14.5 },
    slx_33010516w: { name: 'Drag Slick 33.0/10.5-16W', kind: 'Slick', type: 'Drag Slick', optP: 11, slip: 0.17, fall: 0.3, fk: 1, topt: 75, cold: 0.28, lat: 0.69, mu: 2.85, r: 0.419, m: 31, price: 3200, lvl: 4, rim: 16, wmin: 14.0, wmax: 16.0, sec: 16.8 },
    slx_34517016: { name: 'Drag Slick 34.5/17.0-16', kind: 'Slick', type: 'Drag Slick', optP: 11, slip: 0.17, fall: 0.3, fk: 1, topt: 75, cold: 0.28, lat: 0.67, mu: 3.45, r: 0.445, m: 41, price: 4000, lvl: 5, rim: 16, wmin: 15.0, wmax: 16.0, sec: 21.0 },
    rsx_295105r15: { name: 'Radial Slick 29.5/10.5R15', kind: 'Radial Slick', type: 'Radial Slick', optP: 16, slip: 0.14, fall: 0.27, fk: 0.8, topt: 65, cold: 0.2, lat: 0.78, mu: 2.45, r: 0.375, m: 31, price: 2200, lvl: 3, rim: 15, wmin: 9.5, wmax: 12.0, sec: 13.2 },
    rsx_309r15: { name: 'Radial Slick 30/9R15', kind: 'Radial Slick', type: 'Radial Slick', optP: 16, slip: 0.14, fall: 0.27, fk: 0.8, topt: 65, cold: 0.2, lat: 0.78, mu: 2.35, r: 0.377, m: 21, price: 2000, lvl: 3, rim: 15, wmin: 9.0, wmax: 10.5, sec: 12.5 },
    rsx_3214r15: { name: 'Radial Slick 32/14R15', kind: 'Radial Slick', type: 'Radial Slick', optP: 16, slip: 0.14, fall: 0.27, fk: 0.8, topt: 65, cold: 0.2, lat: 0.76, mu: 2.95, r: 0.41, m: 29, price: 3000, lvl: 4, rim: 15, wmin: 13.0, wmax: 15.0, sec: 17.4 },
    ss_26x105015lt: { name: 'Street Slick 26x10.50-15', kind: 'Slick', type: 'Street Slick', optP: 14, slip: 0.15, fall: 0.28, fk: 0.9, topt: 70, cold: 0.24, dot: true, lat: 0.76, mu: 2.1, r: 0.331, m: 18, price: 1200, lvl: 3, rim: 15, wmin: 7.0, wmax: 9.0, sec: 10.5 },
    ss_26x115015lt: { name: 'Street Slick 26x11.50-15', kind: 'Slick', type: 'Street Slick', optP: 14, slip: 0.15, fall: 0.28, fk: 0.9, topt: 70, cold: 0.24, dot: true, lat: 0.76, mu: 2.15, r: 0.331, m: 20, price: 1250, lvl: 3, rim: 15, wmin: 8.0, wmax: 10.0, sec: 10.8 },
    ss_28x125015lt: { name: 'Street Slick 28x12.50-15', kind: 'Slick', type: 'Street Slick', optP: 14, slip: 0.15, fall: 0.28, fk: 0.9, topt: 70, cold: 0.24, dot: true, lat: 0.76, mu: 2.3, r: 0.357, m: 22, price: 1550, lvl: 3, rim: 15, wmin: 9.0, wmax: 11.0, sec: 12.6 },
    ss_30x125015lt: { name: 'Street Slick 30x12.50-15', kind: 'Slick', type: 'Street Slick', optP: 14, slip: 0.15, fall: 0.28, fk: 0.9, topt: 70, cold: 0.24, dot: true, lat: 0.76, mu: 2.4, r: 0.381, m: 24, price: 1650, lvl: 3, rim: 15, wmin: 9.0, wmax: 11.0, sec: 13.3 },
    ss_26x115017lt: { name: 'Street Slick 26x11.50-17', kind: 'Slick', type: 'Street Slick', optP: 14, slip: 0.15, fall: 0.28, fk: 0.9, topt: 70, cold: 0.24, dot: true, lat: 0.76, mu: 2.25, r: 0.337, m: 21, price: 1700, lvl: 3, rim: 17, wmin: 9.5, wmax: 11.5, sec: 11.1 },
    drx_23560r15: { name: 'Drag Radial 235/60R15', kind: 'Drag Radial', type: 'Drag Radial', optP: 20, slip: 0.13, fall: 0.25, fk: 0.75, topt: 55, cold: 0.12, lat: 0.82, mu: 1.68, r: 0.331, m: 24, price: 700, rim: 15, wmin: 6.5, wmax: 8.5, sec: 9.3 },
    drx_31550r17: { name: 'Drag Radial 315/50R17', kind: 'Drag Radial', type: 'Drag Radial', optP: 20, slip: 0.13, fall: 0.25, fk: 0.75, topt: 55, cold: 0.12, lat: 0.86, mu: 2.1, r: 0.373, m: 34, price: 1300, lvl: 3, rim: 17, wmin: 10.5, wmax: 12.0, sec: 12.8 },
    drx_27545r18: { name: 'Drag Radial 275/45R18', kind: 'Drag Radial', type: 'Drag Radial', optP: 20, slip: 0.13, fall: 0.25, fk: 0.75, topt: 55, cold: 0.12, lat: 0.84, mu: 1.85, r: 0.352, m: 27, price: 1150, lvl: 2, rim: 18, wmin: 9.0, wmax: 10.5, sec: 11.0 },
    drx_30535r19: { name: 'Drag Radial 305/35R19', kind: 'Drag Radial', type: 'Drag Radial', optP: 20, slip: 0.13, fall: 0.25, fk: 0.75, topt: 55, cold: 0.12, lat: 0.86, mu: 1.95, r: 0.348, m: 29, price: 1450, lvl: 3, rim: 19, wmin: 10.0, wmax: 11.5, sec: 12.1 },
    drx_27540r20: { name: 'Drag Radial 275/40R20', kind: 'Drag Radial', type: 'Drag Radial', optP: 20, slip: 0.13, fall: 0.25, fk: 0.75, topt: 55, cold: 0.12, lat: 0.84, mu: 1.85, r: 0.364, m: 29, price: 1400, lvl: 3, rim: 20, wmin: 9.0, wmax: 10.5, sec: 10.9 },
    sp_23560r15: { name: 'Sport 235/60R15', kind: 'Street', type: 'Sport', optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, topt: 50, cold: 0.04, lat: 0.86, mu: 1.31, r: 0.331, m: 23, price: 350, rim: 15, wmin: 6.5, wmax: 8.0, sec: 9.3 },
    sp_25560r15: { name: 'Sport 255/60R15', kind: 'Street', type: 'Sport', optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, topt: 50, cold: 0.04, lat: 0.87, mu: 1.33, r: 0.344, m: 25, price: 400, rim: 15, wmin: 7.0, wmax: 9.0, sec: 10.1 },
    sp_27560r15: { name: 'Sport 275/60R15', kind: 'Street', type: 'Sport', optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, topt: 50, cold: 0.04, lat: 0.88, mu: 1.35, r: 0.356, m: 27, price: 450, rim: 15, wmin: 7.5, wmax: 9.5, sec: 11.0 },
    sp_29550r15: { name: 'Sport 295/50R15', kind: 'Street', type: 'Sport', optP: 32, slip: 0.11, fall: 0.2, fk: 1.2, topt: 50, cold: 0.04, lat: 0.89, mu: 1.36, r: 0.338, m: 27, price: 500, rim: 15, wmin: 8.0, wmax: 10.5, sec: 11.9 },
  };
  for (k in add3) { DR.TIRES[k] = add3[k]; DR.TIRE_SHOP.push(k); }
  var TTYPE = { as_235: 'Economy', dr_225: 'Drag Radial', dr_245: 'Drag Radial', dr_255: 'Drag Radial', dr_275: 'Drag Radial', dr_275s: 'Drag Radial', dr_285: 'Drag Radial', dr_295: 'Drag Radial', dr_305: 'Drag Radial', dr_305s: 'Drag Radial', dr_305t: 'Drag Radial', dr_305x: 'Drag Radial', dr_315: 'Drag Radial', dr_315b: 'Drag Radial', dr_315c: 'Drag Radial', dr_315d: 'Drag Radial', dr_325: 'Drag Radial', ets_28: 'Street Slick', fr_18: 'Front Runner', fr_22: 'Front Runner', fr_24: 'Front Runner', fr_26: 'Front Runner', fr_26b: 'Front Runner', fr_28: 'Front Runner', lt_265: 'Truck', pf_295: 'Performance', rr_slk: 'Road Race Slick', rsl_28: 'Radial Slick', rsl_28b: 'Radial Slick', rsl_29: 'Radial Slick', rsl_29b: 'Radial Slick', rsl_31: 'Radial Slick', sl_24: 'Drag Slick', sl_26: 'Drag Slick', sl_265: 'Drag Slick', sl_28: 'Drag Slick', sl_295: 'Drag Slick', sl_31: 'Drag Slick', sl_32: 'Drag Slick', sl_33: 'Drag Slick', sl_36: 'Drag Slick', st_195: 'Economy', st_195b: 'Extreme', st_205: 'Extreme', st_225: 'Sport', st_225b: 'Extreme', st_225c: 'Sport', st_245: 'Sport', st_245b: 'Sport', st_255: 'Performance', st_275: 'Performance', st_275b: 'Performance', st_275c: 'Performance', st_285: 'Performance', st_285b: 'Performance', st_295: 'Performance', st_305: 'Performance', st_325: 'Performance', tk_285: 'Truck', tk_305: 'Truck', tr_195: 'R-Compound', tr_205: 'R-Compound', tr_225: 'R-Compound', tr_225b: 'R-Compound', tr_225c: 'R-Compound', tr_255: 'R-Compound', tr_275: 'R-Compound', tr_285: 'R-Compound', tr_285b: 'R-Compound', tr_305: 'R-Compound', tr_315: 'R-Compound', tr_325: 'R-Compound' };
  for (k in TTYPE) if (DR.TIRES[k] && !DR.TIRES[k].type) DR.TIRES[k].type = TTYPE[k];
  // the moves: the Yokohama A052 and Falken RT660 sizes are 200-treadwear
  // tires (Extreme, its grip and life); the M/T ET Street is a DOT slick
  var MOVED = {
    st_195b: { lat: 1.02, mu: 1.42 },
    st_205: { lat: 1.02, mu: 1.43 },
    st_225b: { lat: 1.03, mu: 1.44 },
  };
  for (k in MOVED) { var tm = DR.TIRES[k]; tm.name = tm.name.replace('Sport', 'Extreme 200'); tm.lat = MOVED[k].lat; tm.mu = MOVED[k].mu; tm.life = 0.75; tm.lvl = 2; tm.topt = 62; tm.cold = 0.08; tm.type = 'Extreme'; }
  DR.TIRES.ets_28.dot = true; DR.TIRES.ets_28.type = 'Street Slick';
  // the shop's cards, in order, by group (tire-shop.md)
  DR.TIRE_TYPES = [
    { id: 'Economy', g: 'Street', desc: 'Touring all-season: long life, modest grip.', bars: [1, 5, 5] },
    { id: 'Sport', g: 'Street', desc: 'Ultra-high-performance all-season: sharper, still lasts.', bars: [2, 4, 5] },
    { id: 'Performance', g: 'Street', desc: 'Max-performance summer: strong grip on the street and the track.', bars: [3, 3, 4] },
    { id: 'Extreme', g: 'Street', desc: '200 treadwear: close to a race tire for a few laps, street legal.', bars: [4, 2, 3] },
    { id: 'R-Compound', g: 'Track', desc: 'DOT race tire: the most grip on a road tire; wears fast.', bars: [4, 1, 2] },
    { id: 'Road Race Slick', g: 'Track', desc: 'A circuit slick: the most cornering grip there is. Not for the street.', bars: [5, 1, 0] },
    { id: 'Drag Radial', g: 'Drag', desc: 'Soft radial for the strip that you can still drive home on.', bars: [3, 2, 3] },
    { id: 'Street Slick', g: 'Drag', desc: 'A DOT bias slick: slick launches, street legal, weak in corners.', bars: [4, 1, 2] },
    { id: 'Radial Slick', g: 'Drag', desc: 'Radial drag slick: hooks hard and stays consistent.', bars: [4, 1, 0] },
    { id: 'Drag Slick', g: 'Drag', desc: 'Bias drag slick: the biggest launch grip. Strip only.', bars: [5, 1, 0] },
    { id: 'Front Runner', g: 'Drag', desc: 'Skinny, light front tires for a rear-drive drag car.', bars: [1, 4, 0] },
    { id: 'Truck', g: 'Truck', desc: 'Highway tires for a pickup.', bars: [1, 5, 5] }
  ];
  // tire outside diameter (inches) from its rolling radius
  DR.tireOD = function (t) { return Math.round(t.r / 0.0127 * 10) / 10; };

  // Wheel styles. k: weight (lb) = k x (0.55 x diameter + 0.9 x width),
  // fitted to retailer weights (a one-piece 15x10 drag wheel ~15 lb, a
  // 15x3.5 runner ~10, a cast 18x8 ~22, a forged 18x9 ~18); a beadlock adds
  // its ring (+5 lb). Past 18 in a wheel gets heavier faster (Nov 28: a cast
  // 22x9 is 37-40 lb, a cast 24x10 45-57; a forged 22x9 24-27): +big lb an
  // inch over 18. Prices per pair; big: the price for the 22s and 24s.
  DR.WHEEL_STYLES = {
    street: { name: 'Street 5-Spoke', price: 600, big: { 22: 1000, 24: 1400 }, k: 1.29, plus: 3.4, stars: 0.5, desc: 'Cast aluminum: the look, at about factory weight (the 22s and 24s weigh a lot more).',
      sizes: [[15, 7], [15, 8], [16, 7], [16, 8], [17, 8], [17, 9], [17, 10], [18, 8], [18, 9], [18, 10], [19, 9], [19, 10], [20, 9], [20, 10], [22, 9], [22, 10], [24, 10]] },
    forged: { name: 'Forged Lightweight', price: 1800, big: { 22: 3000, 24: 4000 }, k: 1.0, plus: 1.6, lvl: 2, stars: 0.75, desc: 'Forged: strong and lighter than cast, more so the bigger the wheel.',
      sizes: [[17, 8], [17, 9], [17, 10], [18, 8], [18, 9], [18, 10], [18, 11], [19, 9], [19, 10], [19, 11], [20, 9], [20, 10], [20, 11], [21, 12], [21, 13], [22, 9], [22, 10], [24, 10]] },
    drag: { name: 'Drag Wheel', price: 900, k: 0.87, stars: 0.5, desc: 'One-piece spun aluminum: light, with skinny front-runner sizes.',
      sizes: [[15, 3.5], [17, 4], [18, 5], [15, 8], [15, 10], [15, 12], [17, 10], [18, 10]] },
    bead: { name: 'Beadlock Drag', price: 2200, k: 0.87, add: 5, bead: true, lvl: 3, stars: 1, desc: 'A ring bolts the tire\'s bead to the wheel: very low tire pressure without the tire spinning on the rim.',
      sizes: [[15, 10], [15, 12], [15, 14], [15, 16], [16, 16], [17, 10], [17, 11], [18, 10]] }
  };
  DR.wheelLb = function (style, d, w) { var s = DR.WHEEL_STYLES[style]; return Math.round((s.k * (0.55 * d + 0.9 * w) + (s.add || 0) + (s.plus || 0) * Math.max(0, d - 18)) * 10) / 10; };
  // a wheel size's price a pair
  DR.wheelPrice = function (style, d) { var s = DR.WHEEL_STYLES[style]; return (s.big && s.big[d]) || s.price; };

  // Per car (researched Nov 14, docs/features/wheels-tires.md): factory
  // wheel front / rear (diameter x width), factory tire front / rear, the
  // widest rear tire (section, in) the stock wells take, the smallest wheel
  // over the factory brakes front / rear, and over drag brakes.
  DR.CAR_WT = {
    fox: ['15x7', '15x7', '225/60R15', '225/60R15', 12.5, [15, 15], [15, 15]],
    fox23: ['14x5.5', '14x5.5', '195/75R14', '195/75R14', 12.5, [14, 14], [15, 15]],
    camaro6: ['16x7.5', '16x7.5', '215/60R16', '215/60R16', 12.5, [15, 15], [15, 15]],
    camss: ['20x8', '20x9', '245/45R20', '275/40R20', 12.0, [18, 17], [15, 15]],
    hachi: ['14x5.5', '14x5.5', '185/60R14', '185/60R14', 9.2, [13, 13], [15, 15]],
    supra: ['17x8', '17x9.5', '235/45R17', '255/40R17', 12.5, [17, 17], [15, 15]],
    ronin: ['14x5.5', '14x5.5', '185/60R14', '185/60R14', 9.6, [13, 13], [15, 15]],
    bolt: ['16x6', '16x6', '205/55R16', '205/55R16', 9.6, [15, 15], [15, 15]],
    pip: ['13x4.5', '13x4.5', '155/80R13', '155/80R13', 8.0, [12, 12], [15, 15]],
    kaze: ['15x6', '15x6', '195/55R15', '195/55R15', 9.6, [15, 15], [15, 15]],
    volta: ['17x7', '17x7', '225/45R17', '225/45R17', 9.6, [16, 15], [15, 15]],
    cobaltss: ['18x7.5', '18x7.5', '225/40R18', '225/40R18', 9.6, [17, 15], [15, 15]],
    beetle: ['15x4.5', '15x4.5', '165R15', '165R15', 8.2, [15, 15], [15, 15]],
    mira: ['14x5.5', '14x5.5', '185/60R14', '185/60R14', 9.2, [13, 13], [15, 15]],
    silvia: ['16x6.5', '16x6.5', '205/55R16', '205/55R16', 10.2, [15, 15], [15, 15]],
    s2k: ['16x6.5', '16x7.5', '205/55R16', '225/50R16', 10.2, [16, 16], [15, 15]],
    rx7: ['16x8', '16x8', '225/50R16', '225/50R16', 10.2, [16, 16], [15, 15]],
    evo: ['17x8', '17x8', '235/45R17', '235/45R17', 10.9, [17, 17], [15, 15]],
    sti: ['17x7.5', '17x7.5', '225/45R17', '225/45R17', 10.2, [17, 17], [15, 15]],
    r34: ['18x9', '18x9', '245/40R18', '245/40R18', 10.9, [17, 17], [15, 15]],
    z35: ['17x7.5', '17x8', '225/50R17', '235/45R17', 10.9, [17, 17], [15, 15]],
    gtr: ['20x9.5', '20x10.5', '255/40R20', '285/35R20', 12.4, [18, 18], [17, 15]],
    m3: ['18x8', '18x9', '225/45R18', '255/40R18', 10.9, [17, 17], [15, 15]],
    p911: ['19x8.5', '19x11', '235/35R19', '305/30R19', 12.4, [18, 18], [17, 15]],
    lambo: ['20x9', '21x13', '255/30R20', '355/25R21', 14.0, [20, 20], [19, 19]],
    nova: ['14x7', '14x7', 'F70-14', 'F70-14', 11.5, [14, 14], [15, 15]],
    chevelle: ['14x7', '14x7', 'F70-14', 'F70-14', 12.0, [15, 14], [15, 15]],
    charger: ['14x5.5', '14x5.5', 'F70-14', 'F70-14', 12.0, [15, 14], [15, 15]],
    cuda: ['15x7', '15x7', 'F60-15', 'F60-15', 11.5, [15, 14], [15, 15]],
    belair: ['14x5', '14x5', '7.50-14', '7.50-14', 11.5, [14, 14], [15, 15]],
    willys: ['15x5', '15x8', '6.70-15', '9.00-15', 16.5, [15, 15], [15, 15]],
    monte: ['15x7', '15x7', '215/65R15', '215/65R15', 12.5, [15, 15], [15, 15]],
    gnx: ['16x8', '16x8', '245/50R16', '245/50R16', 12.5, [15, 15], [15, 15]],
    camaro: ['16x8', '16x8', '245/50R16', '245/50R16', 12.5, [15, 15], [15, 15]],
    cobra03: ['17x9', '17x9', '275/40R17', '275/40R17', 11.5, [17, 16], [15, 15]],
    stang15: ['18x8', '18x8', '235/50R18', '235/50R18', 12.6, [18, 17], [15, 15]],
    vette5: ['17x8.5', '18x9.5', '245/45R17', '275/40R18', 12.6, [17, 16], [15, 15]],
    z06: ['18x9.5', '19x12', '275/35R18', '325/30R19', 13.1, [18, 18], [15, 15]],
    hellcat: ['20x9.5', '20x9.5', '275/40R20', '275/40R20', 11.8, [18, 17], [15, 15]],
    viper: ['18x11', '19x13', '295/25R18', '355/30R19', 14.0, [18, 19], [17, 15]],
    hauler: ['15x7', '15x7', '235/75R15', '235/75R15', 13.0, [15, 15], [15, 15]],
    lightning: ['18x9.5', '18x9.5', '295/45R18', '295/45R18', 13.0, [17, 17], [15, 15]],
    diesel: ['17x8', '17x8', 'LT265/70R17', 'LT265/70R17', 13.0, [17, 17], [17, 17]],
    promod: ['15x3.5', '15x16', '26x4.0-15', '33x16.5-15', 99, [15, 15], [15, 15]],
    rail: ['17x2.5', '16x16', '22x2.5-17', '36x17-16', 99, [15, 15], [15, 15]]
  };
  // The tallest tire (in) each car's stock wheel wells take, front / rear, at
  // its stock ride height (Nov 28, docs/features/big-wheels.md). Every car
  // takes its tallest factory or factory-option tire on lowering springs
  // (the 350Z's 245/40R19 Nismo fronts, the Viper GTS's 275/35R18s, an NA
  // Miata's 205/50R15 on a Spec Miata kit, an EG Civic's 195/55R15): so the
  // tallest factory size plus about 1.2-1.5 in. Where owners report more:
  // a Fox Mustang tops out at a 28 in slick without tubs (yellowbullet,
  // corral.net, dfwstangs) and runs M/T's 275/60R15 (28.2 in) drag radial;
  // a 4th-gen F-body, G-body, Nova, Chevelle and 'Cuda take a 28x10.5 or a
  // 275/60R15 at the back; a stock-tub Tri-Five about 29-31 in; an S550 a
  // 305/45R17 (28.1); a lowered C1500 keeps ~29 in, a stock K1500 31.6
  // (Performance Plus Tire); a stock EG Civic rubs on a 205/55R15 (23.9).
  // A skinny front runner clears 1.5 in more (it misses the inner well at
  // full lock); mini-tubs add 2 in, full tubs or a one-piece front end any;
  // raising the car gives 2 in of tire per inch (up to 3 in), lowering takes
  // 1 in per inch.
  DR.WELL_HT = {
    fox: [27.0, 28.5], fox23: [27.0, 28.5], camaro6: [27.0, 28.3], camaro: [27.0, 28.3], camss: [30.0, 30.2],
    hachi: [23.9, 24.7], supra: [26.5, 27.5], ronin: [24.7, 24.6], bolt: [26.4, 26.1], pip: [24.3, 24.0], kaze: [25.4, 24.6],
    volta: [26.5, 26.3], cobaltss: [26.6, 26.3], beetle: [26.9, 27.2], mira: [24.3, 24.4], silvia: [26.1, 26.4], s2k: [26.1, 26.4],
    rx7: [26.5, 26.5], evo: [26.5, 26.8], sti: [26.3, 26.5], r34: [26.9, 27.2], z35: [27.9, 27.9], gtr: [29.2, 29.4],
    m3: [27.2, 27.5], p911: [26.7, 27.7], lambo: [27.2, 29.5], nova: [27.1, 28.5], chevelle: [27.1, 28.5], charger: [27.1, 29.0],
    cuda: [26.4, 28.5], belair: [29.0, 29.5], willys: [28.5, 33.0], monte: [27.2, 28.5], gnx: [27.2, 28.5], cobra03: [27.0, 28.0],
    stang15: [28.3, 29.3], vette5: [27.0, 28.5], z06: [27.0, 28.5], hellcat: [30.0, 30.2], viper: [26.2, 28.6],
    hauler: [30.5, 31.0], lightning: [29.7, 30.0], diesel: [32.8, 33.0], promod: [99, 99], rail: [99, 99]
  };
  // a factory tire's section width (in) from its size
  DR.sizeSec = function (s) {
    var m = /(\d{3})\/\d{2}/.exec(s); if (m) return Math.round(+m[1] / 25.4 * 10) / 10;
    m = /x(\d+(\.\d+)?)/.exec(s); if (m) return +m[1] + 1.5;
    m = /^([A-Z])\d{2}/.exec(s); if (m) return { E: 7.6, F: 8.1, G: 8.6 }[m[1]] || 8;
    m = /^(\d+(\.\d+)?)[-R]/.exec(s); if (m) return +m[1] > 20 ? +m[1] / 25.4 : +m[1];
    return 8;
  };
})();

// ---------------------------------------------------------------------------
// VEHICLES
//  cat: dealer category   body: sprite profile   m: curb mass incl. driver
//  f: front weight fraction   wb: wheelbase   len: length   h: CG height
//  cda: drag area m^2   drive: RWD|FWD|AWD   ep: engine position
//  diff: stock differential   col: default paint
//  circuit only: cla/claF factory downforce (m^2, front share), tw track
//  width (m), hc handling vs its era (see DR.carEra)
//  trans / fd / gears: the factory box, final drive and its own ratios
//  (used while the factory box is fitted; a swapped box brings its own)
//  name: real make/model for now (to be de-branded later); alias: the
//  earlier made-up name. real: the exact model and generation the sprite
//  should be drawn from. Cars with an entry in DR.CAR_ART (cars.js) have art
//  traced from a reference shot; every other car uses the generic profile
//  for its body type until it gets one.
// ---------------------------------------------------------------------------
DR.CARS = {
  // ---- Muscle ----------------------------------------------------------------
  fox:      { name: 'Ford Mustang GT \'89', alias: 'Fox Stallion \'89', real: '1987-93 Ford Mustang GT hatchback (Fox body)',    cat: 'Muscle',  body: 'hatch',    price: 7000,  m: 1460, f: 0.56, wb: 2.55, len: 4.6, h: 0.53, cda: 0.74, drive: 'RWD', ep: 'front', engine: 'v8_50',  trans: 'm5_light', fd: 2.73, gears: [3.35, 1.93, 1.29, 1, 0.68], tire: 'st_225', diff: 'lsd',  col: '#c01515' },
  fox23:    { name: 'Ford Mustang LX 2.3 \'89', alias: 'Fox Stallion LX', real: '1987-93 Ford Mustang LX hatchback, 2.3 four-cylinder (Fox body)', art: 'fox', cat: 'Muscle', body: 'hatch', price: 2500, m: 1290, f: 0.53, wb: 2.55, len: 4.6, h: 0.53, cda: 0.74, drive: 'RWD', ep: 'front', engine: 'i4_23', trans: 'm5_t5_4', fd: 3.45, tire: 'st_195', diff: 'open', col: '#c81e1e' },
  camaro6:  { name: 'Chevrolet Camaro V6 \'98', alias: 'Camero V6 \'98', real: '1998-02 Chevrolet Camaro coupe, 3.8 V6 (4th gen)', cat: 'Muscle', body: 'sports', price: 5000, m: 1560, f: 0.55, wb: 2.57, len: 4.9, h: 0.50, cda: 0.70, drive: 'RWD', ep: 'front', engine: 'v6_38', trans: 'm5_t5_v6', fd: 3.23, tire: 'st_225', diff: 'open', col: '#1c1c20' },
  camss:    { name: 'Chevrolet Camaro SS \'12', alias: 'Camero SS \'12', real: '2010-15 Chevrolet Camaro SS coupe (5th gen)',       cat: 'Muscle',  body: 'modern',   price: 36000, m: 1830, f: 0.52, wb: 2.81, len: 4.8, h: 0.51, cda: 0.74, drive: 'RWD', ep: 'front', engine: 'v8_62',  trans: 'a6',       fd: 3.27, tire: 'st_255', diff: 'lsd',  col: '#ffb300' },
  // ---- JDM -------------------------------------------------------------------
  hachi:    { name: 'Toyota AE86 Trueno', alias: 'Hachi Coupe', real: '1983-87 Toyota Sprinter Trueno GT-Apex hatch (AE86)',          cat: 'JDM',  body: 'hatch',    price: 6000,  m: 1020,  f: 0.53, wb: 2.40, len: 4.2, h: 0.50, cda: 0.60, drive: 'RWD', ep: 'front', engine: 'i4_16',  trans: 'm5_light', fd: 4.3, gears: [3.587, 2.022, 1.384, 1, 0.861], tire: 'st_195', diff: 'lsd',  col: '#f4f4f4' },
  supra:    { name: 'Toyota Supra Turbo', alias: 'Supremo Mk4', real: '1993-98 Toyota Supra Turbo (A80 / Mk4)',          cat: 'JDM',  body: 'sports',   price: 45000, m: 1630, f: 0.53, wb: 2.55, len: 4.7, h: 0.48, cda: 0.62, drive: 'RWD', ep: 'front', engine: 'i6_30tt',trans: 'm6',       fd: 3.266, gears: [3.827, 2.36, 1.685, 1.312, 1, 0.793], tire: 'st_255', diff: 'lsd',  col: '#f2f2f2' },
  // ---- Starters / compacts -------------------------------------------------
  ronin:    { name: 'Honda Civic Hatch', alias: 'Ronin Hatch', real: '1992-95 Honda Civic hatchback (EG)',          cat: 'Compact', body: 'hatch',    price: 3000,  m: 1050, f: 0.62, wb: 2.57, len: 4.0, h: 0.52, cda: 0.62, drive: 'FWD', ep: 'front', engine: 'i4_15',  trans: 'm5_light', fd: 4.058, gears: [3.25, 1.782, 1.208, 0.911, 0.75], tire: 'st_195', diff: 'open', col: '#f2f2f2' },
  bolt:     { name: 'Dodge Neon R/T', alias: 'Bolt SX', real: '2001-02 Dodge Neon R/T sedan (2nd gen)',              cat: 'Compact', body: 'sedan',    price: 3500,  m: 1260, f: 0.62, wb: 2.64, len: 4.4, h: 0.53, cda: 0.66, drive: 'FWD', ep: 'front', engine: 'i4_20',  trans: 'm5_light', fd: 3.94, gears: [3.54, 2.13, 1.36, 1.03, 0.81], tire: 'st_195', diff: 'open', col: '#f2c21a' },
  pip:      { name: 'Geo Metro', alias: 'Pip Micro', real: '1989-94 Geo Metro 3-door hatch (1.0 3-cyl)',            cat: 'Compact', body: 'hatch',    price: 1500,  m: 840,  f: 0.63, wb: 2.37, len: 3.6, h: 0.50, cda: 0.58, drive: 'FWD', ep: 'front', engine: 'i3_10',  trans: 'm5_light', fd: 4.39, gears: [3.416, 1.95, 1.28, 0.966, 0.757], tire: 'st_195', diff: 'open', col: '#f2f2f2' },
  kaze:     { name: 'Acura Integra Type R', alias: 'Kaze Type-R', real: '1997-01 Acura Integra Type R liftback (DC2)',          cat: 'Compact', body: 'hatch',    price: 11000, m: 1280, f: 0.62, wb: 2.57, len: 4.3, h: 0.50, cda: 0.62, drive: 'FWD', ep: 'front', engine: 'i4_18',  trans: 'm5_light', fd: 4.4, gears: [3.23, 2.105, 1.458, 1.107, 0.848], tire: 'st_225', diff: 'lsd',  col: '#f2f2f2' },
  volta:    { name: 'Volkswagen Golf GTI', alias: 'Volta GTi', real: '2006-09 Volkswagen Golf GTI 3-door (Mk5)',            cat: 'Compact', body: 'hatch',    price: 9000,  m: 1490, f: 0.61, wb: 2.58, len: 4.2, h: 0.52, cda: 0.65, drive: 'FWD', ep: 'front', engine: 'ea113', trans: 'm6',       fd: 3.65, gears: [3.36, 2.09, 1.47, 1.1, 0.89, 0.73], tire: 'st_225', diff: 'open', col: '#c81e1e' },
  cobaltss: { name: 'Chevrolet Cobalt SS', alias: 'Cobra SS Compact', real: '2008-10 Chevrolet Cobalt SS Turbocharged coupe',     cat: 'Compact', body: 'coupe',    price: 10000, m: 1440, f: 0.62, wb: 2.62, len: 4.6, h: 0.52, cda: 0.64, drive: 'FWD', ep: 'front', engine: 'lnf', trans: 'm5_hd',    fd: 3.94, gears: [3.38, 1.76, 1.18, 0.89, 0.71], tire: 'st_225', diff: 'lsd',  col: '#b8bcc4' },
  beetle:   { name: 'Volkswagen Beetle', alias: 'Bug Classic', real: '1967-77 Volkswagen Beetle (Type 1)',          cat: 'Classic', body: 'beetle',   price: 2500,  m: 900,  f: 0.40, wb: 2.40, len: 4.1, h: 0.55, cda: 0.80, drive: 'RWD', ep: 'rear',  engine: 'f4_16',  trans: 'm4_cl',    fd: 4.375, gears: [3.8, 2.06, 1.26, 0.89], tire: 'st_195', diff: 'open', col: '#7ec8e3' },
  // ---- JDM -------------------------------------------------------------------
  mira:     { name: 'Mazda MX-5 Miata', alias: 'Mira Roadster', real: '1989-97 Mazda MX-5 Miata (NA)',        cat: 'JDM',     body: 'roadster', price: 7500,  m: 1020, f: 0.51, wb: 2.27, len: 3.9, h: 0.46, cda: 0.58, drive: 'RWD', ep: 'front', engine: 'b6ze',  trans: 'm5_light', fd: 4.3, gears: [3.136, 1.888, 1.33, 1, 0.814], tire: 'st_195', diff: 'lsd',  hc: 1.03, col: '#c81e1e' },
  silvia:   { name: 'Nissan Silvia S14', alias: 'Sylph S14', real: '1995-98 Nissan Silvia / 240SX coupe (S14)',            cat: 'JDM',     body: 'coupe',    price: 12000, m: 1330, f: 0.56, wb: 2.53, len: 4.5, h: 0.50, cda: 0.62, drive: 'RWD', ep: 'front', engine: 'sr20det', trans: 'm5_light', fd: 4.083, gears: [3.321, 1.902, 1.308, 1, 0.759], tire: 'st_225', diff: 'lsd',  col: '#f2f2f2' },
  s2k:      { name: 'Honda S2000', alias: 'Ess-2K Roadster', real: '1999-03 Honda S2000 (AP1)',      cat: 'JDM',     body: 'roadster', price: 21000, m: 1355, f: 0.50, wb: 2.40, len: 4.1, h: 0.46, cda: 0.62, drive: 'RWD', ep: 'front', engine: 'i4_20hi',trans: 'm6',       fd: 4.1, gears: [3.133, 2.045, 1.481, 1.161, 0.97, 0.81], tire: 'st_225', diff: 'lsd',  col: '#ffcc00' },
  rx7:      { name: 'Mazda RX-7 FD', alias: 'Rotor-7 FD', real: '1992-02 Mazda RX-7 (FD3S)',           cat: 'JDM',     body: 'sports',   price: 30000, m: 1350, f: 0.50, wb: 2.43, len: 4.3, h: 0.45, cda: 0.58, drive: 'RWD', ep: 'front', engine: 'rot_13t',trans: 'm5_light', fd: 4.1, gears: [3.483, 2.015, 1.391, 1, 0.762], tire: 'st_255', diff: 'lsd',  col: '#d01818' },
  evo:      { name: 'Mitsubishi Lancer Evo IX', alias: 'Lancer EV-9', real: '2005-07 Mitsubishi Lancer Evolution IX sedan',          cat: 'JDM',     body: 'sedan',    price: 24000, m: 1570, f: 0.60, wb: 2.63, len: 4.5, h: 0.52, cda: 0.70, drive: 'AWD', ep: 'front', engine: 'i4_20tev', trans: 'm5_hd',    fd: 4.529, gears: [2.928, 1.95, 1.407, 1.031, 0.72], tire: 'st_225', diff: 'lsd',  col: '#f6f6f6' },
  sti:      { name: 'Subaru WRX STI', alias: 'Pleiades WRX', real: '2004-07 Subaru Impreza WRX STI sedan (GD)',         cat: 'JDM',     body: 'sedan',    price: 22000, m: 1580, f: 0.59, wb: 2.63, len: 4.5, h: 0.53, cda: 0.70, drive: 'AWD', ep: 'front', engine: 'f4_25t', trans: 'm6',       fd: 3.9, gears: [3.636, 2.375, 1.761, 1.346, 0.971, 0.756], tire: 'st_225', diff: 'lsd',  col: '#1d3f9a' },
  r34:      { name: 'Nissan Skyline GT-R R34', alias: 'Skyrunner R34', real: '1999-02 Nissan Skyline GT-R coupe (BNR34)',        cat: 'JDM',     body: 'coupe',    price: 55000, m: 1640, f: 0.56, wb: 2.66, len: 4.6, h: 0.50, cda: 0.66, drive: 'AWD', ep: 'front', engine: 'i6_26tt',trans: 'm6',       fd: 3.545, gears: [3.827, 2.36, 1.685, 1.312, 1, 0.793], tire: 'st_255', diff: 'lsd',  col: '#7d9cc8' },
  z35:      { name: 'Nissan 350Z', alias: 'Zed 350', real: '2003-08 Nissan 350Z coupe (Z33)',              cat: 'JDM',     body: 'sports',   price: 14000, m: 1500, f: 0.53, wb: 2.65, len: 4.3, h: 0.49, cda: 0.64, drive: 'RWD', ep: 'front', engine: 'v6_35',  trans: 'm6',       fd: 3.538, gears: [3.794, 2.324, 1.624, 1.271, 1, 0.794], tire: 'st_255', diff: 'lsd',  col: '#f07818' },
  gtr:      { name: 'Nissan GT-R R35', alias: 'Godzilla R35', real: '2009-16 Nissan GT-R (R35)',         cat: 'JDM',     body: 'coupe',    price: 95000, m: 1820, f: 0.54, wb: 2.78, len: 4.7, h: 0.50, cda: 0.68, drive: 'AWD', ep: 'front', engine: 'v6_38tt',trans: 'dct6',     fd: 3.7, gears: [4.056, 2.301, 1.595, 1.248, 1.001, 0.796], tire: 'st_255', diff: 'lsd',  col: '#f2f2f2' },
  // ---- Euro ------------------------------------------------------------------
  m3:       { name: 'BMW M3 E46', alias: 'Bayern M3 E46', real: '2001-06 BMW M3 coupe (E46)',        cat: 'Euro',    body: 'coupe',    price: 20000, m: 1630, f: 0.51, wb: 2.73, len: 4.5, h: 0.49, cda: 0.66, drive: 'RWD', ep: 'front', engine: 'i6_32',  trans: 'm6',       fd: 3.62, gears: [4.23, 2.53, 1.67, 1.23, 1, 0.83], tire: 'st_255', diff: 'lsd',  col: '#b8bcc4' },
  p911:     { name: 'Porsche 911 Turbo', alias: 'Stuttgart 9T Turbo', real: '2007-12 Porsche 911 Turbo coupe (997)',   cat: 'Euro',    body: 'sports',   price: 140000,m: 1640, f: 0.39, wb: 2.45, len: 4.5, h: 0.47, cda: 0.62, drive: 'AWD', ep: 'rear',  engine: 'f6_38tt',trans: 'dct7',     fd: 3.44, gears: [3.91, 2.29, 1.58, 1.18, 0.94, 0.79, 0.62], tire: 'st_305', diff: 'lsd',  col: '#b8bcc4' },
  lambo:    { name: 'Lamborghini Aventador SVJ', alias: 'Toro V12 Ultimo', real: '2018-22 Lamborghini Aventador SVJ',      cat: 'Euro',    body: 'supercar', price: 380000,m: 1830, f: 0.43, wb: 2.70, len: 4.8, h: 0.44, cda: 0.65, drive: 'AWD', ep: 'mid',   engine: 'v12_65', trans: 'dct7',     fd: 3.20, tire: 'st_305', diff: 'lsd',  cla: 0.9, claF: 0.4, col: '#7cd320' },
  // ---- Classic muscle -------------------------------------------------------
  nova:     { name: 'Chevrolet Nova SS \'68', alias: 'Nova-Star \'68', real: '1968-72 Chevrolet Nova SS coupe',       cat: 'Classic', body: 'muscle',   price: 16000, m: 1500, f: 0.55, wb: 2.82, len: 4.8, h: 0.54, cda: 0.80, drive: 'RWD', ep: 'front', engine: 'sbc350',  trans: 'a4',       fd: 3.08, tire: 'st_225', diff: 'open', col: '#1c2f78' },
  chevelle: { name: 'Chevrolet Chevelle SS \'70', alias: 'Chevalier SS \'70', real: '1970 Chevrolet Chevelle SS 454 coupe',    cat: 'Classic', body: 'muscle',   price: 38000, m: 1800, f: 0.56, wb: 2.84, len: 5.0, h: 0.55, cda: 0.85, drive: 'RWD', ep: 'front', engine: 'bb_74',  trans: 'm4_cl',    fd: 3.55, gears: [2.2, 1.64, 1.28, 1], tire: 'st_225', diff: 'lsd',  col: '#2f5a2a' },
  charger:  { name: 'Dodge Charger R/T \'69', alias: 'Chargemaster \'69', real: '1969 Dodge Charger R/T',    cat: 'Classic', body: 'muscle',   price: 55000, m: 1790, f: 0.56, wb: 2.97, len: 5.3, h: 0.55, cda: 0.88, drive: 'RWD', ep: 'front', engine: 'rb440',trans: 'a3_400',   fd: 3.55, gears: [2.45, 1.45, 1], tire: 'st_225', diff: 'lsd',  col: '#1c1c20' },
  cuda:     { name: 'Plymouth Hemi \'Cuda \'70', alias: 'Barracudo \'70', real: '1970-71 Plymouth Hemi \'Cuda',       cat: 'Classic', body: 'muscle',   price: 62000, m: 1780, f: 0.56, wb: 2.75, len: 4.8, h: 0.54, cda: 0.84, drive: 'RWD', ep: 'front', engine: 'hemi_70',trans: 'm4_cl',    fd: 3.54, gears: [2.44, 1.77, 1.34, 1], tire: 'st_225', diff: 'lsd',  col: '#ff6a00' },
  belair:   { name: 'Chevrolet Bel Air \'57', alias: 'Bel-Aire \'57', real: '1957 Chevrolet Bel Air 2-door hardtop',        cat: 'Classic', body: 'classic',  price: 21000, m: 1620, f: 0.55, wb: 2.92, len: 5.0, h: 0.58, cda: 0.92, drive: 'RWD', ep: 'front', engine: 'v8_283',  trans: 'a2_pg',    fd: 3.55, tire: 'st_195', diff: 'open', col: '#2fb3a8' },
  willys:   { name: 'Willys Gasser \'41', alias: 'Willis Gasser \'41', real: '1941 Willys coupe, gasser build (nose-up straight axle)',   cat: 'Classic', body: 'gasser',   price: 28000, m: 1180, f: 0.52, wb: 2.64, len: 4.3, h: 0.66, cda: 0.88, drive: 'RWD', ep: 'front', engine: 'sbc350',  trans: 'm4_cl',    fd: 4.11, tire: 'st_225', diff: 'lsd',  col: '#d01818' },
  monte:    { name: 'Chevrolet Monte Carlo SS \'87', alias: 'Monte Carla SS \'87', real: '1983-88 Chevrolet Monte Carlo SS',  cat: 'Classic', body: 'sedan',    price: 8000,  m: 1645, f: 0.56, wb: 2.75, len: 5.1, h: 0.55, cda: 0.80, drive: 'RWD', ep: 'front', engine: 'v8_305',  trans: 'a4',       fd: 3.73, gears: [2.74, 1.57, 1, 0.67], tire: 'st_195', diff: 'open', col: '#5a5a5a' },
  gnx:      { name: 'Buick GNX \'87', alias: 'Grand Nation GNX', real: '1987 Buick GNX (Grand National)',     cat: 'Classic', body: 'sedan',    price: 32000, m: 1690, f: 0.57, wb: 2.75, len: 5.0, h: 0.55, cda: 0.80, drive: 'RWD', ep: 'front', engine: 'v6_38gnx', trans: 'a4',       fd: 3.42, gears: [2.74, 1.57, 1, 0.67], tire: 'st_225', diff: 'lsd',  col: '#0d0d0d' },
  // ---- Modern muscle ----------------------------------------------------------
  camaro:   { name: 'Chevrolet Camaro Z28 \'98', alias: 'Camero Z \'98', real: '1998-02 Chevrolet Camaro Z28 (4th gen)',        cat: 'Muscle',  body: 'sports',   price: 12000, m: 1645, f: 0.56, wb: 2.57, len: 4.9, h: 0.50, cda: 0.70, drive: 'RWD', ep: 'front', engine: 'v8_57',  trans: 'm6',       fd: 3.42, gears: [2.66, 1.78, 1.3, 1, 0.74, 0.5], tire: 'st_255', diff: 'lsd',  col: '#f2c21a' },
  cobra03:  { name: 'Ford Mustang SVT Cobra \'03', alias: 'Stallion Cobra \'03', real: '2003-04 Ford Mustang SVT Cobra \'Terminator\' (SN95)',  cat: 'Muscle',  body: 'coupe',    price: 22000, m: 1745, f: 0.57, wb: 2.57, len: 4.6, h: 0.52, cda: 0.74, drive: 'RWD', ep: 'front', engine: 'v8_46sc',trans: 'm6',       fd: 3.55, tire: 'st_255', diff: 'lsd',  col: '#1c1c20' },
  stang15:  { name: 'Ford Mustang GT \'18', alias: 'Stallion GT \'18', real: '2018-23 Ford Mustang GT fastback (S550)',     cat: 'Muscle',  body: 'modern',   price: 32000, m: 1730, f: 0.53, wb: 2.72, len: 4.8, h: 0.52, cda: 0.74, drive: 'RWD', ep: 'front', engine: 'v8_50d', trans: 'm6',       fd: 3.73, gears: [3.66, 2.43, 1.69, 1.32, 1, 0.65], tire: 'st_255', diff: 'lsd',  col: '#1c5bd6' },
  vette5:   { name: 'Chevrolet Corvette C5', alias: 'Corsa C5', real: '1997-04 Chevrolet Corvette coupe (C5)',             cat: 'Muscle',  body: 'sports',   price: 21000, m: 1555, f: 0.51, wb: 2.65, len: 4.6, h: 0.47, cda: 0.62, drive: 'RWD', ep: 'front', engine: 'v8_57',  trans: 'm6',       fd: 3.42, gears: [2.66, 1.78, 1.3, 1, 0.74, 0.5], tire: 'st_255', diff: 'lsd',  col: '#d01818' },
  z06:      { name: 'Chevrolet Corvette Z06', alias: 'Corsa Z06', real: '2006-13 Chevrolet Corvette Z06 (C6)',            cat: 'Muscle',  body: 'sports',   price: 60000, m: 1500, f: 0.51, wb: 2.69, len: 4.5, h: 0.47, cda: 0.62, drive: 'RWD', ep: 'front', engine: 'v8_70',  trans: 'm6',       fd: 3.42, gears: [2.66, 1.78, 1.3, 1, 0.74, 0.5], tire: 'st_305', diff: 'lsd',  col: '#f2c21a' },
  hellcat:  { name: 'Dodge Challenger Hellcat', alias: 'Hellhound SRT', real: '2015-23 Dodge Challenger SRT Hellcat',        cat: 'Muscle',  body: 'modern',   price: 68000, m: 2100, f: 0.56, wb: 2.95, len: 5.0, h: 0.54, cda: 0.80, drive: 'RWD', ep: 'front', engine: 'v8_62sc',trans: 'a8',       fd: 2.62, tire: 'st_305', diff: 'lsd',  col: '#1c1c20' },
  viper:    { name: 'Dodge Viper ACR', alias: 'Serpent ACR', real: '2016-17 Dodge Viper ACR (VX)',          cat: 'Muscle',  body: 'supercar', price: 110000,m: 1610, f: 0.50, wb: 2.51, len: 4.5, h: 0.45, cda: 0.66, drive: 'RWD', ep: 'front', engine: 'v10_84', trans: 'm6_tr',       fd: 3.55, gears: [2.26, 1.58, 1.19, 1, 0.77, 0.63], tire: 'st_305', diff: 'lsd',  cla: 2.0, claF: 0.45, col: '#c8102e' },
  // ---- Trucks -----------------------------------------------------------------
  hauler:   { name: 'Chevrolet C1500', alias: 'Workhorse 1500', real: '1988-98 Chevrolet C1500 regular cab (GMT400)',       cat: 'Truck',   body: 'truck', hc: 0.925,    price: 9000,  m: 2150, f: 0.57, wb: 3.58, len: 5.8, h: 0.68, cda: 1.15, drive: 'RWD', ep: 'front', engine: 'v8_57tbi',  trans: 'a4',       fd: 3.42, tire: 'as_235', diff: 'open', col: '#c41e1e' },
  lightning:{ name: 'Ford F-150 Lightning', alias: 'Lightning SVX', real: '1999-04 Ford F-150 SVT Lightning',        cat: 'Truck',   body: 'truck', hc: 0.854,    price: 26000, m: 2200, f: 0.57, wb: 3.06, len: 5.3, h: 0.65, cda: 1.05, drive: 'RWD', ep: 'front', engine: 'v8_54sc',trans: 'a4_hd',       fd: 3.55, gears: [2.71, 1.54, 1, 0.71], tire: 'pf_295', diff: 'lsd',  col: '#1c1c20' },
  diesel:   { name: 'Ram 2500 Cummins', alias: 'Heavy Duty 2500 Diesel', real: '2010-18 Ram 2500 Cummins 6.7 crew cab',cat: 'Truck',  body: 'truck', hc: 0.908,    price: 48000, m: 3300, f: 0.60, wb: 3.80, len: 6.1, h: 0.75, cda: 1.30, drive: 'AWD', ep: 'front', engine: 'd_67',   trans: 'a6_hd',       fd: 3.42, gears: [3.23, 1.84, 1.41, 1, 0.82, 0.63], tire: 'lt_265', diff: 'lsd',  col: '#f2f2f2' },
  // ---- Pro / Race ---------------------------------------------------------------
  promod:   { name: 'Pro Mod Camaro', alias: 'Pro Mod Camero', real: 'Pro Mod Camaro (tube-chassis drag car, Camaro body)',       cat: 'Pro',     body: 'promod',   price: 210000,m: 1180, f: 0.48, wb: 2.67, len: 4.9, h: 0.46, cda: 0.62, drive: 'RWD', ep: 'front', engine: 'v8_86b', trans: 'lenco5',   fd: 3.20, tire: 'sl_33',  diff: 'spool',col: '#f2f2f2' },
  rail:     { name: 'Top Dragster', alias: 'Rail Dragster', real: 'Rear-engine Top Dragster / Top Alcohol rail',        cat: 'Pro',     body: 'dragster', price: 320000,m: 900,  f: 0.25, wb: 6.4,  len: 8.0, h: 0.42, cda: 0.50, drive: 'RWD', ep: 'mid',   engine: 'bb_94',  trans: 'pg2',      fd: 3.70, tire: 'sl_36',  diff: 'spool',col: '#1c1c20' }
};
// Engine packaging for swaps: [size, mount]. size 1 (three-cylinder,
// rotary) .. 5 (big-block, DOHC V8, V10/V12, Cummins); mount is how the
// engine was built to sit: T transverse, L longitudinal, B both (the
// block came both ways from the factory).
DR.ENGINE_FIT = {
  i3_10: [1, 'T'], f4_16: [1, 'L'], rot_13t: [1, 'L'],
  i4_15: [2, 'T'], i4_18: [2, 'T'], i4_20: [2, 'T'], i4_20k: [2, 'T'], i4_20t3s: [2, 'T'],
  i4_16: [2, 'B'], i4_16sc: [2, 'B'], i4_16b: [2, 'B'], i4_20t: [2, 'B'], i4_20tev: [2, 'B'],
  b6ze: [2, 'L'], bpze: [2, 'L'], sr20det: [2, 'B'], ea113: [2, 'T'], lnf: [2, 'B'],
  i4_23: [2, 'L'], i4_23t: [2, 'L'], i4_20hi: [2, 'L'], f4_25t: [2, 'L'],
  v6_38: [3, 'B'], v6_38sc: [3, 'B'], v6_35: [3, 'B'],
  v6_38t: [3, 'L'], v6_38gnx: [3, 'L'], v6_38tt: [3, 'L'], f6_38tt: [3, 'L'],
  i6_30: [3, 'L'], i6_30tt: [3, 'L'], i6_26tt: [3, 'L'], i6_32: [3, 'L'],
  v8_305: [4, 'L'], v8_283: [4, 'L'], sbc350: [4, 'L'], v8_57tbi: [4, 'L'], v8_50: [4, 'L'], v8_57: [4, 'L'], v8_62: [4, 'L'], v8_70: [4, 'L'],
  v8_46sc: [5, 'L'], v8_54sc: [5, 'L'], rb440: [5, 'L'], v8_50d: [5, 'L'], hemi_70: [5, 'L'], bb_74: [5, 'L'], bb_94: [5, 'L'], v8_62sc: [5, 'L'], v10_84: [5, 'L'], v12_65: [5, 'L'], d_67: [5, 'L'], v8_86b: [5, 'L']
};
Object.keys(DR.ENGINES).forEach(function (id) { DR.ENGINES[id].id = id; });
Object.keys(DR.ENGINE_FIT).forEach(function (id) { DR.ENGINES[id].size = DR.ENGINE_FIT[id][0]; DR.ENGINES[id].mount = DR.ENGINE_FIT[id][1]; });
// Engine bays and shells: [bay size, mount, shell]. The bay takes engines up
// to its size without cutting metal; shell is the power (hp, nitrous
// included) the stock body takes before it starts to twist and crack.
// Pro cars are tube chassis.
DR.CAR_FIT = {
  pip: [1, 'T', 250], ronin: [2, 'T', 300], bolt: [2, 'T', 350], kaze: [2, 'T', 350], volta: [3, 'T', 450], cobaltss: [3, 'T', 450], evo: [2, 'T', 500],
  beetle: [2, 'L', 250], hachi: [2, 'L', 300], mira: [2, 'L', 300], s2k: [2, 'L', 450], sti: [2, 'L', 500],
  silvia: [3, 'L', 400], rx7: [3, 'L', 450], m3: [3, 'L', 500], r34: [3, 'L', 550], p911: [3, 'L', 700],
  fox: [4, 'L', 400], fox23: [4, 'L', 400], camaro6: [4, 'L', 450], camaro: [4, 'L', 450], supra: [4, 'L', 550], z35: [4, 'L', 500], gtr: [4, 'L', 700],
  gnx: [4, 'L', 500], belair: [4, 'L', 600], vette5: [4, 'L', 600], z06: [4, 'L', 650],
  nova: [5, 'L', 450], chevelle: [5, 'L', 600], charger: [5, 'L', 550], cuda: [5, 'L', 550], willys: [5, 'L', 600], monte: [5, 'L', 550],
  camss: [5, 'L', 650], stang15: [5, 'L', 650], cobra03: [5, 'L', 500], hellcat: [5, 'L', 750], viper: [5, 'L', 800], lambo: [5, 'L', 900],
  hauler: [5, 'L', 800], lightning: [5, 'L', 850], diesel: [5, 'L', 1500], promod: [5, 'L', 0], rail: [5, 'L', 0]
};
Object.keys(DR.CAR_FIT).forEach(function (id) { var c = DR.CARS[id], f = DR.CAR_FIT[id]; c.bay = f[0]; c.mount = f[1]; c.shell = f[2] || Infinity; });
// A transverse car's factory gearbox is a transaxle; when one is converted
// to rear or all-wheel drive it gets the matching rear-drive box.
DR.TX_FOR = { m5_light: 'tx5', m5_hd: 'tx5_hd', m6: 'tx6' };
DR.TX_REAR = { tx5: 'm5_light', tx5_hd: 'm5_hd', tx6: 'm6', tx4a: 'a4', txdct: 'dct7' };
Object.keys(DR.CARS).forEach(function (id) { var c = DR.CARS[id]; if (c.mount === 'T' && DR.TX_FOR[c.trans]) c.trans = DR.TX_FOR[c.trans]; });
// Dealer tabs, in rail order.
DR.CAR_CATS =['Compact', 'JDM', 'Euro', 'Muscle', 'Classic', 'Truck', 'Pro'];
// Kept so code that still looks here resolves.
DR.CARS_RESERVE = {};


// Paint palette for the paint shop
DR.PAINTS = ['#d23a3a', '#c8102e', '#ff6a00', '#f0a020', '#ffcc00', '#efe14b', '#7cd320', '#2e7d4f', '#2fb3a8',
  '#7ec8e3', '#3a7bd2', '#1c3f9a', '#4b1a6e', '#a24bd6', '#e31b6d', '#ff8fb8', '#f4f4f4', '#b0b0b0', '#5a5a5a',
  '#151515', '#8b5a2b', '#e0d6b8', '#00c2a8', '#9ad600'];

// ---------------------------------------------------------------------------
// GEARBOXES (owner, Dec 7: docs/features/trans-system.md)
// Every real gearbox once, on the engines it bolts to (bell), with the build
// stages real builders sell (Stage 1-4; some top out). Holds are lb-ft at the
// crank: a builder's rating for a built box, what owners run a stock one to
// ("est." where nothing is published). Each box has its parts inside, each
// with a rating; the box holds what its weakest part holds. Stage ids are
// generated into DR.TRANS: 'th400', 'th400_s1'... A car's own grade of a box
// (the C5's T56, the GNX's 200-4R) is an id of its own ('t56_c5').
// The older boxes (m5_light, a3_400...) stay for the rivals' builds and old
// saves (see DR.TRANS_LEGACY); the shop sells only these.
// STORE RELEASE (owner, Dec 7): the box names and the builders named in the
// texts are real brands: rename them before selling the game (the list is at
// the top of docs/BACKLOG.md).
// ---------------------------------------------------------------------------
DR.TPARTS = {
  auto: ['clutch', 'sprag', 'drum', 'input', 'gears', 'case'],
  manual: ['gears', 'synchro', 'input', 'case'],
  tx: ['gears', 'synchro', 'input', 'rp', 'case'],
  dct: ['packs', 'gears', 'case'],
  seq: ['dogs', 'gears', 'case']
};
DR.TPART_NAMES = { clutch: 'Clutches and bands', sprag: 'Sprag', drum: 'Drums and hubs', input: 'Input shaft', gears: 'Gearset', case: 'Case',
  synchro: 'Synchros', rp: 'Ring and pinion', packs: 'Clutch packs', dogs: 'Dog rings' };
// how far above the weakest part the others sit (x its holds)
DR.TPART_K = { clutch: 1.15, sprag: 1.25, drum: 1.35, input: 1.5, gears: 1.9, case: 2.4, synchro: 1.15, rp: 1.25, packs: 1.2, dogs: 1.2 };
DR.TPART_K_KIND = { manual: { gears: 1.2, input: 1.4, case: 2.0 }, tx: { gears: 1.2, input: 1.4, case: 2.0 }, dct: { gears: 1.4, case: 2.0 }, seq: { gears: 1.35, case: 1.8 } };
// what a part takes with it when it breaks: [part or '*' (the whole box), chance]
DR.TPART_TAKES = { clutch: [], sprag: [['drum', 0.5]], drum: [['gears', 0.25]], input: [['drum', 0.5], ['*', 0.25]], gears: [['clutch', 1], ['*', 0.25]], case: [['*', 1]],
  synchro: [], rp: [['*', 0.25]], packs: [], dogs: [] };
DR.TPART_TAKES_KIND = { manual: { gears: [['synchro', 1], ['*', 0.25]], input: [['gears', 0.5], ['*', 0.25]] }, tx: { gears: [['synchro', 1], ['*', 0.25]], input: [['gears', 0.5], ['*', 0.25]] },
  dct: { gears: [['*', 0.25]] }, seq: { gears: [['*', 0.25]] } };
// a part's share of the box's price (the repair bill)
DR.TPART_COST = { clutch: 0.12, sprag: 0.05, drum: 0.12, input: 0.06, gears: 0.2, case: 0.25, synchro: 0.12, rp: 0.2, packs: 0.25, dogs: 0.15 };
DR.TPART_COST_KIND = { manual: { gears: 0.35, input: 0.1 }, tx: { gears: 0.3, input: 0.1 }, dct: { gears: 0.35 }, seq: { gears: 0.35 } };
// the engines' bellhousing families (a box bolts to its family; any other
// rear-drive box takes an adapter). DR.CAR_BELL (empty since the engine
// audit, Dec 8) can still tie an engine to its car's family.
DR.BELL = {
  i3_10: 'geo', f4_16: 'vwac', i4_15: 'hondad', i4_23: 'ford23', i4_23t: 'ford23', i4_16: 'toy4a', i4_16sc: 'toy4a', i4_16b: 'toy4a',
  i4_20k: 'hondak', i4_20t3s: 'toy3s', i4_18: 'hondab', i4_20: 'neon', i4_20hi: 'hondaf', i4_20t: 'sr20', i4_20tev: 'mitsu', f4_25t: 'subaru',
  rot_13t: 'mazda13b', i6_30: 'toyjz', i6_30tt: 'toyjz', i6_32: 'bmw', i6_26tt: 'rb', v6_35: 'vq', v6_38: 'gmv6', v6_38sc: 'gmv6', v6_38t: 'gmv6',
  v6_38gnx: 'gmv6', v6_38tt: 'vr38', f6_38tt: 'porsche', v8_46sc: 'fordmod', v8_305: 'gmv8', v8_50: 'fordsb', v8_50d: 'fordmod', v8_283: 'gmv8',
  sbc350: 'gmv8', v8_57tbi: 'gmv8', v8_57: 'gmv8', v8_62: 'gmv8', v8_70: 'gmv8', v8_62sc: 'hemi3', hemi_70: 'moparb', bb_74: 'gmv8', bb_94: 'gmv8',
  v10_84: 'viper', v12_65: 'lambo', d_67: 'cummins', v8_86b: 'gmv8',
  b6ze: 'mazdab', bpze: 'mazdab', sr20det: 'sr20', ea113: 'vw20', lnf: 'gm20', v8_54sc: 'fordmod', rb440: 'moparb'
};
// (Dec 8: the Miata, GTI and Cobalt now have their real engines, with their own families)
DR.CAR_BELL = {};
// (Dec 8, engine audit) cars that ran a stand-in engine: an old save's car,
// a rival's build or a won car on the stand-in gets the real one (owner:
// saves and rivals follow). DR.engMap(carId, engine) -> the engine to use.
DR.ENG_MIGRATE = { mira: { i4_16: 'b6ze' }, silvia: { i4_20t: 'sr20det' }, volta: { i4_20t: 'ea113' }, cobaltss: { i4_20t: 'lnf' }, lightning: { v8_46sc: 'v8_54sc' }, charger: { hemi_70: 'rb440' } };
DR.engMap = function (carId, eng) { var m = DR.ENG_MIGRATE[carId]; return (m && eng && m[eng]) || eng; };
// (Dec 8, engine audit; owner: "Say the Corvette gets a more aggressive cam
// and that's how it achieves its extra power, let's make sure our engine
// does that as well") a car's own factory parts on a shared engine: they
// stand in for "Stock" in their category while the car runs its factory
// engine, and an upgrade there replaces them. fpw: power factor, fpk / ftq:
// power / torque peak shift (rpm), vt: valve float (rpm), red: the factory
// rev limiter.
DR.CAR_FACTORY = {
  // the '98-02 Camaro Z28's LS1 (305 hp @ 5,200) is the Corvette's (345 @
  // 5,600) breathing through the F-body's exhaust and airbox
  camaro: {
    exhaust: { name: 'Factory F-Body Exhaust', desc: 'One catalytic converter into a single pipe and muffler (the Corvette runs true duals): the main reason the Camaro\'s LS1 is rated 40 hp under the Corvette\'s.', fpw: 0.945, fpk: -200 },
    airfilter: { name: 'Factory F-Body Airbox', desc: 'A long, tight intake path from the airbox behind the headlight. The SS\'s ram-air hood was worth 15 hp.', fpw: 0.945, fpk: -200 }
  },
  // the automatic 2010-15 Camaro SS's L99: the LS3 with cylinder
  // deactivation and cam phasing (400 hp @ 5,900, 410 lb-ft, 6,000 rpm)
  camss: {
    cams: { name: 'L99 Cam (AFM Lifters, Cam Phaser)', desc: 'A milder cam than the LS3\'s (the cylinder-deactivation lifters can\'t take its lobes), with a cam phaser. Shuts four cylinders off at a cruise.', fpw: 0.95, ftq: -500 },
    pistons: { name: 'L99 Pistons (10.4:1)', desc: 'Valve-relief pistons for the cam phaser: 10.4:1 compression, the LS3 runs 10.7:1.', fpw: 0.99 },
    valvetrain: { name: 'L99 Valves (Heavier Intakes)', desc: 'Solid-stem intake valves, heavier than the LS3\'s hollow ones: the valves float about 600 rpm sooner.', vt: -600 },
    red: 6000
  }
};
// cars whose gearbox sits at the back with the engine (or a rear transaxle):
// their own box only
DR.OWN_BOX_ONLY = { beetle: 1, p911: 1, lambo: 1, gtr: 1 };

(function () {
  var F = DR.TFAM = {};
  // stage: [holds, price from stock, what it puts in, parts it upgrades, its weakest part, extras]
  function fam(id, o) { F[id] = o; o.id = id; }
  var ALLA = ['clutch', 'sprag', 'drum', 'input', 'gears', 'case'];
  // ---- GM
  fam('pg', { n: 'Powerglide 2-Speed', t: 'auto', bell: ['gmv8'], r: [1.82, 1.00], sh: 0.30, eff: 0.82, p: 900, lv: 1, k: 'auto', parts: ['clutch', 'drum', 'input', 'gears', 'case'], w: 'input', h: 330, est: 1,
    d: 'Chevy\'s 2-speed automatic: the drag racer\'s box from the junkyard to Pro Mod.',
    st: [[550, 1500, 'racing frictions, a heavy-duty band, a billet servo, a hardened input shaft', ['clutch', 'input', 'drum'], 'clutch', { est: 1, eff: 0.84 }],
      [1100, 3800, 'a straight-cut gearset, a 7-clutch high gear pack, a billet clutch hub, a 300M input shaft, a heavier case', ['gears', 'clutch', 'drum', 'input', 'case'], 'drum', { eff: 0.86, r: [1.76, 1.00] }],
      [1920, 6500, 'an SFI case, a 4340 output carrier', ['case', 'gears', 'input', 'clutch', 'drum'], 'gears', { eff: 0.87, sh: 0.18 }],
      [2880, 9000, 'a billet case and carrier (SuperGlide-type)', ['case', 'gears', 'drum', 'input', 'clutch'], 'gears', { eff: 0.88, sh: 0.15, lu: true }]] });
  fam('th400', { n: 'Turbo 400 (TH400)', t: 'auto', bell: ['gmv8', 'gmv6'], r: [2.48, 1.48, 1.00], sh: 0.25, eff: 0.83, p: 1500, lv: 1, k: 'auto', w: 'clutch', h: 450, kk: { gears: 2.4, case: 2.6, input: 1.7 },
    d: 'GM\'s heavy-duty 3-speed automatic: the classic junkyard swap, built all the way to a billet Pro Mod box.',
    st: [[700, 1800, 'racing frictions, an 8-clutch direct drum, a 34-element intermediate sprag, a heavy-duty low-reverse band', ['clutch', 'drum', 'sprag'], 'sprag'],
      [1000, 3400, 'a 300M input shaft and main shaft, a billet forward hub, a 9-clutch direct drum, a Kevlar front band', ['input', 'drum', 'clutch', 'sprag'], 'drum'],
      [1480, 5900, 'an SFI case, bellhousing and tailhousing', ['case', 'gears', 'clutch', 'sprag', 'drum', 'input'], 'gears', { eff: 0.85, sh: 0.20 }],
      [3170, 9500, 'a billet case, center support and drums, gun-drilled shafts (Pro Mod)', ALLA, 'gears', { eff: 0.86, sh: 0.16, lu: true }]] });
  fam('2004r', { n: '200-4R 4-Speed', t: 'auto', bell: ['gmv8', 'gmv6'], r: [2.74, 1.57, 1.00, 0.67], sh: 0.28, eff: 0.83, lu: true, p: 1200, lv: 1, k: 'auto', w: 'drum', h: 330, est: 1,
    d: 'GM\'s overdrive automatic of the \'80s (Monte Carlo SS, Grand National): light parts built for small engines.',
    st: [[400, 1500, 'a wide carbon intermediate band, a heavy-duty forward drum, a hardened stator shaft, a 10-vane pump', ['drum', 'clutch', 'sprag'], 'drum'],
      [500, 2500, 'racing frictions, a billet servo, a 300M input shaft, a 300M forward drum and shaft', ['clutch', 'input', 'drum', 'sprag'], 'drum'],
      [675, 3500, 'a 300M overdrive planetary, a rollerized geartrain, a 10-clutch direct drum', ['gears', 'drum', 'clutch', 'sprag'], 'clutch']],
    top: 'Stage 3 is as far as the 200-4R goes: for more, a TH400 or a 4L80E.' });
  fam('4l60e', { n: '4L60E 4-Speed', t: 'auto', bell: ['gmv8', 'gmv6'], r: [3.06, 1.63, 1.00, 0.70], sh: 0.28, eff: 0.83, lu: true, p: 1400, lv: 1, k: 'auto', w: 'drum', h: 360,
    d: 'GM\'s electronic overdrive automatic (the 700R4\'s heir): the sun shell and 3-4 clutches are its weak spots.',
    st: [[400, 1200, 'an extra-capacity 3-4 drum, a wide carbon 2-4 band, a Corvette servo', ['drum', 'clutch'], 'drum'],
      [500, 1700, 'racing frictions, a 13-vane pump, a heavy-duty sun shell, a reinforced input drum', ['clutch', 'drum', 'sprag'], 'drum'],
      [600, 2800, '5-pinion planetaries, hardened output and reaction shafts, a super 4th servo', ['gears', 'drum', 'clutch', 'input', 'sprag'], 'clutch'],
      [650, 5200, 'a billet pump, a Smart Tech 3-4 drum, a super 2nd servo', ['drum', 'clutch', 'sprag'], 'clutch']],
    top: 'Stage 4 is as far as the 4L60E goes: for more, a 4L80E or a TH400.' });
  fam('4l80e', { n: '4L80E 4-Speed', t: 'auto', bell: ['gmv8'], r: [2.48, 1.48, 1.00, 0.75], sh: 0.28, eff: 0.83, lu: true, p: 1800, lv: 2, k: 'auto', w: 'clutch', h: 440,
    d: 'The heavy-duty truck overdrive: a TH400 with a fourth gear and a computer.',
    st: [[500, 1500, 'a heat-treated input shaft and main shaft, an extra 2nd-gear clutch, a heavy-duty sprag', ['input', 'clutch', 'sprag'], 'clutch'],
      [600, 2500, 'racing frictions, a bigger forward drum and third drum', ['clutch', 'drum', 'sprag'], 'clutch'],
      [750, 3500, 'a 300M input shaft, main shaft and forward hub', ['input', 'drum', 'clutch', 'sprag'], 'clutch'],
      [1100, 6700, 'a billet direct drum, the case cut for an SFI bellhousing', ['case', 'drum', 'clutch', 'sprag', 'gears', 'input'], 'clutch']] });
  fam('6l80e', { n: '6L80E 6-Speed', t: 'auto', bell: ['gmv8'], r: [4.03, 2.36, 1.53, 1.15, 0.85, 0.67], sh: 0.22, eff: 0.84, lu: true, p: 2500, lv: 2, k: 'auto', w: 'clutch', h: 590,
    d: 'The LS cars\' 6-speed automatic.',
    st: [[700, 2800, 'every clutch pack expanded, a billet pump rotor and 4-5-6 hub, a hardened rear planetary', ['clutch', 'drum', 'gears', 'sprag'], 'clutch']],
    top: 'Stage 1 is as far as the 6L80E goes: for more, a TH400 or a 4L80E.' });
  fam('muncie', { n: 'Muncie 4-Speed', t: 'manual', bell: ['gmv8'], r: [2.20, 1.64, 1.28, 1.00], sh: 0.40, eff: 0.87, p: 1200, lv: 1, k: 'manual', w: 'gears', h: 400, est: 1,
    d: 'GM\'s muscle-car 4-speed (the M20, M21 and the M22 "Rock Crusher").',
    st: [[450, 1500, 'M22 "Rock Crusher" gears', ['gears', 'synchro'], 'gears', { est: 1 }]],
    top: 'Stage 1 is as far as the Muncie goes: for more, the clutched dog box (it bolts into the Muncie\'s place).' });
  fam('t5', { n: 'Borg-Warner T-5 5-Speed', t: 'manual', bell: ['gmv8', 'gmv6', 'fordsb', 'ford23'], r: [3.35, 1.93, 1.29, 1.00, 0.68], sh: 0.38, eff: 0.86, p: 1200, lv: 1, k: 'manual', w: 'gears', h: 335,
    d: 'The \'80s-\'90s pony car 5-speed: 3rd gear and the input bearing are its weak spots.',
    st: [[500, 2500, 'G-Force gears and shafts ("600 hp, 500 lb-ft")', ['gears', 'input', 'synchro'], 'gears', { est: 1 }]],
    top: 'Stage 1 is as far as the T-5 goes: for more, a Tremec T56.' });
  fam('t56', { n: 'Tremec T56 / TR6060 6-Speed', t: 'manual', bell: ['gmv8', 'fordsb', 'fordmod', 'hemi3', 'viper'], r: [2.66, 1.78, 1.30, 1.00, 0.80, 0.63], sh: 0.33, eff: 0.86, p: 3500, lv: 2, k: 'manual', w: 'synchro', h: 450, kk: { input: 1.7, case: 2.2 },
    d: 'The V8 6-speed (Camaro, Corvette, Cobra, Viper): synchros and 3rd gear go first.',
    st: [[700, 2500, 'bronze fork pads, billet 3-4 keys, upgraded springs', ['synchro', 'gears'], 'synchro'],
      [880, 3400, 'carbon synchro rings, a 30-spline Viper mainshaft', ['synchro', 'input', 'gears'], 'gears'],
      [1060, 4500, 'Magnum internals: a one-piece countershaft, a stronger input shaft, wider gears', ['gears', 'input', 'synchro', 'case'], 'gears']],
    top: 'Stage 3 is as far as the T56 goes: for more, a race box (dog box, sequential, Lenco).' });
  fam('nv3500', { n: 'NV3500 5-Speed', t: 'manual', bell: ['gmv8'], r: [4.02, 2.32, 1.40, 1.00, 0.73], sh: 0.45, eff: 0.86, p: 1800, lv: 1, k: 'manual', w: 'gears', h: 340, est: 1,
    d: 'The light-duty truck 5-speed.', st: [], top: 'The NV3500 isn\'t built up: for more, a T56 or an automatic.' });
  fam('col3', { n: '3-Speed Manual (Column Shift)', t: 'manual', bell: ['gmv8'], r: [2.47, 1.53, 1.00], sh: 0.55, eff: 0.88, p: 600, lv: 1, k: 'manual', w: 'gears', h: 370, est: 1,
    d: 'The \'50s three-on-the-tree.', st: [], top: 'Not built up: for more, a Muncie or an automatic.' });
  // ---- Ford
  fam('aod', { n: 'Ford AOD 4-Speed', t: 'auto', bell: ['fordsb'], r: [2.40, 1.47, 1.00, 0.67], sh: 0.28, eff: 0.82, lu: true, p: 1200, lv: 1, k: 'auto', w: 'input', h: 300, kk: { gears: 2.2 },
    d: 'Ford\'s \'80s overdrive automatic: the input shaft is the weak link.',
    st: [[375, 1500, 'a wide overdrive band, a 4-plate intermediate clutch, an updated sun shell', ['clutch', 'drum', 'input', 'sprag'], 'clutch'],
      [500, 2500, 'racing frictions, an 8-friction direct clutch', ['clutch', 'drum', 'input', 'sprag'], 'clutch'],
      [600, 3500, 'a carbon band, a 300M intermediate shaft, a heat-treated input shaft', ['input', 'clutch', 'drum', 'sprag'], 'clutch']],
    top: 'Stage 3 is as far as the AOD goes: for more, a race box with an adapter.' });
  fam('a4ld', { n: 'Ford A4LD 4-Speed', t: 'auto', bell: ['ford23'], r: [2.47, 1.47, 1.00, 0.75], sh: 0.30, eff: 0.82, lu: true, p: 1000, lv: 1, k: 'auto', w: 'clutch', h: 200, est: 1,
    d: 'The light Ford automatic behind the 2.3.', st: [], top: 'Not built up: for more, a T-5 or a box with an adapter.' });
  fam('4r100', { n: 'Ford 4R100 4-Speed', t: 'auto', bell: ['fordmod'], r: [2.71, 1.54, 1.00, 0.71], sh: 0.28, eff: 0.83, lu: true, p: 2800, lv: 3, k: 'auto', w: 'input', h: 530,
    d: 'Ford\'s heavy-duty truck overdrive (the Lightning\'s).',
    st: [[650, 2500, 'a 5-plate forward clutch, a steel overdrive planetary, a hardened input shaft, a 45-element sprag', ['clutch', 'gears', 'input', 'sprag', 'drum'], 'clutch']],
    top: 'Stage 1 is as far as the 4R100 goes: for more, a 10R80 or a race box.' });
  fam('10r80', { n: 'Ford 10R80 10-Speed', t: 'auto', bell: ['fordmod'], r: [4.70, 2.99, 2.15, 1.77, 1.52, 1.28, 1.00, 0.85, 0.69, 0.64], sh: 0.10, eff: 0.85, lu: true, tcm: true, p: 6500, lv: 3, k: 'auto', w: 'clutch', h: 600, est: 1,
    d: 'Ford\'s computer-shifted 10-speed: it always shifts itself (no manual valve body exists for it); a transbrake works.',
    st: [[750, 4000, 'more clutch surfaces in every pack', ['clutch', 'drum', 'sprag'], 'clutch'],
      [1000, 5000, 'billet hubs, more frictions ("1,000 whp")', ['clutch', 'drum', 'input', 'sprag'], 'clutch'],
      [1330, 6200, 'race clutch packs, hardened shafts ("1,300 whp")', ['clutch', 'drum', 'input', 'gears', 'sprag'], 'clutch']] });
  fam('mt82', { n: 'Getrag MT82 6-Speed', t: 'manual', bell: ['fordmod'], r: [3.66, 2.43, 1.69, 1.32, 1.00, 0.65], sh: 0.33, eff: 0.86, p: 3000, lv: 2, k: 'manual', w: 'synchro', h: 425,
    d: 'The Coyote Mustang\'s 6-speed: its 2nd and 3rd synchros are the weak spot.',
    st: [[550, 4600, 'reinforced internals: new synchros, billet forks', ['synchro', 'gears'], 'synchro', { est: 1 }],
      [900, 5900, 'a reinforced gearset and shafts ("1,000 hp, 900 lb-ft")', ['gears', 'input', 'synchro', 'case'], 'gears']],
    top: 'Stage 2 is as far as the MT82 goes: for more, a race box.' });
  // ---- Mopar
  fam('727', { n: 'TorqueFlite 727 3-Speed', t: 'auto', bell: ['moparb'], r: [2.45, 1.45, 1.00], sh: 0.28, eff: 0.83, p: 1500, lv: 1, k: 'auto', w: 'clutch', h: 450,
    d: 'Chrysler\'s muscle-car automatic (the Hemi grade).',
    st: [[575, 2000, 'high-energy frictions, a 4-pinion planetary, a bolt-in sprag (StreetFighter class)', ['clutch', 'gears', 'sprag'], 'clutch'],
      [700, 3300, 'racing frictions, a 300M input shaft and one-piece drum, a 5-clutch direct drum, a bolt-in sprag', ['clutch', 'input', 'drum', 'sprag'], 'clutch']],
    top: 'Stage 2 is as far as the 727 goes: past ~750 hp Mopar racers run a TH400 or a Powerglide on a Chrysler bellhousing (adapter).' });
  fam('a833', { n: 'Chrysler A833 4-Speed', t: 'manual', bell: ['moparb'], r: [2.44, 1.77, 1.34, 1.00], sh: 0.40, eff: 0.87, p: 1200, lv: 1, k: 'manual', w: 'gears', h: 430, est: 1,
    d: 'Chrysler\'s muscle-car 4-speed (the Hemi\'s 18-spline version).', st: [],
    top: 'Not built up: for more, the clutched dog box (adapter).' });
  fam('8hp', { n: 'ZF 8HP90 8-Speed', t: 'auto', bell: ['hemi3'], r: [4.71, 3.14, 2.10, 1.67, 1.29, 1.00, 0.84, 0.67], sh: 0.14, eff: 0.85, lu: true, p: 6000, lv: 3, k: 'auto', w: 'clutch', h: 740,
    d: 'ZF\'s 8-speed automatic (the Hellcat\'s).',
    st: [[1100, 6800, 'more clutch plates and frictions, a billet input', ['clutch', 'drum', 'input', 'sprag'], 'clutch'],
      [1300, 10000, 'race clutch packs, hardened shafts', ['clutch', 'drum', 'input', 'gears', 'sprag'], 'clutch']],
    top: 'Stage 2 is as far as the 8HP goes: for more, a race box with an adapter.' });
  // ---- Toyota, Nissan, Mazda, Honda, Subaru, Mitsubishi, Europe
  fam('t50', { n: 'Toyota T50 5-Speed', t: 'manual', bell: ['toy4a'], r: [3.59, 2.06, 1.38, 1.00, 0.85], sh: 0.38, eff: 0.86, p: 800, lv: 1, k: 'manual', w: 'gears', h: 150, est: 1,
    d: 'The AE86\'s light 5-speed: fine behind a stock 4A-GE.', st: [], top: 'Not built up: the usual step is a W58.' });
  fam('w58', { n: 'Toyota W58 5-Speed', t: 'manual', bell: ['toyjz', 'toy4a'], r: [3.29, 1.90, 1.31, 1.00, 0.78], sh: 0.38, eff: 0.86, p: 1200, lv: 1, k: 'manual', w: 'gears', h: 350, est: 1,
    d: 'Toyota\'s 5-speed from the Supra and Cressida: the AE86 swap (with a 4A bellhousing).', st: [], top: 'Not built up: for more, the V160.' });
  fam('v160', { n: 'Getrag V160 6-Speed', t: 'manual', bell: ['toyjz'], r: [3.83, 2.36, 1.69, 1.31, 1.00, 0.79], sh: 0.33, eff: 0.86, p: 8000, lv: 2, k: 'manual', w: 'synchro', h: 550,
    d: 'The Supra Turbo\'s 6-speed: famously strong, rare and dear.',
    st: [[700, 6800, 'new synchros, a reinforced gearset', ['synchro', 'gears', 'input'], 'synchro', { est: 1 }]],
    top: 'Stage 1 is as far as the V160 goes: for more, a race box.' });
  fam('a340e', { n: 'Toyota A340E 4-Speed', t: 'auto', bell: ['toyjz'], r: [2.80, 1.53, 1.00, 0.71], sh: 0.30, eff: 0.83, lu: true, p: 1500, lv: 1, k: 'auto', w: 'clutch', h: 360,
    d: 'The Supra\'s automatic.',
    st: [[450, 3900, 'a full rebuild with high-energy clutches ("500 hp")', ['clutch', 'drum', 'sprag'], 'clutch'],
      [700, 6000, 'race clutches, billet drums, a hardened input shaft ("800-1,000 rwhp")', ['clutch', 'drum', 'input', 'sprag', 'gears'], 'clutch', { est: 1 }]] });
  fam('fs5w', { n: 'Nissan FS5W71C 5-Speed', t: 'manual', bell: ['sr20'], r: [3.32, 1.90, 1.31, 1.00, 0.76], sh: 0.38, eff: 0.86, p: 1000, lv: 1, k: 'manual', w: 'gears', h: 300,
    d: 'The S14\'s 5-speed (NISMO\'s design figure is 217 lb-ft; owners run it to about 300).',
    st: [[400, 2800, 'a built gearset ("500+ hp")', ['gears', 'synchro', 'input'], 'gears', { est: 1 }]],
    top: 'Stage 1 is as far as it goes: for more, a box with an adapter.' });
  fam('jatco4', { n: 'Jatco 4-Speed Automatic', t: 'auto', bell: ['sr20', 'mazdab', 'mazda13b'], r: [2.84, 1.54, 1.00, 0.70], sh: 0.30, eff: 0.82, lu: true, p: 1000, lv: 1, k: 'auto', w: 'clutch', h: 260, est: 1,
    d: 'The Japanese sports cars\' 4-speed automatic.', st: [], top: 'Not built up.' });
  fam('g233', { n: 'Getrag 233 6-Speed', t: 'manual', bell: ['rb'], r: [3.83, 2.36, 1.69, 1.31, 1.00, 0.79], sh: 0.33, eff: 0.86, p: 5000, lv: 2, k: 'manual', w: 'case', h: 500, kk: { case: 1.0, gears: 1.3, synchro: 1.2 },
    d: 'The R34 GT-R\'s 6-speed (Getrag\'s design figure 361 lb-ft; owners run it near 600): shock loads twist the case.',
    st: [[600, 3000, 'a billet intermediate housing (stops the case twisting)', ['case'], 'synchro', { est: 1 }]],
    top: 'Stage 1 is as far as it goes: for more, the 6-speed sequential.' });
  fam('cd009', { n: 'Nissan FS6R31A / CD009 6-Speed', t: 'manual', bell: ['vq'], r: [3.79, 2.32, 1.62, 1.27, 1.00, 0.79], sh: 0.33, eff: 0.86, p: 2500, lv: 2, k: 'manual', w: 'synchro', h: 350, est: 1,
    d: 'The 350Z\'s 6-speed (the later CD009 got triple-cone synchros).',
    st: [[400, 2800, 'CD009 internals: triple-cone synchros in 1st-3rd', ['synchro', 'gears'], 'synchro'],
      [600, 8500, 'a reinforced straight-cut gearset', ['gears', 'synchro', 'input'], 'gears', { est: 1, eff: 0.88 }]] });
  fam('re5r', { n: 'Jatco RE5R05A 5-Speed', t: 'auto', bell: ['vq'], r: [3.83, 2.36, 1.53, 1.00, 0.83], sh: 0.30, eff: 0.83, lu: true, p: 2500, lv: 2, k: 'auto', w: 'clutch', h: 370,
    d: 'The 350Z\'s automatic (500 Nm).', st: [], top: 'Not built up.' });
  fam('gr6', { n: 'Nissan GR6 Dual-Clutch', t: 'dct', bell: ['vr38'], r: [4.06, 2.30, 1.60, 1.25, 1.00, 0.80], sh: 0.10, eff: 0.88, p: 15000, lv: 3, k: 'dct', w: 'packs', h: 600,
    d: 'The GT-R\'s rear transaxle dual-clutch: the clutch packs go first.',
    st: [[800, 19000, 'race clutch packs, seals, selector rings', ['packs'], 'packs'],
      [900, 30000, 'more clutch plates, hardened gears', ['packs', 'gears'], 'packs'],
      [1200, 38500, 'billet clutch baskets, a built gearset', ['packs', 'gears', 'case'], 'packs'],
      [1500, 65000, 'everything billet (the 1,500 lb-ft build)', ['packs', 'gears', 'case'], 'packs']] });
  fam('miata5', { n: 'Mazda Miata 5-Speed', t: 'manual', bell: ['mazdab'], r: [3.14, 1.89, 1.33, 1.00, 0.81], sh: 0.38, eff: 0.86, p: 900, lv: 1, k: 'manual', w: 'gears', h: 230, est: 1,
    d: 'The Miata\'s slick little 5-speed: 1st and 2nd go first under launches.',
    st: [[300, 2500, 'a competition gearset (stronger tooth roots)', ['gears', 'synchro'], 'gears', { est: 1 }]],
    top: 'Stage 1 is as far as it goes: for more, a box with an adapter.' });
  fam('fd5', { n: 'Mazda RX-7 5-Speed', t: 'manual', bell: ['mazda13b'], r: [3.48, 2.02, 1.39, 1.00, 0.72], sh: 0.38, eff: 0.86, p: 1500, lv: 1, k: 'manual', w: 'gears', h: 310,
    d: 'The FD\'s 5-speed: 3rd gear strips past about 400 lb-ft.',
    st: [[450, 4000, 'a dog-engagement gearset', ['gears', 'synchro', 'input'], 'gears', { est: 1 }]],
    top: 'Stage 1 is as far as it goes: for more, a box with an adapter.' });
  fam('s2k6', { n: 'Honda S2000 6-Speed', t: 'manual', bell: ['hondaf'], r: [3.13, 2.05, 1.48, 1.16, 0.97, 0.81], sh: 0.33, eff: 0.86, p: 2000, lv: 1, k: 'manual', w: 'gears', h: 300,
    d: 'The S2000\'s precise 6-speed ("keep it around 300 lb-ft").',
    st: [[400, 4000, 'a PPG gearset', ['gears', 'synchro'], 'gears', { est: 1 }]],
    top: 'Stage 1 is as far as it goes: the usual fix is a T56 with an adapter.' });
  fam('ty856', { n: 'Subaru TY856 6-Speed', t: 'manual', bell: ['subaru'], r: [3.64, 2.24, 1.52, 1.13, 0.92, 0.78], sh: 0.33, eff: 0.86, p: 4000, lv: 2, k: 'manual', w: 'input', h: 450,
    d: 'The STI\'s AWD 6-speed: the shafts break on hard launches.',
    st: [[600, 10100, 'a PPG drag gearset (1st-4th)', ['gears', 'input', 'synchro'], 'gears', { est: 1 }],
      [850, 23900, 'a PPG 6-speed sequential gearset', ['gears', 'input', 'synchro', 'case'], 'gears', { est: 1, sh: 0.08, eff: 0.88 }]] });
  fam('w5m', { n: 'Mitsubishi Evo 5-Speed', t: 'manual', m: 'T', bell: ['mitsu'], r: [2.79, 1.95, 1.41, 1.03, 0.72], sh: 0.37, eff: 0.86, p: 2500, lv: 2, k: 'tx', w: 'gears', h: 450,
    d: 'The Evo\'s AWD 5-speed: 3rd and 4th wear under abuse; the clutch usually gives first.',
    st: [[550, 6000, 'a PPG synchro gearset', ['gears', 'synchro', 'rp'], 'gears', { est: 1 }],
      [650, 9000, 'an Albins Extreme gearset (all five gears)', ['gears', 'synchro', 'input'], 'gears', { est: 1 }],
      [1000, 12000, 'a PPG dog box (~1,200 hp)', ['gears', 'synchro', 'input', 'rp', 'case'], 'gears', { est: 1, sh: 0.15, eff: 0.88 }]] });
  fam('g420', { n: 'Getrag 420G 6-Speed', t: 'manual', bell: ['bmw'], r: [4.23, 2.53, 1.67, 1.23, 1.00, 0.83], sh: 0.33, eff: 0.86, p: 3000, lv: 2, k: 'manual', w: 'gears', h: 370,
    d: 'The E46 M3\'s 6-speed (499 Nm).', st: [], top: 'Not built up: for more, a box with an adapter.' });
  fam('smg', { n: 'BMW SMG-II 6-Speed', t: 'seq', bell: ['bmw'], r: [4.23, 2.53, 1.67, 1.23, 1.00, 0.83], sh: 0.15, eff: 0.86, p: 3500, lv: 2, k: 'manual', w: 'gears', h: 370,
    d: 'The 420G with a computer-run clutch and shift: quicker shifts, the same strength.', st: [], top: 'Not built up.' });
  fam('pdk', { n: 'Porsche PDK 7-Speed', t: 'dct', bell: ['porsche'], r: [3.91, 2.29, 1.65, 1.30, 1.08, 0.88, 0.62], sh: 0.06, eff: 0.88, p: 12000, lv: 3, k: 'dct', w: 'packs', h: 620,
    d: 'Porsche\'s dual-clutch (ZF 7DT).',
    st: [[750, 9800, 'Dodson clutch packs', ['packs'], 'packs', { est: 1 }]] });
  fam('isr', { n: 'Lamborghini ISR 7-Speed', t: 'dct', bell: ['lambo'], r: [3.91, 2.44, 1.81, 1.46, 1.19, 0.97, 0.84], sh: 0.06, eff: 0.88, p: 25000, lv: 4, k: 'seq', w: 'dogs', h: 560, est: 1,
    d: 'The Aventador\'s single-clutch automated manual: brutal, quick shifts.', st: [], top: 'Not built up.' });
  fam('type1', { n: 'VW Type 1 Transaxle', t: 'manual', bell: ['vwac'], r: [3.80, 2.06, 1.26, 0.89], sh: 0.40, eff: 0.87, p: 600, lv: 1, k: 'tx', w: 'rp', h: 150, est: 1,
    d: 'The Beetle\'s 4-speed with its differential in one case: the small ring and pinion is the limit.',
    st: [[200, 1800, 'a 4-spider super diff, a rebuilt gearset', ['rp', 'gears', 'synchro'], 'rp'], [300, 3300, 'an aluminum case, a spool, a stronger ring and pinion', ['rp', 'case', 'gears', 'input', 'synchro'], 'rp', { est: 1 }]],
    top: 'Stage 2 is as far as it goes.' });
  // ---- transaxles (front-drive, transverse AWD)
  fam('hondad', { n: 'Honda D-Series 5-Speed', t: 'manual', m: 'T', bell: ['hondad'], r: [3.25, 1.90, 1.25, 0.91, 0.75], sh: 0.38, eff: 0.86, p: 700, lv: 1, k: 'tx', w: 'synchro', h: 200, est: 1,
    d: 'The Civic\'s light 5-speed.', st: [], top: 'Not built up: a B- or K-series swap brings a stronger box.' });
  fam('hondada', { n: 'Honda 4-Speed Automatic', t: 'auto', m: 'T', bell: ['hondad'], r: [2.72, 1.52, 1.03, 0.73], sh: 0.30, eff: 0.82, lu: true, p: 700, lv: 1, k: 'auto', w: 'clutch', h: 150, est: 1,
    d: 'The Civic\'s automatic.', st: [], top: 'Not built up.' });
  fam('hondab', { n: 'Honda B-Series 5-Speed', t: 'manual', m: 'T', bell: ['hondab'], r: [3.23, 2.11, 1.46, 1.11, 0.85], sh: 0.38, eff: 0.86, p: 1200, lv: 1, k: 'tx', w: 'synchro', h: 350, est: 1,
    d: 'The Integra Type R\'s close-ratio 5-speed: synchros and the final drive go first.',
    st: [[450, 1800, 'a shaft brace, a limited-slip diff, upgraded synchros, shot-peened gears', ['synchro', 'rp', 'case', 'gears'], 'synchro', { est: 1 }],
      [750, 9200, 'a PPG 4-speed dog box ("1,000 hp")', ['gears', 'synchro', 'input', 'rp'], 'gears', { sh: 0.15, eff: 0.88 }],
      [1100, 13000, 'a PPG drag dog box ("1,500 hp")', ['gears', 'synchro', 'input', 'rp', 'case'], 'gears', { est: 1, sh: 0.15, eff: 0.88 }]] });
  fam('hondak', { n: 'Honda K-Series 6-Speed', t: 'manual', m: 'T', bell: ['hondak'], r: [3.27, 2.13, 1.52, 1.15, 0.92, 0.74], sh: 0.32, eff: 0.86, p: 1500, lv: 2, k: 'tx', w: 'synchro', h: 350, est: 1,
    d: 'The K20\'s 6-speed.', st: [[750, 9000, 'a PPG 4-speed dog box', ['gears', 'synchro', 'input', 'rp', 'case'], 'gears', { est: 1, sh: 0.15, eff: 0.88 }]] });
  fam('neon5', { n: 'Neon 5-Speed (NVG T350)', t: 'manual', m: 'T', bell: ['neon'], r: [3.54, 2.13, 1.36, 1.03, 0.81], sh: 0.38, eff: 0.86, p: 700, lv: 1, k: 'tx', w: 'gears', h: 200, est: 1,
    d: 'The Neon\'s 5-speed.', st: [[300, 1500, 'the SRT-4\'s T850 gears and shafts', ['gears', 'synchro', 'rp', 'input'], 'gears', { est: 1 }]], top: 'Stage 1 is as far as it goes.' });
  fam('metro5', { n: 'Metro 5-Speed', t: 'manual', m: 'T', bell: ['geo'], r: [3.42, 1.89, 1.28, 0.94, 0.76], sh: 0.38, eff: 0.86, p: 500, lv: 1, k: 'tx', w: 'gears', h: 120, est: 1,
    d: 'The Metro\'s little 5-speed.', st: [], top: 'Not built up.' });
  fam('metro3', { n: 'Metro 3-Speed Automatic', t: 'auto', m: 'T', bell: ['geo'], r: [2.73, 1.52, 1.00], sh: 0.32, eff: 0.80, p: 500, lv: 1, k: 'auto', w: 'clutch', h: 100, est: 1,
    d: 'The Metro\'s 3-speed automatic.', st: [], top: 'Not built up.' });
  fam('02q', { n: 'VW 02Q 6-Speed', t: 'manual', m: 'T', bell: ['vw20'], r: [3.36, 2.09, 1.47, 1.10, 0.89, 0.73], sh: 0.35, eff: 0.86, p: 1500, lv: 1, k: 'tx', w: 'synchro', h: 320, est: 1,
    d: 'The GTI\'s 6-speed.', st: [], top: 'Not built up: for more, the DSG with clutch packs.' });
  fam('dq250', { n: 'VW DQ250 DSG 6-Speed', t: 'dct', m: 'T', bell: ['vw20'], r: [3.46, 2.05, 1.30, 0.90, 0.91, 0.76], sh: 0.10, eff: 0.88, p: 3000, lv: 2, k: 'dct', w: 'packs', h: 280, kk: { gears: 1.8, case: 2.2 },
    d: 'VW\'s wet dual-clutch (380 Nm in the factory software).',
    st: [[450, 2300, 'clutch packs and a gearbox tune', ['packs'], 'packs', { est: 1 }], [550, 5300, 'Dodson Sportsman\'s Plus clutch packs', ['packs', 'gears'], 'packs']] });
  fam('f35', { n: 'GM F35 5-Speed', t: 'manual', m: 'T', bell: ['gm20'], r: [3.38, 1.76, 1.18, 0.89, 0.71], sh: 0.37, eff: 0.86, p: 1200, lv: 1, k: 'tx', w: 'gears', h: 260,
    d: 'The Cobalt SS\'s 5-speed (260 lb-ft).', st: [], top: 'Not built up.' });
  fam('e153', { n: 'Toyota E153 5-Speed', t: 'manual', m: 'T', bell: ['toy3s'], r: [3.29, 1.89, 1.27, 0.92, 0.75], sh: 0.37, eff: 0.86, p: 1200, lv: 1, k: 'tx', w: 'gears', h: 300, est: 1,
    d: 'The 3S-GTE\'s 5-speed.', st: [], top: 'Not built up.' });
  // ---- diesel
  fam('68rfe', { n: '68RFE 6-Speed', t: 'auto', bell: ['cummins'], r: [3.23, 1.84, 1.41, 1.00, 0.82, 0.63], sh: 0.24, eff: 0.83, lu: true, dsl: true, p: 6000, lv: 3, k: 'auto', w: 'clutch', h: 1000,
    d: 'The Ram\'s 6-speed automatic (about 1,000 lb-ft with its programming).',
    st: [[1100, 7000, 'performance clutches and a recalibrated valve body (Category 2)', ['clutch', 'drum'], 'clutch'],
      [1500, 10000, 'billet shafts, more clutch capacity (Category 3)', ['clutch', 'drum', 'input', 'sprag'], 'clutch'],
      [1920, 12000, 'the 900 hp build: billet everything', ['clutch', 'drum', 'input', 'sprag', 'gears'], 'clutch', { est: 1, sh: 0.22, eff: 0.84 }]] });
  fam('g56', { n: 'Mercedes G56 6-Speed', t: 'manual', bell: ['cummins'], r: [5.94, 3.28, 1.98, 1.32, 1.00, 0.74], sh: 0.5, eff: 0.87, dsl: true, p: 3500, lv: 2, k: 'manual', w: 'case', h: 850, kk: { case: 1.0, gears: 1.3, synchro: 1.25 },
    d: 'The Ram\'s manual (the factory ran it behind a 660 lb-ft calibration): the case flexes.', st: [], top: 'Not built up: for more, a built 68RFE or the 48RE.' });
  fam('48re', { n: '48RE 4-Speed (Built)', t: 'auto', bell: ['cummins'], r: [2.45, 1.45, 1.00, 0.69], sh: 0.20, eff: 0.85, lu: true, dsl: true, p: 9500, lv: 4, k: 'auto', w: 'clutch', h: 3100,
    d: 'The 4-speed the 1,000-1,400+ hp Cummins trucks run.', st: [], top: 'Built as it comes.' });
  // ---- race boxes (any rear-drive car, with an adapter)
  fam('dogbox', { n: 'Clutched 4-Speed Dog Box', t: 'manual', race: 1, bell: ['gmv8'], r: [2.48, 1.75, 1.33, 1.00], sh: 0.14, eff: 0.90, p: 9000, lv: 4, k: 'seq', w: 'dogs', h: 1700,
    d: 'A G-Force / Jerico style dog-ring 4-speed for heavy sportsman cars (it bolts into a Chevy\'s Muncie spot).', st: [], top: 'Built as it comes.' });
  fam('seq', { n: '6-Speed Sequential', t: 'seq', race: 1, awd: 1, bell: [], r: [2.90, 2.00, 1.50, 1.20, 1.00, 0.86], sh: 0.08, eff: 0.90, adj: true, p: 14000, lv: 4, k: 'seq', w: 'dogs', h: 1110,
    d: 'A race sequential with adjustable ratios (AWD versions exist).',
    st: [[1770, 8000, 'the heavy-duty gearset and case', ['dogs', 'gears', 'case'], 'dogs', { sh: 0.06 }]] });
  fam('clutchless', { n: 'Clutchless 5-Speed (Pro Stock)', t: 'seq', race: 1, bell: [], r: [2.60, 1.90, 1.50, 1.22, 1.00], sh: 0.03, eff: 0.92, adj: true, p: 26000, lv: 5, k: 'seq', w: 'dogs', h: 2360,
    d: 'A Liberty / G-Force style clutchless 5-speed: Pro Stock and nitrous cars.', st: [], top: 'Built as it comes.' });
  fam('lenco', { n: 'Lenco 5-Speed Air-Shift', t: 'seq', race: 1, bell: [], r: [2.39, 1.69, 1.31, 1.12, 1.00], sh: 0.04, eff: 0.91, adj: true, p: 30000, lv: 5, k: 'seq', w: 'dogs', h: 3320, dslRace: 1,
    d: 'A planetary air-shifted Lenco (the maker rates its CS1 past 3,500 hp).', st: [], top: 'Built as it comes.' });
  F.th400.dslRace = 3; F.pg.dslRace = 3;     // behind a Cummins: Stage 3 and up
  // boxes that only go in their own kind of car: the rear transaxles
  // (Beetle, 911, Aventador, GT-R), BMW's SMG (its computer and hydraulics)
  // and the AWD boxes with their transfer built in (STI, R34)
  ['type1', 'pdk', 'isr', 'gr6', 'smg', 'ty856', 'g233'].forEach(function (id) { F[id].own = 1; });
  // a car's own grade of a box: [family, holds, label]
  DR.TGRADE = { t5_4: ['t5', 240, '4-cyl', [3.97, 2.34, 1.46, 1.00, 0.79]], t5_v6: ['t5', 300, 'V6', [3.75, 2.19, 1.41, 1.00, 0.72]], aod_50: ['aod', 335, '5.0'], '2004r_gn': ['2004r', 440, 'GN spec'], muncie_m22: ['muncie', 420, 'M22'],
    '4l60e_ls1': ['4l60e', 390, 'LS1'], t56_c5: ['t56', 390, 'C5'], t56_z06: ['t56', 500, 'C6 Z06'], t56_tr: ['t56', 450, 'TR6060'], t56_vip: ['t56', 650, 'Viper TR6060'],
    t56_hc: ['t56', 730, 'Hellcat TR6060'] };
})();
// Builds the gearbox entries from the families: each family's stock box,
// its stages and the cars' grades go into DR.TRANS; the parts inside each.
(function () {
  var F = DR.TFAM, NM = 0.7376;
  DR.TINSIDE = {};      // id -> { p: { part: lb-ft }, lab: { part: stage it last went in at } }
  DR.TFLAGS = [];       // data checks: a part the stage list leaves below the box (tests read it)
  function mult(f, p, stock) {
    // (a family's own spread, kk, is its factory box's; builds use the usual one)
    if (stock && p === f.w) return 1;
    return (stock && f.kk && f.kk[p]) || (DR.TPART_K_KIND[f.k] || {})[p] || DR.TPART_K[p] || 1.5;
  }
  Object.keys(F).forEach(function (id) {
    var f = F[id], P = f.parts || DR.TPARTS[f.k], cur = {}, lab = {};
    f.P = P;
    P.forEach(function (p) { cur[p] = Math.round(f.h * mult(f, p, true)); lab[p] = 0; });
    cur[f.w] = f.h;
    function put(tid, o, rat, lb) { DR.TRANS[tid] = o; DR.TINSIDE[tid] = { p: rat, lab: lb }; }
    var base = { name: f.n, type: f.t, ratios: f.r, shift: f.sh, maxTq: Math.round(f.h / NM), eff: f.eff, price: f.p, mount: f.m || 'L',
      fam: id, stage: 0, lvl: f.lv, holds: f.h, kind: f.k };
    if (f.lu) base.lu = true; if (f.tcm) base.tcm = true; if (f.dsl) base.dsl = true; if (f.adj) base.adj = true; if (f.est) base.est = true;
    put(id, base, Object.assign({}, cur), Object.assign({}, lab));
    var rr = f.r;
    (f.st || []).forEach(function (s, i) {
      var n = i + 1, H = s[0], up = s[3] || [], weak = s[4], x = s[5] || {}, nx = {};
      P.forEach(function (p) {
        var v = cur[p];
        if (up.indexOf(p) >= 0) { v = Math.max(v, Math.round(H * mult(f, p))); lab[p] = n; }
        nx[p] = v;
      });
      nx[weak] = H; if (up.indexOf(weak) >= 0) lab[weak] = n;
      P.forEach(function (p) { if (p !== weak && nx[p] < H * 1.05) { DR.TFLAGS.push(id + ' stage ' + n + ': ' + p + ' ' + nx[p] + ' under ' + H); nx[p] = Math.round(H * mult(f, p)); } });
      cur = nx;
      var o = Object.assign({}, base, { name: f.n + ' · Stage ' + n, maxTq: Math.round(H / NM), price: f.p + s[1], stage: n, lvl: n, holds: H, adds: s[2], stagePrice: s[1] });
      delete o.est; if (x.est) o.est = true;
      if (x.eff) o.eff = x.eff; if (x.sh) o.shift = x.sh; if (x.lu) o.lu = true; if (x.r) rr = x.r; o.ratios = rr;
      put(id + '_s' + n, o, Object.assign({}, cur), Object.assign({}, lab));
    });
  });
  Object.keys(DR.TGRADE).forEach(function (gid) {
    var g = DR.TGRADE[gid], f = F[g[0]], b = DR.TRANS[g[0]], ins = DR.TINSIDE[g[0]], rat = {};
    Object.keys(ins.p).forEach(function (p) { rat[p] = Math.round(ins.p[p] * g[1] / f.h); });
    DR.TRANS[gid] = Object.assign({}, b, { name: f.n.replace(/ \d-Speed$| \/ TR6060 6-Speed$/, '') + ' (' + g[2] + ')', maxTq: Math.round(g[1] / NM), holds: g[1], grade: gid });
    if (g[3]) DR.TRANS[gid].ratios = g[3];
    DR.TINSIDE[gid] = { p: rat, lab: Object.assign({}, ins.lab) };
  });
  // the stages a box can still be built to (a car's grade skips the stages
  // that hold no more than it does)
  DR.transStages = function (id) {
    var t = DR.TRANS[id]; if (!t || !t.fam) return [];
    var f = F[t.fam], out = [];
    (f.st || []).forEach(function (s, i) { var sid = t.fam + '_s' + (i + 1); if (DR.TRANS[sid].holds > t.holds) out.push(sid); });
    return out;
  };
  // ---- the cars' factory boxes (the rivals keep the older ones: transAi)
  DR.TRANS_FACTORY = { fox: 't5', fox23: 't5_4', camaro6: 't5_v6', camss: '6l80e', hachi: 't50', supra: 'v160', ronin: 'hondad', bolt: 'neon5', pip: 'metro5',
    kaze: 'hondab', volta: '02q', cobaltss: 'f35', beetle: 'type1', mira: 'miata5', silvia: 'fs5w', s2k: 's2k6', rx7: 'fd5', evo: 'w5m', sti: 'ty856', r34: 'g233',
    z35: 'cd009', gtr: 'gr6', m3: 'g420', p911: 'pdk', lambo: 'isr', nova: 'pg', chevelle: 'muncie_m22', charger: '727', cuda: 'a833', belair: 'pg', willys: 'muncie',
    monte: '2004r', gnx: '2004r_gn', camaro: 't56', cobra03: 't56', stang15: 'mt82', vette5: 't56_c5', z06: 't56_z06', hellcat: '8hp', viper: 't56_vip', hauler: '4l60e',
    lightning: '4r100', diesel: '68rfe', promod: 'lenco', rail: 'pg_s3' };
  DR.TRANS_CHOICE_LEGACY = DR.TRANS_CHOICE;
  DR.TRANS_CHOICE = { fox: [['aod_50', 600]], fox23: [['a4ld', 600]], camaro6: [['4l60e', 750]], camaro: [['4l60e_ls1', 750]], vette5: [['4l60e_ls1', 0]],
    camss: [['t56_tr', -1185]], hellcat: [['t56_hc', -1995]], supra: [['a340e', 0]], ronin: [['hondada', 800]], pip: [['metro3', 800]], mira: [['jatco4', 900]],
    silvia: [['jatco4', 900]], rx7: [['jatco4', 900]], volta: [['dq250', 1100]], z35: [['re5r', 1000]], chevelle: [['th400', 250]], cuda: [['727', 250]],
    charger: [['a833', 0]], nova: [['th400', 100], ['muncie', 0]], belair: [['col3', -190]], hauler: [['nv3500', -900]], diesel: [['g56', -2695]],
    stang15: [['10r80', 1595]], m3: [['smg', 1500]] };
  Object.keys(DR.CARS).forEach(function (cid) { var c = DR.CARS[cid]; c.transAi = c.trans; if (DR.TRANS_FACTORY[cid]) c.trans = DR.TRANS_FACTORY[cid]; });
  // the older boxes stay for the rivals' builds (and any old save that kept
  // one): marked, and the rivals' ones under their real names
  Object.keys(DR.TRANS).forEach(function (t) { if (!DR.TRANS[t].fam) DR.TRANS[t].legacy = true; });
  var REAL = { a3_400: 'Turbo 400 (TH400) · Stage 3', pg2: 'Powerglide 2-Speed · Stage 3', seq6_hd: '6-Speed Sequential · Stage 1', m5_t5_v8: 'Borg-Warner T-5 5-Speed',
    m4_cl: 'Muncie 4-Speed', a8: 'ZF 8HP90 8-Speed', a3_pm: 'Turbo 400 (TH400) · Stage 4', pg_pm: 'Powerglide 2-Speed · Stage 4' };
  Object.keys(REAL).forEach(function (t) { DR.TRANS[t].name = REAL[t]; });
})();
