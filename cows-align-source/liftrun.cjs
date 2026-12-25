// The room with the lift, with its real code and a simple stand-in for the cow: when it leaves, when the clock starts, and that nobody gets stuck
const fs = require('fs'), src = fs.readFileSync('long.check.mjs', 'utf8');
const pick = n => { const i = src.indexOf(`\nfunction ${n}(`); if (i < 0) throw new Error(n); return src.slice(i, src.indexOf('\n}\n', i) + 3); };
const code = src.match(/^const lift = .*$/m)[0] + ['shift', 'callLift', 'inLiftRoom', 'moveLift'].map(pick).join('\n');
// x is across, z = -depth; the lift is at depth 8.5
const run = (name, act, sec = 12, start = true) => new Function('act', 'name', 'sec', 'start', `
  const THREE = { MathUtils: { clamp: (v, a, b) => Math.min(b, Math.max(a, v)), smoothstep: (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); } } };
  const pos = { x: 0, y: 0.3, z: -8.5, set(x, y, z) { Object.assign(this, { x, y, z }); } }, sounds = [], sfx = { bell: () => sounds.push('bell ' + now.toFixed(1)), thud: () => sounds.push('leaves ' + now.toFixed(1)) };
  const works = { spot: (x, d) => [x, -d], where: (x, z) => [x, -z] }; let ground = null, flying = false, now = 0, vy = 0, clock = 0, head = 0;
  ${code}
  lift.p = { x: 0, y: 0, z: -8.5, h: 1.2, w: 6.9, d: 6.9, base: { y: 0 }, delta: { x: 0, y: 0, z: 0 }, group: { position: { set() {} } } }; lift.rails = { scale: {} };
  callLift(start); const p = lift.p, dt = 1 / 120, out = [];
  for (; now < sec; now += dt) {
    moveLift(dt); if (!lift.on) clock += dt;
    if (ground) pos.y += ground.delta.y;
    const m = act(now, pos, lift) ?? {}; flying = !!m.fly;
    pos.x += (m.x ?? 0) * dt; pos.z -= (m.d ?? 0) * dt; if (m.at) pos.set(...m.at);
    if (flying) { ground = null; vy = 0; continue; }
    if (ground && m.jump) { vy = 12; ground = null; }
    const depth = -pos.z, hole = Math.abs(pos.x) < 3.5 + 0.55 && Math.abs(depth - 8.5) < 3.5 + 0.55, over = Math.abs(pos.x) < 4 && Math.abs(depth - 8.5) < 4;
    if (pos.y < -1 && !(Math.abs(pos.x) < 2.95 && Math.abs(depth - 8.5) < 2.95) && pos.y + 1.5 > -1) { head++; pos.y = -2.5; vy = Math.min(vy, 0); }   // the ceiling
    vy -= 30 * dt; pos.y += vy * dt; ground = null;
    const floors = [over && p, { y: -7.4, delta: { y: 0 }, no: Math.abs(pos.x) < 2.95 && Math.abs(depth - 8.5) < 2.95 }, { y: -8.65, delta: { y: 0 } }, { y: 0, delta: { y: 0 }, no: Math.abs(pos.x) < 2.95 && Math.abs(depth - 8.5) < 2.95 }].filter(f => f && !f.no);
    for (const f of floors) if (vy <= 0 && pos.y < f.y && pos.y > f.y - 0.55) { pos.y = f.y; vy = 0; ground = f; }
  }
  console.log(name.padEnd(34), sounds.join(', ').padEnd(26), 'clock ran', clock.toFixed(1), 's of', sec, '| cow at', [pos.x, pos.y, -pos.z].map(v => v.toFixed(1)).join(', '), '| lift', p.y.toFixed(1), '| bumped the ceiling', head);
`)(act, name, sec, start);
const walk = (t, pos) => t > 2 && -pos.z < 8.5 ? { d: 8 } : {};
run('waits 2 s, then walks on', walk);
run('never gets on', () => ({}));
run('runs ahead all the time', (t, pos) => -pos.z < 13 || pos.y > -1 ? { d: 8 } : {}, 5);
run('stands on, then runs to the side', (t, pos, l) => t < 1.2 ? { d: 8 } : l.t > 0 && l.t < 0.95 ? { x: 8 } : {});
run('jumps all the way up', (t, pos) => ({ ...walk(t, pos), jump: true }));
run('flies out of the room', t => t < 1 ? {} : t < 1.1 ? { fly: true, at: [9, 5, -8] } : {});
run('flies in later', (t, pos, l) => t < 1 ? {} : t < 1.1 ? { fly: true, at: [0, -5, 0] } : t > 6 && -pos.z < 8.5 ? { d: 8 } : {}, 14, false);
run('flies in, under the lift', (t, pos, l) => t < 1 ? {} : t < 1.1 ? { fly: true, at: [0, -6, -8.5] } : t < 4 ? {} : t < 5 ? { d: -8, jump: true } : t > 9 && -pos.z < 8.5 ? { d: 8 } : {}, 16, false);
run('starts over with R', () => ({}), 3, false);
