// Stages 3 and 4 made again. Stage 3 is stage4desert.js and Stage 4 is stage3new.js: the two have changed places. Milk puts out fire. Runs after long14.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };
const cut = (from, to, b) => { const i = s.indexOf(from), j = s.indexOf(to, i); if (i < 0 || j < 0) throw new Error('cut ' + from); s = s.slice(0, i) + b + s.slice(j); };
swap('// ---------- Stage 2: Frosty Peaks ----------', fs.readFileSync('mountain.js', 'utf8') + '// ---------- Stage 2: Frosty Peaks ----------');
cut('// ---------- Stage 3: Mount Moocano ----------', '// From each summit back to the square', fs.readFileSync('stage4desert.js', 'utf8') + fs.readFileSync('stage3new.js', 'utf8'));
cut('// ---------- Stage 4: The Milkworks ----------', 'stagePad(volcanoTop, 4, 10.1, 41, works);', '');

// Fire that never stops on its own (`always`), and fire that milk has put out until the time `out`
swap('burn = 0.4, high = JET_HIGH } = {}) {', 'burn = 0.4, high = JET_HIGH, always = false, reach = JET_R + 0.4 } = {}) {');
swap('jets.push({ x, y, z, yaw, late, every, burn, high, mesh, power: 0 });', 'jets.push({ x, y, z, yaw, late, every, burn, high, always, reach, mesh, power: 0, out: -9 });');
swap('  const t = (worldTime / j.every + j.late) % 1, start = 1 - j.burn;', `  if (worldTime < j.out) return 0;
  if (j.always) return Math.min(1, (worldTime - j.out) * 1.5) * (0.95 + 0.05 * Math.sin(worldTime * 17 + j.x + j.z));
  const t = (worldTime / j.every + j.late) % 1, start = 1 - j.burn;`);
swap('Math.hypot(pos.x - j.x, pos.z - j.z) < JET_R + 0.4 &&', 'Math.hypot(pos.x - j.x, pos.z - j.z) < j.reach &&');
swap('  if (milkTime > 0) { milkTime -= dt; squirt(); }', '  if (milkTime > 0) { milkTime -= dt; squirt(); douse(); }');
swap('  for (const p of peppers) p.away = 0;', '  for (const p of peppers) p.away = 0;\n  for (const j of jets) j.out = -9;');

// A mountain is no platform: it has its own way to stop the cow, and the camera stays out of it
swap('  if (pos.y < WATER_Y) {\n    burst(pos.x, WATER_Y, pos.z', `  if (hitMountain()) {
    const m = mountainHere(pos.x, pos.z), wet = runsAt(m, pos.x, pos.z);
    burst(pos.x, pos.y, pos.z, 20, wet ? m.splash : m.dust, 1.8);
    if (wet && m.burns) sfx.burn(); else sfx.hit();
    respawn();
  } else if (pos.y < WATER_Y) {
    burst(pos.x, WATER_Y, pos.z`);
swap('  return Math.max(free, 2);', `  for (let far = 1; far < free; far += 0.5) {
    if (mountainAt(camTarget.x + direction.x * far, camTarget.z + direction.z * far) > camTarget.y + direction.y * far - 0.5) free = far - 0.5;
  }
  return Math.max(free, 2);`);

swap('  for (const i of icicles) moveIcicle(i);', '  for (const i of icicles) moveIcicle(i);\n  for (const b of bombs) moveBomb(b);');
fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.match(/<script type="module">([\s\S]*?)<\/script>/)[1]);
console.log('long15 done');
