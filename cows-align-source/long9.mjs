// Stage 2 made again, for roll-jumps and dives. Runs after long8.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };
const cut = (from, to, b) => { const i = s.indexOf(from), j = s.indexOf(to, i); if (i < 0 || j < 0) throw new Error('cut ' + from); s = s.slice(0, i) + b + s.slice(j); };
cut('// ---------- Stage 2: Frosty Peaks ----------', '// ---------- Stage 3: Mount Moocano ----------', fs.readFileSync('stage2new.js', 'utf8'));
swap('  for (const m of mills) m.rotation.z = -worldTime * MILL_SPEED;', `  for (const m of mills) m.rotation.z = -worldTime * MILL_SPEED;
  for (const i of icicles) moveIcicle(i);`);
swap("  if (rollTime > 0 || jumpKind === 'dive') smashHay();", "  if (rollTime > 0 || jumpKind === 'dive') smashHay();\n  if (jumpKind === 'dive') smashPanes();");
swap('  stackHay();\n', '  stackHay();\n  resetPeaks();\n');
fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.slice(s.indexOf('<script type="module">') + 22, s.lastIndexOf('</script>')));
console.log('stage 2 is made again');
