// No banners: words across the screen look bad to the user. Runs after long18.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };
const cut = (from, to) => { const i = s.indexOf(from), j = s.indexOf(to, i); if (i < 0 || j < 0 || s.indexOf(from, i + 1) >= 0) throw new Error(from.slice(0, 90)); s = s.slice(0, i) + s.slice(j); };

cut('  #banner {\n', '  #overlay {\n');
swap('<div id="banner"><span id="bannerStage"></span><b id="bannerPlace"></b></div>\n', '');
cut('// Big words across the screen for a moment\n', '// Makes a stage, or the main square if there is none, the place that the cow is in.');
swap('  if (to) { startRun(to); announce(`Stage ${to.number}`, to.place); } else enterSquare();\n', '  if (to) startRun(to); else enterSquare();\n');
swap("    if (f.on) { announce('Look down!', 'The lava is rising'); sfx.rumble(); }\n", '    if (f.on) sfx.rumble();\n');
swap('let toldCannon = false;\n', '');
swap("  if (!toldCannon) announce('In the can!', 'Space: fire');\n  toldCannon = true;\n", '');
swap("    if (cubes.every(q => q.eaten)) announce('Every last cube!', 'Sugar rush');\n", '');
swap("      const count = set.bells.filter(q => q.rung).length;\n      announce('Cowbells', `${count} / ${set.bells.length}`);\n      if (count === set.bells.length) set.since = 0;\n",
  '      if (set.bells.every(q => q.rung)) set.since = 0;\n');
swap("    announce('Too hot to burn!', stage ? 'Run on the lava' : 'Full speed!');\n", '');
swap('// The bell of the tower rings when the cow jumps into it, and the island far out says what it is\nlet inZone = false;\nfunction lookAround() {\n', '// The bell of the tower rings when the cow jumps into it\nfunction touchBigBell() {\n');
swap("  if (ground === zone && !inZone) announce('You found the', 'Udderly Awesome Zone');\n  if (ground) inZone = ground === zone || inZone && pos.y < 8 && pos.x > 45;\n", '');
s = s.replaceAll('lookAround();', 'touchBigBell();');
s = s.replace(/^let zone;.*\n/m, '').replace(/^(\s*)zone = /m, '$1');
for (const w of ['announce', 'inZone', 'toldCannon', 'bannerStage', 'lookAround']) if (s.includes(w)) throw new Error('left over: ' + w);
if (/\bzone\b\s*(=|;)/.test(s)) throw new Error('zone');

fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.match(/<script type="module">([\s\S]*?)<\/script>/)[1]);
console.log('long19 done');
