// Wheel faces for the viewer's round wheels, one per stock wheel style
// (drawn on a 256 px canvas, radius R): window.RIMS[style](ctx, R).
// 'ae86' (the default, drawn in view.html) is the AE86's six-hole alloy.
(function (root) {
  function base(g, R, a, b) {
    var gr = g.createRadialGradient(R, R, 10, R, R, R); gr.addColorStop(0, a); gr.addColorStop(1, b);
    g.fillStyle = gr; g.beginPath(); g.arc(R, R, R, 0, 7); g.fill();
  }
  function lip(g, R, c, w) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(R, R, R - w / 2, 0, 7); g.stroke(); }
  function hub(g, R, r, c) { g.fillStyle = c; g.beginPath(); g.arc(R, R, r, 0, 7); g.fill(); }
  root.RIMS = root.RIMS || {};
  // 'turbine': the 1987-90 Mustang GT's 15 in alloy: twenty curved fins from
  // a big flat cap out to a machined lip, dark between them, four lug nuts
  // on the cap (no emblem)
  root.RIMS.turbine = function (g, R) {
    base(g, R, '#2a2c30', '#16171a');
    var n = 20, k, t;
    g.fillStyle = '#b9bcc1';
    for (k = 0; k < n; k++) {
      var a0 = k / n * Math.PI * 2;
      g.beginPath();
      for (t = 0; t <= 10; t++) { var r = 40 + t * 7.6, a = a0 + t * 0.026; g.lineTo(R + Math.cos(a) * r, R + Math.sin(a) * r); }
      for (t = 10; t >= 0; t--) { r = 40 + t * 7.6; a = a0 + t * 0.026 + 0.17 - t * 0.004; g.lineTo(R + Math.cos(a) * r, R + Math.sin(a) * r); }
      g.closePath(); g.fill();
    }
    lip(g, R, '#d6d9dd', 14);
    g.strokeStyle = '#8d9096'; g.lineWidth = 2; g.beginPath(); g.arc(R, R, R - 15, 0, 7); g.stroke();
    hub(g, R, 46, '#c3c6cb');
    g.strokeStyle = '#8d9096'; g.lineWidth = 3; g.beginPath(); g.arc(R, R, 46, 0, 7); g.stroke();
    g.fillStyle = '#54575d';
    for (k = 0; k < 4; k++) { var b = k / 4 * Math.PI * 2 + 0.5; g.beginPath(); g.arc(R + Math.cos(b) * 28, R + Math.sin(b) * 28, 7, 0, 7); g.fill(); }
  };
  // 'five': a plain five-spoke alloy, the 1997-2002 Camaro Z28's standard
  // 16 in wheel as a placeholder (its exact spoke shape is not yet checked):
  // five straight tapered spokes from a cap to the lip, five lug nuts
  root.RIMS.five = function (g, R) {
    base(g, R, '#2a2c30', '#141518');
    var k, t;
    g.fillStyle = '#c2c5ca';
    for (k = 0; k < 5; k++) {
      var a = k / 5 * Math.PI * 2 - Math.PI / 2, w0 = 0.30, w1 = 0.20;
      g.beginPath();
      g.moveTo(R + Math.cos(a - w0) * 40, R + Math.sin(a - w0) * 40);
      g.lineTo(R + Math.cos(a - w1 * 0.55) * 116, R + Math.sin(a - w1 * 0.55) * 116);
      g.lineTo(R + Math.cos(a + w1 * 0.55) * 116, R + Math.sin(a + w1 * 0.55) * 116);
      g.lineTo(R + Math.cos(a + w0) * 40, R + Math.sin(a + w0) * 40);
      g.closePath(); g.fill();
    }
    lip(g, R, '#d3d6da', 12);
    hub(g, R, 44, '#bfc2c7');
    g.strokeStyle = '#8d9096'; g.lineWidth = 3; g.beginPath(); g.arc(R, R, 44, 0, 7); g.stroke();
    g.fillStyle = '#54575d';
    for (k = 0; k < 5; k++) { var b = k / 5 * Math.PI * 2 - Math.PI / 2 + Math.PI / 5; g.beginPath(); g.arc(R + Math.cos(b) * 27, R + Math.sin(b) * 27, 6, 0, 7); g.fill(); }
    hub(g, R, 15, '#9a9da3');
  };
})(typeof window !== 'undefined' ? window : global);
