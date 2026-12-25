// The whole game on paper: all of its real code, with stand-ins for graphics, sound and the page. module.exports = what is inside, to drive it step by step
const fs = require('fs');
const src = fs.readFileSync(process.env.PAGE ?? 'long.check.mjs', 'utf8').replace(/\r\n/g, '\n');
const U = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'length' ? 0 : U, apply: () => U, construct: () => U, set: () => true });
class V { constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } copy(v) { return this.set(v.x, v.y, v.z); } clone() { return new V(this.x, this.y, this.z); }
  add(v) { return this.set(this.x + v.x, this.y + v.y, this.z + v.z); } sub(v) { return this.set(this.x - v.x, this.y - v.y, this.z - v.z); }
  addScaledVector(v, k) { return this.set(this.x + v.x * k, this.y + v.y * k, this.z + v.z * k); } multiplyScalar(k) { return this.set(this.x * k, this.y * k, this.z * k); } divideScalar(k) { return this.multiplyScalar(1 / k); }
  length() { return Math.hypot(this.x, this.y, this.z); } normalize() { return this.divideScalar(this.length() || 1); } dot(v) { return this.x * v.x + this.y * v.y + this.z * v.z; }
  cross(v) { return this.set(this.y * v.z - this.z * v.y, this.z * v.x - this.x * v.z, this.x * v.y - this.y * v.x); } distanceTo(v) { return Math.hypot(this.x - v.x, this.y - v.y, this.z - v.z); }
  lerp(v, k) { return this.set(this.x + (v.x - this.x) * k, this.y + (v.y - this.y) * k, this.z + (v.z - this.z) * k); } clampLength(a, b) { const l = this.length() || 1; return this.multiplyScalar(Math.min(b, Math.max(a, l)) / l); }
  setScalar(k) { return this.set(k, k, k); } toArray() { return [this.x, this.y, this.z]; } applyEuler() { return this; } fromBufferAttribute() { return this; } }
class Curve { constructor(p) { this.p = p; } at(t) { const n = this.p.length - 1, i = Math.min(Math.floor(t * n), n - 1), u = t * n - i; return this.p[i].clone().lerp(this.p[i + 1], u); }
  getLength() { return this.p.reduce((n, p, i, a) => i ? n + p.distanceTo(a[i - 1]) : 0, 0); } getSpacedPoints(n) { return Array.from({ length: n + 1 }, (_, i) => this.at(i / n)); } getPointAt(t) { return this.at(t); } }
// Things in the scene keep their place; everything else about them is nothing
class Thing { constructor() { this.position = new V(); this.scale = new V(1, 1, 1); this.rotation = new V(); this.visible = true; this.userData = {}; this.children = []; this.material = U; this.geometry = U; return new Proxy(this, { get: (t, k) => k in t ? t[k] : U, set: (t, k, v) => { t[k] = v; return true; } }); }
  add(m) { this.children.push(m); if (m && m.position) try { m.parent = this; } catch {} return this; } }
const math = { clamp: (v, a, b) => Math.min(b, Math.max(a, v)), lerp: (a, b, t) => a + (b - a) * t, smoothstep: (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); } };
class Mesh2 extends Thing { constructor(g, m) { super(); this.geometry = g ?? U; this.material = m ?? U; } }
class Ray { constructor(o, d) { this.origin = o ?? new V(); this.direction = d ?? new V(0, 0, -1); return new Proxy(this, { get: (t, k) => k in t ? t[k] : k === 'intersectBox' ? () => null : k === 'intersectObjects' || k === 'intersectObject' ? () => [] : U }); } }
class Lens extends Thing { constructor(f, a, n, far) { super(); this.far = far ?? 1000; this.fov = f; } lookAt() {} updateProjectionMatrix() {} }
const THREE = new Proxy({ Vector3: V, Ray, Raycaster: Ray, PerspectiveCamera: Lens, CatmullRomCurve3: Curve, MathUtils: math, Group: Thing, Mesh: Mesh2, Sprite: Thing, Scene: Thing, Line: Thing }, { get: (t, k) => t[k] ?? U });
// STRICT=1: with stand-ins that throw when three.js would (strict3.cjs)
const strict = !!process.env.STRICT, kit = strict ? new Proxy(require('./strict3.cjs'), { get: (t, k) => k in t ? t[k] : (() => { throw new Error(`THREE has no ${String(k)}`); })() }) : THREE;
const store = JSON.parse(process.env.STORE ?? '{}'), storage = new Proxy({ getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } }, { ownKeys: () => Object.keys(store), getOwnPropertyDescriptor: (t, k) => ({ enumerable: true, configurable: true, value: store[k] }) });
store['cows-align-fresh'] ??= '2026-12-24';
let code = src.replace(/let THREE;[\s\S]*?\n}\n/, '').replace(/requestAnimationFrame\(frame\);\s*$/, '');
code = code.replace('const sfx = {', 'const calls = {}; const sfx_ = {').replace('\n// ---------- Moosic', '\nconst sfx = new Proxy({}, { get: (t, k) => { if (!(k in sfx_)) throw new Error(`no sound ${String(k)}`); return () => { calls[k] = (calls[k] ?? 0) + 1; }; } });\n// ---------- Moosic');
const lets = ['state', 'time', 'worldTime', 'stage', 'ground', 'jumpKind', 'rollTime', 'facing', 'yaw', 'pull', 'song', 'flatTime', 'safeTime', 'loaded', 'low', 'swapped', 'jumpBuffer', 'rollBuffer', 'yawGoal', 'reached', 'spawnYaw', 'lastFloor', 'warpTo', 'height', 'coyote'];
module.exports = new Function('THREE', 'document', 'window', 'devicePixelRatio', 'innerWidth', 'innerHeight', 'localStorage', 'addEventListener', 'location', 'requestAnimationFrame', 'AudioContext', 'U', `${strict ? '"use strict";' : ''}${code}
return { platforms, stages, cosmos, plains, peaks, works, pos, vel, spawn, keys, saved, ufo, goldBells, hatch, tractors, lasers, swaps, eyes, twinkles, comets, orbits, knives, icicles, cannons, jets, hoops, trampolines, calls, dreams, FIELD, bigBell,
  play, enter, step, movePlatforms, animate, frame, respawn, touchBigBell, callUfo, setUfo, objective, showBook, stageOf, overXZ, lightSky, camera, headX, headZ, night, bellIsThere, isBeaten, takePicture,
  ${lets.map(n => `get ${n}() { return ${n}; }, set ${n}(v) { ${n} = v; }`).join(', ')} };`)(kit, U, U, 1, 1, 1, storage, () => {}, U, () => {}, U, U);
module.exports.store = store;
