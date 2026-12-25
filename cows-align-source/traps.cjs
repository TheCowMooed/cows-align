// On paper only: which boxes the picnic places, with stand-ins for all graphics
const fs = require('fs');
const all = fs.readFileSync('long.check.mjs', 'utf8');
const known = new Set([...all.matchAll(/(?:^|\n)(?:const|let|function|class) +([\w$]+)/g)].map(m => m[1]));
for (const m of all.matchAll(/(?:^|\n)(?:const|let) ([^\n]*)/g)) for (const n of m[1].matchAll(/(?:^|, )([\w$]+) = /g)) known.add(n[1]);
for (const m of all.matchAll(/\n(?:const|let) \{([^}]*)\}/g)) m[1].split(',').forEach(n => known.add(n.split(':').pop().trim()));
const U = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'length' ? 0 : U, apply: () => U, construct: () => U, set: () => true });
const L = 22.5, boxes = [], cans = [], unknown = new Set(), used = new Set(), pads = [];
const layout = (ox, oz, yaw) => {
  const c = Math.round(Math.cos(yaw)), s = Math.round(Math.sin(yaw)), spot = (x, d) => [ox + x * c - d * s, oz - x * s - d * c];
  return { yaw, level: 0, spot, land(x, top, depth, w, d, o = {}) { const [px, pz] = spot(x, depth); if (o.look) o.look(U, w, o.h, d, {}); const b = { x: px, depth: L - pz, top, w: c ? w : d, d: c ? d : w, h: o.h, o, line: new Error().stack.split('\n').filter(l => /picnic|<anonymous>/.test(l)).slice(1, 4).map(l => (l.match(/:(\d+):\d+\)?$/) ?? [])[1]).join('<') }; boxes.push(b); return b; } };
};
const own = { platforms: { length: 1000 }, layout, LOBBY_Z: L, SQUARE: 52, FLOOR: 10, Math, Array, Object, Set, stages: [[1, 0], [2, Math.PI / 2], [3, Math.PI], [4, -Math.PI / 2]].map(([number, yaw]) => ({ number, yaw })),
  glsl: () => 'x', paintedColor: () => U, noDrop: g => g, pick: (a, b) => (a + b) / 2, undefined, makeTeleporter: (x, y, z) => pads.push([x, y, L - z]), makeSign: () => U,
  cannon: (l, x, top, depth) => pads.push(['cannon', x, top, depth]), trampolines: [], console };
