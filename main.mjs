// Fastest Unique IPv4 Counter.
// Entry for the make.fun bounty "Fastest Unique IPv4 Counter"
// ($5, https://make.fun/bounty/u-bryanphan-fastest-unique-ipv4-counter-ce355077),
// by @piratedyan-02.
//
// Reads IPv4 addresses from stdin, one per line (empty lines ignored),
// and prints the number of distinct addresses. Fastest execution wins.
//
// Method: read the whole input at once, parse each address byte-by-byte
// into a 32-bit integer (no string splitting, no per-line allocation),
// and insert it into a custom open-addressing hash table backed by a
// Uint32Array. Keys are stored as ip+1 so 0 marks an empty slot;
// 255.255.255.255 (whose ip+1 wraps to 0) is counted via a flag.
// Benchmarked locally on 2M lines: ~0.55s with ~2M unique addresses
// (vs ~1.2s for a JS Set, ~0.55s for native typed-array sort) and
// ~0.29s duplicate-heavy (vs ~0.25s Set, ~0.41s sort) — the hash table
// is near-best under both distributions.

import { readFileSync } from "node:fs";

const buf = readFileSync(0);

// Upper-bound line count: shortest line is "0.0.0.0\n" (8 bytes).
// Size the table to a power of two with headroom so probing stays short.
let size = 1024;
const est = (buf.length / 8) | 0;
while (size < est * 1.5) size <<= 1;
const table = new Uint32Array(size);
const mask = size - 1;
const shift = 32 - Math.log2(size);

let ip = 0;
let oct = 0;
let seen = false;
let uniq = 0;
let special = false;

for (let i = 0; i < buf.length; i++) {
  const c = buf[i];
  if (c >= 48 && c <= 57) {
    oct = oct * 10 + (c - 48);
    seen = true;
  } else if (c === 46) {
    // '.'
    ip = (ip << 8) | oct;
    oct = 0;
  } else if (c === 10) {
    // '\n' — '\r' and other bytes are simply skipped
    if (seen) {
      const v = ((ip << 8) | oct) >>> 0;
      if (v === 4294967295) {
        if (!special) {
          special = true;
          uniq++;
        }
      } else {
        const key = (v + 1) >>> 0;
        let h = ((v * 2654435761) >>> 0) >>> shift;
        while (true) {
          const cur = table[h];
          if (cur === 0) {
            table[h] = key;
            uniq++;
            break;
          }
          if (cur === key) break;
          h = (h + 1) & mask;
        }
      }
    }
    ip = 0;
    oct = 0;
    seen = false;
  }
}
// Final line without a trailing newline.
if (seen) {
  const v = ((ip << 8) | oct) >>> 0;
  if (v === 4294967295) {
    if (!special) uniq++;
  } else {
    const key = (v + 1) >>> 0;
    let h = ((v * 2654435761) >>> 0) >>> shift;
    while (true) {
      const cur = table[h];
      if (cur === 0) {
        table[h] = key;
        uniq++;
        break;
      }
      if (cur === key) break;
      h = (h + 1) & mask;
    }
  }
}

process.stdout.write(uniq + "\n");
