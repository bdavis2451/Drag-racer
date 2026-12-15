// Greedy voxel mesher with corner shadows (ambient occlusion), after 0fps:
// faces merge into big rectangles when colour and all four corner shadows
// match; each corner's shadow comes from its 3 neighbours (side, side,
// corner); quads flip their diagonal so the shading doesn't streak.
// Glass doesn't hide what's behind it. Returns per colour index
// { pos, nor, ao, idx } arrays (grid units, z up), plus a triangle count.
(function (root) {
  function mesh(M, opt) {
    opt = opt || {};
    var NX = M.nx, NY = M.ny, NZ = M.nz, dims = [NX, NY, NZ];
    var G = new Uint8Array(NX * NY * NZ);
    function I(x, y, z) { return (x * NY + y) * NZ + z; }
    M.vox.forEach(function (v) { G[I(v[0], v[1], v[2])] = v[3]; });
    if (opt.extra) opt.extra.forEach(function (v) { G[I(v[0], v[1], v[2])] = v[3]; });
    var glass = opt.glass || {};
    function at(p) { var x = p[0], y = p[1], z = p[2]; return x < 0 || y < 0 || z < 0 || x >= NX || y >= NY || z >= NZ ? 0 : G[I(x, y, z)]; }
    function occ(p) { var c = at(p); return c && !glass[c] ? 1 : 0; }
    var out = {}, tris = 0;
    function grp(c) { return out[c] || (out[c] = { pos: [], nor: [], ao: [], idx: [] }); }
    for (var d = 0; d < 3; d++) {
      var u = (d + 1) % 3, v = (d + 2) % 3;
      for (var s = -1; s <= 1; s += 2) {
        var nrm = [0, 0, 0]; nrm[d] = s;
        for (var k = 0; k < dims[d]; k++) {
          // the mask for this slice: key = colour, 4 corner shadows
          var W = dims[u], H = dims[v], mask = new Int32Array(W * H);
          for (var j = 0; j < H; j++) for (var i = 0; i < W; i++) {
            var p = [0, 0, 0]; p[d] = k; p[u] = i; p[v] = j;
            var c = at(p); if (!c) continue;
            var q = p.slice(); q[d] += s;
            var cn = at(q);
            if (cn && (!glass[cn] || glass[c])) continue;     // hidden (glass hides only glass)
            // corner shadows: neighbours in the layer in front of the face
            var a = [];
            for (var cv = 0; cv < 4; cv++) {
              var du = cv === 1 || cv === 2 ? 1 : -1, dv = cv >= 2 ? 1 : -1;
              var s1 = q.slice(); s1[u] += du;
              var s2 = q.slice(); s2[v] += dv;
              var cc = q.slice(); cc[u] += du; cc[v] += dv;
              var o1 = occ(s1), o2 = occ(s2), o3 = occ(cc);
              a.push(o1 && o2 ? 0 : 3 - (o1 + o2 + o3));
            }
            mask[j * W + i] = c | (a[0] << 8) | (a[1] << 10) | (a[2] << 12) | (a[3] << 14) | (1 << 20);
          }
          // greedy merge
          for (j = 0; j < H; j++) for (i = 0; i < W;) {
            var key = mask[j * W + i];
            if (!key) { i++; continue; }
            var w = 1; while (i + w < W && mask[j * W + i + w] === key) w++;
            var h = 1, done = false;
            while (j + h < H && !done) { for (var t = 0; t < w; t++) if (mask[(j + h) * W + i + t] !== key) { done = true; break; } if (!done) h++; }
            for (var hh = 0; hh < h; hh++) for (t = 0; t < w; t++) mask[(j + hh) * W + i + t] = 0;
            var col = key & 255, ao = [(key >> 8) & 3, (key >> 10) & 3, (key >> 12) & 3, (key >> 14) & 3];
            var g = grp(col), base = g.pos.length / 3, plane = s > 0 ? k + 1 : k;
            var corners = [[i, j], [i + w, j], [i + w, j + h], [i, j + h]];
            corners.forEach(function (cr, n) {
              var P = [0, 0, 0]; P[d] = plane; P[u] = cr[0]; P[v] = cr[1];
              g.pos.push(P[0], P[1], P[2]); g.nor.push(nrm[0], nrm[1], nrm[2]); g.ao.push(ao[n]);
            });
            // winding: outward normal
            var flip = ao[0] + ao[2] > ao[1] + ao[3];
            var A = [base, base + 1, base + 2, base + 3];
            var tri = flip ? [A[1], A[2], A[3], A[1], A[3], A[0]] : [A[0], A[1], A[2], A[0], A[2], A[3]];
            if (s < 0) tri = [tri[0], tri[2], tri[1], tri[3], tri[5], tri[4]];
            g.idx.push.apply(g.idx, tri); tris += 2;
            i += w;
          }
        }
      }
    }
    return { groups: out, tris: tris };
  }
  root.VoxMesh = { mesh: mesh };
})(typeof window !== 'undefined' ? window : global);