const scope = new Proxy(own, { has: (t, k) => typeof k === 'string' && k !== 'scope', get: (t, k) => { if (k === Symbol.unscopables) return undefined; if (k in t) return t[k]; if (!known.has(k) && k !== 'THREE') unknown.add(k); used.add(k); return U; }, set: (t, k, v) => (t[k] = v, true) });
const code = ['picnic1.js', 'picnic2.js', 'picnic3.js'].map(f => fs.readFileSync(f, 'utf8')).join('');
new Function('scope', `with (scope) { (function () { ${code}\n this.out = { cubes }; }).call(scope); }`)(scope);
console.log('unknown names:', [...unknown].join(' ') || 'none');
const start = all.indexOf('// ---------- Main square (the lobby): a giant picnic');
const late = [...used].filter(k => { if (new RegExp(`\\nfunction ${k.replace('$', '\\$')}\\(`).test(all)) return false; const i = all.search(new RegExp(`\\n(?:const|let) [^\\n]*\\b${k.replace('$', '\\$')}\\b`)); return i > start; });
console.log('used before they exist:', late.join(' ') || 'none');
console.log('used:', [...used].join(' '));
console.log(boxes.length, 'boxes;', own.out.cubes.length, 'cubes');
const floor = b => b.top === 0, solid = boxes.filter(b => !floor(b) && !(b.x === 0 && b.depth === 0 && b.o.look));
const corner = b => { const dx = Math.max(0, Math.abs(b.x) - b.w / 2), dz = Math.max(0, Math.abs(b.depth) - b.d / 2); return [Math.hypot(dx, dz), Math.hypot(Math.abs(b.x) + b.w / 2, Math.abs(b.depth) + b.d / 2)]; };
const show = b => `x ${b.x.toFixed(1)} depth ${b.depth.toFixed(1)} top ${b.top.toFixed(2)} ${b.w.toFixed(1)}x${b.d.toFixed(1)}`;
const list = (name, l) => console.log(name + ':', l.length ? '\n  ' + l.slice(0, 8).map(show).join('\n  ') : 'none');
list('in the way of the ants (18.9..23.2)', solid.filter(b => { const [n, f] = corner(b); return n < 23.2 && f > 19.3; }));
list('on a ribbon', solid.filter(b => { const [n] = corner(b); return n > 23 && Math.min(Math.abs(b.x) - b.w / 2, Math.abs(b.depth) - b.d / 2) < 3 && Math.max(Math.abs(b.x), Math.abs(b.depth)) < 45; }));
list('on the hatch', solid.filter(b => Math.abs(b.x + 36) < 6.5 + b.w / 2 && Math.abs(b.depth - 36) < 6 + b.d / 2));
list('over the edge of the cloth', solid.filter(b => Math.max(Math.abs(b.x) + b.w / 2, Math.abs(b.depth) + b.d / 2) > 45.6 && Math.min(Math.abs(b.x), Math.abs(b.depth)) > 8 && b.x < 50));
// The height under every cube: is it on something, and not inside of anything
for (const c of own.out.cubes) {
  const x = c.x, d = L - c.z, under = boxes.filter(b => Math.abs(x - b.x) < b.w / 2 && Math.abs(d - b.depth) < b.d / 2 && !b.o.move);
  const inside = under.filter(b => b.top > c.y + 0.35 && b.top - b.h < c.y + 0.9), rest = Math.max(...under.filter(b => b.top <= c.y + 0.35).map(b => b.top));
  if (inside.length || Math.abs(rest - c.y) > 0.4) console.log(`cube ${x.toFixed(1)}, ${c.y}, ${d.toFixed(1)}: rests on ${rest}, inside ${inside.map(show).join(' | ') || 'nothing'}`);
}
console.log('\n=== traps');
const STEP = 0.25, R = 0.55, LOW = 1, JUMP = 2.4, still = boxes.filter(b => !b.o.move && !b.o.crack), over = (b, x, d) => Math.abs(x - b.x) < b.w / 2 + R && Math.abs(d - b.depth) < b.d / 2 + R;
const near = new Map();
const at = (x, d) => { const k = x + ',' + d; let l = near.get(k); if (!l) near.set(k, l = still.filter(b => over(b, x, d))); return l; };
const free = (x, d, y, h) => !at(x, d).some(b => y < b.top - 0.3 && y + h > b.top - b.h + 0.1);
const key = (x, d, y) => `${x},${d},${y.toFixed(2)}`, spots = new Map();
for (let x = -51; x <= 51; x += STEP) for (let d = -51; d <= 51; d += STEP) for (const y of new Set(at(x, d).map(b => b.top))) if (free(x, d, y, LOW)) spots.set(key(x, d, y), [x, d, y]);
// A spot leads to a neighbor with a floor no more than a jump higher, if there is room to get there
const queue = [], ok = new Set(), back = new Map();
for (const [k, [x, d, y]] of spots) for (const [ox, od] of [[STEP, 0], [-STEP, 0], [0, STEP], [0, -STEP]]) {
  const nx = x + ox, nd = d + od;
  for (const y2 of new Set(at(nx, nd).map(b => b.top))) {
    const k2 = key(nx, nd, y2); if (!spots.has(k2) || y2 - y > JUMP + 0.3) continue;
    const top = Math.max(y, y2); if (!free(x, d, top, LOW) || (y2 > y + 0.3 && !free(x, d, y, 1.5))) continue;
    if (!back.has(k2)) back.set(k2, []); back.get(k2).push(k);
  }
}
const home = key(0, -29, 0); ok.add(home); queue.push(home);
while (queue.length) for (const k of back.get(queue.pop()) ?? []) if (!ok.has(k)) { ok.add(k); queue.push(k); }
const stuck = [...spots].filter(([k]) => !ok.has(k)).map(([, v]) => v);
console.log(spots.size, 'spots,', stuck.length, 'with no way back to the start');
const groups = {}; for (const [x, d, y] of stuck) (groups[`${Math.round(x / 4) * 4}, ${Math.round(d / 4) * 4}, height ${y.toFixed(1)}`] ??= []).push(1);
console.log(Object.entries(groups).map(([k, l]) => `${k}: ${l.length}`).slice(0, 25).join('\n'));
