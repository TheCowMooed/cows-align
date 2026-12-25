// Stage 6: is every can on ground and free, is the goal reachable to touch, and what is inside something else?
const { g, own } = require('./run6.cjs');
g.worldTime = 0; g.movePlatforms(0);
for (const c of g.cosmos.cans) { const p = c.position ?? c.mesh?.position ?? c; if (![p.x, p.y, p.z].every(Number.isFinite)) { console.log('no place', Object.keys(c)); continue; }
  const on = own.filter(q => Math.abs(p.x - q.base.x) < q.w / 2 && Math.abs(p.z - q.base.z) < q.d / 2), under = on.filter(q => p.y - q.base.y > -0.1 && p.y - q.base.y < 1.4), inside = on.filter(q => p.y < q.base.y - 0.1 && p.y > q.base.y - q.h);
  if (!under.length || inside.length) console.log('can', p.x.toFixed(1), (p.y - 420).toFixed(1), p.z.toFixed(1), 'under', under.length, 'inside', inside.length); }
console.log(g.cosmos.cans.length, 'cans looked at');
const still = own.filter(p => !p.move && !p.pace && !p.lava && !p.goo); let n = 0;
for (let i = 0; i < still.length; i++) for (let j = 0; j < i; j++) { const p = still[i], q = still[j], o = (a, s) => Math.min(p.base[a] + p[s] / 2, q.base[a] + q[s] / 2) - Math.max(p.base[a] - p[s] / 2, q.base[a] - q[s] / 2), y = Math.min(p.y, q.y) - Math.max(p.y - p.h, q.y - q.h); if (p.hidden && q.hidden || Math.hypot(p.base.x - q.base.x, p.base.z - q.base.z) < 0.05 || o('x', 'w') < 0.3 || o('z', 'd') < 0.3 || y < 0.3) continue; if (n++ < 12) console.log('inside each other', [p, q].map(r => `${r.x.toFixed(0)},${(r.y - 420).toFixed(1)},${r.z.toFixed(0)} ${r.w.toFixed(1)}x${r.h.toFixed(1)}x${r.d.toFixed(1)}`).join('  and  ')); }
