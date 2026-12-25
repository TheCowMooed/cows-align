import { world } from './paper.mjs';
const { platforms, stages, vents, teleporters, jets } = world;
const g = 30, fly = (v, up) => { const q = v * v - 2 * g * up; return q < 0 ? 0 : (v + Math.sqrt(q)) / g; };
const gapOf = (a, b) => Math.hypot(Math.max(0, Math.abs(a.x - b.x) - (a.w + b.w) / 2), Math.max(0, Math.abs(a.z - b.z) - (a.d + b.d) / 2));
const amp = (p, axis) => p.move && (p.move.axis === axis || p.move.wheel && axis === 'y') ? Math.abs(p.move.amp) : 0;
// How easily b is reached from a: 1 plain jump, 2 long jump, 3 long jump into a dive, 4 vent. Movers are met at their best moment.
function hop(a, b) {
  if (b.lava && !walk(b) || b.hidden) return 0;
  const near = { ...b, w: b.w + 2 * (amp(a, 'x') + amp(b, 'x')), d: b.d + 2 * (amp(a, 'z') + amp(b, 'z')) };
  const gap = gapOf(a, near), up = b.y - a.y - amp(a, 'y') - amp(b, 'y');
  if (up <= 2.52 && gap <= 8 * fly(12, Math.min(up, 2.4)) + 0.7) return 1;
  if (up <= 2.52 && gap <= 14 * fly(12, Math.min(up, 2.4)) + 0.7) return 2;
  if (up <= 2.52 && gap <= 15 * fly(12, Math.min(up, 2.4)) + 3) return 3;
  const vent = vents.find(v => Math.abs(v.y - a.y) < 0.1 && Math.abs(v.x - a.x) < a.w / 2 && Math.abs(v.z - a.z) < a.d / 2);
  if (vent && up <= 5.9) {
    const from = { x: vent.x, z: vent.z, w: 0, d: 0 };
    if (gapOf(from, near) <= 8 * fly(19, up)) return 4;
    if (gapOf(from, near) <= 15 * fly(19, up)) return 5;
  }
  return 0;
}
const walk = p => Math.abs(p.y - 38.4) < 0.01 && p.lava;
const under = (x, y, z) => platforms.filter(p => !p.hidden && !p.lava && Math.abs(p.y - y) < 0.35 && Math.abs(p.x - x) <= p.w / 2 && Math.abs(p.z - z) <= p.d / 2)[0];
const marks = stages.map(s => s.start ? platforms.indexOf(under(s.start.x, s.start.y - 0.3, s.start.z)) : -1);
stages.forEach((s, k) => {
  const first = marks[k], last = marks[k + 1] > 0 ? marks[k + 1] : platforms.length, own = platforms.slice(first, last).filter(p => (!p.lava || walk(p)) && !p.hidden);
  // Easiest route: least total difficulty
  const cost = new Map([[own[0], 0]]), from = new Map(), todo = new Set(own);
  while (todo.size) {
    const a = [...todo].reduce((m, p) => (cost.get(p) ?? 1e9) < (cost.get(m) ?? 1e9) ? p : m);
    todo.delete(a);
    if (!cost.has(a)) break;
    for (const b of todo) { const h = hop(a, b); if (!h) continue; const c = cost.get(a) + [0, 1, 3, 9, 1.5, 4][h]; if (c < (cost.get(b) ?? 1e9)) { cost.set(b, c); from.set(b, [a, h]); } }
  }
  const goal = under(s.goal.x, s.goal.y, s.goal.z), path = [];
  for (let p = goal; p && from.has(p); p = from.get(p)[0]) path.unshift([from.get(p)[1], p]);
  let length = 0, prev = own[0];
  for (const [, p] of path) { length += Math.hypot(p.x - prev.x, p.z - prev.z) + Math.max(0, p.y - prev.y) * 1.5; prev = p; }
  console.log(`\nStage ${s.number}: ${path.length} hops, kinds ${[1, 2, 3, 4, 5].map(h => path.filter(q => q[0] === h).length)} (plain, long, long+dive, vent, vent+dive), walk+climb ${length.toFixed(0)}`);
  console.log('  harder hops:', path.filter(q => q[0] > 1).map(([h, p]) => `${h}→(${p.x.toFixed(0)},${p.y.toFixed(1)},${p.z.toFixed(0)})`).join(' ') || 'none');
  const lost = own.filter(p => !cost.has(p) && p.w * p.d > 3 && !p.fade);
  console.log('  never reached:', lost.map(p => `(${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)} ${p.w}x${p.d})`).join(' ') || 'none');
  for (const c of s.cans) { const p = under(c.x, c.y, c.z); if (!p || !cost.has(p)) console.log('  can without ground or unreachable', c.x, c.y, c.z, !!p); }
});
