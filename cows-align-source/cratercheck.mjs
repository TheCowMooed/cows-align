import { world } from './paper.mjs';
const C = [124, 150.5], RIM = 50.1, jets = world.jets.filter(j => j.high === 9);
const power = (j, T) => { const t = (T / j.every + j.late) % 1, a = 1 - j.burn; return t < a ? 0 : Math.min(1, (t - a) * 14, (1 - t) * 14); };
const hits = (x, y, z, T) => jets.find(j => power(j, T) > 0.5 && Math.hypot(x - j.x, z - j.z) < 1.1 && y < j.y + j.high * 0.85 * power(j, T) && y + 1.4 > j.y);
console.log('jets', jets.length, 'on lava at', jets[0].y, 'top', jets[0].y + 9, 'burns up to', (jets[0].y + 7.65).toFixed(2), '= above rim', (jets[0].y + 7.65 - RIM).toFixed(2));
const near = jets.map(j => Math.min(...jets.filter(k => k !== j).map(k => Math.hypot(j.x - k.x, j.z - k.z))));
console.log('space between', Math.min(...near).toFixed(2), Math.max(...near).toFixed(2), '(closed if under 2.2)');
console.log('closest jet to rim edge', Math.min(...jets.map(j => 7 - Math.max(Math.abs(j.x - C[0]), Math.abs(j.z - C[1])))).toFixed(2), 'to island edge', Math.min(...jets.map(j => Math.max(Math.abs(j.x - C[0]), Math.abs(j.z - C[1])) - 2.5)).toFixed(2), '(burns within 1.1)');
// Plain jump at a run from the middle of each side, at any moment, and what a burn does
for (const [name, dx, dz] of [['front', 0, 1], ['back', 0, -1], ['left', -1, 0], ['right', 1, 0]]) {
  let ok = 0, burnt = 0, rim = 0, lava = 0, island = 0;
  for (let i = 0; i < 200; i++) { let T = 50 + i / 200 * 2.6, r = 6.8, y = RIM, v = 12, hit = null;
    const dt = 1 / 120; let vr = -8, x = 0, z = 0, vx = 0, vz = 0;
    for (;;) { T += dt; v = Math.max(-25, v - 30 * dt); y += v * dt;
      if (!hit) { r += vr * dt; x = C[0] + dx * r; z = C[1] + dz * r; if (r < 2.5 + 0.5 && y <= RIM) { ok++; break; }
        const j = hits(x, y, z, T); if (j) { hit = j; burnt++; v = 8; vx = Math.sin(j.yaw) * 10; vz = Math.cos(j.yaw) * 10; } }
      else { x += vx * dt; z += vz * dt; const m = Math.max(Math.abs(x - C[0]), Math.abs(z - C[1])); if (y <= RIM && y > RIM - 0.6 && v < 0) { if (m > 6.5) { rim++; break; } if (m < 3) { island++; break; } } }
      if (y < 48.4) { lava++; break; } } }
  console.log(`${name}: jump lands on the island ${ok / 2}% of the time, burnt ${burnt / 2}% (of those, back on the rim ${rim}, lava ${lava}, thrown onto the island ${island})`);
}
