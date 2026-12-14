// Self-contained QR Model 2 encoder: version 6, level L, byte mode, mask 0.
// Fixed-size implementation for verification URLs up to 134 UTF-8 bytes.
export function qrMatrix(value) {
  const bytes = [...Buffer.from(value, 'utf8')];
  if (bytes.length > 134) throw new Error('Verification URL exceeds QR capacity (134 bytes). Use a shorter public domain.');
  const bits = [];
  const push = (n, count) => {
    for (let i = count - 1; i >= 0; i--) bits.push(n >>> i & 1);
  };
  push(4, 4);
  push(bytes.length, 8);
  bytes.forEach(n => push(n, 8));
  for (let i = 0; i < 4 && bits.length < 1088; i++) bits.push(0);
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((n, b) => n << 1 | b, 0));
  for (let i = 0; data.length < 136; i++) data.push(i % 2 ? 0x11 : 0xec);
  const exp = new Array(512),
    log = new Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    exp[i] = x;
    log[x] = i;
    x <<= 1;
    if (x & 256) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) exp[i] = exp[i - 255];
  const mul = (a, b) => a && b ? exp[log[a] + log[b]] : 0;
  let gen = [1];
  for (let i = 0; i < 18; i++) {
    const next = new Array(gen.length + 1).fill(0);
    gen.forEach((v, j) => {
      next[j] ^= v;
      next[j + 1] ^= mul(v, exp[i]);
    });
    gen = next;
  }
  const ecc = block => {
    const rem = [...block, ...new Array(18).fill(0)];
    for (let i = 0; i < block.length; i++) {
      const c = rem[i];
      if (c) gen.forEach((v, j) => rem[i + j] ^= mul(v, c));
    }
    return rem.slice(-18);
  };
  const blocks = [data.slice(0, 68), data.slice(68)],
    errors = blocks.map(ecc),
    code = [];
  for (let i = 0; i < 68; i++) for (let b = 0; b < 2; b++) code.push(blocks[b][i]);
  for (let i = 0; i < 18; i++) for (let b = 0; b < 2; b++) code.push(errors[b][i]);
  const size = 41,
    m = Array.from({
      length: size
    }, () => Array(size).fill(null));
  const finder = (r, c) => {
    for (let y = -1; y <= 7; y++) for (let z = -1; z <= 7; z++) if (r + y >= 0 && r + y < size && c + z >= 0 && c + z < size) m[r + y][c + z] = y >= 0 && y <= 6 && (z === 0 || z === 6) || z >= 0 && z <= 6 && (y === 0 || y === 6) || y >= 2 && y <= 4 && z >= 2 && z <= 4;
  };
  finder(0, 0);
  finder(size - 7, 0);
  finder(0, size - 7);
  for (const r of [6, 34]) for (const c of [6, 34]) {
    if (m[r][c] !== null) continue;
    for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) m[r + y][c + z] = Math.abs(y) === 2 || Math.abs(z) === 2 || y === 0 && z === 0;
  }
  for (let i = 8; i < size - 8; i++) {
    if (m[i][6] === null) m[i][6] = i % 2 === 0;
    if (m[6][i] === null) m[6][i] = i % 2 === 0;
  }
  const format = 0x77c4;
  for (let i = 0; i < 15; i++) {
    const b = Boolean(format >> i & 1);
    if (i < 6) m[i][8] = b;else if (i < 8) m[i + 1][8] = b;else m[size - 15 + i][8] = b;
    if (i < 8) m[8][size - i - 1] = b;else if (i < 9) m[8][15 - i] = b;else m[8][15 - i - 1] = b;
  }
  m[size - 8][8] = true;
  let row = size - 1,
    inc = -1,
    bit = 7,
    index = 0;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    while (true) {
      for (let j = 0; j < 2; j++) if (m[row][col - j] === null) {
        let dark = index < code.length ? Boolean(code[index] >>> bit & 1) : false;
        if ((row + col - j) % 2 === 0) dark = !dark;
        m[row][col - j] = dark;
        if (--bit < 0) {
          index++;
          bit = 7;
        }
      }
      row += inc;
      if (row < 0 || row >= size) {
        row -= inc;
        inc = -inc;
        break;
      }
    }
  }
  return m;
}
export function qrSvg(value) {
  const m = qrMatrix(value);
  const cells = [];
  m.forEach((row, y) => row.forEach((b, x) => {
    if (b) cells.push(`M${x + 4},${y + 4}h1v1h-1z`);
  }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 49 49" shape-rendering="crispEdges" role="img" aria-label="Certificate verification QR code"><rect width="49" height="49" fill="white"/><path d="${cells.join('')}" fill="black"/></svg>`;
}
