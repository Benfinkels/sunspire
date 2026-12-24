/* SUNSPIRE — Lightweight Pure-JS QR Code Encoder (Byte mode, EC Level L, Versions 1–40)
   Zero dependencies; renders directly onto a <canvas> for Windows <-> iPhone save transfer. */
(function () {
  "use strict";

  // GF(256) exp/log tables with primitive polynomial 0x11d
  var GF_EXP = new Uint8Array(512);
  var GF_LOG = new Uint8Array(256);
  (function initGF() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) GF_EXP[j] = GF_EXP[j - 255];
  })();

  function gfMul(a, b) {
    return (a === 0 || b === 0) ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(ecLen) {
    var poly = [1];
    for (var i = 0; i < ecLen; i++) {
      var next = new Array(poly.length + 1).fill(0);
      var factor = GF_EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsCompute(data, ecLen) {
    var gen = rsGeneratorPoly(ecLen);
    var res = new Uint8Array(ecLen);
    for (var i = 0; i < data.length; i++) {
      var factor = data[i] ^ res[0];
      for (var j = 0; j < ecLen - 1; j++) res[j] = res[j + 1];
      res[ecLen - 1] = 0;
      if (factor !== 0) {
        for (var k = 0; k < ecLen; k++) {
          res[k] ^= gfMul(gen[k + 1], factor);
        }
      }
    }
    return res;
  }

  // [ecPerBlock, numBlocksGroup1, dataCodewordsGroup1, numBlocksGroup2, dataCodewordsGroup2] for EC Level L (Versions 1..40)
  var EC_L_TABLE = [
    null,
    [7, 1, 19, 0, 0],
    [10, 1, 34, 0, 0],
    [15, 1, 55, 0, 0],
    [20, 1, 80, 0, 0],
    [26, 1, 108, 0, 0],
    [18, 2, 68, 0, 0],
    [20, 2, 78, 0, 0],
    [24, 2, 97, 0, 0],
    [30, 2, 116, 0, 0],
    [18, 2, 68, 2, 69],
    [20, 4, 81, 0, 0],
    [24, 2, 92, 2, 93],
    [26, 4, 107, 0, 0],
    [30, 3, 115, 1, 116],
    [22, 5, 87, 1, 88],
    [24, 5, 98, 1, 99],
    [28, 1, 107, 5, 108],
    [30, 5, 120, 1, 121],
    [28, 3, 113, 4, 114],
    [28, 3, 107, 5, 108],
    [28, 4, 116, 4, 117],
    [28, 2, 111, 7, 112],
    [30, 4, 121, 5, 122],
    [30, 6, 117, 4, 118],
    [26, 8, 106, 4, 107],
    [28, 10, 114, 2, 115],
    [30, 8, 122, 4, 123],
    [30, 3, 117, 10, 118],
    [30, 7, 116, 7, 117],
    [30, 5, 115, 10, 116],
    [30, 13, 115, 3, 116],
    [30, 17, 115, 0, 0],
    [30, 17, 115, 1, 116],
    [30, 13, 115, 6, 116],
    [30, 12, 121, 7, 122],
    [30, 6, 121, 14, 122],
    [30, 17, 122, 4, 123],
    [30, 4, 122, 18, 123],
    [30, 20, 117, 4, 118],
    [30, 19, 118, 6, 119]
  ];

  function getAlignmentCoords(ver) {
    if (ver === 1) return [];
    var num = Math.floor(ver / 7) + 2;
    var size = ver * 4 + 17;
    var step = (ver === 32) ? 26 : Math.ceil((size - 13) / (num * 2 - 2)) * 2;
    var coords = [6];
    for (var pos = size - 7; coords.length < num; pos -= step) {
      coords.splice(1, 0, pos);
    }
    return coords;
  }

  function pickVersion(byteLen) {
    for (var v = 1; v <= 40; v++) {
      var spec = EC_L_TABLE[v];
      var totalData = spec[1] * spec[2] + spec[3] * spec[4];
      var headerBits = 4 + (v <= 9 ? 8 : 16);
      if (headerBits + byteLen * 8 <= totalData * 8) return v;
    }
    throw new Error("Payload too large for QR code (" + byteLen + " bytes)");
  }

  function encodeData(bytes, ver) {
    var spec = EC_L_TABLE[ver];
    var ecLen = spec[0];
    var totalData = spec[1] * spec[2] + spec[3] * spec[4];
    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    }

    // Byte mode indicator (0100) + length + payload
    pushBits(4, 4);
    pushBits(bytes.length, ver <= 9 ? 8 : 16);
    for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    // Terminator + pad to byte boundary
    var capBits = totalData * 8;
    var term = Math.min(4, capBits - bits.length);
    pushBits(0, term);
    while (bits.length % 8 !== 0) bits.push(0);

    // Pad codewords 0xEC, 0x11
    var padToggle = 0;
    while (bits.length < capBits) {
      pushBits(padToggle === 0 ? 0xec : 0x11, 8);
      padToggle ^= 1;
    }

    var dataBytes = new Uint8Array(totalData);
    for (var b = 0; b < totalData; b++) {
      var v0 = 0;
      for (var k = 0; k < 8; k++) v0 = (v0 << 1) | bits[b * 8 + k];
      dataBytes[b] = v0;
    }

    // Split into RS blocks & interleave
    var blocks = [];
    var ecs = [];
    var offset = 0;
    function addGroup(count, len) {
      for (var g = 0; g < count; g++) {
        var slice = dataBytes.subarray(offset, offset + len);
        offset += len;
        blocks.push(slice);
        ecs.push(rsCompute(slice, ecLen));
      }
    }
    addGroup(spec[1], spec[2]);
    addGroup(spec[3], spec[4]);

    var maxDataLen = Math.max(spec[2], spec[4]);
    var out = [];
    for (var di = 0; di < maxDataLen; di++) {
      for (var bi = 0; bi < blocks.length; bi++) {
        if (di < blocks[bi].length) out.push(blocks[bi][di]);
      }
    }
    for (var ei = 0; ei < ecLen; ei++) {
      for (var bj = 0; bj < ecs.length; bj++) out.push(ecs[bj][ei]);
    }
    return new Uint8Array(out);
  }

  function makeMatrix(ver, codewords) {
    var size = ver * 4 + 17;
    var mod = [];
    var isFunc = [];
    for (var r = 0; r < size; r++) {
      mod.push(new Uint8Array(size));
      isFunc.push(new Uint8Array(size));
    }

    function setFunc(r, c, dark) {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      mod[r][c] = dark ? 1 : 0;
      isFunc[r][c] = 1;
    }

    function drawFinder(cr, cc) {
      for (var dr = -4; dr <= 4; dr++) {
        for (var dc = -4; dc <= 4; dc++) {
          var dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFunc(cr + dr, cc + dc, dist !== 2 && dist !== 4);
        }
      }
    }

    drawFinder(3, 3);
    drawFinder(3, size - 4);
    drawFinder(size - 4, 3);

    // Alignment patterns
    var coords = getAlignmentCoords(ver);
    for (var ai = 0; ai < coords.length; ai++) {
      for (var aj = 0; aj < coords.length; aj++) {
        if ((ai === 0 && aj === 0) || (ai === 0 && aj === coords.length - 1) || (ai === coords.length - 1 && aj === 0)) continue;
        var ar = coords[ai], ac = coords[aj];
        for (var dr = -2; dr <= 2; dr++) {
          for (var dc = -2; dc <= 2; dc++) {
            setFunc(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
          }
        }
      }
    }

    // Timing patterns
    for (var t = 8; t < size - 8; t++) {
      if (!isFunc[6][t]) setFunc(6, t, t % 2 === 0);
      if (!isFunc[t][6]) setFunc(t, 6, t % 2 === 0);
    }

    // Reserve format info areas & dark module
    for (var f = 0; f <= 8; f++) {
      if (f !== 6) {
        isFunc[8][f] = 1;
        isFunc[f][8] = 1;
      }
    }
    for (var f2 = 0; f2 < 8; f2++) {
      isFunc[8][size - 1 - f2] = 1;
      isFunc[size - 1 - f2][8] = 1;
    }
    setFunc(size - 8, 8, true);

    // Version info (ver >= 7)
    if (ver >= 7) {
      var rem = ver;
      for (var vi = 0; vi < 12; vi++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      var vBits = (ver << 12) | rem;
      for (var vb = 0; vb < 18; vb++) {
        var dark = ((vBits >>> vb) & 1) !== 0;
        var vr = size - 11 + (vb % 3);
        var vc = Math.floor(vb / 3);
        setFunc(vr, vc, dark);
        setFunc(vc, vr, dark);
      }
    }

    // Place data codewords in zig-zag columns
    var bitIdx = 0;
    var totalBits = codewords.length * 8;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      var upward = (((right + 1) & 2) === 0);
      for (var step = 0; step < size; step++) {
        var row = upward ? (size - 1 - step) : step;
        for (var dx = 0; dx < 2; dx++) {
          var col = right - dx;
          if (!isFunc[row][col]) {
            var bit = 0;
            if (bitIdx < totalBits) {
              bit = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            mod[row][col] = bit;
          }
        }
      }
    }

    // Apply mask 0..7 and pick lowest penalty
    function maskBit(m, r, c) {
      switch (m) {
        case 0: return (r + c) % 2 === 0;
        case 1: return r % 2 === 0;
        case 2: return c % 3 === 0;
        case 3: return (r + c) % 3 === 0;
        case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
        case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
        case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
        default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      }
    }

    function writeFormat(grid, m) {
      // EC Level L format indicator = 01
      var data = (1 << 3) | m;
      var rem0 = data;
      for (var i = 0; i < 10; i++) rem0 = (rem0 << 1) ^ ((rem0 >>> 9) * 0x537);
      var fBits = ((data << 10) | rem0) ^ 0x5412;
      for (var i1 = 0; i1 <= 5; i1++) grid[8][i1] = (fBits >>> (14 - i1)) & 1;
      grid[8][7] = (fBits >>> 8) & 1;
      grid[8][8] = (fBits >>> 7) & 1;
      grid[7][8] = (fBits >>> 6) & 1;
      for (var i2 = 9; i2 < 15; i2++) grid[14 - i2][8] = (fBits >>> (14 - i2)) & 1;
      for (var i3 = 0; i3 < 8; i3++) grid[8][size - 1 - i3] = (fBits >>> i3) & 1;
      for (var i4 = 8; i4 < 15; i4++) grid[size - 15 + i4][8] = (fBits >>> i4) & 1;
    }

    function scorePenalty(grid) {
      var pen = 0;
      for (var r0 = 0; r0 < size; r0++) {
        var runCol = grid[r0][0], runLen = 1;
        for (var c0 = 1; c0 < size; c0++) {
          if (grid[r0][c0] === runCol) {
            runLen++;
            if (runLen === 5) pen += 3;
            else if (runLen > 5) pen += 1;
          } else {
            runCol = grid[r0][c0];
            runLen = 1;
          }
        }
      }
      for (var c1 = 0; c1 < size; c1++) {
        var runCol2 = grid[0][c1], runLen2 = 1;
        for (var r1 = 1; r1 < size; r1++) {
          if (grid[r1][c1] === runCol2) {
            runLen2++;
            if (runLen2 === 5) pen += 3;
            else if (runLen2 > 5) pen += 1;
          } else {
            runCol2 = grid[r1][c1];
            runLen2 = 1;
          }
        }
      }
      for (var r2 = 0; r2 < size - 1; r2++) {
        for (var c2 = 0; c2 < size - 1; c2++) {
          var v = grid[r2][c2];
          if (v === grid[r2][c2 + 1] && v === grid[r2 + 1][c2] && v === grid[r2 + 1][c2 + 1]) pen += 3;
        }
      }
      return pen;
    }

    var bestGrid = null;
    var bestPen = 1e9;
    for (var m = 0; m < 8; m++) {
      var cand = [];
      for (var r3 = 0; r3 < size; r3++) {
        var rowCopy = new Uint8Array(size);
        for (var c3 = 0; c3 < size; c3++) {
          rowCopy[c3] = isFunc[r3][c3] ? mod[r3][c3] : (mod[r3][c3] ^ (maskBit(m, r3, c3) ? 1 : 0));
        }
        cand.push(rowCopy);
      }
      writeFormat(cand, m);
      var p = scorePenalty(cand);
      if (p < bestPen) {
        bestPen = p;
        bestGrid = cand;
      }
    }
    return bestGrid;
  }

  function encode(text) {
    var bytes = new TextEncoder().encode(String(text || ""));
    var ver = pickVersion(bytes.length);
    var codewords = encodeData(bytes, ver);
    var matrix = makeMatrix(ver, codewords);
    return { version: ver, size: matrix.length, matrix: matrix };
  }

  function renderToCanvas(canvas, text, targetPx) {
    var qr = encode(text);
    var quiet = 4;
    var totalMods = qr.size + quiet * 2;
    var scale = Math.max(2, Math.floor((targetPx || 220) / totalMods));
    var px = totalMods * scale;
    canvas.width = px;
    canvas.height = px;
    var g = canvas.getContext("2d");
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, px, px);
    g.fillStyle = "#110a0c";
    for (var r = 0; r < qr.size; r++) {
      for (var c = 0; c < qr.size; c++) {
        if (qr.matrix[r][c]) {
          g.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
        }
      }
    }
    return qr;
  }

  window.SUNSPIRE_QR = {
    encode: encode,
    renderToCanvas: renderToCanvas
  };
})();
