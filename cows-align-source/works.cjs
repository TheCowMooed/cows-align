// Milkworks on paper: places everything with stand-ins for all graphics, measures the hops, and looks for things in the way
const fs = require('fs');
let w = fs.readFileSync('world.cjs', 'utf8').replace(/if \(require\.main[\s\S]*$/, '');
w = w.replace('const THREE = new Proxy', `V.prototype.lerp = function (v, k) { this.x += (v.x - this.x) * k; this.y += (v.y - this.y) * k; this.z += (v.z - this.z) * k; return this; };
class Curve { constructor(p) { this.p = p; } at(t) { const n = this.p.length - 1, i = Math.min(Math.floor(t * n), n - 1), u = t * n - i, P = k => this.p[Math.min(n, Math.max(0, k))], f = a => { const [p0, p1, p2, p3] = [P(i - 1)[a], P(i)[a], P(i + 1)[a], P(i + 2)[a]]; return 0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u ** 3); }; return new V(f('x'), f('y'), f('z')); }
  dense() { return this.d ??= Array.from({ length: 2001 }, (_, i) => this.at(i / 2000)); } getLength() { return this.dense().reduce((n, p, i, a) => i ? n + Math.hypot(p.x - a[i - 1].x, p.y - a[i - 1].y, p.z - a[i - 1].z) : 0, 0); }
  getSpacedPoints(n) { const d = this.dense(), long = this.getLength(), out = [d[0]]; let run = 0; for (let i = 1; i < d.length; i++) { run += Math.hypot(d[i].x - d[i - 1].x, d[i].y - d[i - 1].y, d[i].z - d[i - 1].z); while (out.length <= n && run >= out.length * long / n - 1e-6) out.push(d[i]); } return out; } }
const THREE = new Proxy`).replace("Vector3: V,", 'Vector3: V, CatmullRomCurve3: Curve,');
// The state of the game and the functions of the machines, so that those can be called too
w = w.replace("\\nreturn { ${names.join(', ')} };`", "\\n${src.slice(src.indexOf('// ---------- Game state'), src.indexOf('// The place of the camera') > 0 ? src.indexOf('// The place of the camera') : src.indexOf('\\nfunction showCard'))}\\nconst MILK_ = 0, burst = () => { calls.burst++; }, toss = () => {}, kickDust = () => {}, calls = { burst: 0 }, sfx = new Proxy({}, { get: (t, k) => () => { calls[k] = (calls[k] ?? 0) + 1; } });\\n${pick2('knock')}\\n${pick2('flatten')}\\nreturn { ${names.join(', ')}, works, bottle, tubes, slices, drawers, knives, fountains, scales, churns, plates, riders, moveWorks, moveRider, touchPlates, touchPaddles, pourMilk, getInTube, rideTube, keepInBottle, inBottleMilk, resetWorks, plateIsHot, bottleR, pos, vel, calls, get piped() { return piped; }, set piped(v) { piped = v; }, get jumpKind() { return jumpKind; }, set ground(p) { ground = p; }, set time(t) { worldTime = t; }, set safe(t) { safeTime = t; }, set low(v) { low = v; height = v ? LOW_H : H; }, set stage(v) { stage = v; }, get flat() { return flatTime; }, set flat(v) { flatTime = v; } };`");
w = w.replace('module.exports = new Function', "const pick2 = n => { const i = src.indexOf(`\\nfunction ${n}(`); return i < 0 ? '' : src.slice(i, src.indexOf('\\n}\\n', i) + 3); };\nmodule.exports = new Function");
fs.writeFileSync('works.world.cjs', w);
const g = require('./works.world.cjs'), { platforms, works, bottle } = g;
const next = platforms.find(p => p.order > works.first && Math.abs(p.x) < 60 && p.z > -40)?.order ?? platforms.length;
const own = platforms.slice(works.first, next);
console.log(own.length, 'platforms;', works.cans.length, 'cans');
const L = {}; L.a = works; L.b = L.a.turnRight(178); L.c = L.b.turnRight(146); L.d = L.c.turnRight(166); L.e = L.d.turnRight(72);
// The platform on top at a spot of a lane, at rest
const at = (lane, x, top, depth) => { const [wx, wz] = L[lane].spot(x, depth), p = own.filter(p => Math.abs(p.base.y - top) < 0.06 && Math.abs(p.x - wx) <= p.w / 2 + 0.01 && Math.abs(p.z - wz) <= p.d / 2 + 0.01); if (!p.length) throw new Error(`nothing at ${lane} ${x} ${top} ${depth}`); return p.sort((q, r) => r.w * r.d - q.w * q.d)[0]; };
const gapOf = (a, b) => Math.hypot(Math.max(0, Math.abs(a.x - b.x) - (a.w + b.w) / 2), Math.max(0, Math.abs(a.z - b.z) - (a.d + b.d) / 2));
// How far each move gets, edge to edge, when it ends `up` higher. A cow's own half width counts on both sides.
const fall = (v, up) => { const q = v * v - 60 * (up - 0.28); return q < 0 ? -1 : (v + Math.sqrt(q)) / 30; };
const jump = up => { const t = fall(12, up); return t < 0 ? -1 : 8 * t + 1.1; }, kick = up => { const t = fall(12, up); return t < 0 ? -1 : 14 * t + 1.1; };
const boost = up => { let best = -1; for (let t = 0.1; t < 0.75; t += 0.02) for (let dive = 0.02; dive < 0.3; dive += 0.02) { const y = 12 * t - 15 * t * t, v = Math.max(12 - 30 * t, 3), y2 = y + v * dive - 15 * dive * dive; if (y2 < 0) continue; const u = fall(8, up - y2); if (u > 0) best = Math.max(best, 8 * t + 15 * dive + 6.5 * u + 1.1); } return best; };
const show = (name, a, b, upA = 0, upB = 0) => { const gap = gapOf(a, b), up = b.base.y + upB - a.base.y - upA; const how = gap <= jump(up) * 0.94 ? 'jump' : gap <= kick(up) * 0.94 ? 'KICK' : gap <= boost(up) * 0.94 ? 'MILK BOOST' : 'TOO FAR'; console.log(`${name.padEnd(34)} gap ${gap.toFixed(1).padStart(5)}  up ${up.toFixed(1).padStart(5)}  ${how}   (jump ${jump(up).toFixed(1)}, kick ${kick(up).toFixed(1)}, boost ${boost(up).toFixed(1)})`); };
const seq = [['a', 0, 0, 8], ['a', 0, 3.4, 60.6], ['a', 0, 3.4, 90], ['a', 0, 3.4, 124], ['a', 0, 4, 133.8], ['a', 0, 5, 178], ['b', 0, 6.4, 20], ['b', 0, 7.8, 40], ['b', 0, 9.2, 61], ['b', -3.6, 9.2, 70.7], ['b', 0, 13.4, 77.3], ['b', 0, 13.4, 83.5], ['b', 0, 13.4, 90], ['b', 0, 17.6, 96.5], ['b', -4.6, 17.6, 102.8], ['b', 4.6, 17.6, 102.8], ['b', 0, 21.8, 112.2], ['b', 0, 25.2, 123.8], ['b', 0, 25.2, 146], ['c', 0, 25.2, 16.6], ['c', 0, 34.4, 25], ['c', 0, 34.4, 33], ['c', 0, 45.6, 44], ['c', 0, 32, 166]];
for (let i = 1; i < seq.length; i++) show(`${seq[i - 1].join(' ')} -> ${seq[i].join(' ')}`, at(...seq[i - 1]), at(...seq[i]));
console.log('from a pan that came up 1.2 to its ledge:'); show(' scale 1', at('b', 3.6, 9.2, 70.7), at('b', 0, 13.4, 77.3), 1.0); show(' scale 2', at('b', 0, 13.4, 90), at('b', 0, 17.6, 96.5), 1.0); show(' scale 3', at('b', 4.6, 17.6, 102.8), at('b', 0, 21.8, 112.2), 1.0);
console.log('off a fountain at its highest:'); show(' 1', at('c', 0, 25.2, 16.6), at('c', 0, 34.4, 25), 8.4); show(' 2', at('c', 0, 34.4, 33), at('c', 0, 45.6, 44), 10.4);
const D = i => i === 4 ? at('d', 0, 37.5, 33) : at('d', ((i < 4 ? i % 2 : (i + 1) % 2) ? 1 : -1) * 2.9, 33.1 + i * 1.1, 15 + i * 4.5);
show('d start -> drawer 0', at('c', 0, 32, 166), D(0)); for (let i = 0; i < 9; i++) show(`drawer ${i} -> ${i + 1}`, D(i), D(i + 1)); show('drawer 9 -> corner', D(9), at('d', 0, 44, 72));
show('corner -> butter', at('d', 0, 44, 72), at('e', 0, 44, 29.5)); show('butter -> landing', at('e', 0, 44, 29.5), at('e', 0, 44, 52.4));
const door = own.find(p => p.w === 5 && p.d === 12); show('landing -> chocolate', at('e', 0, 44, 52.4), door);
let prev = door; bottle.rungs.forEach((p, i) => { show(`rung ${i + 1}`, prev, p); prev = p; });
const rim = own.filter(p => p.hidden && p.base.y === bottle.rim); show('last rung -> rim', prev, rim.sort((q, r) => gapOf(prev, q) - gapOf(prev, r))[0]);
// Rungs that are low above another one, or reach through the glass
bottle.rungs.forEach((p, i) => { const far = Math.hypot(Math.abs(p.x - bottle.x) + p.w / 2, Math.abs(p.z - bottle.z) + p.d / 2) * 0.93; if (far > g.bottleR(p.base.y)) console.log(`rung ${i + 1} reaches ${far.toFixed(1)}, glass at ${g.bottleR(p.base.y).toFixed(1)}`); for (const q of own) if (q !== p && Math.abs(q.x - p.x) < (q.w + p.w) / 2 + 0.5 && Math.abs(q.z - p.z) < (q.d + p.d) / 2 + 0.5 && q.base.y - q.h - p.base.y > -0.5 && q.base.y - q.h - p.base.y < 4.6 && !q.hidden) console.log(`rung ${i + 1} has something ${(q.base.y - q.h - p.base.y).toFixed(1)} above it`); });
// Cans need ground
works.cans.forEach((c, i) => { const p = own.find(p => Math.abs(p.base.y - c.y) < 0.06 && Math.abs(p.x - c.x) < p.w / 2 && Math.abs(p.z - c.z) < p.d / 2); if (!p) console.log(`can ${i + 1} at ${c.x.toFixed(1)}, ${c.y}, ${c.z.toFixed(1)} stands on nothing`); });
// Solid things inside of each other that should not be
const box = p => [p.x - p.w / 2, p.x + p.w / 2, p.base.y - p.h, p.base.y, p.z - p.d / 2, p.z + p.d / 2];
const seen = own.filter(p => !p.hidden && !p.act); let n = 0;
for (let i = 0; i < seen.length; i++) for (let k = i + 1; k < seen.length; k++) { const a = box(seen[i]), b = box(seen[k]), o = [Math.min(a[1], b[1]) - Math.max(a[0], b[0]), Math.min(a[3], b[3]) - Math.max(a[2], b[2]), Math.min(a[5], b[5]) - Math.max(a[4], b[4])]; if (o.every(v => v > 0.35) && n++ < 14) console.log('inside each other:', [seen[i], seen[k]].map(p => `(${p.x.toFixed(1)}, ${p.base.y.toFixed(1)}, ${p.z.toFixed(1)}; ${p.w.toFixed(1)}x${p.h.toFixed(1)}x${p.d.toFixed(1)})`).join(' and '), o.map(v => v.toFixed(1)).join(' x ')); }
// The pipe: how close it comes to anything
const { path, long } = g.tubes[0]; let hit = new Set();
path.forEach((q, i) => { for (const p of own) { const dx = Math.max(0, Math.abs(q.x - p.x) - p.w / 2), dz = Math.max(0, Math.abs(q.z - p.z) - p.d / 2), dy = q.y > p.base.y ? q.y - p.base.y : Math.max(0, p.base.y - p.h - q.y); if (Math.hypot(dx, dy, dz) < 1.6) hit.add(`${p.x.toFixed(0)}, ${p.base.y.toFixed(0)}, ${p.z.toFixed(0)} at ${(i / path.length * 100).toFixed(0)}%`); } const out = Math.hypot(q.x - bottle.x, q.z - bottle.z); if (out < 17.5) hit.add('bottle ' + out.toFixed(1)); });
console.log(`pipe: ${long.toFixed(0)} long, about ${(long / 40 + 0.6).toFixed(1)} s, comes close to:`, [...hit].slice(0, 12).join(' | ') || 'nothing', '; lowest', Math.min(...path.map(q => q.y)).toFixed(1));
module.exports = { g, own, L };
