const log = console.log, out = []; console.log = () => {}; const { g, own, L } = require('./works.cjs'); console.log = log;
const { bottle, works, pos, vel } = g, dt = 1 / 120; g.stage = works;
const bad = [], good = v => Number.isFinite(v);
const all = () => { for (const p of own) if (![p.x, p.y, p.z, p.delta.x, p.delta.y, p.delta.z].every(good)) bad.push(p.order); };
let time = 0; const run = (sec, each = () => {}) => { for (let i = 0; i < sec * 120; i++) { time += dt; g.time = time; g.moveWorks(dt); g.riders.forEach(g.moveRider); each(time); } all(); };
pos.set(0, 50, 0); run(8); log('machines ran 8 s, broken numbers:', bad.length);
// Belts: bottles stay on their row, and leave no gap longer than the spacing
// Slices: where each is, and how long between two that pass one spot
let last = null, waits = []; run(40, t => { const s = g.slices.find(s => Math.abs(s.mesh === 0)); }); 
const depthOf = (lane, p) => lane.where(p.x, p.z)[1];
{ let seen = []; run(18, t => { g.slices.forEach((s, i) => { const d = depthOf(L.a, s.parts[0]); if (d < 90 && (s.was ?? 0) >= 90) seen.push(t.toFixed(1) + ' #' + i); s.was = d; }); }); log('slices past depth 90:', seen.join(', ')); }
{ let low = 9, high = -99; run(20, () => g.slices.forEach(s => { const d = depthOf(L.a, s.parts[0]), y = s.parts[0].y - 5; if (d > 69.6 && d < 112.6) { low = Math.min(low, y); high = Math.max(high, y); } })); log('feet of the slices over the belt, 3.4 is level:', low.toFixed(2), high.toFixed(2)); }
// Fountains: how high after each boost
for (const f of g.fountains) { g.resetWorks(); g.ground = f.p; const h = []; const boost = () => { pos.set(f.p.x, f.p.y + 2.5, f.p.z); g.pourMilk(); pos.set(0, 50, 0); }; for (let k = 0; k < 4; k++) { boost(); run(1.5); h.push((f.p.y - f.p.base.y).toFixed(1)); } run(4); log('fountain after boosts 1.5 s apart:', h.join(', '), 'of', f.high, '; 4 s later', (f.p.y - f.p.base.y).toFixed(1)); }
// Does a rising cookie ever catch a cow that is still going up in its boost?
{ const f = g.fountains[0]; let worst = 9; for (const start of [0.2, 0.6, 1.2, 2]) { g.resetWorks(); let y = f.p.base.y + start, v = 8; pos.set(f.p.x, y, f.p.z); g.pourMilk(); pos.set(0, 50, 0); g.ground = null; run(0.6, () => { v -= 30 * dt; y += v * dt; if (v > 0) worst = Math.min(worst, y - f.p.y); }); } log('closest while the cow still goes up:', worst.toFixed(2)); }
// Scales
for (const s of g.scales) { g.resetWorks(); g.ground = s.hang[0]; const r = []; for (const sec of [0.3, 0.3, 0.3, 0.3, 1]) { run(sec); r.push(`${(s.hang[0].y - s.hang[0].base.y).toFixed(1)}/${(s.hang[1].y - s.hang[1].base.y).toFixed(1)}`); } g.ground = null; run(1); const still = s.off; run(5); log('scale, at 0.3 0.6 0.9 1.2 2.2 s:', r.join(' '), '; 1 s after stepping off', still.toFixed(1), ', 6 s after', s.off.toFixed(1)); }
// Drawers: when each is far enough out to stand on
{ const rows = g.drawers.map(() => []); run(3.6, t => g.drawers.forEach((d, i) => { const back = Math.hypot(d.p.x - d.p.base.x, d.p.z - d.p.base.z); rows[i].push(back < 1.2 ? 1 : 0); })); log('drawers, one letter is 0.2 s, # is out:'); rows.forEach((r, i) => log(String(i < 4 ? i : i + 1).padStart(3), r.filter((_, k) => k % 24 === 0).map(v => v ? '#' : '.').join(''))); }
// Plates
{ const a = [], b = []; for (let t = 0; t < 6.4; t += 0.2) { g.time = t; a.push(g.plateIsHot(0) ? '#' : '.'); b.push(g.plateIsHot(1) ? '#' : '.'); } log('plates hot, set 0', a.join(''), ' set 1', b.join('')); }
{ const p = g.plates.find(p => p.plate === 0); g.time = 0.5; g.ground = p; g.safe = 0; pos.set(p.x, p.y, p.z); g.touchPlates(); log('on a hot plate:', g.jumpKind, 'thrown', L.a.where(p.x + vel.x, p.z + vel.z)[1] < L.a.where(p.x, p.z)[1] ? 'back' : 'AHEAD'); }
// Paddles: standing, rolling, jumping
{ const c = g.churns[1], t = 3; g.time = t; g.moveWorks(0); const hits = (up, low) => { let n = 0; for (let k = 0; k < 360; k++) { const a = k / 180 * Math.PI; pos.set(c.x + Math.sin(a) * 5, c.y + up, c.z + Math.cos(a) * 5); g.low = low; g.safe = 0; vel.set(0, 0, 0); g.touchPaddles(); if (vel.y) n++; } return n; }; log('second churn, how much of a circle hits: standing', hits(0, false), 'rolling', hits(0, true), 'jumping 1.2 up', hits(1.2, false), '2.1 up', hits(2.1, false)); g.low = false; }
// Knives
{ const k = g.knives[0]; let flat = 0, open = 0, n = 0; g.safe = 0; g.flat = 0; run(2.3, () => { n++; pos.set(k.x, k.floor, k.z); if (k.down === 0) open++; if (g.flat > 0) { flat++; g.flat = 0; } }); log(`knife: up for ${(open / n * 2.3).toFixed(1)} of 2.3 s, flattens in ${flat} steps`); pos.set(0, 50, 0); }
// The pipe
{ g.ground = null; const t = g.tubes[0]; pos.set(t.path[0].x, t.path[0].y - 0.9, t.path[0].z); g.getInTube(); let sec = 0; while (g.piped && sec < 20) { sec += dt; g.rideTube(dt); } log(`pipe: ${sec.toFixed(1)} s, comes out at ${[pos.x, pos.y, pos.z].map(v => v.toFixed(1))}, speed ${[vel.x, vel.y, vel.z].map(v => v.toFixed(1))}`); let y = pos.y, z = pos.z, v = vel.y; for (; y > 32 || v > 0; ) { v -= 30 * dt; y += v * dt; z += vel.z * dt; } log('lands at z', z.toFixed(1), '; the ground goes from -81.5 to -58.5'); }
// The bottle: fill time, glass
{ g.resetWorks(); pos.set(0, 50, 0); g.ground = bottle.rungs[0]; run(5); const at5 = bottle.level; run(30); log('milk after 5 s:', at5.toFixed(1), ', after 35 s:', bottle.level.toFixed(1), '; rung tops:', bottle.rungs.map(p => p.base.y.toFixed(0)).join(' ')); const keep = (r, y) => { pos.set(bottle.x + r, y, bottle.z); g.keepInBottle(); return (pos.x - bottle.x).toFixed(2); }; log('glass: 14.8 ->', keep(14.8, 60), ' 15.3 ->', keep(15.3, 60), ' neck 6.4 ->', keep(6.4, 81), ' above the rim 6.4 ->', keep(6.4, 84.2)); g.resetWorks(); pos.set(bottle.x + 1, 44, bottle.z + 14.9); g.keepInBottle(); log('in the way in:', (pos.z - bottle.z).toFixed(2)); pos.set(bottle.x, 42, bottle.z); log('in the milk:', g.inBottleMilk()); }
log('broken numbers at the end:', bad.length);
