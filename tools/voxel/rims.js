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
})(typeof window !== 'undefined' ? window : global);
