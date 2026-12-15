// decode a game sprite sheet (sheet_<id>.js) to raw RGBA JSON, paint ramp marked
global.DR = {};
require(process.argv[2]);
var id = process.argv[3], S = DR.SHEETS[id];
var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
var pal = S.pal.map(function (x) { return !x ? null : x[0] === 'p' ? 'p' + x.slice(1) : x; });
var px = [], w = S.enc === 3 ? 3 : 2;
for (var i = 0; i < S.rle.length; i += w) {
  var c = pal[w === 3 ? B64.indexOf(S.rle[i]) * 64 + B64.indexOf(S.rle[i + 1]) : B64.indexOf(S.rle[i])], n = B64.indexOf(S.rle[i + w - 1]) + 1;
  for (var k = 0; k < n; k++) px.push(c);
}
require('fs').writeFileSync(process.argv[4], JSON.stringify({ w: S.w, h: S.h, px: px, bm: DR.BITMAP_CARS[id] }));
console.log(S.w, S.h, px.length);
