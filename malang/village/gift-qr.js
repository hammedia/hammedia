/*
 * Offline gift QR. Byte mode, version 4-L, mask 0 (up to 78 ASCII bytes).
 * Adapted from python-qrcode 8.2 (qrcode/main.py, util.py, base.py).
 * The company also uses python-qrcode in FieldTools two_screen/show.py.
 *
 * Copyright (c) 2011, Lincoln Loop
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *   * Redistributions of source code must retain the above copyright notice,
 *     this list of conditions and the following disclaimer.
 *   * Redistributions in binary form must reproduce the above copyright
 *     notice, this list of conditions and the following disclaimer in the
 *     documentation and/or other materials provided with the distribution.
 *   * Neither the package name nor the names of its contributors may be
 *     used to endorse or promote products derived from this software
 *     without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
 * ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
 * WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
 * DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR
 * ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
 * (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
 * LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
 * ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
 * (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
 * SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 *
 * python-qrcode was ported from pyqrnative, originally based on QRCode for
 * JavaScript. Original notice follows.
 *
 * Copyright (c) 2009 Kazuhiko Arase
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
(function (root) {
  'use strict';
  const size = 33, dataCount = 80, eccCount = 20;

  // GF(256) arithmetic for the Reed–Solomon check bytes.
  function multiply(a, b) {
    let result = 0;
    for (; b; b >>>= 1) {
      if (b & 1) result ^= a;
      a <<= 1;
      if (a & 0x100) a ^= 0x11d;
    }
    return result;
  }
  function parity(data) {
    let generator = [1], power = 1;
    for (let i = 0; i < eccCount; i++) {
      const next = Array(generator.length + 1).fill(0);
      generator.forEach((v, j) => {
        next[j] ^= v;
        next[j + 1] ^= multiply(v, power);
      });
      generator = next;
      power = multiply(power, 2);
    }
    const remainder = Array(eccCount).fill(0);
    for (const byte of data) {
      const factor = byte ^ remainder.shift();
      remainder.push(0);
      for (let i = 0; i < eccCount; i++) remainder[i] ^= multiply(generator[i + 1], factor);
    }
    return remainder;
  }
  function encode(url) {
    if (typeof url !== 'string' || !url.length || url.length > 78 || /[^\x00-\x7f]/.test(url))
      throw new RangeError('Gift QR requires 1–78 ASCII characters');
    const bits = [];
    const put = (n, count) => {
      for (let i = count - 1; i >= 0; i--) bits.push((n >>> i) & 1);
    };
    put(4, 4); // Byte mode
    put(url.length, 8);
    for (let i = 0; i < url.length; i++) put(url.charCodeAt(i), 8);
    put(0, Math.min(4, dataCount * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8)
      data.push(bits.slice(i, i + 8).reduce((v, b) => (v << 1) | b, 0));
    for (let pad = 0; data.length < dataCount; pad++) data.push(pad % 2 ? 0x11 : 0xec);
    return data.concat(parity(data));
  }
  function matrix(bytes) {
    const cells = Array.from({length: size}, () => Array(size).fill(null));
    const set = (r, c, v) => {
      if (r >= 0 && c >= 0 && r < size && c < size) cells[r][c] = v;
    };
    // Finder patterns and their white separators.
    for (const [r, c] of [[0, 0], [0, size - 7], [size - 7, 0]]) {
      for (let y = -1; y <= 7; y++) for (let x = -1; x <= 7; x++) {
        const inside = x >= 0 && x <= 6 && y >= 0 && y <= 6;
        set(r + y, c + x, inside && (x === 0 || x === 6 || y === 0 || y === 6 ||
          (x >= 2 && x <= 4 && y >= 2 && y <= 4)));
      }
    }
    // Version 4 has one alignment pattern at (26,26).
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++)
      set(26 + y, 26 + x, Math.max(Math.abs(x), Math.abs(y)) !== 1);
    for (let i = 8; i < size - 8; i++) {
      set(6, i, i % 2 === 0);
      set(i, 6, i % 2 === 0);
    }
    // BCH-encoded format bits for error correction L and mask 0.
    const format = 0x77c4;
    for (let i = 0; i < 15; i++) {
      const bit = ((format >>> i) & 1) !== 0;
      if (i < 6) set(i, 8, bit);
      else if (i < 8) set(i + 1, 8, bit);
      else set(size - 15 + i, 8, bit);
      if (i < 8) set(8, size - 1 - i, bit);
      else if (i === 8) set(8, 7, bit);
      else set(8, 14 - i, bit);
    }
    set(size - 8, 8, true);
    // Two-column zigzag, skipping all reserved cells and the timing column.
    let index = 0, upward = true;
    for (let right = size - 1; right > 0; right -= 2) {
      if (right === 6) right--;
      for (let step = 0; step < size; step++) {
        const row = upward ? size - 1 - step : step;
        for (let col = right; col >= right - 1; col--) {
          if (cells[row][col] !== null) continue;
          const bit = index < bytes.length * 8 ? (bytes[index >>> 3] >>> (7 - (index & 7))) & 1 : 0;
          cells[row][col] = Boolean(bit ^ ((row + col) % 2 === 0 ? 1 : 0));
          index++;
        }
      }
      upward = !upward;
    }
    return cells;
  }
  function giftQR(url) {
    const cells = matrix(encode(url));
    let d = '';
    // Merge adjacent dark modules into horizontal paths. Four white modules surround the code.
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size;) {
        if (!cells[r][c]) { c++; continue; }
        const start = c;
        while (c < size && cells[r][c]) c++;
        d += `M${start + 4} ${r + 4}h${c - start}v1h-${c - start}z`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 41 41" width="100%" height="100%" shape-rendering="crispEdges" role="img" aria-label="선물 링크 QR 코드"><path fill="#fff" d="M0 0h41v41H0z"/><path fill="#000" d="${d}"/></svg>`;
  }
  root.giftQR = giftQR;
})(typeof window !== 'undefined' ? window : globalThis);
