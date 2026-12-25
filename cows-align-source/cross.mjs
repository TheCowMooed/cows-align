import { world } from './paper.mjs';
const { platforms, stages, jets, vents, teleporters } = world;
const amp = (p, k) => p.move && (p.move.axis === k || p.move.wheel && k === 'y') ? Math.abs(p.move.amp) : 0;
const say = p => `#${p.order}(${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)} ${p.w}x${p.d}x${p.h.toFixed(1)}${p.move ? ' moves' : ''}${p.hidden ? ' hidden' : ''}${p.lava ? ' lava' : ''})`;
const meet = (a, b, m = 0) => ['x', 'z'].every(k => Math.abs(a[k] - b[k]) < (a[k === 'x' ? 'w' : 'd'] + b[k === 'x' ? 'w' : 'd']) / 2 + amp(a, k) + amp(b, k) - 0.02 + m) &&
  a.y + amp(a, 'y') > b.y - b.h - amp(b, 'y') + 0.02 && b.y + amp(b, 'y') > a.y - a.h - amp(a, 'y') + 0.02;
const start = stages.map(s => Math.min(...platforms.filter(p => Math.abs(p.x - s.start.x) < p.w / 2 && Math.abs(p.z - s.start.z) < p.d / 2 && Math.abs(p.y) < .01 && p.order > 0 || p.order === 0 && s.number === 1).map(p => p.order)));
console.log('stage starts at', start);
const from = start[1];
console.log('things that cross and are more than plain ground with something on it:');
for (const a of platforms) for (const b of platforms) {
  if (b.order <= a.order || a.order < from && b.order < from || !meet(a, b)) continue;
  if (a.lava || b.lava) { const [l, o] = a.lava ? [a, b] : [b, a]; if (o.lava || o.h < 3.4 && !o.move || o.move && o.y - o.h < l.y - 0.4) console.log('  lava', say(a), say(b)); continue; }
  const [lowOne, highOne] = a.y < b.y ? [a, b] : [b, a];
  const sits = Math.abs(highOne.y - highOne.h - lowOne.y) < 0.6 || highOne.y - highOne.h < -9.5 && lowOne.y - lowOne.h < -9.5 && highOne.w * highOne.d < 260;
  const column = highOne.fade && highOne.h > 20;
  if (sits && !(a.move || b.move) || a.hidden && b.hidden) continue;
  if (column) continue;
  console.log('  ', say(a), say(b));
}
console.log('jets or vents with something over them, or not on ground:');
for (const j of [...jets, ...vents]) {
  const on = platforms.find(p => !p.lava && Math.abs(p.y - j.y) < 0.02 && Math.abs(p.x - j.x) < p.w / 2 && Math.abs(p.z - j.z) < p.d / 2);
  const lava = platforms.find(p => p.lava && Math.abs(p.y - j.y) < 0.02 && Math.abs(p.x - j.x) < p.w / 2 && Math.abs(p.z - j.z) < p.d / 2);
  const over = platforms.find(p => p !== on && p.y > j.y + 0.05 && p.y - p.h < j.y + 3.4 && Math.abs(p.x - j.x) < p.w / 2 + 0.7 && Math.abs(p.z - j.z) < p.d / 2 + 0.7);
  if (!on && !lava || over) console.log('  ', j.power === undefined ? 'vent' : 'jet', j.x.toFixed(1), j.y.toFixed(1), j.z.toFixed(1), on ? '' : 'no ground', over ? say(over) : '');
}
console.log('spawn points inside or right next to something, or near fire:');
for (const p of platforms) if (p.spawn) {
  const s = p.spawn, hit = platforms.filter(q => q !== p && q.y > s.y && q.y - q.h < s.y + 2 && Math.abs(q.x - s.x) < q.w / 2 + 1.3 && Math.abs(q.z - s.z) < q.d / 2 + 1.3);
  const hot = [...jets, ...vents].filter(j => Math.abs(j.y - s.y) < 1 && Math.hypot(j.x - s.x, j.z - s.z) < 2);
  if (hit.length || hot.length) console.log('  ', say(p), hit.map(say).join(' '), hot.length ? 'jet/vent near' : '');
}
const far = Math.max(...platforms.map(p => Math.hypot(Math.abs(p.x) + p.w / 2, Math.abs(p.z - 8) + p.d / 2)));
console.log('furthest corner from the middle:', far.toFixed(0), ' highest:', Math.max(...platforms.map(p => p.y)).toFixed(1));
stages.forEach(s => console.log(s.number, s.cans.length, 'cans'));
