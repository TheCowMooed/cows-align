// The machines of stage 6 on paper, played by the bot with the real code. PART=name
const { g, bot, own, a, b, k, n, back } = require('./run6.cjs'), { pos, vel, cosmos } = g;
const began = Date.now(), late = () => Date.now() - began > 50000;
const put = (l, x, top, d, T) => { g.play(cosmos); g.worldTime = T; g.keys.clear(); g.movePlatforms(0); const [wx, wz] = l.at(x, d); pos.set(wx, l.level + top + 0.03, wz); vel.set(0, 0, 0); g.flatTime = 0; g.safeTime = 0; g.time = 1; g.jumpKind = "normal"; g.rollTime = -1; bot.jumped = null; };
const depth = l => { const [ox, oz] = l.at(0, 0), [dx, dz] = l.at(0, 1); return (pos.x - ox) * (dx - ox) + (pos.z - oz) * (dz - oz); }, side = l => { const [ox, oz] = l.at(0, 0), [dx, dz] = l.at(1, 0); return (pos.x - ox) * (dx - ox) + (pos.z - oz) * (dz - oz); };
const here = l => `x ${side(l).toFixed(1)} y ${(pos.y - l.level).toFixed(1)} d ${depth(l).toFixed(1)}`;
const count = (name, runs, f) => { const out = {}; let i = 0; for (; i < runs && !late(); i++) { const r = f(i / runs, i) ?? 'ok'; out[r] = (out[r] ?? 0) + 1; } console.log(name.padEnd(34), JSON.stringify(out), i < runs ? `(only ${i} of ${runs} runs)` : ''); return out; };
const ball = (l, x, top, d) => { const [wx, wz] = l.at(x, d); return own.find(p => !p.hidden && Math.abs(p.base.x - wx) < 0.6 && Math.abs(p.base.z - wz) < 0.6 && Math.abs(p.base.y - l.level - top) < 0.1); };
// Finds a way through a chain of hops: for each one the first moment that works, beginning when the hop before it ended
function chain(name, l, spots, at, start) {
  let T = start, line = [], total = 0;
  for (let i = 0; i + 1 < spots.length; i++) {
    const [fx, ft, fd] = spots[i], [tx, tt, td] = spots[i + 1]; let found = null, good = 0, tries = 0;
    const end = name === 'golden cows' ? 14 : 5;
    for (let delay = 0.1; delay < end && !late() && good < 6; delay += 0.25) {
      put(l, ...at(i, T), T);
      const s = bot.t; while (bot.t - s < delay && !bot.dead()) bot.tick();
      if (bot.dead() || Math.abs(pos.y - l.level - ft) > 0.6) continue;
      tries++; const go = bot.t, spot = new Proxy([0, 0], { get: (t, key) => key === '0' || key === '1' ? l.at(...(([x, , d]) => [x, d])(at(i + 1, g.worldTime + Math.max(0, 1.45 - (bot.t - go)))))[+key] : t[key] });
      const r = bot.leap(spot, l.level + tt, 'jump', { wait: null });
      if (r !== 'ok') continue;
      const T2 = g.worldTime; good++;
      if (good === 1 || good === 2 && delay - found[0] < 0.3) found = [delay, T2];
    }
    if (!found) { console.log(name, 'STUCK at hop', i + 1, late() ? '(out of time)' : '', line.join(' ')); return; }
    line.push(`${i + 1}: wait ${found[0].toFixed(1)} (${good}/${tries})`); total += found[1] - T; T = found[1];
  }
  console.log(name, 'took', total.toFixed(1), 's |', line.join(', '));
}
const parts = {
  stars() { const spots = [[0, 0, 5], [0, 1, 17], [3, 2.4, 27], [-2, 3.8, 37], [-4, 5, 47], [1, 6.4, 57], [4, 7.8, 67], [0, 9, 77]]; for (const T of [100, 101, 102, 103]) chain('stars', b, spots, i => spots[i], T); },
  cows() { const w = i => (5 + i) / 24 * Math.PI * 2, spots = [[0, 13.5, 238], ...Array.from({ length: 8 }, (_, i) => [0, 13.5, 246 + 6 * i]), [0, 13.5, 296]];
    const p = ball(n, 0, 13.5, 246), sign = Math.sign((g.worldTime = 100, g.movePlatforms(0), p.x - p.base.x) || 1); void sign;
    const at = (i, t) => i === 0 || i === 9 ? spots[i] : [side2(i - 1, t), 13.5, 246 + 6 * (i - 1)];
    const side2 = (c, t) => { const q = ball(n, 0, 13.5, 246 + 6 * c), old = g.worldTime; g.worldTime = t; g.movePlatforms(0); const x = Math.hypot(q.x - q.base.x, q.z - q.base.z) * Math.sign((q.x - q.base.x) * Math.cos(n.yaw) - (q.z - q.base.z) * Math.sin(n.yaw)); g.worldTime = old; g.movePlatforms(0); return x; };
    chain('golden cows', n, spots, at, +(process.env.T ?? 96)); },
  comet() {
    for (const how of ['jump', 'kick', 'tap']) count(`ring -> comet by ${how}`, 28, u => { put(a, 0, 6, 126.7, 200 + u * 3.545);
      const to = { get 0() { const c = near(); return c ? c.x : a.at(0, 150)[0]; }, get 1() { const c = near(); return c ? c.z : a.at(0, 150)[1]; } }, near = () => own.filter(p => p.pace && !p.belt && !p.gone && !p.hidden && Math.hypot(p.x - a.at(0, 134)[0], p.z - a.at(0, 134)[1]) < 16).map(p => [Math.hypot(p.x - pos.x, p.z - pos.z), p]).sort((p, q) => p[0] - q[0])[0]?.[1];
      const r = bot.leap(to, a.level + 6.5, how === 'tap' ? 'jump' : how, { hold: how === 'tap' ? 0.05 : 9, limit: 4 }); return r === 'ok' && !g.ground?.pace ? 'landed beside it' : r.replace(/ \(.*/, ''); });
    count('ride: two rocks and off', 12, u => { put(a, 0, 6, 126.7, 300); const c = () => own.filter(p => p.pace && !p.gone && !p.belt).map(p => [Math.hypot(p.x - pos.x, p.z - pos.z), p]).sort((p, q) => p[0] - q[0])[0]?.[1];
      let s = 0; while (s++ < 900) { bot.tick(); const m = own.filter(p => p.pace && !p.gone && !p.belt).find(p => { const [x, z] = a.at(0, 137); return Math.hypot(p.x - x, p.z - z) < 1; }); if (m) { pos.set(m.x, m.y + 0.05, m.z); vel.set(0, 0, 0); break; } }
      bot.tick(6); const ahead = 2 + u * 7; let left = [151, 169]; s = 0; let off = false;
      while (s++ < 1500) { const d = depth(a), m = c(); if (g.ground && !g.ground.pace && d > 194) return; if (left.length && d > left[0]) left.shift(); g.keys.clear();
        if (g.ground && left.length && left[0] - 0.8 - d < ahead) bot.press('Space'); if (g.ground && !left.length && d > 179) { bot.press('Space'); off = true; }
        const to = off ? a.at(0, 203) : m ? [m.x, m.z] : a.at(0, 203); if (Math.hypot(to[0] - pos.x, to[1] - pos.z) > 0.4) { bot.face(to); g.keys.add('KeyW'); } if (vel.y > 0) g.keys.add('Space'); bot.tick(); if (bot.dead()) return `died with rocks left ${left.length}, off ${off}`; } return `lost ${here(a)}`; });
  },
  crossing() { const deps = [77, 86.5, 98, 109.5, 121]; for (let i = 0; i < 4; i++) count(`crossing row ${i} -> ${i + 1}`, 20, u => { const T = 400 + u * 4.75; put(b, 0, i ? 9.5 : 9, i ? 80 : 77, T);
      if (i) { const p = own.filter(p => p.pace && !p.belt && !p.gone && !p.hidden && Math.abs(((q) => { const [ox, oz] = b.at(0, 0), [dx, dz] = b.at(0, 1); return (q.x - ox) * (dx - ox) + (q.z - oz) * (dz - oz); })(p) - deps[i]) < 1)[0]; if (!p) return 'none there'; pos.set(p.x, p.y + 0.05, p.z); }
      bot.tick(4); const D = q => { const [ox, oz] = b.at(0, 0), [dx, dz] = b.at(0, 1); return (q.x - ox) * (dx - ox) + (q.z - oz) * (dz - oz); };
      const goal = () => i === 3 ? null : own.filter(p => p.pace && !p.belt && !p.gone && !p.hidden && Math.abs(D(p) - deps[i + 1]) < 1).sort((p, q) => Math.hypot(p.x - pos.x, p.z - pos.z) - Math.hypot(q.x - pos.x, q.z - pos.z))[0];
      const go = bot.t, spot = { get 0() { const p = goal(); return p ? p.x + p.pace.x * Math.max(0, 1.3 - bot.t + go) : b.at(0, deps[i + 1])[0]; }, get 1() { const p = goal(); return p ? p.z + p.pace.z * Math.max(0, 1.3 - bot.t + go) : b.at(0, deps[i + 1])[1]; } };
      const r = bot.leap(spot, b.level + (i === 3 ? 10 : 9.5), 'jump', {}); return r.replace(/ \(.*/, ''); }); },
  ship() {
    count('beam up into the ship', 8, u => { put(b, 0, 10, 124, 500 + u * 6); bot.go(k.at(0, 4), () => pos.y > k.level + 0.3, 8); const s = bot.t; while (pos.y < k.level + 0.8 && bot.t - s < 5) bot.tick(); bot.go(k.at(0, 9), () => g.ground && pos.y > k.level - 0.3, 5); bot.wait(0.3); return g.ground && Math.abs(pos.y - k.level) < 0.3 ? 'ok' : here(k); });
    count('lasers', 40, (u, i) => { put(k, 0, 0, 8, 600 + u * 9); let s = bot.t; bot.wait((i % 5) * 0.5); s = bot.t; const zaps = g.calls.zap ?? 0; while (depth(k) < 30.5 && bot.t - s < 9) { const d = depth(k); g.keys.clear(); bot.face(k.at(0, 60)); g.keys.add('KeyW');
        const l = g.lasers.filter(l => l.at > d - 0.5).sort((p, q) => p.at - q.at)[0]; if (l && l.at - d < 2.6 && g.ground) { if (l.heights[0] - k.level > 1) { bot.press('ShiftLeft'); } else if (l.at - d < 2) bot.press('Space'); } if (vel.y > 0) g.keys.add('Space'); bot.tick(); if (bot.dead()) return `died, ${(g.calls.zap ?? 0) - zaps} zaps`; } return `${(g.calls.zap ?? 0) - zaps} zaps`; });
  },
  panels() {
    for (const first of [0, 1]) count(`panels, color ${first} at the start`, 4, u => { put(k, 0, 0, 30, 700 + u * 5); for (let t = 0; g.swapped !== first; t++) { if (t > 5) return `stays ${g.swapped}, ground ${!!g.ground}, buffer ${g.jumpBuffer}, state ${g.state}, ${here(k)}`; bot.press('Space'); g.keys.clear(); bot.tick(140); if (bot.dead()) return 'died hopping'; }
      for (const d of [37.6, 44.6, 51.6, 58.6]) { const next = g.swaps.filter(p => p.which !== g.swapped).find(p => { const [x, z] = k.at(0, d); return Math.abs((p.x - x) * Math.cos(k.yaw + Math.PI / 2) ) >= 0 && Math.hypot(p.x - x, p.z - z) < 3; }); const r = bot.leap([next.x, next.z], k.level, 'jump', {}); if (r !== 'ok') return `row ${d}: ${r}`; bot.wait(0.1); } return bot.leap(k.at(0, 66), k.level, 'jump', {}).replace(/ \(.*/, ''); });
    for (const x of [-7.5, 0, 7.5]) count(`eyes, straight on at ${x}`, 40, u => { put(k, x, 0, 64.5, 800 + u * 23); const c = g.calls.caught ?? 0; bot.go(k.at(x, 85.5), () => (g.calls.caught ?? 0) > c, 6); return (g.calls.caught ?? 0) > c ? 'caught' : 'ok'; });
  },
  up() {
    count('beam to the balcony', 6, u => { put(k, 0, 0, 84.5, 900 + u * 6); bot.go(k.at(0, 88.4), () => pos.y > k.level + 9, 6); let s = bot.t; g.keys.clear(); while (pos.y < k.level + 10.6 && bot.t - s < 5) bot.tick(); bot.go(k.at(0, 82), () => g.ground, 4); bot.wait(0.3); return g.ground && Math.abs(pos.y - k.level - 10) < 0.3 ? 'ok' : here(k); });
    count('swaying beam to the platform', 24, u => { put(back, 0, 10, 10, 1000 + u * 6.6); const t = g.tractors[2]; let s = bot.t; const far = () => { const [ox, oz] = back.at(0, 0), [dx, dz] = back.at(0, 1); return (t.x - ox) * (dx - ox) + (t.z - oz) * (dz - oz); };
      let was = far(); while (!(far() < 19 && far() < was) && bot.t - s < 8) { was = far(); bot.tick(); } bot.press('Space'); g.keys.add('Space'); s = bot.t; while (bot.t - s < 6 && !(far() > 28.6 && pos.y > back.level + 11.6)) { bot.face([t.x, t.z]); if (Math.hypot(t.x - pos.x, t.z - pos.z) > 0.4) g.keys.add('KeyW'); else g.keys.delete('KeyW'); bot.tick(); if (bot.dead()) return `died at the beam ${here(back)}`; }
      s = bot.t; while (bot.t - s < 3 && !(g.ground && depth(back) > 32)) { bot.face(back.at(0, 35.6)); g.keys.add('KeyW'); bot.tick(); if (bot.dead()) return 'died leaving the beam'; } g.keys.clear(); bot.tick(10); return g.ground && Math.abs(pos.y - back.level - 11.4) < 0.3 ? 'ok' : here(back); });
    count('beam that blinks, to the roof', 24, u => { put(back, 0, 11.4, 37, 1100 + u * 5.4); const t = g.tractors[3]; let s = bot.t; while (t.power && bot.t - s < 6) bot.tick(); while (!t.power && bot.t - s < 9) bot.tick(); bot.tick(Math.round(u * 160)); const lateBy = (u * 160 / 120).toFixed(1); bot.press('Space'); g.keys.add('Space'); s = bot.t;
      while (bot.t - s < 5 && pos.y < n.level + 0.6) { bot.face([t.x, t.z]); if (Math.hypot(t.x - pos.x, t.z - pos.z) > 0.5) g.keys.add('KeyW'); else g.keys.delete('KeyW'); bot.tick(); if (bot.dead()) return `too late`; } bot.go(n.at(0, 8), () => g.ground && depth(n) > 4, 4); bot.tick(20); return g.ground && Math.abs(pos.y - n.level) < 0.3 ? 'ok' : `${lateBy} ${here(n)}`; });
  },
  mixed() {
    count('hay, by diving', 4, () => { put(n, 2.25, 0.5, 40.2, 1200); bot.face(n.at(2.25, 60)); g.keys.add('KeyW'); bot.press('ShiftLeft'); g.keys.delete('ShiftLeft'); bot.tick(20); bot.press('Space'); bot.tick(150); return depth(n) > 44.5 ? 'ok' : here(n); });
    count('ice with icicles', 40, u => { put(n, 0, 1, 66, 1300 + u * 8); const flat = g.calls.flat ?? 0; let s = bot.t; while (depth(n) < 85 && bot.t - s < 7) { bot.face(n.at(0, depth(n) + 5)); g.keys.add('KeyW'); bot.tick(); if (bot.dead()) return pos.y < n.level - 1 ? 'fell' : 'squashed'; } return depth(n) >= 85 ? 'ok' : here(n); });
    count('trampolines and hoops', 6, u => { const hoops = g.calls.hoop ?? 0; put(n, 0, 1, 91.5, 1400 + u); let s = bot.t; const seen = []; bot.each = () => { if (Math.round(bot.t * 120) % 24 === 0) seen.push(here(n) + (g.ground ? '*' : '')); }; if (u === 0) setImmediate(() => { bot.each = null; console.log(seen.slice(0, 26).join(' | ')); }); bot.leap(n.at(0, 98.6), n.level + 1, 'jump', { limit: 0.62 }); let up = 0, was = 0; while (bot.t - s < 9 && !(g.ground && depth(n) > 114)) { if (vel.y > 12 && was <= 12) up++; was = vel.y; const d = depth(n), to = [98.6, 107.6, 118][Math.min(up, 2)]; bot.face(n.at(0, to)); if (Math.abs(to - d) > 0.3) g.keys.add('KeyW'); else g.keys.delete('KeyW'); bot.tick(); if (bot.dead()) return `died ${here(n)}`; } g.keys.clear(); return depth(n) > 114 ? 'ok' : here(n); });
    count('cannon', 16, u => { put(n, 0, 3, 116, 1500 + u * 7); bot.go(n.at(0, 120.4), () => g.loaded, 3); if (!g.loaded) return 'not in it'; bot.tick(Math.round(20 + u * 500)); bot.press('Space'); bot.tick(4); g.keys.clear(); let s = bot.t; bot.tick(30); while (!g.ground && bot.t - s < 6) { bot.tick(); if (bot.dead()) return `died ${here(n)}`; } return `lands at ${Math.round(side(n))}, ${Math.round(depth(n))}`; });
    count('fire ring', 30, u => { put(n, 0, 8, 158, 1600 + u * 9); let s = bot.t; while (depth(n) < 174 && bot.t - s < 6) { bot.face(n.at(0, 180)); g.keys.add('KeyW'); if (g.ground && depth(n) > 161 && depth(n) < 168.5 && bot.t - s > 0.2) bot.press('Space'); bot.tick(); if (bot.dead()) return `burnt`; } return 'ok'; });
  },
  works() {
    count('belt, just walking on', 40, u => { put(n, 0, 13.5, 202, 1700 + u * 7); let s = bot.t; while (depth(n) < 229 && bot.t - s < 12) { bot.face(n.at(0, 240)); g.keys.add('KeyW'); bot.tick(); if (bot.dead()) return pos.y < n.level + 12 ? 'fell' : 'cut'; } return depth(n) >= 229 ? 'ok' : here(n); });
    count('belt, waiting for each knife', 24, u => { put(n, 0, 13.5, 202, 1800 + u * 7); let s = bot.t; while (depth(n) < 229 && bot.t - s < 25) { const d = depth(n), next = [208, 212.8, 217.6, 222.4].find(q => q > d - 1), i = [208, 212.8, 217.6, 222.4].indexOf(next), kn = g.knives[g.knives.length - 4 + i]; g.keys.clear(); bot.face(n.at(0, 240)); const y = kn?.up ?? kn?.at ?? 0; if (!kn || next - d > 1.9 || next - d < 0.2 || bot.open?.(kn)) g.keys.add('KeyW'); bot.tick(); if (bot.dead()) return pos.y < n.level + 12 ? 'fell' : 'cut'; } return depth(n) >= 229 ? 'ok' : here(n); });
      },
  goal() {
    count('goal', 1, () => { put(n, 0, 13.5, 299, 1900); bot.go(n.at(0, 303.5), () => g.state !== 'play', 5); bot.tick(20); return `state ${g.state}, best saved ${!!g.isBeaten(cosmos)}`; });
  },
};
for (const name of (process.env.PART ?? Object.keys(parts).join()).split(',')) parts[name]();
