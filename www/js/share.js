// ===========================================================================
// SHARE (the idea sweep, Dec 3: "share a timeslip or dyno sheet"): the
// timeslip or the dyno graph as a picture, in the game's pixel font, to the
// phone's share sheet (iPhone, Android browsers) or, where there's none, a
// download.
// ===========================================================================
(function () {
  var DR = globalThis.DR, G = DR.Game, UI = DR.UI;
  var SH = DR.Share = {};
  // the pixel font has A-Z, 0-9 and . / - $ ! %: the rest mapped onto those
  function txt(s) { return String(s || '').toUpperCase().replace(/[•·]/g, '-').replace(/\+/g, ' ').replace(/&/g, 'AND').replace(/[°']/g, '').replace(/:/g, '.').replace(/[^A-Z0-9 .\/\-$!%]/g, ''); }
  SH.txt = txt;
  // a canvas to the share sheet, else a download
  SH.canvas = function (cv, name, title) {
    if (!cv.toBlob) return UI.toast('Can\'t make a picture here');
    cv.toBlob(function (blob) {
      if (!blob) return UI.toast('Can\'t make a picture here');
      var file = null;
      try { file = new File([blob], name, { type: 'image/png' }); } catch (e) { /* an old browser */ }
      if (file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: title }).catch(function () { /* closed */ });
        return;
      }
      var url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.parentNode.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 20000);
      UI.toast('Saved: ' + name);
    }, 'image/png');
  };
  // the timeslip: the paper's lines and table, the WIN or LOSS stamp
  SH.slipCanvas = function (slipEl) {
    var paper = slipEl && slipEl.querySelector('.paper'); if (!paper) return null;
    var head = Array.prototype.map.call(paper.querySelectorAll('.phead > div'), function (d) { return txt(d.innerText.trim()); });
    var rows = Array.prototype.map.call(paper.querySelectorAll('table tr'), function (tr) { return Array.prototype.map.call(tr.children, function (td) { return txt(td.innerText.trim()); }); });
    var stamp = paper.querySelector('.stamp');
    var S = 2, CW = 4 * S, LH = 8 * S, cols = [0, 0, 0];
    rows.forEach(function (r) { r.forEach(function (c, i) { cols[i] = Math.max(cols[i] || 0, c.length); }); });
    var W = Math.max(40 * CW, (cols[0] + (cols[1] || 0) + (cols[2] || 0) + 6) * CW) + 2 * 12, H = 12 + head.length * LH + 8 + rows.length * (LH + 2) + 10 + LH * 2 + 12;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    c.fillStyle = '#f2ecd8'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#e4dcc2'; for (var y = 0; y < H; y += 4) c.fillRect(0, y, W, 1);
    var ink = '#2a2a2a', dim = '#6b6656', yy = 12;
    head.forEach(function (l, i) { DR.pixText(c, l, Math.round((W - DR.pixTextW(l, S)) / 2), yy, i ? dim : ink, S); yy += LH; });
    yy += 4; c.fillStyle = '#b8b09a'; c.fillRect(12, yy, W - 24, 1); yy += 6;
    var x1 = 12 + (cols[0] + 2) * CW, x2 = x1 + ((cols[1] || 0) + 2) * CW;
    rows.forEach(function (r, i) {
      var col = i === 0 ? dim : ink;
      DR.pixText(c, r[0] || '', 12, yy, col, S);
      if (r[1] != null) DR.pixText(c, r[1], x1, yy, col, S);
      if (r[2] != null) DR.pixText(c, r[2], x2, yy, col, S);
      yy += LH + 2;
    });
    yy += 4; c.fillStyle = '#b8b09a'; c.fillRect(12, yy, W - 24, 1); yy += 8;
    var foot = 'BUILD SEASON';
    DR.pixText(c, foot, Math.round((W - DR.pixTextW(foot, S)) / 2), yy, dim, S);
    if (stamp) {
      var st = txt(stamp.innerText.trim()), win = /WIN/.test(st), sw = DR.pixTextW(st, S * 2) + 12;
      c.strokeStyle = win ? '#2f8f3a' : '#c0392b'; c.lineWidth = 2; c.strokeRect(W - sw - 14, yy - 10, sw, LH * 2 - 2);
      DR.pixText(c, st, W - sw - 8, yy - 6, win ? '#2f8f3a' : '#c0392b', S * 2);
    }
    return cv;
  };
  SH.slip = function (slipEl) { var cv = SH.slipCanvas(slipEl); if (!cv) return UI.toast('No timeslip to share'); SH.canvas(cv, 'timeslip.png', 'My timeslip'); };
  // the dyno sheet: the car and its peaks over the graph
  SH.dynoCanvas = function (graph, inst, dy) {
    var S = 2, W = graph.width, top = 34, H = graph.height + top + 20;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    c.fillStyle = '#0c0d10'; c.fillRect(0, 0, W, H);
    DR.pixText(c, txt(DR.CARS[inst.carId].name), 8, 6, '#ffcc00', S);
    if (dy) DR.pixText(c, txt(Math.round(dy.peakHp) + (dy.nosHp ? '+' + Math.round(dy.nosHp) : '') + ' WHP AT ' + dy.peakHpRpm + ' RPM - ' + Math.round(dy.peakTq) + ' LB-FT'), 8, 20, '#d8d8d8', S);
    c.drawImage(graph, 0, top);
    DR.pixText(c, 'BUILD SEASON DYNO', W - DR.pixTextW('BUILD SEASON DYNO', S) - 8, H - 14, '#666', S);
    return cv;
  };
  SH.dyno = function (graph, inst, dy) { SH.canvas(SH.dynoCanvas(graph, inst, dy), 'dyno.png', 'My dyno sheet'); };
})();
