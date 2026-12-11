// Self-check for the slot search: runs the exact code from index.html against hand-made prices.
// Usage: node selfcheck.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const core = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const { cheapestSlot, slotCost, windowRange } = new Function(core + 'return { cheapestSlot, slotCost, windowRange };')();

const p = [5, 4, 3, 9, 1, 1, 8, 2];
assert.equal(cheapestSlot(p, 2, 0, 8), 4);           // 1+1 is the cheapest pair
assert.equal(cheapestSlot(p, 2, 0, 4), 1);           // window cuts it off: 4+3 wins
assert.equal(cheapestSlot(p, 3, 3, 8), 4);           // 9+1+1=11, 1+1+8=10, 1+8+2=11
assert.equal(cheapestSlot(p, 3, 5, 8), 5);           // only one start fits: 1+8+2
assert.equal(cheapestSlot(p, 8, 0, 8), 0);           // job fills the whole window
assert.equal(cheapestSlot(p, 3, 6, 8), -1);          // does not fit
assert.equal(cheapestSlot([1, 1, 1, 1], 2, 0, 4), 0);   // ties: earliest start
assert.equal(cheapestSlot([10, -5, -5, 10], 2, 0, 4), 1); // negative prices count as income
assert.equal(slotCost([100, 100, 100, 100], 0, 4, 2), 200); // 1 h x 2 MW x 100 EUR/MWh

const mins = Array.from({ length: 96 }, (_, i) => i * 15);
assert.deepEqual(windowRange(mins, 360, 1320), [24, 88]); // 06:00 to 22:00
assert.deepEqual(windowRange(mins, 0, 1440), [0, 96]);    // whole day
assert.deepEqual(windowRange(mins, 600, 600), [40, 40]);  // empty window

// Brute force against every start on random data, including random windows.
for (let k = 0; k < 2000; k++) {
  const q = Array.from({ length: 96 }, () => Math.round((Math.random() * 300 - 50) * 100) / 100);
  const n = 1 + Math.floor(Math.random() * 20), lo = Math.floor(Math.random() * 96), hi = lo + Math.floor(Math.random() * (97 - lo));
  const s = cheapestSlot(q, n, lo, hi);
  if (hi - lo < n) { assert.equal(s, -1); continue; }
  for (let t = lo; t + n <= hi; t++) assert.ok(slotCost(q, s, n, 1) <= slotCost(q, t, n, 1) + 1e-9);
  assert.ok(s >= lo && s + n <= hi);
}
console.log('self-check passed: 12 hand cases + 2000 random windows');
