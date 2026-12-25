// Cannon shots and bounces against everything solid, by formula
import { world } from './paper.mjs';
const { platforms, cannons, creams, pails, presses, works, teleporters } = world;
const label = p => p.belt ? 'belt' : p.press ? 'press' : p.flip !== undefined ? 'flip' : p.cream !== undefined ? 'cream' : p.hidden ? 'hidden' : 'solid';
const say = p => `${label(p)}#${p.order}(${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)} ${p.w.toFixed(1)}x${p.d.toFixed(1)}x${p.h.toFixed(1)})`;
for (const c of cannons) for (const s of c.shots) {
  let y = c.y + 0.9, v = c.up, hit = null, top = y;
  for (let t = 0; t < s.time + 0.1 && !hit; t += 1 / 60) {
    v = Math.max(v - 0.5, -25); y += v / 60; top = Math.max(top, y);
    const x = c.x + Math.sin(s.yaw) * s.speed * t, z = c.z + Math.cos(s.yaw) * s.speed * t;
    hit = platforms.find(p => Math.abs(x - p.x) < p.w / 2 + 0.55 && Math.abs(z - p.z) < p.d / 2 + 0.55 && y < p.y && y + 1.8 > p.y - p.h);
    if (hit) console.log(`cannon ${c.x.toFixed(0)},${c.y.toFixed(1)},${c.z.toFixed(0)} speed ${s.speed.toFixed(1)} time ${s.time.toFixed(2)} top +${(top - c.y).toFixed(1)}: lands at t=${t.toFixed(2)} on ${say(hit)} ${(x - hit.x).toFixed(1)},${(z - hit.z).toFixed(1)} from its middle, feet ${(y - hit.y).toFixed(2)}`);
  }
  if (!hit) console.log('MISSES', c.x, c.y, c.z);
}
console.log('something above a cream pad within a high bounce:');
for (const p of creams) for (const q of platforms) if (q !== p && Math.abs(q.x - p.x) < (q.w + p.w) / 2 + 0.5 && Math.abs(q.z - p.z) < (q.d + p.d) / 2 + 0.5 && q.y - q.h > p.y - 0.5 && q.y - q.h < p.y + 9.2) console.log('  ', say(p), 'below', say(q));
console.log('pails: solid things in their swing');
for (const a of pails) for (const p of platforms) for (let k = -10; k <= 10; k++) {
  const an = k / 10 * a.swing, side = Math.sin(an) * a.long, x = a.x + Math.cos(a.yaw) * side, y = a.y - Math.cos(an) * a.long, z = a.z - Math.sin(a.yaw) * side;
  if (Math.abs(x - p.x) < p.w / 2 + 0.9 && Math.abs(z - p.z) < p.d / 2 + 0.9 && y - 0.85 < p.y - 0.05 && y + 0.85 > p.y - p.h && !(k === 0 && p.belt)) { console.log('  pail', a.x.toFixed(0), a.y.toFixed(1), a.z.toFixed(0), 'k', k, say(p)); break; }
}
console.log('presses: something solid in the way of one');
for (const p of presses) for (const q of platforms) if (q !== p && Math.abs(q.x - p.x) < (q.w + p.w) / 2 - 0.02 && Math.abs(q.z - p.z) < (q.d + p.d) / 2 - 0.02 && q.y > p.press.floor + 0.05 && q.y - q.h < p.press.floor + 7.5) console.log('  ', say(p), say(q));
console.log('lowest clearance between legs: headroom under anything above a walkable spot (< 5)');
const own = platforms.filter(p => p.order >= platforms.find(q => Math.abs(q.x - works.start.x) < 1 && Math.abs(q.z - 121) < 1).order);
for (const a of own) for (const b of own) if (a !== b && !a.hidden && !b.press && !a.press && Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.z - b.z) < (a.d + b.d) / 2 && b.y - b.h >= a.y - 0.01 && b.y - b.h < a.y + 5 && b.y - b.h > a.y + 0.65) console.log('  ', say(a), 'under', say(b));
