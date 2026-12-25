import { world } from './paper.mjs';
const { platforms, stages } = world;
for (const { number, goal, start } of stages) {
  const dx = start.x - goal.x, dz = start.z - goal.z, far = Math.hypot(dx, dz);
  const from = [goal.x + dx / far * 40, goal.y + 15, goal.z + dz / far * 40], to = [goal.x, goal.y + 1, goal.z];
  const inside = [], cross = new Set();
  for (const p of platforms) for (let t = 0; t < 0.97; t += 0.004) {
    const [x, y, z] = from.map((v, i) => v + (to[i] - v) * t);
    if (Math.abs(x - p.x) < p.w / 2 + 0.6 && Math.abs(z - p.z) < p.d / 2 + 0.6 && y < p.y + 0.3 && y > p.y - p.h - 0.3) { cross.add(`(${p.x.toFixed(0)},${p.y.toFixed(0)},${p.z.toFixed(0)} ${p.w}x${p.d}) at ${t.toFixed(2)}`); break; }
  }
  console.log(`Stage ${number}: camera ${from.map(v => v.toFixed(0))}, in the way: ${[...cross].join(' ') || 'nothing'}`);
}
