import { world } from './paper.mjs';
import fs from 'fs';
const { platforms } = world;
const at = (p, t) => { const { axis, speed, amp, late = 0 } = p.move, turn = t * speed + late, q = { ...p }; q[axis] = p.base[axis] + Math.sin(turn) * amp; q.y = p.base.y + Math.cos(turn) * Math.abs(amp); return q; };
const g = 30, fly = up => { const q = 144 - 60 * up; return q < 0 ? 0 : (12 + Math.sqrt(q)) / 30; };
const gap = (a, b) => Math.hypot(Math.max(0, Math.abs(a.x - b.x) - (a.w + b.w) / 2), Math.max(0, Math.abs(a.z - b.z) - (a.d + b.d) / 2));
const ok = (a, b) => b.y - a.y <= 2.3 && a.y - b.y < 9 && gap(a, b) <= 8 * fly(Math.max(b.y - a.y, -9)) + 0.4;
const wheels = [];
for (const p of platforms) if (p.move?.wheel) { const w = wheels.find(w => w[0].base.x === p.base.x && w[0].base.z === p.base.z); if (w) w.push(p); else wheels.push([p]); }
const T = 2 * Math.PI, solidBefore = w => platforms.slice(0, w[0].order).filter(p => !p.move && !p.hidden && !p.fade && p.w > 5).at(-1), after = w => platforms.slice(w.at(-1).order + 1).find(p => !p.move && !p.hidden && !p.fade && p.w > 5);
wheels.forEach((w, n) => {
  const period = T / w[0].move.speed, share = f => { let c = 0; for (let k = 0; k < 400; k++) if (f(k / 400 * period)) c++; return (c / 4).toFixed(0) + '% of the time'; };
  const from = solidBefore(w), to = after(w), near = (q) => Math.hypot(q.x - from.x, q.z - from.z);
  // direction: while on the near side it should go up
  let up = 0, down = 0;
  for (let k = 0; k < 400; k++) { const t = k / 400 * period, a = at(w[0], t), b = at(w[0], t + 0.01); if (near(a) < near(w[0].base) - 3) b.y > a.y ? up++ : down++; }
  console.log(`wheel ${n + 1}: period ${period.toFixed(1)}s, near side goes ${up > down ? 'up' : 'DOWN'}; before (${from.x},${from.y},${from.z}) after (${to.x},${to.y.toFixed(1)},${to.z})`);
  console.log('   ground → wheel possible', share(t => w.some(p => ok(from, at(p, t)))), '| wheel → next ground', share(t => w.some(p => ok(at(p, t), to))));
  if (wheels[n + 1] && Math.hypot(wheels[n + 1][0].base.x - w[0].base.x, wheels[n + 1][0].base.z - w[0].base.z) < 30) console.log('   wheel → next wheel', share(t => w.some(p => wheels[n + 1].some(q => ok(at(p, t), at(q, t))))));
  // do seats of neighbouring wheels or the ground ever touch
  let hit = 0; for (let k = 0; k < 800; k++) { const t = k / 400 * period; for (const p of w) { const a = at(p, t); for (const q of [from, to, ...(wheels[n + 1] ?? []).map(q => at(q, t))]) if (gap(a, q) === 0 && a.y > q.y - q.h && q.y > a.y - a.h) hit++; } }
  console.log('   seats bump into something:', hit);
});
// lane.where is the reverse of lane.spot
const src = fs.readFileSync('long.html', 'utf8');
const spot = src.match(/const spot = \(x, depth\) => (.*);/)[1], where = src.match(/const where = \(wx, wz\) => (.*?);/)[1];
let worst = 0;
for (const [c, s] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const [ox, oz] = [13, -7], S = new Function('ox', 'oz', 'c', 's', 'x', 'depth', 'return ' + spot), W = new Function('ox', 'oz', 'c', 's', 'wx', 'wz', 'return ' + where); const [a, b] = W(ox, oz, c, s, ...S(ox, oz, c, s, 3, 20)); worst = Math.max(worst, Math.abs(a - 3), Math.abs(b - 20)); }
console.log('where(spot()) error:', worst);
// Rising lava: how much time each ledge gives
const f = world.floods[0], r = f.flood.rungs;
console.log('lava from', f.y.toFixed(1), 'to', f.flood.high.toFixed(1), 'ledges', r.map(p => p.y.toFixed(1)).join(' '), 'box bottom at the top:', (f.flood.high - f.h).toFixed(1));
console.log('lava reaches ledge after s:', r.map(p => ((p.y - f.y) / 1.5).toFixed(1)).join(' '));
