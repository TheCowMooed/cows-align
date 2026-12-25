// Stage 1 made again as Grassy Plains, which takes only jumps and rolls. Runs after long7.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };
const cut = (from, to, b) => { const i = s.indexOf(from), j = s.indexOf(to, i); if (i < 0 || j < 0) throw new Error('cut ' + from); s = s.slice(0, i) + b + s.slice(j); };
cut('// ---------- Stage 1: Sugar Hills ----------', '// ---------- Stage 2: Frosty Peaks ----------', fs.readFileSync('stage1.js', 'utf8'));
swap('stagePad(hillsTop, 4, 26.8, 94.5, peaks);', 'stagePad(plainsTop, 5, 12.4, 83.5, peaks);');
// Fences can also stand along a lane that runs sideways
swap('const along = d > w, length', 'const along = (d > w) !== (Math.abs(Math.sin(lane.yaw)) > 0.5), length');
swap('  for (const w of wheels) w.frame.rotation.x = -worldTime * w.speed;', `  for (const w of wheels) w.frame.rotation.x = -worldTime * w.speed;
  for (const m of mills) m.rotation.z = -worldTime * MILL_SPEED;`);
swap('  feelWind();', `  if (rollTime > 0 || jumpKind === 'dive') smashHay();
  feelWind();`);
swap('  for (const p of peppers) p.away = 0;', `  for (const p of peppers) p.away = 0;
  stackHay();`);
fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.slice(s.indexOf('<script type="module">') + 22, s.lastIndexOf('</script>')));
console.log('stage 1 is Grassy Plains');
