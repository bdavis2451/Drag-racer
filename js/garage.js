// ===========================================================================
// GARAGE, PARTS SHOP & INSTALL BAY — laid out like Pixel Car Racer:
//  * Garage: the car big in the middle of a lit garage, arrows to switch
//    cars and five big buttons along the bottom (Upgrade, Style, Dealer,
//    Shows, Race).
//  * Parts Shop: part cards with pixel icons, colour-coded by level. Parts
//    go into your inventory.
//  * Parts (install bay): fit parts from your inventory, take parts off
//    (they go back on the shelf) and sell spares.
//  * Inventory: every spare part, filtered by car, kind and value.
// ===========================================================================
(function () {
  var DR = globalThis.DR, G = DR.Game, UI = DR.UI, A = DR.Audio, h = UI.h, btn = UI.btn;

  DR.LEVEL_COLS = ['#8a8f99', '#c4c8d0', '#46e07a', '#4da3ff', '#b06bff', '#ff9a2e'];
  function lvlOf(o) { return o && o.price ? o.lvl : 0; }

  // ---------------------------------------------------------------- icons
  // 24x24 pixel-art icons, one per part category, drawn from rectangles and
  // pixel discs so they stay crisp when scaled up.
  var ICON_CACHE = {};
  var M1 = '#e4e7ee', M2 = '#a7adb8', M3 = '#666c78', M4 = '#3a3e47', BK = '#18191d';
  DR.partIcon = function (cat, lvl, id) {
    var key = cat + '|' + lvl + '|' + (cat === 'fi' ? (DR.FI[id] || {}).type : cat === 'rtires' || cat === 'ftires' ? id : '');
    if (ICON_CACHE[key]) return ICON_CACHE[key];
    var c = document.createElement('canvas'); c.width = 24; c.height = 24;
    var x = c.getContext('2d'), ac = DR.LEVEL_COLS[lvl || 1];
    function r(px, py, w, hh, col) { x.fillStyle = col; x.fillRect(px, py, w, hh); }
    function disc(cx, cy, rad, col) { x.fillStyle = col; for (var yy = -rad; yy <= rad; yy++) for (var xx = -rad; xx <= rad; xx++) if (xx * xx + yy * yy <= rad * rad + rad * 0.6) x.fillRect(cx + xx, cy + yy, 1, 1); }
    function ring(cx, cy, r1, r0, col) { x.fillStyle = col; for (var yy = -r1; yy <= r1; yy++) for (var xx = -r1; xx <= r1; xx++) { var d = xx * xx + yy * yy; if (d <= r1 * r1 + r1 * 0.6 && d > r0 * r0 + r0 * 0.6) x.fillRect(cx + xx, cy + yy, 1, 1); } }
    var fiType = cat === 'fi' ? (DR.FI[id] || {}).type : '';
    switch (cat) {
      case 'engine':
        r(5, 9, 14, 9, M3); r(5, 9, 14, 1, M2); r(4, 6, 16, 3, ac); r(4, 6, 16, 1, M1); r(7, 18, 10, 2, M4);
        disc(3, 14, 2, M2); r(8, 11, 2, 2, BK); r(12, 11, 2, 2, BK); r(16, 11, 1, 2, BK); r(9, 3, 6, 3, M2); r(10, 2, 4, 1, M1); break;
      case 'intake':
        r(15, 9, 6, 6, M2); r(15, 9, 6, 1, M1);
        for (var i = 0; i < 9; i++) r(4 + i, 12 - Math.floor(i / 2) - 1, 1, 3 + Math.floor(i / 2) * 2, i % 2 ? ac : DR.shadeHex(ac, -0.35));
        r(3, 7, 2, 10, M1); break;
      case 'exhaust':
        r(1, 12, 6, 3, M2); r(6, 9, 10, 9, M3); r(6, 9, 10, 2, M2); r(16, 12, 4, 3, M2); r(19, 10, 4, 7, M1); r(20, 11, 2, 5, BK); r(7, 13, 8, 1, ac); break;
      case 'headers':
        for (var k = 0; k < 4; k++) { r(3 + k * 4, 3, 3, 9 + k, M2); r(3 + k * 4, 3, 1, 9 + k, M1); }
        r(3, 2, 16, 2, ac); r(6, 13, 12, 3, M2); r(9, 16, 6, 3, M2); r(10, 19, 4, 4, M3); break;
      case 'cams':
        r(1, 11, 22, 2, M2); r(1, 11, 22, 1, M1);
        for (k = 0; k < 4; k++) { r(3 + k * 5, 7, 3, 4, ac); r(4 + k * 5, 6, 1, 1, ac); r(3 + k * 5, 13, 3, 2, DR.shadeHex(ac, -0.3)); } break;
      case 'heads':
        r(2, 7, 20, 10, M2); r(2, 7, 20, 1, M1); r(2, 16, 20, 1, M4);
        for (k = 0; k < 4; k++) { disc(5 + k * 5, 12, 2, BK); r(4 + k * 5, 11, 1, 1, ac); } break;
      case 'rotor':
        // Wankel rotor: a Reuleaux triangle (each side an arc centred on the
        // opposite tip) with its gear in the middle
        var RV = [0, 1, 2].map(function (k2) { var an2 = -Math.PI / 2 + k2 * Math.PI * 2 / 3; return [12 + Math.cos(an2) * 9, 11 + Math.sin(an2) * 9]; }), RS2 = 9 * Math.sqrt(3);
        for (var ry = 0; ry < 24; ry++) for (var rx = 0; rx < 24; rx++) {
          if (RV.every(function (v) { return Math.hypot(rx + 0.5 - v[0], ry + 0.5 - v[1]) <= RS2; })) { x.fillStyle = ry < 8 ? M1 : ry < 16 ? M2 : M3; x.fillRect(rx, ry, 1, 1); }
        }
        disc(12, 12, 4, ac); disc(12, 12, 2, M4);
        RV.forEach(function (v) { r(Math.round(v[0]) - 1, Math.round(v[1]) - 1, 2, 2, M4); }); break;
      case 'pistons':
        r(6, 3, 12, 7, M1); r(6, 5, 12, 1, M3); r(6, 7, 12, 1, M3); r(7, 10, 10, 3, M2);
        r(11, 11, 2, 9, ac); r(9, 19, 6, 3, ac); disc(12, 20, 1, M4); break;
      case 'rods':
        ring(12, 5, 4, 2, M2); r(11, 8, 3, 9, ac); r(11, 8, 1, 9, DR.shadeHex(ac, 0.3)); ring(12, 18, 5, 3, M2); r(6, 18, 13, 1, M4); r(7, 21, 2, 2, M3); r(15, 21, 2, 2, M3); break;
      case 'crank':
        r(1, 11, 4, 2, M2); r(19, 11, 4, 2, M2);
        for (k = 0; k < 4; k++) { r(4 + k * 4, k % 2 ? 6 : 12, 3, 6, ac); r(4 + k * 4, k % 2 ? 6 : 12, 3, 1, DR.shadeHex(ac, 0.3)); r(7 + k * 4, 10, 1, 4, M1); }
        disc(3, 12, 1, M3); break;
      case 'block':
        r(3, 6, 18, 13, M3); r(3, 6, 18, 1, M2); r(3, 18, 18, 1, M4);
        for (k = 0; k < 4; k++) disc(6 + k * 4, 11, 1, BK);
        r(5, 15, 14, 2, ac); r(1, 9, 2, 6, M4); r(21, 9, 2, 6, M4); break;
      case 'oiling':
        r(6, 4, 9, 13, M3); r(6, 4, 9, 1, M2); r(8, 1, 5, 3, ac); r(15, 8, 4, 2, M2); r(18, 8, 2, 8, M2);
        x.fillStyle = '#d8a520'; x.fillRect(18, 17, 2, 2); x.fillRect(18, 20, 2, 2); r(4, 18, 13, 3, M4); break;
      case 'valvetrain':
        r(10, 1, 4, 3, M1); r(11, 4, 2, 16, M2);
        for (k = 0; k < 5; k++) { r(7, 6 + k * 2, 10, 1, ac); }
        r(6, 4, 12, 2, M1); r(8, 19, 8, 3, M3); r(7, 22, 10, 1, M4); break;
      case 'airfilter':
        for (k = 0; k < 7; k++) r(8 + k, 5 - (k > 3 ? 0 : 0), 1, 14, k % 2 ? ac : DR.shadeHex(ac, -0.35));
        r(7, 4, 9, 1, M1); r(7, 19, 9, 1, M1); r(16, 9, 6, 6, M2); r(16, 9, 6, 1, M1); r(4, 8, 3, 8, M3); break;
      case 'throttle':
        disc(11, 12, 8, M2); disc(11, 12, 6, BK); r(6, 11, 11, 2, ac); r(10, 7, 2, 10, DR.shadeHex(ac, -0.3)); r(19, 6, 4, 4, M3); r(18, 8, 2, 2, M1); break;
      case 'injectors':
        for (k = 0; k < 3; k++) { r(4 + k * 7, 3, 4, 3, M2); r(4 + k * 7, 6, 4, 9, ac); r(4 + k * 7, 6, 1, 9, DR.shadeHex(ac, 0.3)); r(5 + k * 7, 15, 2, 3, M3); x.fillStyle = 'rgba(120,200,255,0.8)'; x.fillRect(5 + k * 7, 19, 1, 2); x.fillRect(6 + k * 7, 20, 1, 2); }
        break;
      case 'carb':
        // a 4-barrel: the body and its bores, fuel bowls each end, the base plate
        r(5, 6, 14, 11, M3); r(5, 6, 14, 1, M2); disc(9, 10, 2, BK); disc(15, 10, 2, BK); disc(9, 14, 1, BK); disc(15, 14, 1, BK);
        r(1, 8, 4, 8, ac); r(1, 8, 4, 1, DR.shadeHex(ac, 0.35)); r(19, 8, 4, 8, ac); r(19, 8, 4, 1, DR.shadeHex(ac, 0.35));
        r(4, 17, 16, 3, M4); r(3, 20, 18, 1, M2); break;
      case 'fuelpump':
        r(7, 4, 10, 16, M3); r(7, 4, 10, 1, M2); r(8, 6, 8, 5, ac); r(10, 1, 4, 3, M2); r(10, 20, 4, 3, M2); r(17, 12, 5, 2, '#3a4a8a'); r(2, 12, 5, 2, '#3a4a8a'); break;
      case 'restrictor':
        // a restrictor plate: the flange, its small hole, the bolt holes
        disc(12, 12, 9, M3); disc(12, 12, 8, M2); disc(12, 12, 3, BK); ring(12, 12, 4, 1, ac);
        disc(5, 5, 1, M4); disc(19, 5, 1, M4); disc(5, 19, 1, M4); disc(19, 19, 1, M4); break;
      case 'drawthru':
        // a carb up on a plenum, the pipe down to the turbo
        r(6, 3, 12, 6, M3); r(6, 3, 12, 1, M2); r(8, 5, 3, 3, M1); r(13, 5, 3, 3, M1);
        r(4, 9, 16, 5, M4); r(4, 9, 16, 1, M3); r(15, 14, 4, 7, M2); r(15, 20, 7, 2, ac); break;
      case 'revlim':
        // a rev control box: a dial with its red needle, a wire off the side
        r(3, 6, 16, 13, M4); r(3, 6, 16, 1, M3); ring(10, 12, 4, 2, M1); disc(10, 12, 1, M2);
        x.fillStyle = '#ff4a3a'; x.fillRect(11, 10, 1, 1); x.fillRect(12, 9, 1, 1); x.fillRect(13, 8, 1, 1);
        r(15, 10, 2, 2, ac); r(15, 14, 2, 2, M2); r(19, 9, 3, 1, M2); r(21, 9, 1, 7, M2); break;
      case 'ignition':
        r(4, 3, 7, 13, M4); r(4, 3, 7, 1, M3); r(5, 5, 5, 3, ac); r(6, 16, 3, 3, M2); r(7, 19, 1, 3, M1);
        r(14, 3, 5, 9, '#d8d8d8'); r(15, 12, 3, 4, M2); r(16, 16, 1, 4, M1);
        x.fillStyle = '#ffe86a'; x.fillRect(18, 19, 2, 1); x.fillRect(19, 20, 2, 1); x.fillRect(17, 21, 2, 1); break;
      case 'wastegate':
        disc(12, 9, 6, M2); disc(12, 9, 3, ac); r(10, 15, 5, 6, M3); r(8, 20, 9, 2, M4); r(17, 12, 5, 2, M2); r(2, 16, 8, 2, M3); break;
      case 'bov':
        r(7, 6, 10, 11, M2); r(7, 6, 10, 1, M1); r(9, 3, 6, 3, ac); r(10, 17, 4, 4, M3); r(8, 21, 8, 2, M4);
        x.fillStyle = 'rgba(220,230,240,.6)'; x.fillRect(18, 9, 2, 1); x.fillRect(20, 7, 2, 1); x.fillRect(19, 12, 3, 1); break;
      case 'nosheat':
      case 'nosbottle':
        r(8, 6, 8, 16, ac); r(8, 6, 2, 16, DR.shadeHex(ac, 0.35)); r(9, 4, 6, 2, ac); r(10, 1, 4, 3, M2);
        r(7, 10, 10, 6, '#3a3e47'); r(7, 12, 10, 1, '#ff5a2a'); r(7, 14, 10, 1, '#ff5a2a'); break;
      case 'rearend':
        disc(12, 12, 6, M3); disc(12, 12, 4, M2); disc(12, 12, 1, ac); r(1, 11, 5, 3, M2); r(18, 11, 5, 3, M2); r(0, 9, 2, 7, ac); r(22, 9, 2, 7, ac); break;
      case 'chassis':
        r(3, 4, 2, 17, ac); r(19, 4, 2, 17, ac); r(3, 4, 18, 2, ac); r(5, 12, 14, 2, DR.shadeHex(ac, -0.3));
        for (k = 0; k < 7; k++) r(5 + k * 2, 6 + k, 2, 1, M2); r(2, 20, 20, 2, M3); break;
      case 'frontsusp':
        r(3, 10, 18, 3, ac); r(3, 10, 18, 1, DR.shadeHex(ac, 0.3)); r(5, 6, 2, 4, M2); r(17, 6, 2, 4, M2);
        r(1, 13, 6, 2, M3); r(17, 13, 6, 2, M3); disc(2, 17, 2, M4); disc(21, 17, 2, M4); break;
      case 'brakes':
        disc(11, 12, 9, M2); ring(11, 12, 9, 7, M1); disc(11, 12, 3, M3);
        for (k = 0; k < 6; k++) { var a4 = k * Math.PI / 3; r(Math.round(11 + Math.cos(a4) * 5), Math.round(12 + Math.sin(a4) * 5), 1, 1, M4); }
        r(17, 4, 5, 9, ac); r(17, 4, 5, 1, DR.shadeHex(ac, 0.3)); break;
      case 'battery':
        r(3, 7, 18, 13, M4); r(3, 7, 18, 2, ac); r(5, 4, 4, 3, '#d23a3a'); r(15, 4, 4, 3, M2);
        DR.pixText(x, '+', 6, 12, '#ff6060', 1); DR.pixText(x, '-', 16, 12, '#c4c8d0', 1); break;
      case 'fuelsys':
        r(9, 2, 6, 4, ac); r(10, 6, 4, 12, M2); r(10, 6, 1, 12, M1); r(11, 18, 2, 3, M3); r(7, 9, 10, 2, M3);
        x.fillStyle = 'rgba(120,200,255,0.8)'; x.fillRect(10, 21, 1, 2); x.fillRect(12, 21, 1, 2); x.fillRect(11, 22, 1, 2); break;
      case 'fueltype':
        r(5, 6, 14, 15, '#c42a2a'); r(5, 6, 14, 1, '#e65050'); r(14, 3, 4, 3, M2); r(7, 3, 6, 2, M4);
        r(7, 10, 10, 1, '#8a1a1a'); r(7, 13, 10, 1, '#8a1a1a'); r(7, 16, 10, 1, '#8a1a1a'); r(9, 9, 6, 9, ac); break;
      case 'ecu':
        r(5, 5, 14, 14, M4); r(5, 5, 14, 1, M3);
        for (k = 0; k < 5; k++) { r(2, 6 + k * 3, 3, 1, M2); r(19, 6 + k * 3, 3, 1, M2); r(6 + k * 3, 2, 1, 3, M2); r(6 + k * 3, 19, 1, 3, M2); }
        r(8, 8, 8, 8, ac); r(9, 9, 6, 6, DR.shadeHex(ac, -0.45)); break;
      case 'fi':
        if (fiType === 'roots' || fiType === 'screw') {
          r(3, 5, 18, 10, M1); r(3, 5, 18, 2, '#ffffff'); for (k = 0; k < 6; k++) r(4 + k * 3, 8, 1, 6, M3);
          r(5, 2, 4, 3, ac); r(15, 2, 4, 3, ac); r(5, 15, 14, 4, M4); r(2, 19, 20, 2, M3);
        } else if (fiType === 'cent') {
          disc(11, 13, 7, M2); disc(11, 13, 4, M1); r(11, 3, 10, 4, M2); r(18, 3, 3, 4, ac); disc(11, 13, 1, M4);
        } else {
          disc(10, 13, 7, M2); ring(10, 13, 7, 5, M1); disc(10, 13, 3, M4); r(14, 3, 8, 5, M2); r(19, 3, 3, 5, ac); r(1, 11, 3, 5, M3); r(8, 19, 5, 4, M3);
        }
        break;
      case 'ic':
        r(2, 6, 3, 12, M3); r(19, 6, 3, 12, M3); r(5, 7, 14, 10, M2);
        for (k = 0; k < 5; k++) r(5, 8 + k * 2, 14, 1, M4); r(5, 7, 14, 1, ac); break;
      case 'launch':
        r(4, 8, 12, 12, M4); r(4, 8, 12, 1, M3); r(6, 11, 8, 3, '#1c3a22'); DR.pixText(x, '2', 8, 12, '#46e07a', 1);
        r(17, 3, 1, 17, M2); r(18, 3, 5, 4, ac); r(18, 4, 1, 1, BK); r(20, 5, 1, 1, BK); break;
      case 'nitrous':
        r(8, 7, 8, 15, ac); r(8, 7, 2, 15, DR.shadeHex(ac, 0.35)); r(9, 5, 6, 2, ac); r(10, 2, 4, 3, M2); r(14, 3, 4, 1, M1); r(7, 21, 10, 1, M4);
        DR.pixText(x, 'N', 11, 12, '#ffffff', 1); break;
      case 'nosctrl':
        r(3, 5, 18, 14, M4); r(3, 5, 18, 1, M3); disc(9, 12, 4, M3); r(9, 9, 1, 3, ac); r(15, 9, 4, 2, '#46e07a'); r(15, 13, 4, 2, ac); break;
      case 'trans':
        for (k = 0; k < 7; k++) r(2 + k, 10 - k, 1, 4 + k * 2, M2);
        r(9, 5, 9, 12, M3); r(9, 5, 9, 1, M2); r(18, 9, 4, 4, M2); r(11, 8, 5, 1, ac); r(11, 11, 5, 1, ac); r(11, 14, 5, 1, ac); break;
      case 'clutch':
        disc(12, 12, 10, M3); disc(12, 12, 8, ac); disc(12, 12, 4, M2);
        for (k = 0; k < 6; k++) { var an = k * Math.PI / 3; r(Math.round(12 + Math.cos(an) * 6) - 1, Math.round(12 + Math.sin(an) * 6) - 1, 2, 2, M4); }
        disc(12, 12, 1, BK); break;
      case 'converter':
        disc(12, 12, 10, M2); ring(12, 12, 10, 8, M1); disc(12, 12, 6, M3); ring(12, 12, 6, 5, ac); disc(12, 12, 2, BK); break;
      case 'transbrake':
        r(4, 7, 14, 10, M3); r(4, 7, 14, 1, M2); r(18, 9, 4, 6, M2); disc(11, 12, 3, '#d23a3a'); r(10, 11, 2, 1, '#ff8080'); r(6, 17, 2, 4, ac); r(14, 17, 2, 4, ac); break;
      case 'shifter':
        r(4, 18, 16, 4, M3); r(4, 18, 16, 1, M2); r(11, 7, 2, 11, M1); r(12, 7, 1, 11, M2);
        disc(12, 5, 4, ac); disc(11, 4, 1, DR.shadeHex(ac, 0.4)); r(6, 20, 1, 1, BK); r(17, 20, 1, 1, BK); break;
      case 'valvebody':
        r(3, 6, 18, 12, M3); r(3, 6, 18, 1, M2); for (k = 0; k < 4; k++) { r(5 + k * 4, 9, 2, 6, M1); r(5 + k * 4, 9, 1, 6, M2); }
        r(4, 17, 16, 2, M4); disc(19, 20, 2, ac); break;
      case 'flywheel':
        ring(12, 12, 11, 8, M2); for (k = 0; k < 16; k++) { var a2 = k * Math.PI / 8; r(Math.round(12 + Math.cos(a2) * 10), Math.round(12 + Math.sin(a2) * 10), 1, 1, M4); }
        disc(12, 12, 7, M3); disc(12, 12, 2, ac); break;
      case 'driveshaft':
        r(2, 10, 20, 4, M2); r(2, 10, 20, 1, M1); r(1, 8, 3, 8, ac); r(20, 8, 3, 8, ac); r(11, 9, 2, 6, M3); break;
      case 'diff':
        disc(12, 12, 7, M3); disc(12, 12, 5, M2); r(1, 11, 5, 3, M4); r(18, 11, 5, 3, M4); disc(12, 12, 2, ac); r(5, 5, 3, 2, M2); break;
      case 'layout':
        r(5, 3, 2, 18, M3); r(17, 3, 2, 18, M3); r(4, 3, 4, 4, BK); r(16, 3, 4, 4, BK); r(4, 17, 4, 4, BK); r(16, 17, 4, 4, BK);
        r(7, 4, 10, 2, ac); r(7, 18, 10, 2, ac); r(11, 6, 2, 12, M2); break;
      case 'springs':
        r(7, 2, 10, 2, M3); r(7, 20, 10, 2, M3);
        for (k = 0; k < 5; k++) { r(6, 5 + k * 3, 12, 2, ac); r(6, 5 + k * 3, 12, 1, DR.shadeHex(ac, 0.3)); } break;
      case 'shocks':
        r(10, 2, 4, 3, M2); r(11, 5, 2, 7, M1); r(8, 12, 8, 9, ac); r(8, 12, 2, 9, DR.shadeHex(ac, 0.3)); r(9, 21, 6, 2, M3); disc(12, 3, 2, M3); break;
      case 'rearsusp':
        r(3, 7, 18, 2, M2); r(3, 15, 18, 2, M2); disc(4, 8, 2, ac); disc(20, 8, 2, ac); disc(4, 16, 2, ac); disc(20, 16, 2, ac); r(11, 9, 2, 6, M3); break;
      case 'wheeliebar':
        r(1, 9, 16, 2, M2); r(1, 9, 16, 1, M1); r(15, 9, 2, 8, M3); disc(16, 18, 4, BK); disc(16, 18, 2, ac); r(3, 11, 2, 4, M3); break;
      case 'aero':
        r(2, 6, 20, 4, ac); r(2, 6, 20, 1, DR.shadeHex(ac, 0.3)); r(1, 4, 2, 9, M4); r(21, 4, 2, 9, M4); r(7, 10, 2, 10, M3); r(15, 10, 2, 10, M3); break;
      case 'rtires': case 'ftires':
        var slick = /^(sl|dr|pm|rad|rsl|ets)/.test(id || '') || (cat === 'rtires' && !/^st_|^tr_|^rr_/.test(id || ''));
        if (/^fr_/.test(id || '')) { disc(12, 12, 11, BK); ring(12, 12, 11, 10, '#2b2c31'); disc(12, 12, 8, M2); disc(12, 12, 6, M3); disc(12, 12, 1, ac); break; }
        disc(12, 12, slick ? 11 : 10, BK); ring(12, 12, slick ? 11 : 10, slick ? 9 : 8, '#2b2c31');
        disc(12, 12, 6, M2); disc(12, 12, 4, M3); disc(12, 12, 1, ac);
        for (k = 0; k < 5; k++) { var a3 = k * Math.PI * 2 / 5; r(Math.round(12 + Math.cos(a3) * 4), Math.round(12 + Math.sin(a3) * 4), 1, 1, M1); }
        r(4, 3, 3, 1, '#4a4c55'); break;
      case 'tubs':
        // a rear wheel well cut out and widened, a big slick inside
        r(1, 4, 22, 3, M3); r(1, 4, 3, 17, M3); r(20, 4, 3, 17, M3); r(1, 4, 22, 1, M2);
        disc(12, 15, 7, BK); disc(12, 15, 3, M2); r(4, 7, 2, 12, ac); r(18, 7, 2, 12, ac); break;
      case 'fwells':
        // a front fender pulled out over a wide slick
        r(2, 6, 20, 3, ac); r(2, 6, 20, 1, DR.shadeHex(ac, 0.3)); r(1, 8, 3, 6, ac); r(20, 8, 3, 6, ac);
        disc(12, 16, 7, BK); disc(12, 16, 3, M2); r(5, 9, 2, 12, M3); r(17, 9, 2, 12, M3); break;
      case 'ballast':
        // steel plates bolted to a bracket
        r(4, 6, 16, 4, M3); r(4, 11, 16, 4, M3); r(4, 16, 16, 4, M3); r(4, 6, 16, 1, M2); r(4, 11, 16, 1, M2); r(4, 16, 16, 1, M2);
        r(7, 4, 2, 18, ac); r(15, 4, 2, 18, ac); break;
      case 'wheels': case 'fwheels':
        disc(12, 12, 10, M2); disc(12, 12, 8, M4);
        for (k = 0; k < 6; k++) { var a4 = k * Math.PI / 3; for (var q = 2; q <= 7; q++) r(Math.round(12 + Math.cos(a4) * q), Math.round(12 + Math.sin(a4) * q), 1, 1, M1); }
        disc(12, 12, 2, ac); break;
      case 'weight':
        r(3, 9, 18, 12, M3); r(3, 9, 18, 1, M2); r(8, 4, 8, 5, M4); r(10, 6, 4, 3, M3); DR.pixText(x, '-LB', 6, 13, ac, 1); break;
      case 'tmanifold':
        // four runners merging into a turbo flange
        for (k = 0; k < 4; k++) { r(3 + k * 4, 3, 3, 9 + k, M2); r(3 + k * 4, 3, 1, 9 + k, M1); }
        r(3, 14, 16, 4, M3); r(17, 12, 5, 8, ac); r(17, 12, 5, 2, DR.shadeHex(ac, 0.3)); break;
      case 'downpipe':
        // a turbine flange and a big bent pipe
        r(3, 3, 8, 8, ac); r(3, 3, 8, 2, DR.shadeHex(ac, 0.3)); r(6, 11, 6, 6, M2); r(8, 15, 13, 6, M2); r(8, 15, 13, 1, M1); r(20, 14, 2, 8, M3); break;
      case 'theat':
        // a turbo wrapped in a woven blanket
        disc(12, 12, 9, '#c9b27a'); for (k = 0; k < 6; k++) r(5 + k * 3, 5, 1, 14, '#9c8550'); disc(12, 12, 3, M3); r(10, 2, 4, 3, ac); break;
      case 'gears':
        // a ring gear with its pinion
        ring(10, 12, 9, 6, M2); for (k = 0; k < 12; k++) { var ga = k * Math.PI / 6; r(Math.round(10 + Math.cos(ga) * 9), Math.round(12 + Math.sin(ga) * 9), 2, 2, M3); }
        disc(10, 12, 3, ac); r(17, 10, 6, 5, ac); r(17, 10, 6, 1, DR.shadeHex(ac, 0.3)); break;
      case 'pulleys':
        // a crank pulley and a smaller accessory pulley on one belt
        ring(8, 14, 7, 5, M2); disc(8, 14, 3, ac); ring(18, 7, 4, 2, M2); disc(18, 7, 1, ac);
        r(3, 8, 2, 7, BK); r(12, 3, 7, 2, BK); r(13, 18, 8, 2, BK); r(21, 8, 2, 9, BK); break;
      case 'cooling':
        // a radiator core with a fan behind it
        r(3, 4, 18, 16, M3); r(4, 5, 16, 14, M2); for (k = 0; k < 8; k++) r(5 + k * 2, 5, 1, 14, M4);
        r(4, 5, 16, 1, M1); r(9, 20, 6, 2, ac); r(2, 8, 2, 3, ac); break;
      case 'headstud':
        // three studs with their nuts
        for (k = 0; k < 3; k++) { r(5 + k * 6, 6, 2, 15, M2); r(5 + k * 6, 6, 1, 15, M1); r(4 + k * 6, 4, 4, 3, ac); r(4 + k * 6, 4, 4, 1, DR.shadeHex(ac, 0.3)); }
        r(2, 20, 20, 2, M3); break;
      case 'wmi':
        // a tank, a line and a spray nozzle misting
        r(3, 6, 8, 14, '#d8e8f4'); r(3, 6, 8, 3, ac); r(4, 10, 6, 9, '#7fb8e0'); r(11, 12, 6, 2, M2); r(17, 10, 3, 6, M3);
        r(21, 8, 1, 1, '#bfe4ff'); r(21, 12, 1, 1, '#bfe4ff'); r(22, 10, 1, 1, '#bfe4ff'); r(22, 14, 1, 1, '#bfe4ff'); break;
      case 'logger':
        // a laptop showing a trace
        r(3, 5, 18, 12, M4); r(4, 6, 16, 10, '#0d0e12'); r(1, 17, 22, 3, M2); r(1, 17, 22, 1, M1);
        for (k = 0; k < 14; k++) r(5 + k, 13 - Math.round(Math.sin(k * 0.6) * 2 + k * 0.25), 1, 1, ac); break;
      case 'mounts':
        // a mount: two brackets with a solid puck between them
        r(3, 4, 18, 4, M2); r(3, 4, 18, 1, M1); r(3, 16, 18, 4, M2); r(8, 8, 8, 8, ac); r(8, 8, 8, 2, DR.shadeHex(ac, 0.3));
        r(5, 5, 2, 2, BK); r(17, 5, 2, 2, BK); r(5, 17, 2, 2, BK); r(17, 17, 2, 2, BK); break;
      case 'align':
        // a tilted wheel (negative camber) over a level line
        r(2, 21, 20, 1, M3); for (k = 0; k < 14; k++) r(9 + Math.round(k * 0.25), 5 + k, 6, 1, k === 0 || k === 13 ? M1 : BK);
        r(10, 9, 3, 6, ac); r(17, 4, 1, 16, ac); r(15, 4, 5, 1, ac); break;
      case 'safety':
        // a helmet with a visor
        disc(12, 12, 9, ac); r(3, 12, 18, 9, ac); r(10, 9, 11, 5, BK); r(11, 10, 9, 2, '#7fd0ff'); r(3, 19, 18, 2, M3); r(5, 6, 4, 2, DR.shadeHex(ac, 0.3)); break;
      case 'sway':
        // a U-shaped bar with its two drop links and bushings
        r(3, 9, 18, 3, ac); r(3, 9, 18, 1, DR.shadeHex(ac, 0.3)); r(3, 9, 3, 10, ac); r(18, 9, 3, 10, ac);
        r(2, 18, 5, 3, M3); r(17, 18, 5, 3, M3); r(8, 7, 3, 7, M2); r(13, 7, 3, 7, M2); r(8, 7, 3, 1, M1); r(13, 7, 3, 1, M1); break;
      // menu icons
      case 'u_circuit':
        // a little road course seen from above, with the start line
        r(3, 4, 18, 3, '#9aa0aa'); r(3, 4, 3, 14, '#9aa0aa'); r(18, 4, 3, 9, '#9aa0aa'); r(11, 10, 10, 3, '#9aa0aa'); r(11, 10, 3, 9, '#9aa0aa'); r(3, 16, 11, 3, '#9aa0aa');
        r(4, 5, 16, 1, '#5d636e'); r(4, 17, 9, 1, '#5d636e'); r(9, 4, 1, 3, '#ffffff'); r(10, 4, 1, 3, BK);
        r(19, 11, 2, 2, '#d23a3a'); r(5, 8, 1, 2, '#ffffff'); r(5, 12, 1, 2, '#d23a3a'); break;
      case 'u_career':
        r(6, 3, 12, 2, '#ffd23d'); r(7, 5, 10, 6, '#ffcc00'); r(8, 11, 8, 2, '#e0a800'); r(10, 13, 4, 3, '#c99a00'); r(7, 16, 10, 2, '#8a6a10'); r(6, 18, 12, 3, '#5a4510');
        r(3, 5, 3, 1, '#ffcc00'); r(3, 5, 1, 4, '#ffcc00'); r(3, 8, 4, 1, '#ffcc00'); r(18, 5, 3, 1, '#ffcc00'); r(20, 5, 1, 4, '#ffcc00'); r(17, 8, 4, 1, '#ffcc00'); r(9, 6, 2, 4, '#fff2a0'); break;
      case 'u_map':
        r(2, 4, 6, 17, '#3f8a4a'); r(8, 3, 7, 17, '#4f9e58'); r(15, 4, 7, 17, '#3f8a4a'); r(8, 3, 1, 17, '#2b5e33'); r(15, 4, 1, 17, '#2b5e33');
        r(2, 13, 20, 2, '#9aa0aa'); r(11, 3, 2, 17, '#9aa0aa'); r(16, 6, 5, 4, '#3a7fd0');
        r(5, 6, 3, 3, '#d23a3a'); r(4, 7, 5, 1, '#d23a3a'); r(6, 9, 1, 2, '#d23a3a'); r(5, 7, 1, 1, '#ffffff'); break;
      case 'u_street':
        r(2, 6, 20, 12, '#2e7d4f'); r(2, 6, 20, 1, '#46e07a'); r(4, 8, 16, 8, '#3fa463'); disc(12, 12, 4, '#2e7d4f'); DR.pixText(x, '$', 11, 10, '#d8ffd8', 1); r(4, 18, 20, 2, '#1e5a36'); break;
      case 'u_test':
        disc(12, 14, 9, M3); disc(12, 14, 7, M1); r(10, 2, 4, 3, M2); r(11, 4, 2, 2, M3); r(18, 5, 3, 2, M2);
        r(12, 8, 1, 6, BK); r(12, 13, 4, 1, '#d23a3a'); for (k = 0; k < 12; k++) { var a5 = k * Math.PI / 6; r(Math.round(12 + Math.cos(a5) * 6), Math.round(14 + Math.sin(a5) * 6), 1, 1, M3); } break;
      case 'u_paint':
        r(8, 7, 9, 15, ac); r(8, 7, 3, 15, DR.shadeHex(ac, 0.35)); r(9, 4, 7, 3, M2); r(11, 2, 3, 2, M3); r(4, 3, 2, 1, ac); r(2, 5, 2, 1, ac); r(4, 7, 1, 1, ac); r(8, 12, 9, 3, M1); break;
      case 'u_flag':
        r(4, 2, 2, 21, M2);
        for (var fy2 = 0; fy2 < 4; fy2++) for (var fx2 = 0; fx2 < 5; fx2++) r(6 + fx2 * 3, 3 + fy2 * 3, 3, 3, (fx2 + fy2) % 2 ? BK : '#ffffff'); break;
      case 'u_car':
        r(2, 11, 20, 6, ac); r(7, 7, 10, 4, ac); r(8, 8, 4, 3, '#2a3346'); r(13, 8, 3, 3, '#2a3346'); r(2, 11, 20, 1, DR.shadeHex(ac, 0.3));
        disc(6, 17, 3, BK); disc(18, 17, 3, BK); disc(6, 17, 1, M2); disc(18, 17, 1, M2); break;
      // cosmetic slots: a little car with the part lit up
      case 'v_fbumper': case 'v_rbumper': case 'v_skirt': case 'v_spoiler': case 'v_hood': case 'v_roof':
      case 'v_rims': case 'v_tint': case 'v_neon': case 'v_finish': case 'v_vinyl': case 'v_tips':
        var bodyCol = cat === 'v_finish' ? ac : '#7a808c';
        if (cat === 'v_neon') { x.fillStyle = ac; x.globalAlpha = 0.45; x.fillRect(2, 19, 20, 3); x.globalAlpha = 1; x.fillRect(4, 18, 16, 1); }
        r(2, 11, 20, 6, bodyCol); r(7, 7, 10, 4, bodyCol); r(2, 11, 20, 1, DR.shadeHex(bodyCol, 0.25));
        r(8, 8, 4, 3, cat === 'v_tint' ? ac : '#2a3346'); r(13, 8, 3, 3, cat === 'v_tint' ? ac : '#2a3346');
        disc(6, 17, 3, BK); disc(18, 17, 3, BK); disc(6, 17, 1, cat === 'v_rims' ? ac : M2); disc(18, 17, 1, cat === 'v_rims' ? ac : M2);
        if (cat === 'v_rims') { ring(6, 17, 2, 1, ac); ring(18, 17, 2, 1, ac); }
        if (cat === 'v_fbumper') r(20, 13, 4, 4, ac);
        if (cat === 'v_rbumper') r(0, 12, 4, 5, ac);
        if (cat === 'v_skirt') r(9, 16, 7, 2, ac);
        if (cat === 'v_spoiler') { r(0, 6, 6, 2, ac); r(2, 8, 1, 3, ac); }
        if (cat === 'v_hood') { r(16, 10, 6, 2, ac); r(18, 9, 2, 1, ac); }
        if (cat === 'v_roof') r(10, 5, 4, 2, ac);
        if (cat === 'v_vinyl') { r(3, 13, 18, 1, ac); r(5, 14, 6, 1, ac); }
        if (cat === 'v_tips') r(0, 16, 3, 2, ac);
        break;
      // garage menu glyphs
      case 'g_race':
        r(5, 3, 2, 19, M2); r(5, 3, 2, 1, M1);
        for (var gy = 0; gy < 4; gy++) for (var gx = 0; gx < 5; gx++) r(7 + gx * 3, 4 + gy * 3, 3, 3, (gx + gy) % 2 ? BK : '#f2f2f2');
        r(7, 16, 15, 1, 'rgba(0,0,0,.35)'); break;
      case 'g_shop':
        r(3, 7, 18, 13, '#c95a12'); r(3, 7, 18, 2, '#ff9a4a'); r(8, 3, 8, 2, M2); r(7, 4, 2, 4, M2); r(15, 4, 2, 4, M2);
        r(9, 11, 6, 5, '#ffd27a'); r(11, 12, 2, 3, '#8a3a08'); break;
      case 'g_install':
        r(4, 15, 3, 3, M2); r(6, 13, 3, 3, M2); r(8, 11, 3, 3, M2); r(10, 9, 3, 3, M2); r(12, 7, 3, 3, M2);
        r(14, 3, 3, 6, M1); r(18, 3, 3, 6, M1); r(14, 7, 7, 3, M1); r(16, 3, 1, 3, BK); r(3, 17, 3, 3, '#4da3ff'); break;
      case 'g_tune':
        r(5, 3, 2, 18, M3); r(11, 3, 2, 18, M3); r(17, 3, 2, 18, M3);
        r(3, 13, 6, 3, '#ffcc00'); r(9, 6, 6, 3, '#ffcc00'); r(15, 10, 6, 3, '#ffcc00'); r(3, 13, 6, 1, '#fff3a0'); r(9, 6, 6, 1, '#fff3a0'); r(15, 10, 6, 1, '#fff3a0'); break;
      case 'g_dyno':
        ring(12, 13, 9, 7, M2); disc(12, 13, 7, '#101116'); r(5, 18, 15, 3, '#101116');
        r(12, 12, 1, 2, '#ff4a3a'); r(13, 11, 2, 1, '#ff4a3a'); r(15, 9, 2, 2, '#ff4a3a'); r(17, 8, 1, 1, '#ff4a3a');
        r(6, 13, 2, 1, M1); r(8, 8, 1, 2, M1); r(12, 6, 1, 2, M1); disc(12, 13, 1, M1); break;
      case 'g_body':
        r(3, 12, 18, 5, '#b06bff'); r(7, 8, 9, 4, '#b06bff'); r(8, 9, 3, 3, '#cfe4ff'); r(12, 9, 3, 3, '#cfe4ff'); r(3, 12, 18, 1, '#d8b0ff');
        disc(7, 17, 2, BK); disc(17, 17, 2, BK); r(20, 13, 1, 2, '#ffe680'); break;
      case 'g_paint':
        r(8, 7, 8, 14, '#e33b6d'); r(8, 7, 2, 14, '#ff8fb0'); r(10, 4, 4, 3, M2); r(11, 2, 2, 2, M1);
        x.fillStyle = 'rgba(255,90,140,.7)'; x.fillRect(16, 3, 1, 1); x.fillRect(18, 2, 1, 1); x.fillRect(19, 4, 1, 1); x.fillRect(17, 5, 1, 1); x.fillRect(20, 6, 1, 1); break;
      case 'g_shows':
        r(7, 3, 10, 2, '#ffcc00'); r(8, 5, 8, 6, '#ffcc00'); r(9, 11, 6, 2, '#e0a800'); r(11, 13, 2, 4, '#c08a00'); r(8, 17, 8, 3, M3);
        r(5, 5, 2, 4, '#ffcc00'); r(17, 5, 2, 4, '#ffcc00'); r(9, 6, 2, 3, '#fff3a0'); break;
      case 'g_dealer':
        disc(8, 12, 5, '#ffcc00'); disc(8, 12, 2, '#3a2a00'); r(12, 11, 9, 3, '#ffcc00'); r(17, 14, 2, 3, '#ffcc00'); r(20, 14, 1, 2, '#ffcc00'); r(12, 11, 9, 1, '#fff3a0'); break;
      default:
        disc(12, 12, 8, M3); disc(12, 12, 4, ac);
    }
    ICON_CACHE[key] = c;
    return c;
  };
  // Icon as a scaled-up canvas element with a level-coloured backdrop.
  function iconEl(cat, lvl, id, size, cls) {
    var c = h('canvas', { class: 'picon ' + (cls || ''), width: 24, height: 24, style: { width: size + 'px', height: size + 'px' } });
    c.getContext('2d').drawImage(DR.partIcon(cat, lvl, id), 0, 0);
    return c;
  }
  UI.partIconEl = iconEl;

  // ---------------------------------------------------------------- shared helpers
  function hypothetical(inst, cat, id) {
    var copy = JSON.parse(JSON.stringify(inst));
    if (cat === 'engine') { DR.ENGINE_BOUND.forEach(function (c) { delete copy.parts[c]; }); copy.engine = id; delete copy.tune.boost; delete copy.tune.launchRpm; delete copy.tune.shiftRpm; delete copy.tune.revLimit; }
    else {
      if (id === DR.stockPart(cat, copy)) delete copy.parts[cat]; else copy.parts[cat] = id;
      if (cat === 'fi' && (id === 'none' || DR.partId('fi', inst) === 'none')) delete copy.tune.boost;
      if (cat === 'trans') delete copy.tune.gears;
      if (cat === 'rtires') delete copy.tune.psi;
      if (cat === 'rearsusp') delete copy.tune.antiSquat;
    }
    return copy;
  }
  UI.hypothetical = hypothetical;
  // Small "+42 hp  -0.31s" line for a part on this car.
  function gainLine(inst, cat, id) {
    var S0 = G.spec(inst), copy = hypothetical(inst, cat, id), S1 = DR.buildSpec(copy);
    var dhp = Math.round(S1.peakHp + S1.nosHp - S0.peakHp - S0.nosHp), dlb = Math.round((S1.m - S0.m) * 2.2046);
    var out = [];
    if (cat === 'engine') {   // engine swaps: power change and what the engine itself weighs
      if (dhp) out.push(h('span', { class: dhp > 0 ? 'good' : 'bad' }, (dhp > 0 ? '+' : '') + dhp + ' hp'));
      out.push(h('span', { class: 'dim' }, Math.round(S1.eng.w * 2.2046) + ' lb'));
      return h('span', { class: 'gain' }, out);
    }
    if (dhp) out.push(h('span', { class: dhp > 0 ? 'good' : 'bad' }, (dhp > 0 ? '+' : '') + dhp + ' hp'));
    if (dlb) out.push(h('span', { class: dlb < 0 ? 'good' : 'bad' }, (dlb > 0 ? '+' : '') + dlb + ' lb'));
    // a gearbox: what it holds (lb-ft at the crank)
    if (cat === 'trans' && DR.TRANS[id] && DR.TRANS[id].holds) out.unshift(h('span', { class: 'acc' }, 'holds ' + DR.TRANS[id].holds + ' lb-ft'));
    // a gear set: its ratio (a quick-change: adjustable)
    if (cat === 'gears') out.unshift(h('span', { class: 'acc' }, S1.qc ? 'adjustable' : S1.fdSet.toFixed(2) + ':1'));
    // then the limit the part moves: its own rating first (an upgrade that
    // isn't the weak link yet still shows what it holds)
    if (out.length < 2) {
      var own = [];
      if (S1.partHold[cat] != null) own.push(['own', S0.partHold[cat], S1.partHold[cat], 'hp holds']);
      if (S1.partRpm[cat] != null && cat !== 'pistons' && cat !== 'rods' && cat !== 'crank') own.push(['own', S0.partRpm[cat], S1.partRpm[cat], 'rpm']);
      if (cat === 'injectors') own.push(['own', S0.fuelInj, S1.fuelInj, 'hp feeds']);
      if (cat === 'fuelpump') own.push(['own', S0.fuelPump, S1.fuelPump, 'hp feeds']);
      if (cat === 'cooling') own.push(['own', S0.coolHp, S1.coolHp, 'hp cooled']);
      if (cat === 'headstud') own.push(['own', Math.min(S0.headPsi, 99), Math.min(S1.headPsi, 99), 'psi head seal']);
      if (cat === 'mounts') own.push(['own', (S0.mountK - 1) * 100, (S1.mountK - 1) * 100, '% launch grip']);
      var lim = own.concat([['safe', S0.safeHp, S1.safeHp, 'hp safe'], ['fuel', S0.fuelW / DR.HP, S1.fuelW / DR.HP, 'hp fuel'],
        ['rpm', S0.mech, S1.mech, 'rpm safe'], ['vt', S0.vtLimit, S1.vtLimit, 'rpm valves'], S0.diesel || S1.diesel ? null : ['spark', S0.sparkPsi, S1.sparkPsi, 'psi spark'],
        ['boost', S0.maxBoost, S1.maxBoost, 'psi max'], ['axle', S0.axleTq, S1.axleTq, 'Nm axles'],
        G.simMode() ? null : ['risk', -DR.riskMax(S0.risk) * 100, -DR.riskMax(S1.risk) * 100, '% risk']].filter(Boolean));
      for (var i = 0; i < lim.length && out.length < 2; i++) {
        var d = Math.round(lim[i][2] - lim[i][1]);
        var v = lim[i][0] === 'risk' ? -d : d;
        if (d) out.push(h('span', { class: d > 0 ? 'good' : 'bad' }, (v > 0 ? '+' : '') + v + lim[i][3]));
      }
    }
    // circuit parts: cornering grip (skidpad g) and the 70-0 stop
    if (out.length < 2 && HANDLING_CATS[cat] && DR.handlingFigures) {
      var F0 = DR.handlingFigures(inst, S0), F1 = DR.handlingFigures(copy, S1);
      var dg = Math.round((F1.skidpad - F0.skidpad) * 100) / 100, dft = Math.round(F1.brake70 - F0.brake70);
      if (dg) out.push(h('span', { class: dg > 0 ? 'good' : 'bad' }, (dg > 0 ? '+' : '') + dg.toFixed(2) + 'g'));
      if (dft && out.length < 2) out.push(h('span', { class: dft < 0 ? 'good' : 'bad' }, (dft > 0 ? '+' : '') + dft + 'ft stop'));
    }
    return out.length ? h('span', { class: 'gain' }, out) : h('span', { class: 'gain dim' }, 'no change');
  }
  var HANDLING_CATS = { springs: 1, shocks: 1, sway: 1, brakes: 1, ftires: 1, rtires: 1, aero: 1 };
  // the breathing bolt-ons a tune gets the most from (physics.js: DR.BOLT_UNTUNED)
  var BOLT_CATS = { airfilter: 1, intake: 1, throttle: 1, exhaust: 1, headers: 1, heads: 1, tmanifold: 1, downpipe: 1 };
  function deltaRow(a, b, unit, dec, lowerBetter) {
    var diff = b - a, cls = Math.abs(diff) < Math.pow(10, -(dec || 0)) / 2 ? 'dim' : ((diff < 0) === !!lowerBetter ? 'good' : 'bad');
    return h('span', { class: cls }, a.toFixed(dec || 0) + ' → ' + b.toFixed(dec || 0) + unit);
  }
  function starMeter(stars) {
    var meter = h('div', { class: 'stars' });
    for (var i = 1; i <= 10; i++) meter.appendChild(h('span', { class: stars >= i ? 'on' : stars > i - 1 ? 'half' : '' }, '★'));
    return meter;
  }

  // ---------------------------------------------------------------- GARAGE (hub)
  // (owner, Dec 7) a broken gearbox is apart anyway: the repair can build it
  // up a stage for the difference (no second trip in and out)
  function apart(closeIt) {
    var inst = G.car(), d = inst.damage;
    if (!d || !d.trans || !d.tparts || !DR.transNext) return null;
    var cur = DR.partId('trans', inst), fix = G.repairCost(inst);
    var opts = DR.transNext(inst).filter(function (sid) { return G.partUnlocked('trans', DR.TRANS[sid].lvl || 1, sid); });
    if (!opts.length) return null;
    return h('div', { class: 'col', style: { marginTop: '8px' } }, h('div', { class: 'plvl' }, 'WHILE IT\'S APART'),
      opts.map(function (sid) {
        var X = DR.TRANS[sid], step = G.partPrice('trans', { price: DR.transStep(cur, sid) }), tot = fix + step;
        return h('div', { class: 'row', style: { justifyContent: 'space-between', alignItems: 'center' } }, h('span', {}, 'Repair and build Stage ' + X.stage + ' (holds ' + X.holds + ' lb-ft)'),
          btn(DR.money(tot), function () {
            if (!G.canAfford(tot)) return UI.toast('Not enough money');
            if (!G.repair(inst)) return UI.toast('Not enough money');
            var r = G.transBuild(inst, sid, { noJob: true }); A.cash(); UI.toast(r.ok ? 'Repaired and built: Stage ' + X.stage + ', holds ' + X.holds + ' lb-ft' : r.msg); closeIt(); UI.refresh();
          }, 'small go' + (G.canAfford(tot) ? '' : ' disabled')));
      }));
  }
  UI.Garage = function () {
    var inst = G.car(), S = G.spec(inst), cars = G.state.cars, idx = cars.indexOf(inst);
    var cv = UI.dragCam(DR.roomCanvas(inst, { theme: 'garage' }));
    function cycle(d) { var n = cars.length; G.state.active = cars[(idx + d + n) % n].uid; G.save(); UI.refresh(); }
    var dmg = null;
    if (inst.damage) {
      var cost = G.repairCost(inst);
      dmg = h('div', { class: 'gdmg warnbox' }, (inst.damage.engine ? 'ENGINE BLOWN! ' : inst.damage.axle ? 'BROKEN AXLE! ' : inst.damage.chassis ? 'CRACKED CHASSIS! ' : 'TRANSMISSION BROKEN! ' + (inst.damage.tparts ? DR.transBreakText(inst.damage) + ' ' : '')) + 'Repair: ' + DR.money(cost) + ' ',
        btn('Repair', function () { if (G.repair(inst)) { A.cash(); UI.refresh(); } else UI.toast('Not enough money: the bank (Home > Bank) lends, or sell parts or a car'); }, 'small go'),
        btn('Bill', function () {
          var bill = G.repairBill(inst), close = UI.modal([h('div', { class: 'pix acc' }, 'SHOP BILL'),
            bill.lines.map(function (l) { return h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('span', {}, l[0]), h('span', {}, DR.money(l[1]))); }),
            !G.canAfford(cost) ? h('div', { class: 'warn gsmall' }, 'You\'re ' + DR.money(cost - G.state.money) + ' short: the bank (Home > Bank) lends, or sell parts or a car.') : null,
            h('div', { class: 'row', style: { justifyContent: 'space-between', borderTop: '1px solid #444', marginTop: '4px' } }, h('span', { class: 'acc' }, 'Total'), h('span', { class: 'acc' }, DR.money(bill.total))),
            apart(function () { close(); }),
            h('div', { class: 'row', style: { justifyContent: 'flex-end', marginTop: '8px' } }, btn('Close', function () { close(); }))]);
        }, 'small'));
    }
    // the hub: what you're working toward on top, the car in the middle,
    // the five places to go along the bottom (Race on the right, under the thumb)
    var c = G.careerState(), st = DR.STAGES[c.stage], sp = c.sponsor[c.stage];
    // the street start (a new game's first races) first, while it lasts
    var SSm = DR.StreetStart, ssOn = !!(SSm && SSm.active() && !SSm.done());
    var status = h('div', { class: 'gstatus gcareer', onclick: function () { UI.show(UI.RaceMenu, 'career'); } },
      ssOn ? h('span', { class: 'acc' }, 'The street: ' + SSm.count() + ' of 4 won') : null,
      ssOn && !SSm.dragDone() ? h('span', { class: 'dim' }, 'The strip: after the street nights') : [h('span', { class: 'acc' }, 'Class ' + (c.stage + 1) + ' · ' + st.name), h('span', {}, G.ladderLine(c.stage))],
      ssOn && !SSm.circDone() ? h('span', { class: 'dim' }, 'The circuit: after the night sprints') : G.csec && G.cstage ? h('span', { class: '' }, 'Circuit ' + (G.cstage() + 1) + ' · ' + DR.CSTAGES[G.cstage()].cls.name + ' · ' + (G.csec(G.cstage()) >= DR.CL.secCount(G.cstage()) ? 'Championship' : 'section ' + (G.csec(G.cstage()) + 1))) : null,
      ssOn ? null : h('span', { class: sp ? '' : 'warn' }, sp ? DR.sponsorById(sp.id).name : 'No sponsor yet'));
    // the race team at a glance: how many cars are out racing
    var live = DR.Team ? DR.Team.active().length : 0;
    var teamChip = DR.Team && DR.Team.state().drivers.length ? h('div', { class: 'gstatus gteam', onclick: function () { UI.circuitTab = 'races'; UI.show(UI.RaceMenu, 'circuit'); } },
      h('span', { class: 'acc' }, 'Team'), h('span', {}, DR.Team.state().drivers.length + ' driver' + (DR.Team.state().drivers.length > 1 ? 's' : '')),
      h('span', { class: live ? 'good' : 'dim' }, live ? live + ' racing now' : 'all in the pits')) : null;
    function bbtn(label, icon, fn, cls, badge) {
      return btn([iconEl(icon, 1, '', 26, 'gico'), h('span', {}, label), badge ? h('span', { class: badge === 'NEW' || badge === 'FREE' ? 'newdot' : 'badge' }, String(badge)) : null], fn, 'gbb ' + (cls || ''));
    }
    var spare = G.state.inv.filter(function (it) { return !it.stock && !G.partFitIssue(it, inst); }).length;
    var bar = h('div', { class: 'gbar' },
      bbtn('Upgrade', 'g_shop', function () { UI.openSection('upgrade'); }, 'shop', G.newPartsCount() ? 'NEW' : spare || 0),
      bbtn('Style', 'g_body', function () { UI.openSection('style'); }, 'purple', G.newVisCount() ? 'NEW' : 0),
      bbtn('Dealer', 'g_dealer', function () { UI.show(UI.Dealer); }, '', G.freeCars && G.freeCars() ? 'FREE' : G.newCarCount() ? 'NEW' : 0),
      bbtn('Team', 'g_shows', function () { UI.show(UI.TeamScreen); }, 'team', DR.Team ? (DR.Team.state().drivers.length + DR.Team.state().ddrivers.length + DR.Team.state().tuners.length + DR.Team.state().mechs.length) || 0 : 0),
      bbtn('Race', 'g_race', function () { if (inst.damage) return UI.toast('Repair your car first!'); UI.show(UI.RaceMenu); }, 'race'));
    var stars = DR.starRating(inst);
    var stat = function (k, v, cls) { return h('div', { class: 'gst' }, h('span', { class: 'k' }, k), h('span', { class: 'v ' + (cls || '') }, v)); };
    var side = h('div', { class: 'gside' },
      h('div', { class: 'gst bslink', onclick: function () { UI.show(UI.BuildSheet); } }, h('span', { class: 'k' }, 'BUILD SHEET'), h('span', { class: 'v acc' }, '▸')),
      stat('POWER', Math.round(S.peakHp) + (S.nosHp ? '+' + S.nosHp : '') + ' hp', 'acc'),
      stat('WEIGHT', UI.kgLb(S.m)),
      stat('DRIVE', S.drive + ' • ' + S.ratios.length + '-spd'),
      stat('BEST 1/4', inst.best && inst.best.q ? inst.best.q.toFixed(3) + 's' : '—', 'acc'),
      UI.ratingsRows ? UI.ratingsRows(inst) : null,
      h('div', { class: 'gst' }, h('span', { class: 'k' }, 'LOOKS'), starMeter(stars)),
      !G.simMode() && S.fiType !== 'none' && !S.diesel && S.iat > 75 ? h('div', { class: 'bad gsmall' }, '🌡 Hot intake: ' + Math.round(S.iat) + ' C at ' + S.boostSet + ' psi') : null,
      !G.simMode() && DR.riskMax(S.risk) > 0.001 ? h('div', { class: 'bad gsmall' }, '⚠ ' + Math.round(DR.riskMax(S.risk) * 100) + '% failure risk') : null,
      // (the refinement pass, Dec 3) wear only when it matters: worn tires or
      // clutch (half gone), or the tuner's word on the slicks
      G.wearList(inst).some(function (x) { return x.w >= 0.5; }) || (DR.Tuner && DR.Tuner.tireHint && DR.Tuner.tireHint(inst)) ? UI.wearBox(inst) : null);
    var sel = h('div', { class: 'gsel' },
      cars.length > 1 ? btn('◀', function () { cycle(-1); }, 'arrow') : null,
      h('div', { class: 'gname', onclick: function () { UI.show(UI.Cars); } }, h('div', { class: 'pix acc' }, DR.CARS[inst.carId].name), h('div', { class: 'dim' }, (idx + 1) + ' / ' + cars.length + ' • My Cars ▸')),
      cars.length > 1 ? btn('▶', function () { cycle(1); }, 'arrow') : null);
    return h('div', { class: 'screen' }, UI.top('GARAGE', function () { UI.show(UI.Title); }, h('div', { class: 'row', style: { gap: '6px' } },
        btn('?', function () { UI.show(UI.Guide, UI.Garage); }, 'small back', { title: 'Guide', 'aria-label': 'Guide' }), btn(h('span', { class: 'gearic', html: '<svg viewBox="0 0 16 16" width="14" height="14" shape-rendering="crispEdges"><path fill="currentColor" d="M7 0h2v2h2v1h1v1h1v2h2v4h-2v2h-1v1h-1v1H9v2H7v-2H5v-1H4v-1H3v-2H1V6h2V4h1V3h1V2h2zm0 5v1H6v4h1v1h2v-1h1V6H9V5z"/></svg>' }), function () { UI.show(UI.Settings, UI.Garage); }, 'small back', { title: 'Settings', 'aria-label': 'Settings' }))),
      h('div', { class: 'gwrap hub' }, cv, h('div', { class: 'gstatuses' }, UI.nextChip ? UI.nextChip() : null, status, teamChip, homeChip(), bayBanner(inst)), side, sel, dmg), bar);
  };

  // home at a glance, and the car's work in the bay
  function homeChip() {
    if (!G.home) return null;
    return h('div', { class: 'gstatus ghome', onclick: function () { UI.show(UI.Home); } }, h('span', { class: 'acc' }, '⌂ Home'), (function () { var hs = G.state.home || {}, ow = (hs.owed || 0) + (hs.store || 0); return ow > 0 ? h('span', { class: 'bad' }, (G.home && G.home().id === 'uncle' && !hs.store ? 'Ray\'s tab ' : 'Owed ') + DR.money(ow) + ': tap to pay') : h('span', {}, 'sleep • bills • bank'); })());
  }
  function CAL_dur(x) { return DR.Cal.dur(x); }
  // the car's garage work: do it yourself or the shop (work.js)
  function bayBanner(inst) { return UI.workCard ? UI.workCard(inst, true) : null; }

  // ---------------------------------------------------------------- PARTS SHOP
  var shopGroup = 'engine', shopCat = 'intake', partsGroup = 'engine';
  UI.openPackages = function () { if (shopGroup !== 'pkg') partsGroup = shopGroup; shopGroup = 'pkg'; UI.show(UI.Shop); };
  UI.openShop = function () { if (shopGroup === 'pkg') shopGroup = partsGroup; UI.show(UI.Parts); };
  function groupById(id) { return DR.PART_GROUPS.filter(function (g) { return g.id === id; })[0]; }
  function firstCat(group, inst) { return group.cats.filter(function (c) { return DR.partApplies(c, inst) || ((c === 'clutch' || c === 'converter') && DR.partExists(c, inst)); })[0] || group.cats[0]; }
  // the last shop section, category, body-kit slot and install slot, kept
  // in the save (UI.remember)
  function memory() {
    var m = UI.memory('garage');
    if (m) {
      if (m.shopGroup === 'pkg' || groupById(m.shopGroup)) shopGroup = m.shopGroup;
      if (m.shopCat && DR.PART_CATS[m.shopCat]) shopCat = m.shopCat;
      if (m.bodySlot && DR.visSlot(m.bodySlot)) bodySlot = m.bodySlot;
      if (m.bayCat && DR.PART_CATS[m.bayCat]) bayCat = m.bayCat;
    }
  }
  function remember() { UI.remember({ shopGroup: shopGroup, shopCat: shopCat, bodySlot: bodySlot, bayCat: bayCat }); }
  // Packages (the parts themselves are bought in the parts tree, UI.Parts)
  UI.Shop = function (jump) {
    var inst = G.car();
    memory();
    // jump only when arriving (a refresh replays the same argument)
    if (jump && !UI.refreshing) { shopCat = jump; DR.PART_GROUPS.forEach(function (g) { if (g.cats.indexOf(jump) >= 0) shopGroup = g.id; }); }
    remember();
    if (shopGroup === 'pkg') return h('div', { class: 'screen' }, UI.sectionTop('upgrade', 'pkg'), h('div', { class: 'shopwrap' }, packagesMain(inst)));
    if (DR.PART_CATS[shopCat]) bayCat = shopCat;
    return UI.Parts(jump);
  };


  // The parts for sale in a slot, as cards (tap one for the details, buy,
  // fit). Factory parts aren't sold.
  // wheels: each style with the sizes it comes in (over this axle's
  // brakes); the sizes the tires on that axle fit are marked
  function wheelGrid(inst, cat) {
    var cur = DR.partId(cat, inst), tcat = cat === 'wheels' ? 'rtires' : 'ftires', t = DR.tireSpec(inst, tcat), ax = DR.axleOf(inst, cat);
    var by = {}, order = [];
    DR.partOptions(cat, inst).forEach(function (o) { if (!o.price || !o.style) return; if (!by[o.style]) { by[o.style] = []; order.push(o.style); } by[o.style].push(o); });
    // (QoL, Nov 28) one line on screen, the rest behind "?"
    var dragMin = DR.CAR_WT[inst.carId][6][ax === 'front' ? 0 : 1], dragHelps = DR.partId('brakes', inst) !== 'br1' && dragMin < DR.minWheel(inst, ax);
    var wrap = h('div', { class: 'col' },
      h('div', { class: 'dim gsmall' }, '✓ = fits your ' + ax + ' tires. Your brakes take ' + DR.minWheel(inst, ax) + ' in wheels and up.',
        UI.info('Wheel sizes', ['Your ' + ax + ' tires: ' + (t.factory ? 'factory ' + t.size : t.name) + ', for a ' + t.rim + ' in wheel' + (t.factory ? '' : ' ' + t.wmin + '-' + t.wmax + ' in wide') + '. The sizes they go on are marked ✓. Any other size needs new tires: its window offers ones that fit, to buy together.',
          'The smallest wheel that clears your ' + ax + ' brakes: ' + DR.minWheel(inst, ax) + ' in.' + (dragHelps ? ' Lightweight Drag Brakes (Brakes) clear ' + dragMin + ' in.' : ''),
          'Bigger wheels weigh more and take lower-profile tires; tire height and width have to fit the wheel wells (the tire window says how much room there is).'])));
    order.forEach(function (k) {
      var st = DR.WHEEL_STYLES[k], first = by[k][0], lvl = lvlOf(first), locked = !G.partUnlocked(cat, lvl, first.id);
      var chips = h('div', { class: 'wchips' }, by[k].map(function (o) {
        var fit = DR.tireFits(t, DR.wheelSpec(inst, cat, o.id)), on = o.id === cur;
        return h('button', { class: 'wchip' + (on ? ' on' : '') + (fit ? ' fit' : ''), onclick: function () { partModal(inst, cat, o.id); } }, o.d + 'x' + o.w + (fit ? ' ✓' : '') + (on ? ' (on car)' : ''));
      }));
      wrap.appendChild(h('div', { class: 'pcard wrow l' + lvl + (locked ? ' locked' : '') },
        h('div', { class: 'row', style: { alignItems: 'center', gap: '10px' } }, h('div', { class: 'pic' }, iconEl(cat, lvl, first.id, 48)),
          h('div', { class: 'grow' }, h('div', { class: 'plvl' }, DR.LEVEL_NAMES[lvl]), h('div', { class: 'pname' }, st.name),
            h('div', { class: 'dim gsmall' }, st.desc + ' ' + DR.money(G.partPrice(cat, first)) + ' a pair' + (st.big ? Object.keys(st.big).filter(function (d) { return by[k].some(function (o) { return o.d === +d; }); }).map(function (d) { return ', ' + d + ' in ' + DR.money(G.partPrice(cat, { id: k + d, price: st.big[d] })); }).join('') : '') + '.'),
            locked ? h('span', { class: 'tag' }, '🔒 ' + DR.shortWhere(G.unlockWhere(cat, lvl, first.id))) : null)),
        chips));
    });
    return wrap;
  }
  // the tire steps' place, per tires (the drive axle's and the other)
  // (by car and tires)
  var TSTEP = {};
  UI.tireStep = TSTEP;
  function catalogGrid(inst, cat) {
    if ((cat === 'wheels' || cat === 'fwheels') && DR.CAR_WT[inst.carId]) return wheelGrid(inst, cat);
    var curId = DR.partId(cat, inst), tunedNow = G.spec(inst).tuned, bestG = cat === 'gears' && DR.bestGears ? DR.bestGears(inst, function (o) { return G.partUnlocked('gears', lvlOf(o), o.id); }) : null;
    // tires: the ones that go on the wheel fitted now first; the other
    // sizes (they come with a matching wheel) folded away, by diameter
    var opts = DR.partOptions(cat, inst);
    // (owner, Dec 4: docs/features/tire-shop.md) the tires in steps: the
    // type, the rim size, the width, the height; the last step is the cards
    if ((cat === 'rtires' || cat === 'ftires') && DR.CAR_WT[inst.carId] && DR.TIRE_TYPES) return tireSteps();
    if ((cat === 'rtires' || cat === 'ftires') && DR.CAR_WT[inst.carId]) {
      var wd = DR.wheelSpec(inst, cat === 'rtires' ? 'wheels' : 'fwheels').d;
      // (by size, then by kind, so each kind is one group)
      var KR = { Street: 0, Track: 1, 'Race Slick': 2, 'Drag Radial': 3, 'Radial Slick': 4, Slick: 5, 'Front Runner': 6 };
      var byKind = function (a, b) { return ((KR[a.group] != null ? KR[a.group] : 9) - (KR[b.group] != null ? KR[b.group] : 9)) || (a.price - b.price); };
      var fitsNow = opts.filter(function (o) { return o.price && o.rim === wd; }).sort(byKind), others = opts.filter(function (o) { return o.price && o.rim !== wd; });
      others.sort(function (a, b) { return (a.rim - b.rim) || byKind(a, b); });
      var tax = DR.axleOf(inst, cat);
      others = others.map(function (o) { var bb = DR.brakeBlock(inst, tax, o.rim); return Object.assign({}, o, { group: o.rim + ' in wheels' + (bb === 'drag' ? ' (needs drag brakes)' : bb ? ' (too small for your brakes)' : '') + ': ' + o.group }); });
      var top = fitsNow.length ? cardsFor(fitsNow, true) : h('div', { class: 'dim gsmall' }, 'Nothing in the shop goes on ' + wd + ' in wheels: pick a size below (it comes with wheels to match).');
      var fold = h('details', { class: 'tirefold' }, h('summary', { class: 'pgroup' }, 'Other sizes (new wheels needed) ▸ ' + others.length), cardsFor(others, false));
      if (!fitsNow.length) fold.open = true;
      return h('div', {}, h('h3', { class: 'pgroup' }, 'Fits your ' + wd + ' in wheels'), top, others.length ? fold : null);
    }
    if (cat === 'trans' && DR.TFAM && !inst.ai) return transGrid();
    return cardsFor(opts, true);
    // (owner, Dec 7: docs/features/trans-system.md) every real box this car
    // can take: its engine's own, the race boxes, and the rest with an
    // adapter (folded away). Your own box is built up from the slot's header.
    function transGrid() {
      var vis = opts.filter(function (o) { return !o.hide && o.price && o.id !== curId; });
      var byG = function (g) { return vis.filter(function (o) { return o.group === g; }).sort(function (a, b) { return (lvlOf(a) - lvlOf(b)) || (a.price - b.price); }).map(function (o) { return Object.assign({}, o, { group: null }); }); };
      var fits = byG('Fits your engine'), race = byG('Race boxes'), ad = byG('With an adapter');
      return h('div', {},
        fits.length ? h('h3', { class: 'pgroup' }, 'Fits your engine') : null, fits.length ? cardsFor(fits, false) : null,
        race.length ? h('h3', { class: 'pgroup' }, 'Race boxes') : null, race.length ? cardsFor(race, false) : null,
        ad.length ? h('details', { class: 'tirefold' }, h('summary', { class: 'pgroup' }, 'With an adapter (another engine\'s box) ▸ ' + ad.length), cardsFor(ad, false)) : null);
    }
    function tireSteps() {
      // (a new visit to the slot starts on the types; a refresh, like a
      // purchase or the set switch, keeps the step)
      var sk = inst.uid + ':' + cat;
      if (!UI.refreshing || TSTEP._last !== sk) TSTEP[sk] = {};
      TSTEP._last = sk;
      var st = TSTEP[sk], ax = DR.axleOf(inst, cat), wdia = DR.wheelSpec(inst, cat === 'rtires' ? 'wheels' : 'fwheels').d;
      var sale = opts.filter(function (o) { return o.price && DR.TIRES[o.id]; }), cur = DR.TIRES[curId];
      function T(o) { return DR.TIRES[o.id]; }
      var box = h('div', { class: 'tsteps' });
      // where you are, each step one tap back
      var crumbs = [['Tires', function () { st.type = st.rim = st.w = null; UI.refresh(); }]];
      if (st.type) crumbs.push([st.type, function () { st.rim = st.w = null; UI.refresh(); }]);
      if (st.rim) crumbs.push([st.rim + ' in', function () { st.w = null; UI.refresh(); }]);
      if (st.w) crumbs.push([st.w, null]);
      box.appendChild(h('div', { class: 'tcrumbs' }, crumbs.length > 1 ? btn('◀ Back', function () { if (st.w) st.w = null; else if (st.rim) st.rim = null; else st.type = null; UI.refresh(); }, 'small') : null,
        crumbs.map(function (c, i) { return i < crumbs.length - 1 ? h('a', { class: 'tcrumb', onclick: c[1] }, c[0] + ' ›') : h('b', { class: 'tcrumb' }, c[0]); })));
      // ---- 1: the type, as cards in groups (the set you're fitting opens its group first)
      if (!st.type || !sale.some(function (o) { return T(o).type === st.type; })) {
        st.type = st.rim = st.w = null;
        // Ray's pick: the tire for this set's job on this car that fits as it
        // is and is open to buy: the drive tires get the most launch grip
        // (drag set) or cornering grip (circuit set); a rear-drive car's
        // fronts on the drag set get the lightest front runner. On the wheels
        // you have unless another size is clearly better (and has wheels to
        // buy). (Owner, Dec 4: he may pick a slick that isn't street legal;
        // the drag set is the street set too, so he says so and names the
        // best street-legal one beside it)
        var circ = DR.WSet && DR.WSet.on(inst) === 'circuit', drive = cat === 'rtires' || DR.driveOf(inst) === 'AWD';
        var fr = !drive && !circ, offRoad = !!(DR.Legal && DR.Legal.undrivable && DR.Legal.undrivable(inst));
        var pool = sale.filter(function (o) {
          var t = T(o); if (DR.tireWhy(inst, cat, t) || !G.partUnlocked(cat, lvlOf(o), o.id) || DR.brakeBlock(inst, ax, o.rim)) return false;
          return fr ? t.kind === 'Front Runner' : t.kind !== 'Front Runner';
        });
        var score = function (o) { return (fr ? -T(o).m : circ ? T(o).lat : T(o).mu) * (o.rim === wdia ? 1.04 : 1); };
        pool.sort(function (a, b) { return score(b) - score(a) || G.partPrice(cat, a) - G.partPrice(cat, b); });
        var wcat = cat === 'rtires' ? 'wheels' : 'fwheels', wopts = null;
        var withWheels = function (o) {
          if (o.rim === wdia) return true;
          wopts = wopts || DR.partOptions(wcat, inst).filter(function (w) { return w.price && G.partUnlocked(wcat, lvlOf(w), w.id); });
          return wopts.some(function (w) { return DR.tireFits(DR.tireSpec(inst, cat, o.id), DR.wheelSpec(inst, wcat, w.id)); });
        };
        // (not street legal: a slick without DOT on a car that sees the street, on the drag set)
        var illegal = function (o) { var t = T(o); return !circ && !offRoad && /Slick/.test(t.kind) && !t.dot; };
        var picks = pool.filter(withWheels), pick = picks[0];
        var legalAlt = pick && illegal(pick) ? picks.filter(function (o) { return !illegal(o); })[0] : null;
        var showMe = function (o) { var t = T(o); return function () { st.type = t.type; st.rim = o.rim; st.w = DR.tireSize(t).w; UI.refresh(); }; };
        if (pick) {
          var pt = T(pick), same = pick.rim === wdia, job = fr ? 'The lightest front runner that' : circ ? 'The most cornering grip that' : 'The most launch grip that', bad = illegal(pick);
          box.appendChild(h('div', { class: 'traypick' + (bad ? ' warn' : '') }, h('div', { class: 'grow' }, h('div', { class: 'plvl' }, 'RAY\'S PICK FOR YOUR ' + (circ ? 'CIRCUIT' : 'DRAG') + ' SET'),
            h('div', {}, h('b', {}, pt.name), pick.id === curId ? ' (on the car)' : '', bad ? h('span', { class: 'tag r' }, 'NOT STREET LEGAL') : null),
            h('div', { class: 'gsmall dim' }, '"' + job + ' fits ' + (same ? 'your ' + wdia + 's as they are' : 'without cutting the car, on new ' + pick.rim + 's') + '.' + (bad ? ' It\'s not street legal: run it on the street and a cop can write you up.' : '') + '"'),
            legalAlt ? h('div', { class: 'gsmall' }, 'Street legal: ' + T(legalAlt).name + (legalAlt.id === curId ? ' (on the car)' : ' '), legalAlt.id === curId ? null : h('a', { class: 'tcrumb', onclick: showMe(legalAlt) }, 'Show me ›')) : null),
            pick.id === curId ? null : btn('Show me', showMe(pick), 'small primary')));
        }
        var setG = DR.WSet ? (DR.WSet.on(inst) === 'circuit' ? 'Track' : 'Drag') : 'Drag';
        var groups = ['Street', 'Track', 'Drag', 'Truck'].sort(function (a, b) { return (b === setG) - (a === setG); });
        groups.forEach(function (g) {
          var types = DR.TIRE_TYPES.filter(function (ty) { return ty.g === g && sale.some(function (o) { return T(o).type === ty.id; }); });
          if (!types.length) return;
          box.appendChild(h('div', { class: 'plvl tgroup' }, g.toUpperCase() + (g === setG ? ' • FOR YOUR ' + (DR.WSet ? DR.WSet.NAME[DR.WSet.on(inst)] : 'set').toUpperCase() : '')));
          box.appendChild(h('div', { class: 'pgrid' }, types.map(function (ty) {
            var mine = sale.filter(function (o) { return T(o).type === ty.id; }), lo = Math.min.apply(null, mine.map(function (o) { return G.partPrice(cat, o); }));
            var bars = ['Grip', 'Life', 'Street'].map(function (lb, i) { var v = ty.bars[i]; return h('div', { class: 'tbar' }, h('span', {}, lb), h('i', {}, [0, 1, 2, 3, 4].map(function (k) { return h('b', { class: k < v ? 'on' : '' }); }))); });
            return h('div', { class: 'pcard ttype' + (cur && cur.type === ty.id ? ' inst' : ''), onclick: function () { st.type = ty.id; st.rim = st.w = null; UI.refresh(); } },
              h('div', { class: 'pname' }, ty.id), h('div', { class: 'gsmall dim' }, ty.desc), h('div', { class: 'tbars' }, bars),
              h('div', { class: 'pfoot' }, h('span', { class: 'dim gsmall' }, mine.length + ' sizes, from ' + DR.money(lo)), cur && cur.type === ty.id ? h('span', { class: 'tag g' }, 'ON CAR') : null));
          })));
        });
        return box;
      }
      var ofType = sale.filter(function (o) { return T(o).type === st.type; });
      // ---- 2: the rim size (your wheels' size marked; another size comes with wheels)
      if (!st.rim || !ofType.some(function (o) { return o.rim === st.rim; })) {
        st.rim = st.w = null;
        var rims = ofType.map(function (o) { return o.rim; }).filter(function (d, i, a) { return a.indexOf(d) === i; }).sort(function (a, b) { return a - b; });
        box.appendChild(h('div', { class: 'plvl tgroup' }, 'RIM SIZE'));
        box.appendChild(h('div', { class: 'tchips' }, rims.map(function (d) {
          var bb = DR.brakeBlock(inst, ax, d), why = bb ? (bb === 'drag' ? 'needs drag brakes' : 'too small for the brakes') : '';
          return btn([h('b', {}, d + ' in'), h('span', { class: 'gsmall' }, d === wdia ? 'your wheels' : why || 'new wheels')], function () { if (why) { UI.toast(d + ' in: ' + why); return; } st.rim = d; st.w = null; UI.refresh(); }, 'chip tchip' + (d === wdia ? ' on' : '') + (why ? ' off' : ''));
        })));
        return box;
      }
      var ofRim = ofType.filter(function (o) { return o.rim === st.rim; });
      // ---- 3: the width, then 4: the height (sizes that won't fit greyed, with why)
      var parts = function (o) { return DR.tireSize(T(o)); };
      if (!st.w || !ofRim.some(function (o) { return parts(o).w === st.w; })) {
        st.w = null;
        var ws = ofRim.map(function (o) { return parts(o); }).filter(function (x, i, a) { return a.map(function (y) { return y.w; }).indexOf(x.w) === i; }).sort(function (a, b) { return a.wk - b.wk; });
        box.appendChild(h('div', { class: 'plvl tgroup' }, 'WIDTH'));
        box.appendChild(h('div', { class: 'tchips' }, ws.map(function (x) {
          var sizes = ofRim.filter(function (o) { return parts(o).w === x.w; }), whys = sizes.map(function (o) { return DR.tireWhy(inst, cat, T(o)); }), all = whys.every(Boolean);
          return btn([h('b', {}, x.w), h('span', { class: 'gsmall' }, all ? whys[0] : sizes.length + (sizes.length > 1 ? ' heights' : ' height'))], function () { if (all) { UI.toast(x.w + ': ' + whys[0]); return; } st.w = x.w; UI.refresh(); }, 'chip tchip' + (all ? ' off' : '') + (cur && sizes.some(function (o) { return o.id === curId; }) ? ' on' : ''));
        })));
        return box;
      }
      var last = ofRim.filter(function (o) { return parts(o).w === st.w; }).sort(function (a, b) { return parts(a).hk - parts(b).hk; });
      box.appendChild(h('div', { class: 'plvl tgroup' }, last.length > 1 ? 'HEIGHT' : 'YOUR SIZE'));
      // (a size that won't fit says why on its card)
      box.appendChild(cardsFor(last.map(function (o) { var why = DR.tireWhy(inst, cat, T(o)); return why ? Object.assign({}, o, { group: parts(o).h + ': ' + why }) : Object.assign({}, o, { group: parts(o).h }); }), false));
      return box;
    }
    function cardsFor(list, emptyNote) {
    var grid = h('div', { class: 'pgrid' }), wrap = null, lastGroup = null;
    list.forEach(function (o) {
      if (!o.price || o.hide) return;
      // turbos come in sections: single, twin, then the superchargers
      if (o.group && o.group !== lastGroup) {
        if (!wrap) wrap = h('div', {});
        if (grid.children.length) wrap.appendChild(grid);
        wrap.appendChild(h('h3', { class: 'pgroup' }, o.group));
        grid = h('div', { class: 'pgrid' }); lastGroup = o.group;
      }
      var lvl = lvlOf(o), installed = o.id === curId, owned = G.ownedCount(cat, o.id), tubeOn = cat === 'weight' && DR.getOption('chassis', inst).tube, locked = tubeOn || !G.partUnlocked(cat, lvl, o.id);
      grid.appendChild(h('div', { class: 'pcard l' + lvl + (locked ? ' locked' : '') + (installed ? ' inst' : ''), onclick: function () { partModal(inst, cat, o.id); } },
        h('div', { class: 'pic' }, iconEl(DR.iconCat(cat, inst), lvl, o.id, 48)),
        h('div', { class: 'plvl' }, DR.LEVEL_NAMES[lvl] + (o.oem ? ' • Factory' : '')),
        h('div', { class: 'pname' }, o.name),
        // what it does for this car, at a glance
        !locked && !installed && DR.partApplies(cat, inst) ? gainLine(inst, cat, o.id) : null,
        h('div', { class: 'pfoot' }, tubeOn ? h('span', { class: 'tag' }, 'TUBE CHASSIS FITTED') : locked ? h('span', { class: 'tag' }, '🔒 ' + DR.shortWhere(G.unlockWhere(cat, lvl, o.id))) : h('span', { class: 'price' + (G.canAfford(G.partPrice(cat, o) + (o.install || 0)) ? '' : ' bad') }, DR.money(G.partPrice(cat, o) + (o.install || 0)) + (o.install ? ' fitted' : '') + (G.partDiscount(cat) ? ' (sponsor)' : '')),
          cat === 'gears' && !locked && o.id === bestG ? h('span', { class: 'tag g' }, 'BEST FOR YOUR CAR') : installed ? h('span', { class: 'tag g' }, 'ON CAR') : !locked && G.isNewPart(cat, lvl) ? h('span', { class: 'newdot' }, 'NEW') : o.fit && o.fit.block ? h('span', { class: 'tag' }, 'NEEDS RWD') : o.tune && o.tune !== true && !tunedNow ? h('span', { class: 'tag o' }, o.tune === 'soft' ? 'BEST TUNED' : 'NEEDS TUNE') : owned ? h('span', { class: 'tag b' }, 'OWNED ×' + owned) : null)));
    });
    if (wrap) { wrap.appendChild(grid); return wrap; }
    if (!grid.children.length && emptyNote) grid.appendChild(h('div', { class: 'dim' }, 'Nothing for sale here.'));
    if (cat === 'gears' && bestG === 'stock') return h('div', {}, h('div', { class: 'good gsmall', style: { margin: '0 0 6px' } }, 'BEST FOR YOUR CAR: the factory gears run its quickest quarter right now.'), grid);
    return grid;
    }
  }

  // ---------------------------------------------------------------- PACKAGES
  // Quick upgrade kits (Street / Pro / Extreme per shop group, or the whole
  // car): one tap buys and fits a matched set of parts at a discount.
  var PKG_LVL = [1, 2, 3, 5];
  function pkgGroups() { return [{ id: 'all', name: 'Full Car', groups: DR.PKG_ORDER }].concat(DR.PKG_ORDER.map(function (gid) { var g = groupById(gid); return { id: gid, name: g.name, groups: [gid], icon: g.icon }; })); }
  // A tier opens when every shop group in it reaches the tier's level
  // ('' = open, else where it unlocks); a locked tier previews its real parts
  function pkgLocked(pg, t) {
    var need = DR.PKG_TIERS[t].lvl, where = '';
    pg.groups.forEach(function (gid) { var cat = groupById(gid).cats[0]; if (!where && !G.partUnlocked(cat, need)) where = G.unlockWhere(cat, need); });
    return where;
  }
  function pkgPlan(inst, pg, t) { return DR.packagePlan(inst, pg.groups, t, !!pkgLocked(pg, t)); }
  function pkgCard(inst, pg, t) {
    var plan = pkgPlan(inst, pg, t), tier = DR.PKG_TIERS[t], lvl = PKG_LVL[t], locked = pkgLocked(pg, t);
    var done = !plan.steps.length;
    return h('div', { class: 'pcard pkgcard l' + lvl + (locked ? ' locked' : '') + (done ? ' inst' : ''), onclick: function () { if (!done) pkgModal(inst, pg, t, plan); } },
      h('div', { class: 'plvl' }, tier.name),
      h('div', { class: 'pname' }, tier.name + ' ' + (pg.id === 'all' ? 'Build' : 'Package')),
      done ? h('span', { class: 'gain dim' }, 'all fitted') : h('div', { class: 'dim', style: { fontSize: '15px' } }, plan.steps.length + ' parts'),
      done ? null : pkgGain(inst, plan),
      h('div', { class: 'pfoot' }, locked ? h('span', { class: 'tag' }, '🔒 ' + locked) : done ? h('span', { class: 'tag g' }, 'ON CAR') :
        h('span', { class: 'price' + (G.canAfford(plan.price) ? '' : ' bad') }, DR.money(plan.price)),
        !locked && !done ? h('span', { class: 'tag b' }, '-' + Math.round(DR.PKG_DISCOUNT * 100) + '%') : null));
  }
  function pkgGain(inst, plan) {
    var S0 = G.spec(inst), S1 = DR.buildSpec(plan.after), out = [];
    var dhp = Math.round(S1.peakHp + S1.nosHp - S0.peakHp - S0.nosHp), dlb = Math.round((S1.m - S0.m) * 2.2046);
    if (dhp) out.push(h('span', { class: dhp > 0 ? 'good' : 'bad' }, (dhp > 0 ? '+' : '') + dhp + ' hp'));
    if (dlb) out.push(h('span', { class: dlb < 0 ? 'good' : 'bad' }, (dlb > 0 ? '+' : '') + dlb + ' lb'));
    var rk = DR.riskMax(S1.risk);
    if (rk > 0.005 && !G.simMode()) out.push(h('span', { class: 'bad' }, '⚠' + Math.round(rk * 100) + '%'));
    return out.length ? h('span', { class: 'gain' }, out) : h('span', { class: 'gain dim' }, 'handling & grip');
  }
  function packagesMain(inst) {
    var main = h('div', { class: 'smain' }, storeHead(),
      h('div', { class: 'tipline' }, 'A matched set of parts in one tap, ' + Math.round(DR.PKG_DISCOUNT * 100) + '% off.',
        UI.info('Packages', ['A package buys and fits a matched set of parts in one tap, ' + Math.round(DR.PKG_DISCOUNT * 100) + '% off their prices.',
          'Parts you already have that are as good or better are skipped. Parts it replaces go to your shelf.',
          'Each tier fits the best parts you have unlocked up to its level; a locked tier shows where it opens. The card shows the gain in power and weight and, if it pushes the car past what its parts hold, the risk.'])));
    pkgGroups().forEach(function (pg, gi) {
      main.appendChild(h('h2', { style: { marginTop: '10px' } }, pg.name));
      var grid = h('div', { class: 'pgrid' });
      main.appendChild(grid);
      // the full-car row now, the rest a frame or two later
      var fillRow = function () { DR.PKG_TIERS.forEach(function (x, t) { grid.appendChild(pkgCard(inst, pg, t)); }); };
      if (gi === 0) fillRow(); else UI.later(fillRow);
    });
    return main;
  }
  function pkgModal(inst, pg, t, plan) {
    var tier = DR.PKG_TIERS[t], lvl = PKG_LVL[t], locked = pkgLocked(pg, t);
    var S0 = G.spec(inst), S1 = DR.buildSpec(plan.after), close;
    var list = h('div', { class: 'pkglist' }, plan.steps.map(function (s) {
      var lk = !!locked && !G.partUnlocked(s.cat, s.opt.lvl, s.id);
      return h('div', { class: 'pkgrow' + (lk ? ' bad' : '') }, iconEl(s.cat, s.opt.lvl, s.id, 20), h('span', { class: 'dim' }, DR.catName(s.cat, inst)), h('span', {}, (lk ? '🔒 ' : '') + s.opt.name.replace(' (Factory)', '')));
    }));
    close = UI.modal(h('div', { class: 'col pmodal l' + lvl },
      h('div', { class: 'plvl' }, tier.name + ' • ' + (pg.id === 'all' ? 'Full car' : pg.name)), h('div', { class: 'pix acc' }, tier.name + ' ' + (pg.id === 'all' ? 'Build' : pg.name + ' Package')),
      UI.statsGrid([
        ['Power', deltaRow(S0.peakHp + S0.nosHp, S1.peakHp + S1.nosHp, ' hp')],
        ['Weight', deltaRow(S0.m * 2.2046, S1.m * 2.2046, ' lb', 0, true)],
        S0.red !== S1.red ? ['Rev limiter', deltaRow(S0.red, S1.red, ' rpm')] : null,
        S1.fiType !== 'none' ? ['Boost', deltaRow(S0.boostSet, S1.boostSet, ' psi', 1)] : null,
        ['Parts', plan.steps.length + ' (' + DR.money(plan.full) + ' separately)'],
        ['Package price', DR.money(plan.price), 'good']
      ]),
      UI.riskBox(S1),
      locked ? h('div', { class: 'warnbox' }, '🔒 ' + tier.name + ' ' + (pg.id === 'all' ? 'builds' : 'packages') + ' unlock as you win career races: ' + locked + '.') :
        h('div', { class: 'row' }, btn('Buy & Install ' + DR.money(plan.price), function () {
          if (!G.canAfford(plan.price)) return UI.toast('Not enough money');
          G.buyPackage(inst, plan); A.cash(); close(); UI.toast(tier.name + ' ' + (pg.id === 'all' ? 'build' : 'package') + ' installed!'); UI.refresh();
        }, 'go grow' + (G.canAfford(plan.price) ? '' : ' disabled')), btn('Close', function () { close(); }, 'small')),
      h('h3', {}, 'IN THIS PACKAGE'), list,
      locked ? btn('Close', function () { close(); }, 'small') : null));
  }

  var storeImg = null;
  function storeHead() {
    var c = h('canvas', { class: 'storehead', width: 560, height: 150 });
    if (!storeImg) { storeImg = document.createElement('canvas'); storeImg.width = 560; storeImg.height = 150; DR.drawStore(storeImg); }
    c.getContext('2d').drawImage(storeImg, 0, 0);
    return c;
  }
  // engine swaps: the engine itself, then what it does to the car (the swap
  // takes the engine parts off, so these are the new engine as it comes)
  function engineRows(S0, S1, opt) {
    var e0 = S0.eng, e1 = S1.eng;
    function kgLb(kg) { return kg + ' kg / ' + Math.round(kg * 2.2046) + ' lb'; }
    return UI.statsGrid([
      ['Engine', DR.engineLayout(e1)],
      ['Power', h('span', {}, deltaRow(S0.peakHp, S1.peakHp, ' hp'), h('span', { class: 'dim' }, ' @ ' + S1.peakHpRpm))],
      ['Torque', deltaRow(S0.peakTq, S1.peakTq, ' lb-ft')],
      ['Redline', deltaRow(e0.red, e1.red, ' rpm')],
      ['Engine weight', h('span', { class: e1.w > e0.w ? 'bad' : e1.w < e0.w ? 'good' : 'dim' }, kgLb(e0.w) + ' → ' + kgLb(e1.w))],
      ['Car weight', deltaRow(S0.m * 2.2046, S1.m * 2.2046, ' lb', 0, true)],
      Math.abs(S0.f - S1.f) > 0.002 ? ['Front weight', deltaRow(S0.f * 100, S1.f * 100, '%', 1, true)] : null,
      ['Stock internals hold', Math.round(S1.safeHp) + ' hp'],
      ['Engine price', DR.money(opt.price), 'good']
    ].concat(opt.fit && !opt.fit.block ? opt.fit.lines.map(function (l) { return [l[0], DR.money(l[1])]; }).concat([['Installed price', DR.money(opt.price + opt.fit.install), 'acc']]) : []));
  }
  // wheels & tires in the part window: what it goes with, and a quick way
  // to buy the other half when the one on the car doesn't fit
  var WT_PAIR = { wheels: 'rtires', rtires: 'wheels', fwheels: 'ftires', ftires: 'fwheels' };
  // (owner, Dec 6) a fit over a wheel or tire on both sets asks: both, or
  // only this set (wheelsets.js)
  function fitAsk(inst, cats, go) { return UI.fitAsk ? UI.fitAsk(inst, cats, go) : go(); }
  function wtFitBox(inst, cat, id, S1, closeIt) {
    if (!WT_PAIR[cat] || !DR.CAR_WT[inst.carId]) return null;
    var other = WT_PAIR[cat], isWheel = cat === 'wheels' || cat === 'fwheels', ax = DR.axleOf(inst, cat);
    var wh = isWheel ? DR.wheelSpec(inst, cat, id) : DR.wheelSpec(inst, other), t = isWheel ? DR.tireSpec(inst, other) : DR.tireSpec(inst, cat, id);
    var ok = DR.tireFits(t, wh), rows = [];
    if (!isWheel) rows.push(h('div', { class: 'dim' }, (t.factory ? 'Factory tires: they go on the factory wheels (or the same size).' : 'Goes on a ' + t.rim + ' in wheel ' + t.wmin + '-' + t.wmax + ' in wide.') + ' Section ' + t.sec + ' in; room in the ' + ax + ' wells: ' + DR.wellLimit(inst, ax) + ' in.' + (t.factory ? '' : ' ' + DR.tireOD(t) + ' in tall; the ' + ax + ' wells take ' + (DR.tireRoom(inst, ax, t.kind === 'Front Runner') >= 99 ? 'any height' : DR.tireRoom(inst, ax, t.kind === 'Front Runner') + ' in as the car sits') + '.')));
    var mainOpt = DR.getOption(cat, inst, id), mainLocked = !G.partUnlocked(cat, lvlOf(mainOpt), id);
    if (!ok) {
      // the other half that fits, to buy together (only parts you can buy)
      var picks = mainLocked ? [] : DR.partOptions(other, inst).filter(function (o) {
        if (!o.price && !o.factory) return false;
        if (o.price && !G.partUnlocked(other, lvlOf(o), o.id)) return false;
        var w2 = isWheel ? wh : DR.wheelSpec(inst, other, o.id), t2 = isWheel ? DR.tireSpec(inst, other, o.id) : t;
        return DR.tireFits(t2, w2) && !(cat === 'wheels' && t2.kind === 'Front Runner');
      }).slice(0, 12);
      rows.push(h('div', { class: 'warnbox' }, isWheel ? 'Your ' + ax + ' tires (' + (t.factory ? t.size : t.name) + ') don\'t go on this wheel.' : 'Doesn\'t go on your ' + ax + ' wheels (' + wh.d + 'x' + wh.w + ').',
        mainLocked ? '' : picks.length ? ' Pick ' + (isWheel ? 'tires' : 'wheels') + ' for it (bought and fitted together):' : !isWheel && !t.factory && DR.brakeBlock(inst, ax, t.rim) ? ' And ' + DR.brakeText(inst, ax, t.rim) + '.' : ' Nothing you can buy yet fits it on this car.'));
      if (picks.length) rows.push(h('div', { class: 'wchips' }, picks.map(function (o) {
        var p1 = G.partPrice(cat, DR.getOption(cat, inst, id)), p2 = o.price ? G.partPrice(other, o) : 0;
        return h('button', { class: 'wchip fit', onclick: function () {
          if (!G.canAfford(p1 + p2)) return UI.toast('Not enough money');
          fitAsk(inst, [cat, other], function () {
          var a = G.buyPart(cat, id); G.installPart(inst, a.uid);
          if (o.price) { var b = G.buyPart(other, o.id); G.installPart(inst, b.uid); } else G.removePart(inst, other);
          A.cash(); UI.toast('Fitted: ' + DR.getOption(cat, inst, id).name + ' + ' + o.name); closeIt(); UI.refresh();
          });
        } }, o.name.replace(/^(Street 5-Spoke|Forged Lightweight|Drag Wheel|Beadlock Drag) /, function (m) { return m.split(' ')[0] + ' '; }) + (p2 ? ' +' + DR.money(p2) : ''));
      })));
    }
    // what else would stop it racing like this
    (S1.fitIssues || []).forEach(function (f) { if (f.cat !== other || ok) rows.push(h('div', { class: 'warnbox' }, 'Can\'t race like this: ' + f.text + '.')); });
    return rows.length ? h('div', { class: 'col' }, rows) : null;
  }
  // wheels/tires problems a part causes or fixes (brakes, tubs, layout)
  function fitDelta(S0, S1) {
    var was = (S0.fitIssues || []).map(function (f) { return f.text; }), now = (S1.fitIssues || []).map(function (f) { return f.text; });
    var added = now.filter(function (t) { return was.indexOf(t) < 0; }), fixed = was.filter(function (t) { return now.indexOf(t) < 0; });
    if (!added.length && !fixed.length) return null;
    return h('div', { class: 'col' }, added.map(function (t) { return h('div', { class: 'warnbox' }, 'Can\'t race like this: ' + t + '.'); }),
      fixed.map(function (t) { return h('div', { class: 'good' }, 'Fixes: ' + t + '.'); }));
  }
  // (owner, Dec 7) a gearbox's window: what it holds against your engine,
  // its build (Stock, Stage 1-4: tap the next one to build the box in the
  // car; on a box in the shop, to see that build), and the parts inside
  function transBlock(inst, id, closeIt) {
    var T = DR.TRANS[id]; if (!T || !T.fam) return null;
    var cur = DR.partId('trans', inst), onCar = id === cur, S1 = DR.buildSpec(hypothetical(inst, 'trans', id)), load = Math.round(DR.transLoad(S1)), f = DR.TFAM[T.fam];
    var over = load > T.holds * 1.05, pct = Math.min(100, Math.round(100 * load / Math.max(1, T.holds) / 1.5));
    var out = [];
    out.push(h('div', { class: 'tholds' + (over ? ' over' : '') },
      h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('b', {}, 'Holds ' + T.holds + ' lb-ft' + (T.est ? ' (est.)' : '')), h('span', { class: over ? 'bad' : 'dim' }, 'your engine makes ' + load)),
      h('div', { class: 'tbar' }, h('i', { style: { width: pct + '%' } }), h('u', { style: { left: Math.round(100 / 1.5) + '%' } })),
      over ? h('div', { class: 'bad gsmall' }, 'About ' + Math.max(1, Math.round(S1.risk.trans * 100)) + '% chance of breaking each pass.') : null));
    // the build row
    var curT = DR.TRANS[cur], fac = DR.stockPart('trans', inst), ownFam = !!curT && curT.fam === T.fam;
    var stockId = ownFam ? (DR.TRANS[fac].fam === T.fam ? fac : T.fam) : (T.grade || T.fam);
    var curSt = ownFam ? (curT.stage || 0) : (T.stage || 0), next = ownFam ? DR.transNext(inst) : [], min = DR.transOffer(inst, T.fam).minStage || 0;
    var chips = [stockId].concat(DR.transStages(stockId)).map(function (sid) {
      var X = DR.TRANS[sid], st = X.stage || 0, here = st === curSt;
      if (st < min && !here) return null;
      var locked = st > 0 && !G.partUnlocked('trans', X.lvl || 1, sid), canBuild = ownFam && next.indexOf(sid) >= 0;
      var price = canBuild ? G.partPrice('trans', { price: DR.transStep(cur, sid) }) : 0, lab = st ? 'Stage ' + st : 'Stock';
      return h('button', { class: 'gbchip' + (here ? ' on' : '') + (locked ? ' locked' : '') + (ownFam && st < curSt ? ' done' : ''), onclick: function () {
        if (here) return;
        if (locked) return UI.toast(lab + ' unlocks in the career: ' + G.unlockWhere('trans', X.lvl || 1, sid));
        if (canBuild) {
          return UI.confirm('Build ' + lab + ': ' + X.adds + '. Holds ' + X.holds + ' lb-ft. ' + DR.money(price) + ', ' + DR.TRANS_STAGE_H + ' h in the shop (the box comes out, gets built and goes back in).', function () {
            var r = G.transBuild(inst, sid); UI.toast(r.msg); if (r.ok) { A.cash(); closeIt(); UI.refresh(); }
          }, 'Build it');
        }
        if (!ownFam) { closeIt(); partModal(inst, 'trans', sid); }
      } }, h('b', {}, lab), h('span', {}, X.holds + ''), canBuild ? h('span', { class: G.canAfford(price) ? 'good' : 'bad' }, '+' + DR.money(price)) : locked ? h('span', {}, '🔒') : null);
    }).filter(Boolean);
    out.push(h('div', { class: 'plvl', style: { marginTop: '6px' } }, onCar ? 'BUILD YOUR BOX (lb-ft it holds)' : 'BUILDS (lb-ft it holds)'), h('div', { class: 'gbchips' }, chips));
    if (curSt >= (f.st || []).length && f.top) out.push(h('div', { class: 'dim gsmall' }, f.top));
    // what's inside
    var ins = DR.transInside(id);
    out.push(h('details', { class: 'tinside' }, h('summary', { class: 'pgroup' }, 'What\'s inside ▸'),
      ins.map(function (x, i) {
        return h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('span', { class: i === 0 ? 'bad' : '' }, x.name + (i === 0 ? ' (goes first)' : '')),
          h('span', { class: 'dim' }, (x.stage ? 'Stage ' + x.stage : 'Stock') + ' · ' + x.holds + ' lb-ft'));
      })));
    return h('div', { class: 'col' }, out);
  }
  function partModal(inst, cat, id) {
    var opt = DR.getOption(cat, inst, id), lvl = lvlOf(opt), locked = !G.partUnlocked(cat, lvl, id);
    var S0 = G.spec(inst), copy = hypothetical(inst, cat, id), S1 = DR.buildSpec(copy);
    var fits = DR.partApplies(cat, inst), owned = G.ownedCount(cat, id), installed = DR.partId(cat, inst) === id;
    // (owner, Dec 7) the ratings before and after, and the circuit class it takes you out of (or back into)
    var RT = DR.Rating, R0c = null, R1c = null, R0d = null, R1d = null, outOf = null;
    if (RT && fits && !installed) {
      // (a wheel or tire for the set in the garage: rated with that set on)
      var rate = function () { var cp = hypothetical(inst, cat, id); R0c = RT.circuit(inst); R1c = RT.circuit(cp); R0d = RT.drag(inst); R1d = RT.drag(cp); };
      try { if (DR.WSet && DR.WSet.editing && DR.WSet.editing(inst)) DR.WSet.with(inst, DR.WSet.edit, rate); else rate(); } catch (e) { R0c = R1c = R0d = R1d = null; }
      var rk = RT.raceClass();
      if (rk && rk.floor && R0c && R1c) { var mx = RT.classMax(rk); if (R0c.n <= mx && R1c.n > mx) outOf = h('div', { class: 'warnbox' }, 'Takes you out of ' + rk.name + ': the car would rate ' + RT.text(R1c) + ', ' + rk.name + ' takes ' + RT.classLetter(rk) + ' (' + mx + ' and under).'); else if (R0c.n > mx && R1c.n <= mx) outOf = h('div', { class: 'good' }, 'Brings you back into ' + rk.name + ' (' + RT.text(R1c) + ').'); }
    }
    function rateRow(k, a, b) { return a && b ? [k, a.n === b.n ? RT.text(a) : RT.text(a) + ' → ' + RT.text(b), b.n > a.n ? 'acc' : b.n < a.n ? 'dim' : ''] : null; }
    var close;
    var price = G.partPrice(cat, opt), total = price + (opt.install || 0);
    function buy(andInstall) {
      if (cat === 'weight' && DR.getOption('chassis', inst).tube) return UI.toast('A tube chassis is already as light as it gets');
      if (!G.canAfford(andInstall ? total : price)) return UI.toast('Not enough money');
      var go = function () {
        var item = G.buyPart(cat, id); A.cash();
        if (andInstall) { var r = G.installPart(inst, item.uid); UI.toast(r.msg); } else UI.toast(opt.name + ' put on your shelf');
        close(); UI.refresh();
      };
      if (andInstall) fitAsk(inst, cat, go); else go();
    }
    close = UI.modal(h('div', { class: 'col pmodal l' + lvl },
      h('div', { class: 'row', style: { alignItems: 'center' } }, h('div', { class: 'pic big' }, iconEl(cat, lvl, id, 72)),
        h('div', { class: 'grow' }, h('div', { class: 'plvl' }, DR.LEVEL_NAMES[lvl] + ' • ' + DR.catName(cat, inst) + (opt.oem ? ' • Factory' : '')), h('div', { class: 'pix acc' }, opt.name),
          opt.desc ? h('div', { style: { marginTop: '4px' } }, opt.desc) : null)),
      cat === 'trans' && !inst.ai ? transBlock(inst, id, function () { close(); }) : null,
      fits && cat === 'engine' ? engineRows(S0, S1, opt) : fits ? UI.statsGrid([
        ['Power', deltaRow(S0.peakHp + S0.nosHp, S1.peakHp + S1.nosHp, ' hp')],
        S0.red !== S1.red ? ['Rev limiter', deltaRow(S0.red, S1.red, ' rpm')] : null,
        Math.round(S0.safeHp) !== Math.round(S1.safeHp) ? ['Safe power', deltaRow(S0.safeHp, S1.safeHp, ' hp')] : null,
        S0.beLimit !== S1.beLimit ? ['Bottom end', deltaRow(S0.beLimit, S1.beLimit, ' rpm')] : null,
        S0.vtLimit !== S1.vtLimit ? ['Valve float', deltaRow(S0.vtLimit, S1.vtLimit, ' rpm')] : null,
        Math.round(S0.fuelW) !== Math.round(S1.fuelW) ? ['Fuel feeds', deltaRow(S0.fuelW / DR.HP, S1.fuelW / DR.HP, ' hp')] : null,
        S0.sparkPsi !== S1.sparkPsi && S1.fiType !== 'none' ? ['Ignition', deltaRow(S0.sparkPsi, S1.sparkPsi, ' psi')] : null,
        S0.maxBoost !== S1.maxBoost && S0.fiId === S1.fiId ? ['Max boost', deltaRow(S0.maxBoost, S1.maxBoost, ' psi', 1)] : null,
        Math.round(S0.axleTq) !== Math.round(S1.axleTq) ? ['Axles hold', deltaRow(S0.axleTq, S1.axleTq, ' Nm')] : null,
        Math.abs(S0.f - S1.f) > 0.002 ? ['Front weight', deltaRow(S0.f * 100, S1.f * 100, '%', 1, true)] : null,
        Math.round(S0.m * 2.2046) !== Math.round(S1.m * 2.2046) ? ['Car weight', deltaRow(S0.m * 2.2046, S1.m * 2.2046, ' lb', 0, true)] : null,
        rateRow('Circuit', R0c, R1c), rateRow('Drag', R0d, R1d),
        ['Price', DR.money(price) + (price < opt.price ? ' (sponsor price, list ' + DR.money(opt.price) + ')' : ''), 'good'],
        owned ? ['On your shelf', '×' + owned, 'acc'] : null
      ]) : h('div', { class: 'warnbox' }, G.partFitIssue({ cat: cat, id: id }, inst)),
      fits ? UI.riskBox(S1) : null,
      outOf,
      wtFitBox(inst, cat, id, S1, function () { close(); }),
      WT_PAIR[cat] ? null : fitDelta(S0, S1),
      cat === 'fi' && S1.boostWhy && S1.boostWhy.carb && !S1.boostWhy.carb.psi ? h('div', { class: 'warnbox' }, 'Your ' + S1.boostWhy.carb.name + ' can\'t take boost: this makes no boost until ' + DR.carbNeeds(S1.boostWhy.type) + ' goes on.') : null,
      cat === 'fi' && DR.FI[id] && DR.FI[id].type === 'turbo' ? UI.turboSheet(inst, id, S0, S1) : null,
      cat === 'engine' && opt.fit && opt.fit.block ? h('div', { class: 'warnbox' }, opt.fit.block + '.') : null,
      cat === 'engine' ? h('div', { class: 'dim' }, 'Swapping engines moves your current engine and its engine parts to your shelf. The install is paid when the engine goes in.') : null,
      G.isEngineBound(cat) && cat !== 'engine' ? h('div', { class: 'dim' }, 'Built for your ' + DR.ENGINES[inst.engine].name + '.') : G.isCarBound(cat) ? h('div', { class: 'dim' }, 'Built for your ' + DR.CARS[inst.carId].name + '.') : null,
      // (owner, Dec 12: tune-and-imports.md) a bolt-on on the stock ECU makes DR.BOLT_UNTUNED of its gain
      opt.bw > 0 && BOLT_CATS[cat] && !S0.tuned ? h('div', { class: 'dim' }, 'On your stock ECU it makes about two-thirds of its gain; a tune (Fuel & Spark > ECU) gets the rest.') : null,
      opt.tune && opt.tune !== true && !S0.tuned ? h('div', { class: 'warnbox' }, opt.tune === 'soft' ? 'Runs on your stock ECU, but only makes about half its gain until you get an ECU flash (Fuel & Spark > ECU).' :
        cat === 'fi' ? 'Needs an ECU tune: on the stock ECU it can only run about 5 psi. Plan on injectors and a fuel pump too.' : 'Needs an ECU tune (Fuel & Spark > ECU: a flash or a standalone). Without one ' + (cat === 'injectors' ? 'it runs pig-rich and loses power.' : cat === 'fueltype' ? 'it runs lean and can burn a piston.' : 'the stock ECU can\'t run it properly.')) : null,
      locked ? h('div', { class: 'warnbox' }, '🔒 ' + DR.LEVEL_NAMES[lvl] + '-level ' + ({ drag: 'drag ', circuit: 'circuit ' }[DR.partDisc(cat, id)] || '') + (DR.UNLOCK_NAMES[DR.groupOf(cat)] || '').toLowerCase() + ' parts unlock in the career: ' + G.unlockWhere(cat, lvl, id) + '.') :
        h('div', { class: 'row', style: { flexWrap: 'wrap' } },
          opt.build || (cat === 'trans' && !opt.price) ? null : btn('Buy ' + DR.money(price), function () { buy(false); }, 'go' + (G.canAfford(price) ? '' : ' disabled')),
          fits && !installed && owned && !(opt.fit && opt.fit.block) ? btn('Install Yours' + (opt.install ? ' ' + DR.money(opt.install) : ''), function () {
            var it = G.state.inv.filter(function (x) { return x.cat === cat && x.id === id; })[0];
            fitAsk(inst, cat, function () { var r = G.installPart(inst, it.uid); UI.toast(r.msg); close(); UI.refresh(); });
          }, 'primary') : null,
          fits && !installed && !owned && !opt.build && !(opt.fit && opt.fit.block) ? btn('Buy & Install' + (total !== opt.price ? ' ' + DR.money(total) : ''), function () { buy(true); }, 'primary' + (G.canAfford(total) ? '' : ' disabled')) : null),
      btn('Close', function () { close(); }, 'small')));
  }

  // ---------------------------------------------------------------- BODY SHOP
  // Cosmetic parts, shown like the parts shop. Every part adds to the visual
  // rating (stars). Parts you have bought for a car stay free to refit.
  var bodySlot = 'fbumper', neonPick = null;
  function visOptions(slot) {
    var out = [{ value: 0, name: 'Stock / None', price: 0, stars: 0, tier: 0 }];
    if (slot.styles) slot.tiers.forEach(function (list, t) { list.forEach(function (st) { out.push({ value: st, name: DR.RIM_NAMES[st], price: slot.prices[t], stars: slot.stars[t], tier: t + 1 }); }); });
    else slot.tiers.forEach(function (x, t) { if (x) out.push({ value: slot.id === 'neon' ? 'neon' : t + 1, name: x[0], price: x[1], stars: x[2], tier: t + 1 }); });
    if (slot.extra) for (var k in slot.extra) { var x = slot.extra[k]; out.push({ value: k, name: x[0], price: x[1], stars: x[2], tier: x[3] }); }
    return out;
  }
  function visOn(inst, slot, o) { var cur = inst.vis[slot.id]; return slot.id === 'neon' ? (!!cur === !!o.value) : (cur || 0) === o.value; }
  function visOwned(inst, slot, o) { return !o.price || !!(inst.visOwned && inst.visOwned[slot.id + ':' + o.value]); }
  function withVis(inst, slot, o) {
    var copy = JSON.parse(JSON.stringify(inst));
    if (o.value) copy.vis[slot.id] = slot.id === 'neon' ? (inst.vis.neon || neonPick || slot.colors[0]) : o.value; else delete copy.vis[slot.id];
    return copy;
  }
  function fitVis(inst, slot, o) {
    var owned = visOwned(inst, slot, o);
    if (!owned) {
      if (!G.canAfford(o.price)) return UI.toast('Not enough money');
      G.pay(o.price); inst.spent += o.price; A.cash();
      (inst.visOwned || (inst.visOwned = {}))[slot.id + ':' + o.value] = 1;
    }
    if (o.value) inst.vis[slot.id] = slot.id === 'neon' ? (inst.vis.neon || neonPick || slot.colors[0]) : o.value; else delete inst.vis[slot.id];
    // body work takes time: a kit piece half a day, tint and neon a couple of hours
    if (G.work) G.work(inst, { rims: 1, tint: 2, neon: 2, tips: 0.5, vinyl: 5, finish: 16, roof: 4 }[slot.id] || 5, o.value ? o.name : slot.name + ' off');
    G.save();
    UI.toast(o.value ? o.name + ' fitted!' : 'Back to stock');
    UI.afterStars(G.noteStars());
    G.checkContracts().forEach(function (m) { UI.toast(m); });
    UI.refresh();
  }
  UI.Body = function () {
    var inst = G.car();
    memory(); remember();
    if (!inst.vis) inst.vis = {};
    // parts already on the car count as owned (older saves)
    var own = inst.visOwned || (inst.visOwned = {});
    DR.VISUAL.forEach(function (sl) { var v = inst.vis[sl.id]; if (v) own[sl.id + ':' + (sl.id === 'neon' ? 'neon' : v)] = 1; });
    var slot = DR.visSlot(bodySlot);
    var rail = h('div', { class: 'srail' }, DR.VISUAL.map(function (sl) {
      return h('div', { class: 'srail-i' + (sl.id === bodySlot ? ' on' : ''), onclick: function () { bodySlot = sl.id; UI.refresh(); } },
        iconEl('v_' + sl.id, inst.vis[sl.id] ? 4 : 1, '', 26), h('span', {}, sl.name), sl.id !== bodySlot && G.visSlotHasNew(sl.id) ? h('span', { class: 'newdot' }, 'NEW') : null);
    }));
    var cv = UI.dragCam(h('canvas', { class: 'preview' }));
    DR.drawPreview(cv, inst, { aspect: 0.34 });
    var stars = DR.starRating(inst);
    var grid = h('div', { class: 'pgrid' });
    // the wheels are parts now (Upgrade > Parts > Wheels & Tires): this spot links there
    if (slot.id === 'rims') {
      var ws = DR.wheelStars(inst);
      grid = h('div', { class: 'col' },
        h('p', {}, 'Wheels are parts now: the wheels you fit are the wheels you see, front and rear, with their sizes and weight. They add to the visual rating too (street and drag +0.5, forged +0.75, beadlock +1, both axles).'),
        h('div', { class: 'dim' }, 'Your wheels: ' + (ws ? '+' + (Math.round(ws * 100) / 100) + ' stars' : 'factory') + (inst.vis.rims ? '. Your ' + DR.RIM_NAMES[inst.vis.rims] + ' rims stay on the factory wheels.' : '.')),
        btn('Go to Wheels & Tires', function () {
          // straight to the driven wheels (the remembered slot is read only once a
          // game, so it landed on the last part used: fixed Dec 3)
          var wc = DR.axleOf(inst, 'wheels') === 'rear' ? 'wheels' : 'fwheels';
          DR.UI.remember({ bayCat: wc, shopGroup: 'tires', shopCat: 'wheels' }); UI.show(UI.Parts, wc);
        }, 'primary'));
    }
    if (slot.id !== 'rims') visOptions(slot).forEach(function (o) {
      var on = visOn(inst, slot, o), owned = visOwned(inst, slot, o), locked = o.tier && !G.visUnlocked(slot.id, o.tier), lvl = o.tier ? o.tier + 1 : 0;
      grid.appendChild(h('div', { class: 'pcard l' + lvl + (locked ? ' locked' : '') + (on ? ' inst' : ''), onclick: function () { if (!on) bodyModal(inst, slot, o); } },
        h('div', { class: 'pic' }, iconEl('v_' + slot.id, lvl, '', 44)),
        h('div', { class: 'plvl' }, o.tier ? 'Tier ' + o.tier + ' • +' + o.stars + ' stars' : 'Stock'),
        h('div', { class: 'pname' }, o.name),
        h('div', { class: 'pfoot' }, on ? h('span', { class: 'tag g' }, 'FITTED') : locked ? h('span', { class: 'tag' }, '🔒 WIN RACES') : G.isNewVis(slot.id, o.tier) && !owned ? h('span', { class: 'newdot' }, 'NEW') :
          owned && o.price ? h('span', { class: 'tag b' }, 'OWNED') : h('span', { class: 'price' }, o.price ? DR.money(o.price) : 'FREE'))));
    });
    G.markVisSeen(slot.id);
    var extra = null;
    if (slot.id === 'neon') {
      extra = h('div', {}, h('h3', {}, 'NEON COLOR' + (inst.vis.neon ? ' (free to change)' : '')), h('div', { class: 'swatches' }, slot.colors.map(function (c) {
        return h('div', { class: 'sw' + ((inst.vis.neon || neonPick || slot.colors[0]) === c ? ' on' : ''), style: { background: c }, onclick: function () {
          neonPick = c; if (inst.vis.neon) { inst.vis.neon = c; G.save(); } UI.refresh();
        } });
      })));
    }
    if (slot.id === 'vinyl' || slot.id === 'finish') extra = h('p', { class: 'dim' }, slot.id === 'vinyl' ? 'Vinyls use your stripe color from the Paint Shop when you have one.' : 'Finishes change how the paint catches the light.');
    return h('div', { class: 'screen' }, UI.sectionTop('style', 'body'),
      h('div', { class: 'shopwrap' }, rail, h('div', { class: 'smain' },
        h('div', { class: 'bodyhead' }, cv, h('div', { class: 'bodystars' }, h('span', { class: 'pix small acc' }, 'VISUAL RATING ' + (Math.round(stars * 100) / 100)), starMeter(stars))),
        h('h2', { style: { marginTop: '8px' } }, slot.name), grid, extra)));
  };
  function bodyModal(inst, slot, o) {
    var locked = o.tier && !G.visUnlocked(slot.id, o.tier), owned = visOwned(inst, slot, o), lvl = o.tier ? o.tier + 1 : 0;
    var copy = withVis(inst, slot, o), s0 = DR.starRating(inst), s1 = DR.starRating(copy);
    var cv = h('canvas', { class: 'preview', style: { width: '100%' } });
    DR.drawPreview(cv, copy, { aspect: 0.3 });
    var close = UI.modal(h('div', { class: 'col pmodal l' + lvl },
      cv,
      h('div', { class: 'plvl' }, (o.tier ? 'Tier ' + o.tier + ' • ' : '') + slot.name), h('div', { class: 'pix acc' }, o.name),
      UI.statsGrid([['Visual rating', deltaRow(s0, s1, ' ★', 2)], ['Price', owned ? (o.price ? 'Owned - free to refit' : 'Free') : DR.money(o.price), 'good']]),
      locked ? h('div', { class: 'warnbox' }, '🔒 Tier ' + o.tier + ' ' + slot.name.toLowerCase() + ' parts unlock as you win career races.') :
        btn(owned ? 'Fit' : 'Buy & Fit ' + DR.money(o.price), function () { close(); fitVis(inst, slot, o); }, 'go' + (owned || G.canAfford(o.price) ? '' : ' disabled')),
      btn('Close', function () { close(); }, 'small')));
  }

  // ---------------------------------------------------------------- INSTALL BAY
  var bayCat = 'intake';
  // the slot the parts screen shows (wheelsets.js: the wheel and tire slots)
  UI.partsSlot = function () { return bayCat; };
  function slotHasNew(c, inst) { return DR.partOptions(c, inst).some(function (o) { return o.price && G.isNewPart(c, lvlOf(o)); }); }
  UI.Parts = function (jump) {
    var inst = G.car(), S = G.spec(inst), weak = G.simMode() ? {} : DR.bottlenecks(S);
    memory();
    if (jump && DR.PART_CATS[jump] && !UI.refreshing) bayCat = jump;
    remember();
    var cv = h('canvas', { class: 'preview' });
    DR.drawPreview(cv, inst);
    var list = h('div', { class: 'list bay-list' });
    DR.PART_GROUPS.forEach(function (g) {
      list.appendChild(h('div', { class: 'bay-h' }, g.name));
      DR.groupCats(g, inst).forEach(function (c) {
        var applies = DR.partApplies(c, inst);
        var spare = G.invFor(c).filter(function (it) { return !it.stock && !G.partFitIssue(it, inst); }).length;
        if (!applies && !G.invFor(c).length) return;
        var id = DR.partId(c, inst), opt = DR.getOption(c, inst, id), stock = id === DR.stockPart(c, inst);
        list.appendChild(h('div', { class: 'item' + (c === bayCat ? ' sel' : '') + (applies ? '' : ' locked'), onclick: function () { bayCat = c; UI.refresh(); } },
          iconEl(DR.iconCat(c, inst), stock ? 0 : lvlOf(opt), id, 28),
          h('div', { class: 'name' }, h('div', { class: 'pix small' }, DR.catName(c, inst)), h('div', { class: stock ? 'dim' : 'acc' }, opt.name),
            weak[c] && applies ? h('div', { class: 'bad', style: { fontSize: '14px' } }, '! ' + weak[c]) : null),
          G.groupHasNew(g) && slotHasNew(c, inst) ? h('span', { class: 'newdot' }, 'NEW') : spare ? h('span', { class: 'badge' }, String(spare)) : null));
      });
    });
    // the selected slot
    var id = DR.partId(bayCat, inst), opt = DR.getOption(bayCat, inst, id), stock = id === DR.stockPart(bayCat, inst);
    var right = h('div', { class: 'col' },
      h('h2', {}, DR.catName(bayCat, inst)),
      h('div', { class: 'slot l' + (stock ? 0 : lvlOf(opt)) },
        iconEl(DR.iconCat(bayCat, inst), stock ? 0 : lvlOf(opt), id, 44),
        h('div', { class: 'grow' }, h('div', { class: 'plvl' }, stock ? 'FACTORY' : 'INSTALLED • ' + DR.LEVEL_NAMES[lvlOf(opt)]), h('div', { class: 'pix' }, opt.name),
          opt.desc ? h('div', { class: 'dim', style: { fontSize: '16px' } }, opt.desc) : null),
        stock ? null : (function () {
          // the factory part goes back in: yours if you kept it, else a used one
          var fac = G.factoryFor(inst, bayCat);
          return btn('Remove' + (fac.cost ? ' ' + DR.money(fac.cost) : ''), function () {
            var why = G.removeIssue(inst, bayCat);
            if (why) return UI.toast(why);
            if (fac.cost && !G.canAfford(fac.cost)) return UI.toast('A used factory part costs ' + DR.money(fac.cost));
            var go = function () { fitAsk(inst, bayCat, function () { var WS = DR.WSet, kept = WS && inst.wset && WS.shared(inst, bayCat) && (WS.fitTo || 'one') === 'one'; if (!G.removePart(inst, bayCat)) return; A.click(); UI.toast(opt.name + (kept ? ' stays on your other set' : ' moved to your shelf')); UI.refresh(); }); };
            var used = fac.cost ? ' You don\'t have the factory part any more: a used one costs ' + DR.money(fac.cost) + '.' : '';
            if (bayCat === 'engine') UI.confirm('Pull the ' + opt.name + '? It and its engine parts go to your shelf and the factory engine goes back in.' + used, go, 'Remove');
            else if (used) UI.confirm('Take off the ' + opt.name + '?' + used, go, 'Remove');
            else go();
          }, 'small red');
        })(),
        // (owner, Dec 7) the gearbox: its window (holds, the build, what's inside)
        bayCat === 'trans' && DR.TFAM && !inst.ai && (DR.TRANS[id] || {}).fam ? btn(DR.transNext(inst).length ? 'Build it up' : 'What\'s inside', function () { partModal(inst, 'trans', id); }, 'small go') : null),
      null);
    // (QoL round 2) the shelf's block only when it has something for this slot
    var items = G.invFor(bayCat);
    if (items.length) right.appendChild(h('h3', {}, 'ON YOUR SHELF'));
    items.sort(function (a, b) { return (G.partFitIssue(a, inst) ? 1 : 0) - (G.partFitIssue(b, inst) ? 1 : 0) || b.price - a.price; }).forEach(function (it) {
      var why = G.partFitIssue(it, inst), lvl = lvlOf(G.itemOption(it) || { price: it.price, lvl: DR.partLevel(it.price) });
      right.appendChild(h('div', { class: 'item inv l' + lvl + (why ? ' locked' : '') },
        iconEl(it.cat, lvl, it.id, 32),
        h('div', { class: 'name' }, h('div', {}, G.partName(it)), why ? h('div', { class: 'warn', style: { fontSize: '15px' } }, why) : gainLine(inst, it.cat, it.id)),
        why ? null : btn('Install', function () {
          var go = function () { fitAsk(inst, it.cat, function () { var r = G.installPart(inst, it.uid); UI.toast(r.msg); if (r.ok) A.click(); UI.refresh(); }); };
          var fee = it.cat === 'engine' ? DR.swapFit(inst, it.id).install : it.cat === 'trans' && G.transAdapter ? G.transAdapter(inst, it.id) : 0;
          if (it.cat === 'trans' && fee) UI.confirm('Fit the ' + G.partName(it) + '? It needs ' + DR.TRANS_ADAPTER + ': ' + DR.money(fee) + '.', go, 'Fit it');
          else if (it.cat === 'engine') UI.confirm('Swap in the ' + G.partName(it) + '?' + (fee ? ' The install costs ' + DR.money(fee) + '.' : '') + ' Your current engine parts come off with the old engine.', go, 'Swap');
          else go();
        }, 'small go'),
        btn('Sell ' + DR.money(G.partSellValue(it)), function () {
          UI.confirm('Sell the ' + G.partName(it) + ' for ' + DR.money(G.partSellValue(it)) + '?', function () { G.sellPart(it.uid); A.cash(); UI.refresh(); }, 'Sell');
        }, 'small')));
    });
    // the same slot on your other cars: move it over (an engine swaps)
    var others = G.carsWith ? G.carsWith(inst, bayCat) : [];
    if (others.length) {
      right.appendChild(h('h3', {}, 'ON YOUR OTHER CARS'));
      others.sort(function (a, b) { return (a.issue ? 1 : 0) - (b.issue ? 1 : 0); }).forEach(function (q) {
        var dn = DR.CARS[q.donor.carId].name, lvl = q.swap ? 0 : lvlOf(DR.getOption(bayCat, q.donor, q.id));
        var cost = q.fee + q.cost, sub = q.issue ? h('div', { class: 'warn', style: { fontSize: '15px' } }, q.issue) : q.swap ? h('div', { class: 'dim gsmall' }, 'Swap: your ' + DR.ENGINES[inst.engine].name + ' goes in the ' + dn) : gainLine(inst, bayCat, q.id);
        right.appendChild(h('div', { class: 'item inv l' + lvl + (q.issue ? ' locked' : '') },
          iconEl(DR.iconCat(bayCat, inst), lvl, q.id, 32),
          h('div', { class: 'name' }, h('div', {}, q.name + ' (' + dn + ')'), sub),
          q.issue ? null : btn((q.swap ? 'Swap engines' : 'Move over') + (cost ? ' ' + DR.money(cost) : ''), function () {
            var go = function () { fitAsk(inst, bayCat, function () { var r = G.moveOver(q.donor, bayCat, inst); UI.toast(r.msg); if (r.ok) A.click(); UI.refresh(); }); };
            if (q.swap) UI.confirm('Swap engines? The ' + q.name + ' (and its engine parts) comes out of the ' + dn + ' and goes in this car; your ' + DR.ENGINES[inst.engine].name + ' (and its parts) goes in the ' + dn + '.' + (q.fee ? ' The shop work for both installs: ' + DR.money(q.fee) + '.' : '') + ' Both cars get the work: do it yourself or pay the shop.', go, 'Swap');
            else UI.confirm('Move the ' + q.name + ' from the ' + dn + ' to this car? The ' + dn + ' goes back to its factory part' + (q.cost ? ' (a used one, ' + DR.money(q.cost) + ')' : '') + '.', go, 'Move');
          }, 'small go')));
      });
    }
    // the catalog for the slot
    right.appendChild(h('h3', {}, 'FOR SALE'));
    if (!DR.partApplies(bayCat, inst)) right.appendChild(h('div', { class: 'warnbox' }, G.partFitIssue({ cat: bayCat, id: '' }, inst) + ' — you can still buy these for another car.'));
    right.appendChild(catalogGrid(inst, bayCat));
    var bg = DR.PART_GROUPS.filter(function (g) { return g.cats.indexOf(bayCat) >= 0; })[0];
    if (bg) G.markGroupSeen(bg);
    return h('div', { class: 'screen' }, UI.sectionTop('upgrade', 'parts'),
      h('div', { class: 'content splithost' }, h('div', { class: 'split' },
        h('div', { class: 'left bay-left' }, cv,
          h('div', { class: 'row bay-quick' }, h('span', { class: 'acc' }, Math.round(S.peakHp + S.nosHp) + ' hp'), h('span', {}, UI.kgLb(S.m)), h('span', { class: 'good' }, inst.best && inst.best.q ? '1/4 ' + inst.best.q.toFixed(2) + 's' : 'no 1/4 yet')),
          UI.ratingsLine ? UI.ratingsLine(inst, 'bay-quick') : null,
          UI.riskBox(S), list),
        h('div', { class: 'right' }, right))));
  };
  // ---------------------------------------------------------------- BUILD SHEET
  // The whole car on one page, like the spec card a racer tapes to the
  // window at tech: what it is, what's in it, what it has run.
  UI.BuildSheet = function () {
    var inst = G.car(), S = G.spec(inst), car = DR.CARS[inst.carId], T = S.tune || {}, dy = inst.dyno;
    function o(cat) { return DR.getOption(cat, inst).name; }
    function line(k, v) { return v == null || v === '' ? null : h('div', { class: 'bsl' }, h('span', { class: 'k' }, k), h('span', { class: 'v' }, v)); }
    function sect(title, rows) { rows = rows.filter(Boolean); return rows.length ? h('div', { class: 'bss' }, h('div', { class: 'bst' }, title), rows) : null; }
    var tr = DR.TRANS[S.transId], auto = S.trType === 'auto';
    var mods = [];
    DR.PART_GROUPS.forEach(function (g) {
      var list = g.cats.filter(function (c) { return c !== 'engine' && DR.partApplies(c, inst) && DR.partId(c, inst) !== DR.stockPart(c, inst); }).map(function (c) { return DR.catName(c, inst) + ': ' + o(c); });
      if (list.length) mods.push(h('div', { class: 'bsm' }, h('span', { class: 'k' }, g.name), h('span', {}, list.join(' • '))));
    });
    var w = inst.wear || {}, best = inst.best || {};
    var sheet = h('div', { class: 'buildsheet' },
      h('div', { class: 'bshead' }, h('div', { class: 'pix' }, car.name.toUpperCase()), h('div', { class: 'dim' }, car.real || ''), h('div', {}, 'Owner: you • ' + ((inst.log || []).length) + ' passes logged')),
      h('div', { class: 'bscols' },
        h('div', {},
          sect('POWERTRAIN', [line('Engine', DR.ENGINES[inst.engine].name), line('Power adder', S.fiType === 'none' ? 'Naturally aspirated' : o('fi') + (S.boostSet ? ', ' + S.boostSet + ' psi' : '')),
            S.nosHp ? line('Nitrous', o('nitrous')) : null, line('Fuel', o('fueltype')), line('ECU', o('ecu')), line('Rev limiter', S.red + ' rpm'),
            line('Last dyno', dy ? Math.round(dy.peakHp) + ' whp @ ' + dy.peakHpRpm + ', ' + Math.round(dy.peakTq) + ' lb-ft (SAE)' : 'none')]),
          sect('DRIVETRAIN', [line('Transmission', tr.name), auto ? line('Converter', o('converter') + (S.convAdj ? ' (' + S.stall + ' stall)' : '')) : line('Clutch', o('clutch')),
            auto && S.tbrake ? line('Transbrake', 'yes') : null, S.mvb ? line('Valve body', 'manual: you shift') : null, line('Final drive', S.fd.toFixed(2) + ':1' + (S.qc ? ' (quick-change)' : '')), line('Differential', o('diff')), line('Layout', S.drive)])),
        h('div', {},
          sect('CHASSIS', [line('Weight', UI.kgLb(S.m) + ', ' + Math.round(S.f * 100) + '% front'), line('Chassis', o('chassis')), line('Rear suspension', o('rearsusp')),
            line('Shocks', o('shocks')), line('Wheelie bar', DR.partApplies('wheeliebar', inst) && DR.partId('wheeliebar', inst) !== 'stock' ? o('wheeliebar') : null),
            line('Ballast', DR.partApplies('ballast', inst) && DR.partId('ballast', inst) !== 'stock' ? o('ballast') : null), line('Safety', o('safety'))]),
          sect('WHEELS & TIRES', (function () {
            // two sets of wheels and tires (wheelsets.js): which is on, the other's in the garage
            var W = DR.WSet; if (!W || !W.differ(inst)) return [];
            var on = W.on(inst), off = W.other(on);
            return [line('On the car', 'The ' + W.NAME[on]), line('In the garage', 'The ' + W.NAME[off] + ': ' + W.setText(inst, off))];
          })().concat(S.wheels ? (function () {
            // front then rear, each wheel and tire; the drive tires' pressure and wear
            var X = S.wheels, fD = X.axD === 'front', wn = function (wh) { return wh.factory ? 'Factory ' + wh.d + 'x' + wh.w : DR.WHEEL_STYLES[wh.style].name + ' ' + wh.d + 'x' + wh.w; };
            var tn = function (t) { return t.factory ? 'Factory ' + t.size : t.name; };
            return [line('Front', wn(fD ? X.wD : X.wO) + ', ' + tn(fD ? X.tD : X.tO)), line('Rear', wn(fD ? X.wO : X.wD) + ', ' + tn(fD ? X.tO : X.tD)),
              line('Drive tire pressure', (T.psi != null ? T.psi : S.tire.optP) + ' psi'), line('Wear', (w.rtires ? Math.round(w.rtires.w * 100) + '% (' + w.rtires.n + ' passes)' : 'new') + (w.ftires && S.drive === 'AWD' ? ' • fronts ' + Math.round(w.ftires.w * 100) + '%' : '')),
              DR.partApplies('tubs', inst) && DR.partId('tubs', inst) !== 'stock' ? line('Tubs', o('tubs')) : null,
              DR.partApplies('fwells', inst) && DR.partId('fwells', inst) !== 'stock' ? line('Front wells', o('fwells')) : null];
          })() : [line('Drive tires', DR.TIRES[S.tireId].name + ' @ ' + (T.psi != null ? T.psi : S.tire.optP) + ' psi'), line('Wear', (w.rtires ? Math.round(w.rtires.w * 100) + '% (' + w.rtires.n + ' passes)' : 'new') + (w.ftires && S.drive === 'AWD' ? ' • fronts ' + Math.round(w.ftires.w * 100) + '%' : '')), line('Wheels', o('wheels'))])),
          sect('TIMESLIPS', [line('Best 1/8', best.e ? best.e.toFixed(3) + ' s' : '—'), line('Best 1/4', best.q ? best.q.toFixed(3) + ' s' : '—'), line('Top trap', best.qt ? best.qt + ' mph' : '—')]))),
      mods.length ? h('div', { class: 'bss' }, h('div', { class: 'bst' }, 'MODIFICATIONS'), mods) : h('div', { class: 'dim' }, 'Bone stock.'));
    return h('div', { class: 'screen' }, UI.top('BUILD SHEET', function () { UI.show(UI.Garage); }), h('div', { class: 'content' }, sheet));
  };

  // ---------------------------------------------------------------- INVENTORY
  // Every spare part you own, whatever car it came off. Filter by the car it
  // fits, the kind of part and what it's worth, then fit it or sell it.
  // Sales can be bought back (at the sale price) until your next race.
  var VALUE_BANDS = [['any', 'Any value', 0, Infinity], ['lt500', 'Under $500', 0, 500], ['mid', '$500-2k', 500, 2000], ['hi', '$2k-10k', 2000, 10000], ['top', '$10k+', 10000, Infinity]];
  var invF = { car: 'all', grp: 'all', val: 'any', kind: 'all', sort: 'hi' };
  function groupOfCat(cat) { for (var i = 0; i < DR.PART_GROUPS.length; i++) if (DR.PART_GROUPS[i].cats.indexOf(cat) >= 0) return DR.PART_GROUPS[i]; return null; }
  function carShort(inst) { var w = DR.CARS[inst.carId].name.split(' '); return w.length > 2 ? w.slice(1).join(' ') : w.join(' '); }
  UI.Inventory = function () {
    var m = UI.memory('inv');
    if (m && m.invF) for (var k in m.invF) invF[k] = m.invF[k];
    var cars = G.state.cars, inst = G.car();
    if (invF.car !== 'all' && invF.car !== 'none' && !cars.some(function (c) { return String(c.uid) === invF.car; })) invF.car = 'all';
    if (invF.open == null) invF.open = window.innerWidth >= 700;
    UI.remember({ invF: { car: invF.car, grp: invF.grp, val: invF.val, kind: invF.kind, sort: invF.sort, open: invF.open } });
    function set(k, v) { return function () { invF[k] = v; A.click(); UI.refresh(); }; }
    function chipRow(label, opts, key) {
      return h('div', { class: 'invrow' }, h('span', { class: 'invlbl pix small' }, label),
        h('div', { class: 'schips' }, opts.map(function (o) { return btn(o[1], set(key, o[0]), 'chip' + (invF[key] === o[0] ? ' on' : '')); })));
    }
    var fitsOf = function (it) { return cars.filter(function (c) { return !G.partFitIssue(it, c); }); };
    var band = VALUE_BANDS.filter(function (b) { return b[0] === invF.val; })[0] || VALUE_BANDS[0];
    var all = G.state.inv.map(function (it) { return { it: it, fits: fitsOf(it), v: G.partSellValue(it), g: groupOfCat(it.cat) }; });
    var shown = all.filter(function (r) {
      if (invF.car === 'none' ? r.fits.length : invF.car !== 'all' && !r.fits.some(function (c) { return String(c.uid) === invF.car; })) return false;
      if (invF.grp !== 'all' && (!r.g || r.g.id !== invF.grp)) return false;
      if (invF.kind !== 'all' && (invF.kind === 'stock') !== !!r.it.stock) return false;
      return r.v >= band[2] && r.v < band[3];
    });
    shown.sort(invF.sort === 'lo' ? function (a, b) { return a.v - b.v; } : invF.sort === 'new' ? function (a, b) { return b.it.uid - a.it.uid; } : function (a, b) { return b.v - a.v; });
    var total = shown.reduce(function (t, r) { return t + r.v; }, 0);
    var carOpts = [['all', 'All cars']].concat(cars.map(function (c) { return [String(c.uid), (c.uid === inst.uid ? '★ ' : '') + carShort(c)]; })).concat([['none', 'Fits none']]);
    var grpOpts = [['all', 'All']].concat(DR.PART_GROUPS.filter(function (g) { return all.some(function (r) { return r.g === g; }); }).map(function (g) { return [g.id, g.name]; }));
    var filtered = invF.car !== 'all' || invF.grp !== 'all' || invF.val !== 'any' || invF.kind !== 'all';
    var KINDS = [['all', 'All'], ['after', 'Aftermarket'], ['stock', 'Factory']];
    // what's filtered, as removable tags (shown above the list)
    function optName(opts, v) { return (opts.filter(function (o) { return o[0] === v; })[0] || ['', v])[1].replace('★ ', ''); }
    var active = [];
    if (invF.car !== 'all') active.push(['car', invF.car === 'none' ? 'Fits none' : 'Fits ' + optName(carOpts, invF.car)]);
    if (invF.grp !== 'all') active.push(['grp', optName(grpOpts, invF.grp)]);
    if (invF.val !== 'any') active.push(['val', optName(VALUE_BANDS.map(function (b) { return [b[0], b[1]]; }), invF.val)]);
    if (invF.kind !== 'all') active.push(['kind', optName(KINDS, invF.kind)]);
    var reset = { car: 'all', grp: 'all', val: 'any', kind: 'all' };
    var tags = active.length ? h('div', { class: 'invtags' }, active.map(function (a) { return btn(a[1] + ' ✕', function () { invF[a[0]] = reset[a[0]]; A.click(); UI.refresh(); }, 'chip on small'); }),
      active.length > 1 ? btn('Clear all', function () { invF.car = 'all'; invF.grp = 'all'; invF.val = 'any'; invF.kind = 'all'; A.click(); UI.refresh(); }, 'chip small') : null) : null;
    var toggle = btn((invF.open ? '◀ Hide filters' : '☰ Filters') + (active.length && !invF.open ? ' (' + active.length + ')' : ''), function () { invF.open = !invF.open; A.click(); UI.refresh(); }, 'small' + (active.length ? ' blue' : ''));
    var filters = !invF.open ? null : h('div', { class: 'invfilters' },
      chipRow('FITS', carOpts, 'car'), chipRow('KIND', KINDS, 'kind'), chipRow('TYPE', grpOpts, 'grp'), chipRow('VALUE', VALUE_BANDS.map(function (b) { return [b[0], b[1]]; }), 'val'),
      chipRow('SORT', [['hi', 'Most $'], ['lo', 'Least $'], ['new', 'Newest']], 'sort'));
    var bar = h('div', { class: 'invbar' },
      toggle,
      h('div', { class: 'grow' }, h('span', { class: 'pix small' }, (filtered ? shown.length + ' of ' + all.length : all.length) + (all.length === 1 ? ' part' : ' parts')), ' ', h('span', { class: 'good' }, 'worth ' + DR.money(total))),
      shown.length ? btn('Sell all shown ' + DR.money(total), function () {
        UI.confirm('Sell ' + shown.length + ' part' + (shown.length > 1 ? 's' : '') + ' for ' + DR.money(total) + '? You can buy them back until your next race.', function () {
          G.sellParts(shown.map(function (r) { return r.it.uid; })); A.cash(); UI.toast('Sold for ' + DR.money(total)); UI.refresh();
        }, 'Sell all');
      }, 'small red') : null);
    var list = h('div', { class: 'list invlist' });
    if (!all.length) list.appendChild(h('div', { class: 'invempty' }, h('div', { class: 'dim' }, 'Your shelf is empty. Parts you buy, and parts you take off a car, land here.'),
      btn('Go to Parts', function () { UI.show(UI.Parts); }, 'small go')));
    else if (!shown.length) list.appendChild(h('div', { class: 'dim', style: { padding: '10px' } }, 'Nothing matches these filters.'));
    shown.forEach(function (r) {
      var it = r.it, lvl = it.stock ? 0 : lvlOf(G.itemOption(it) || { price: it.price, lvl: DR.partLevel(it.price) });
      var from = it.from != null ? cars.filter(function (c) { return c.uid === it.from; })[0] : null;
      var fitsHere = r.fits.indexOf(inst) >= 0;
      var fitTxt = r.fits.length ? 'Fits: ' + r.fits.map(carShort).join(', ') : G.partFitIssue(it, inst) || 'Fits none of your cars';
      list.appendChild(h('div', { class: 'item inv l' + lvl + (r.fits.length ? '' : ' locked') },
        iconEl(DR.iconCat(it.cat, inst), lvl, it.id, 32),
        h('div', { class: 'name' },
          h('div', {}, it.stock ? h('span', { class: 'tag' }, 'FACTORY') : null, it.stock ? ' ' : null, G.partName(it)),
          h('div', { class: 'dim', style: { fontSize: '15px' } }, DR.catName(it.cat, inst) + (it.eng && DR.ENGINES[it.eng] ? ' • for ' + DR.ENGINES[it.eng].name : '') + (from ? ' • off your ' + carShort(from) : '')),
          h('div', { class: r.fits.length ? 'acc' : 'warn', style: { fontSize: '15px' } }, fitTxt)),
        fitsHere ? btn('Fit ▶', function () { UI.show(UI.Parts, it.cat); }, 'small go') : null,
        btn('Sell ' + DR.money(r.v), function () { G.sellPart(it.uid); A.cash(); UI.toast('Sold the ' + G.partName(it) + ' for ' + DR.money(r.v)); UI.refresh(); }, 'small')));
    });
    var sold = G.state.sold || [];
    var soldBox = sold.length ? h('div', { class: 'invsold' },
      h('h3', {}, 'SOLD - BUY BACK UNTIL YOUR NEXT RACE'),
      sold.map(function (s) {
        return h('div', { class: 'item inv' },
          h('div', { class: 'name' }, h('div', {}, G.partName(s.item)), h('div', { class: 'dim', style: { fontSize: '15px' } }, DR.catName(s.item.cat, inst))),
          btn('Buy back ' + DR.money(s.v), function () { if (G.buyBack(s.item.uid)) { A.cash(); UI.refresh(); } else UI.toast('Not enough cash'); }, 'small' + (G.canAfford(s.v) ? '' : ' disabled')));
      })) : null;
    // (QoL round 2) an empty shelf: one line and the way to Parts, no filters
    if (!all.length) return h('div', { class: 'screen' }, UI.sectionTop('upgrade', 'inv'),
      h('div', { class: 'content invwrap' }, h('div', { class: 'invmain' }, list, soldBox)));
    return h('div', { class: 'screen' }, UI.sectionTop('upgrade', 'inv'),
      h('div', { class: 'content invwrap' }, filters, h('div', { class: 'invmain' }, bar, tags, list, soldBox)));
  };
})();
