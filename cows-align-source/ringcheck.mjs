// Can a cow get from the near edge to the far edge of each ring? Works it out from the layout numbers.
import { world } from './paper.mjs';
const { jets, platforms } = world, tall = jets.filter(j => j.high > 4), groups = [];
for (const j of tall) { const g = groups.find(g => Math.hypot(g[0].x - j.x, g[0].z - j.z) < 8 && g.length < 16 && g[0].y === j.y); if (g) g.push(j); else groups.push([j]); }
const power = (j, T) => { const t = (T / j.every + j.late) % 1, a = 1 - j.burn; return t < a ? 0 : Math.min(1, (t - a) * 14, (1 - t) * 14); };
for (const g of groups) {
  const cx = g.reduce((s, j) => s + j.x, 0) / g.length, cz = g.reduce((s, j) => s + j.z, 0) / g.length, yaw = g[0].yaw;
  const c = Math.cos(yaw), s = Math.sin(yaw), P = g[0].every, half = 4.5, G = 0.25, N = Math.round(half / G), W = 2 * N + 1;
  const J = g.map(j => ({ ...j, u: (j.x - cx) * c - (j.z - cz) * s, v: -((j.x - cx) * s + (j.z - cz) * c) }));
  const run = (speed, room, t0) => {   // seconds to cross when stepping in at t0, or Infinity
    const k = 3, dt = k * G / speed, R = Math.floor(k + 1e-6), off = [];
    for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) if (Math.hypot(a, b) <= k + 1e-6) off.push([a, b]);
    let now = new Uint8Array(W * W);
    const bad = T => { const hot = J.filter(j => power(j, T) > 0.5); return (u, v) => Math.max(Math.abs(u), Math.abs(v)) < 1.1 || hot.some(j => Math.hypot(u - j.u, v - j.v) < 1.1 + room); };
    let b0 = bad(t0); for (let a = 0; a < W; a++) if (!b0((a - N) * G, -half)) now[a] = 1;
    for (let T = dt; T < 5; T += dt) {
      const b = bad(t0 + T), next = new Uint8Array(W * W); let any = false;
      for (let v = 0; v < W; v++) for (let u = 0; u < W; u++) if (now[v * W + u]) for (const [du, dv] of off) {
        const x = u + du, y = v + dv; if (x < 0 || y < 0 || x >= W || y >= W || next[y * W + x]) continue;
        if (!b((x - N) * G, (y - N) * G)) { next[y * W + x] = 1; any = true; if (y === W - 1) return T; }
      }
      if (!any) return Infinity; now = next;
    }
    return Infinity;
  };
  const say = (name, speed, room) => { const r = Array.from({ length: 24 }, (_, i) => run(speed, room, i / 24 * P + 50)), good = r.filter(isFinite); return `${name}: ${Math.round(good.length / 24 * 100)}% of start times, ${Math.min(...good).toFixed(1)}-${Math.max(...good).toFixed(1)}s`; };
  console.log(`ring at ${cx.toFixed(1)},${g[0].y},${cz.toFixed(1)}: ${g.length} jets, turn ${P.toFixed(1)}s, up ${(P * g[0].burn).toFixed(2)}s, warning ${(P * 0.18).toFixed(2)}s | ${say('running', 8, 0)} | ${say('running, sloppy', 6.75, 0.25)} | ${say('rolling', 12, 0)}`);
}
console.log('jets in all:', jets.length, 'tall:', tall.length);
