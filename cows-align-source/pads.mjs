import { world } from './paper.mjs';
const { platforms, teleporters, jets, stages, cannons, cubes, pails, creams } = world;
const on = (x, y, z, m = 0.4) => platforms.find(p => !p.hidden && Math.abs(p.y - y) < m && Math.abs(p.x - x) <= p.w / 2 && Math.abs(p.z - z) <= p.d / 2);
for (const t of teleporters) console.log('pad to', t.to ? t.to.number : 'square', [t.x, t.y, t.z].map(v => v.toFixed(1)).join(','), on(t.x, t.y, t.z) ? 'ground' : 'NO GROUND', 'nearest jet', Math.min(...jets.map(j => Math.hypot(j.x - t.x, j.y - t.y, j.z - t.z))).toFixed(1), 'nearest goal', Math.min(...stages.map(s => Math.hypot(s.goal.x - t.x, s.goal.y - t.y, s.goal.z - t.z))).toFixed(1));
for (const c of cannons) if (!on(c.x, c.y, c.z)) console.log('cannon in the air', c.x, c.y, c.z);
for (const c of cubes) {
  const p = on(c.x, c.y, c.z, 0.1), covered = platforms.find(q => q !== p && !q.hidden && Math.abs(q.x - c.x) < q.w / 2 && Math.abs(q.z - c.z) < q.d / 2 && q.y > c.y + 0.4 && q.y - q.h < c.y + 0.9);
  if (!p || covered) console.log('cube', c.x.toFixed(1), c.y, c.z.toFixed(1), p ? 'inside something' : 'no ground');
}
console.log(cubes.length, 'cubes');
