// Route through Stage 4 on paper, machines included. No game is run: edge to edge distances against jump arcs.
import { world } from './paper.mjs';
const { platforms, stages, cannons, creams, works, cubes } = world;
const g = 30, G = Math.sqrt;
const fly = (v, up) => { const q = v * v - 2 * g * up; return q < 0 ? 0 : (v + G(q)) / g; };   // seconds until back at height `up`
const gapOf = (a, b) => Math.hypot(Math.max(0, Math.abs(a.x - b.x) - (a.w + b.w) / 2), Math.max(0, Math.abs(a.z - b.z) - (a.d + b.d) / 2));
const lowTop = p => p.press ? p.press.floor + 2 : p.y;
const inside = (p, x, z, m = 0) => Math.abs(p.x - x) <= p.w / 2 + m && Math.abs(p.z - z) <= p.d / 2 + m;
const under = (x, y, z) => platforms.filter(p => !p.hidden && Math.abs(p.y - y) < 0.35 && inside(p, x, z))[0];
function hop(a, b) {
  const up = lowTop(b) - a.y, gap = gapOf(a, b);
  if (a.cream !== undefined) {
    const mid = { x: a.x, z: a.z, w: 0.5, d: 0.5 }, far = gapOf(mid, b);
    for (const [kind, v, speed] of [['bounce', 14, 8], ['high', 21, 8], ['high+dive', 21, 13]]) if (up <= v * v / 60 - 0.3 && far <= speed * fly(v, up) * 0.93 + 0.5) return [kind, far, v * v / 60 - up];
    return null;
  }
  if (up <= 2.52 && gap <= 8 * fly(12, Math.min(up, 2.4)) + 0.5) return ['jump', gap, 2.4 - up];
  if (up <= 2.52 && gap <= 14 * fly(12, Math.min(up, 2.4)) + 0.5) return ['long', gap, 2.4 - up];
  if (up <= 2.52 && gap <= 15 * fly(12, Math.min(up, 2.4)) + 3) return ['long+dive', gap, 2.4 - up];
  const c = cannons.find(c => inside(a, c.x, c.z) && Math.abs(c.y - a.y) < 0.1);
  if (c) for (const t of c.shots) { const x = c.x + Math.sin(t.yaw) * t.speed * t.time, z = c.z + Math.cos(t.yaw) * t.speed * t.time; if (inside(b, x, z)) return ['cannon', 0, 0]; }
  return null;
}
const first = platforms.indexOf(under(works.start.x, 0, works.start.z)), end = platforms.findIndex((p, i) => i > first && p.w === 88);
const own = platforms.slice(first, end).filter(p => !p.hidden);
const COST = { jump: 1, bounce: 1, high: 1.5, long: 3, cannon: 1, 'high+dive': 5, 'long+dive': 9 };
const cost = new Map([[own[0], 0]]), from = new Map(), todo = new Set(own);
while (todo.size) {
  const a = [...todo].reduce((m, p) => (cost.get(p) ?? 1e9) < (cost.get(m) ?? 1e9) ? p : m);
  todo.delete(a); if (!cost.has(a)) break;
  for (const b of todo) { const h = hop(a, b); if (!h) continue; const c = cost.get(a) + COST[h[0]]; if (c < (cost.get(b) ?? 1e9)) { cost.set(b, c); from.set(b, [a, h]); } }
}
const name = p => p.belt ? 'belt' : p.press ? 'PRESS' : p.flip !== undefined ? ['pink', 'blue'][p.flip] : p.cream !== undefined ? 'cream' : p.flag ? 'check' : 'solid';
const goal = under(works.goal.x, works.goal.y, works.goal.z), path = [];
for (let p = goal; p && from.has(p); p = from.get(p)[0]) path.unshift([from.get(p)[1], p]);
console.log(own.length, 'platforms,', path.length, 'hops');
let len = 0, prev = own[0];
for (const [h, p] of path) { const d = Math.hypot(p.x - prev.x, p.z - prev.z); len += d; console.log(`${name(prev).padEnd(5)}→ ${name(p).padEnd(5)} ${h[0].padEnd(9)} gap ${h[1].toFixed(1).padStart(4)}  up ${(lowTop(p) - prev.y).toFixed(1).padStart(5)}  spare height ${h[2].toFixed(1)}   at ${p.x.toFixed(0)},${lowTop(p).toFixed(1)},${p.z.toFixed(0)}`); prev = p; }
console.log('length', len.toFixed(0));
console.log('never reached:', own.filter(p => !cost.has(p)).map(p => `${name(p)}(${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)} ${p.w}x${p.d}x${p.h.toFixed(1)})`).join(' ') || 'none');
for (const c of works.cans) { const p = platforms.filter(p => !p.hidden && Math.abs(lowTop(p) - c.y) < 0.5 && inside(p, c.x, c.z))[0]; if (!p || !cost.has(p)) console.log('can loose or unreachable', c.x, c.y.toFixed(1), c.z, p ? name(p) : 'nothing'); }
