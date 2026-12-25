// Stage 6 on paper, hop by hop: a bot plays each one with the real code, several times at different moments, and says how often it works
const g = require('./whole.cjs'), bot = require('./bot6.cjs')(g), { pos, vel, cosmos } = g;
const lane = (ox, oz, yaw, level) => { const c = Math.cos(yaw), s = Math.sin(yaw); return { yaw, level, at: (x, d) => [ox + x * c - d * s, oz - x * s - d * c], ahead(d) { const [x, z] = this.at(0, d); return x; } }; };
// Lanes, worked out the same way as `layout` does it, and compared with what is there below
const own = g.platforms.filter(p => p.order >= cosmos.first && p.y > 380);
g.platforms.splice(0, g.platforms.length, ...own);
const turn = (l, d, rise, by) => { const [x, z] = l.at(0, d); return lane(x, z, l.yaw + by, l.level + rise); };
const a = lane(27, -212, Math.PI, 420), b = turn(a, 205, 7.5, -Math.PI / 2), k = turn(b, 123.5, 24, 0), n = turn(b, 169.5, 56, -Math.PI / 2);
const [bx, bz] = k.at(0, 88.4), back = lane(bx, bz, k.yaw + Math.PI, k.level);
module.exports = { g, bot, own, a, b, k, n, back };
const top = (l, x, y, d) => { const [wx, wz] = l.at(x, d); return own.filter(p => !p.gone && Math.abs(p.base.x - wx) < p.w / 2 + 5 && Math.abs(p.base.z - wz) < p.d / 2 + 5 && Math.abs(p.base.y - l.level - y) < 0.3).length; };
const hops = [
  // name, lane, from [x, top, depth], to [x, top, depth], how, options
  ['moon -> rock 1', a, [0, 0, 18], [0, 1.5, 35], 'jump'],
  ['rock 1 -> 2', a, [0, 1.5, 35], [4, 4, 52], 'jump'],
  ['rock 2 -> 3 (moves)', a, [4, 4, 52], [-2, 6, 69], 'jump', { track: true }],
  ['rock 3 -> 4', a, [-2, 6, 69], [0, 6, 93], 'kick', { ride: true }],
  ['rock 4 -> ring', a, [0, 6, 93], [0, 6, 106.3], 'jump'],
  ['stars 0', b, [0, 0, 5], [0, 1, 17], 'jump', { track: true }],
  ...[[0, 1, 17], [3, 2.4, 27], [-2, 3.8, 37], [-4, 5, 47], [1, 6.4, 57], [4, 7.8, 67], [0, 9, 77]].slice(0, 6).map((from, i, all) => [`star ${i + 1} -> ${i + 2}`, b, from, [[3, 2.4, 27], [-2, 3.8, 37], [-4, 5, 47], [1, 6.4, 57], [4, 7.8, 67], [0, 9, 77]][i], 'jump', { track: true }]),
  ['floor -> panel 1', k, [0, 0, 31], 0, 'panel'],
  ['floor 2 -> beam', k, [0, 0, 84], 0, 'none'],
  ['balcony -> swaying beam', back, [0, 10, 9], 0, 'none'],
  ['roof -> grass 1', n, [0, 0, 15], [0, 0, 22.9], 'jump', { track: true }],
  ['grass 1 -> 2', n, [0, 0, 22.9], [0, 0, 29.6], 'jump', { track: true, ride: true }],
  ['grass 2 -> chunk', n, [0, 0, 29.6], [0, 0.5, 37.3], 'jump', { ride: true }],
  ['through hay', n, [2.25, 0.5, 40.6], [0, 0.5, 45], 'none'],
  ['chunk -> ice (kick)', n, [0, 0.5, 47.6], [0, 1, 65], 'kick'],
  ['ice end -> chunk', n, [0, 1, 82], [0, 1, 86], 'jump'],
  ['platform -> ash', n, [0, 3, 121], 0, 'none'],
  ['side pad -> ash', n, [14, 8, 160], [3.5, 8, 160], 'jump'],
  ['ash -> crumbly 1', n, [1, 8, 174.5], [2, 9.5, 180.4], 'jump'],
  ['crumbly 1 -> 2', n, [2, 9.5, 180.4], [-2.5, 11, 186.8], 'jump'],
  ['crumbly 2 -> 3', n, [-2.5, 11, 186.8], [1.5, 12.5, 193.2], 'jump'],
  ['crumbly 3 -> pad', n, [1.5, 12.5, 193.2], [0, 13.5, 200], 'jump'],
  ['pad -> star 1', n, [0, 13.5, 238.6], [0, 13.5, 246], 'jump', { track: true }],
  ...Array.from({ length: 7 }, (_, i) => [`cow ${i + 1} -> ${i + 2}`, n, [0, 13.5, 246 + i * 6], [0, 13.5, 252 + i * 6], 'jump', { track: true, ride: true }]),
  ['cow 8 -> moon', n, [0, 13.5, 288], [0, 13.5, 296], 'jump', { ride: true }],
];
const [mine, of] = (process.env.PART ?? '0/1').split('/').map(Number), began = Date.now(), TRIES = +(process.env.TRIES ?? 24);
if (require.main === module) for (const [name, l, from, to, how, o = {}] of hops.filter((h, i) => i % of === mine)) {
  if (top(l, ...from) === 0) console.log('   NOTHING TO STAND ON at the start of', name);
  if (how === 'none' || how === 'panel') continue;
  if (top(l, ...to) === 0) console.log('   NOTHING THERE at the end of', name);
  const results = {}, plat = q => { const [x, z] = l.at(q[0], q[2]); return own.filter(p => !p.hidden && Math.abs(p.base.x - x) < 0.6 && Math.abs(p.base.z - z) < 0.6 && Math.abs(p.base.y - l.level - q[1]) < 0.1)[0]; };
  const start = plat(from), goal = plat(to);
  for (let i = 0; i < TRIES; i++) {
    if (Date.now() - began > 55000) { console.log('   out of time in', name, 'after', i); break; }
    g.play(cosmos); bot.wait(1 / 3 + i * 14.6 / TRIES); g.time = 1; g.safeTime = 0;
    const [x, z] = o.ride && start ? [start.x, start.z] : l.at(from[0], from[2]);
    pos.set(x, l.level + from[1] + 0.05, z); vel.set(0, 0, 0); g.flatTime = 0; for (const p of own) if (p.fall !== undefined && p.crumble) p.fall = 0;
    bot.tick(6);
    const target = l.at(to[0], to[2]), spot = new Proxy(target, { get: (t, key) => o.track && goal && (key === '0' || key === '1') ? (key === '0' ? goal.x : goal.z) : t[key] });
    // It waits until the way over looks good: from what is there now to where the goal will be
    let best = 'no moment found';
    const okNow = () => { if (goal?.gone) return false; if (!o.track && !o.ride) return true; const d = Math.hypot(pos.x - spot[0], pos.z - spot[1]), straight = Math.hypot(l.at(from[0], from[2])[0] - l.at(to[0], to[2])[0], l.at(from[0], from[2])[1] - l.at(to[0], to[2])[1]); return d < straight + 0.6; };
    const s = bot.t; while (!okNow() && bot.t - s < 26 && !bot.dead()) { g.keys.clear(); bot.tick(); }
    best = okNow() ? bot.leap(spot, l.level + to[1], how, o) : best;
    results[best.replace(/ \(.*/, '')] = (results[best.replace(/ \(.*/, '')] ?? 0) + 1;
  }
  console.log(name.padEnd(24), how.padEnd(6), JSON.stringify(results));
}
