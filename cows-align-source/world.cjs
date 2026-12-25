// The whole world on paper: runs everything that places things, with stand-ins for all graphics. module.exports = its lists
const fs = require('fs');
const src = fs.readFileSync(process.env.PAGE ?? 'long.check.mjs', 'utf8').replace(/\r\n/g, '\n');
const end = src.indexOf('// ---------- Grass, flowers, rocks and icicles');
const U = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : U, apply: () => U, construct: () => U, set: () => true });
class V { constructor(x = 0, y = 0, z = 0) { Object.assign(this, { x, y, z }); } set(x, y, z) { Object.assign(this, { x, y, z }); return this; } copy(v) { return this.set(v.x, v.y, v.z); } clone() { return new V(this.x, this.y, this.z); } sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; } add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; } length() { return Math.hypot(this.x, this.y, this.z) || 1; } normalize() { return this.multiplyScalar(1 / this.length()); } divideScalar(k) { return this.multiplyScalar(1 / k); } multiplyScalar(k) { this.x *= k; this.y *= k; this.z *= k; return this; } toArray() { return [this.x, this.y, this.z]; } addScaledVector(v, k) { this.x += v.x * k; this.y += v.y * k; this.z += v.z * k; return this; } }
V.prototype.cross = function (v) { return this.set(this.y * v.z - this.z * v.y, this.z * v.x - this.x * v.z, this.x * v.y - this.y * v.x); };
V.prototype.distanceTo = function (v) { return Math.hypot(this.x - v.x, this.y - v.y, this.z - v.z); };
Object.setPrototypeOf(V.prototype, new Proxy({}, { get: (t, k) => typeof k === 'string' ? function () { return this; } : undefined }));
const THREE = new Proxy({ Vector3: V, MathUtils: { clamp: (v, a, b) => Math.min(b, Math.max(a, v)), lerp: (a, b, t) => a + (b - a) * t, smoothstep: (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); } } }, { get: (t, k) => t[k] ?? U });
const code = src.slice(0, end).replace(/^import .*$/gm, '').replace(/let THREE;[\s\S]*?\n}\n/, '');
const names = ['platforms', 'stages', 'teleporters', 'jets', 'vents', 'cannons', 'trampolines', 'mountainAt'];
module.exports = new Function('THREE', 'document', 'window', 'devicePixelRatio', 'innerWidth', 'innerHeight', 'localStorage', 'addEventListener', 'U', code + src.slice(src.indexOf('function shift(p, axis, v)'), src.indexOf('\n}\n', src.indexOf('function shift(p, axis, v)')) + 3) + `\nreturn { ${names.join(', ')} };`)(THREE, U, U, 1, 1, 1, { getItem: () => null }, () => {}, U);
if (require.main === module) {
  const { platforms, stages, mountainAt } = module.exports, square = platforms.length;
  stages.forEach((s, i) => {
    const own = platforms.slice(s.first, stages[i + 1]?.first ?? undefined).filter(p => !(s === stages.at(-1) && Math.abs(p.x) < 70 && Math.abs(p.z - 22.5) < 70));
    const lo = k => Math.min(...own.map(p => p[k] - p[k === 'x' ? 'w' : 'd'] / 2)).toFixed(0), up = k => Math.max(...own.map(p => p[k] + p[k === 'x' ? 'w' : 'd'] / 2)).toFixed(0);
    console.log(`${s.number} ${s.place}: x ${lo('x')}..${up('x')}, z ${lo('z')}..${up('z')}, top ${Math.max(...own.map(p => p.y)).toFixed(0)}, ${own.length} platforms, ${s.cans.length} cans`);
  });
  // Where the mountains are: 12 for each letter, north is up
  for (let z = -330; z <= 380; z += 14) { let row = String(z).padStart(5) + ' '; for (let x = -340; x <= 340; x += 7) { const h = mountainAt(x, z), p = platforms.some(q => Math.abs(q.x - x) < q.w / 2 + 3 && Math.abs(q.z - z) < q.d / 2 + 6); row += p ? '#' : h > -9 ? (h > 25 ? 'M' : 'm') : '.'; } console.log(row); }
}
