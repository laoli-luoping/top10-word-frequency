// Top-10 word frequency: count lowercase a-z words in ASCII text and
// print the ten most frequent as "<word> <count>", count descending,
// ties in ascending byte order.
//
// One byte scan over the raw buffer finds word runs; a Map keyed by
// the full word string counts them (immune to "constructor" keys and
// to hash collisions). Only words at or above the 10th-place count
// are sorted, so the sort stays small even with 88k distinct words.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

function solve(buf) {
  const counts = new Map();
  const text = buf.toString("latin1");
  const n = buf.length;
  let start = -1;
  for (let i = 0; i <= n; i++) {
    const c = i < n ? buf[i] : 32;
    if (c >= 97 && c <= 122) {
      if (start < 0) start = i;
    } else if (start >= 0) {
      const w = text.slice(start, i);
      counts.set(w, (counts.get(w) ?? 0) + 1);
      start = -1;
    }
  }
  if (counts.size === 0) return "";
  let threshold = 0;
  if (counts.size > 10) {
    const cs = [...counts.values()].sort((a, b) => b - a);
    threshold = cs[9];
  }
  const top = [];
  for (const e of counts) if (e[1] >= threshold) top.push(e); // ties at 10th all stay in
  top.sort((a, b) => (b[1] - a[1]) || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  let out = "";
  const lim = Math.min(10, top.length);
  for (let i = 0; i < lim; i++) out += top[i][0] + " " + top[i][1] + "\n";
  return out;
}

const args = process.argv.slice(2);
if (args.length >= 2) {
  writeFileSync(args[1], solve(readFileSync(args[0])));
} else {
  const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  if (existsSync(inDir)) {
    mkdirSync(outDir, { recursive: true });
    for (const name of readdirSync(inDir).sort()) {
      if (name.endsWith(".in")) {
        writeFileSync(join(outDir, name.slice(0, -3) + ".out"), solve(readFileSync(join(inDir, name))));
      }
    }
  } else {
    process.stdout.write(solve(readFileSync(0)));
  }
}
