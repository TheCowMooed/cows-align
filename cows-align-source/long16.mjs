// The Milkworks is gone, with all of its machines, and the things that Moojave Desert is made of work. Runs after long15.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };
const cut = (from, to, b = '') => { const i = s.indexOf(from), j = s.indexOf(to, i); if (i < 0 || j < 0 || s.indexOf(from, i + 1) >= 0) throw new Error('cut ' + from); s = s.slice(0, i) + b + s.slice(j); };
const part = (from, to) => { const i = s.indexOf(from), j = s.indexOf(to, i); if (i < 0 || j < 0) throw new Error('part ' + from); return s.slice(i, j); };

// ----- The machines -----
cut('// A big wheel to ride. It turns', '// Wind that blows across a lane from the left');
const hide = part('const COWHIDE = ', '\n\n// Conveyor belts carry');
cut('// ---------- Machines of the milk factory ----------', '// Milk can cannons. The cow gets in', `// ---------- Cannons and bottles, for the main square ----------\n// Spotted like a cow\n${hide}\n\n`);
cut('// Full milk pails that swing across', '// Things to look at: big bottles of milk');
swap('// Things to look at: big bottles of milk, tanks and pipes\n', '// Big bottles of milk to look at\n');
cut('// A round tank out of the sea', 'function fence(');
swap('// Every stage is a path that keeps turning right, around the summit it ends on. The later stages wind further in.\n', '// The stages on mountains are paths that keep turning right, around the summit they end on. The desert one winds.\n');

swap('  for (const w of wheels) w.frame.rotation.x = -worldTime * w.speed;\n', '');
swap('  for (const p of presses) movePress(p);\n', '');
cut('  for (const a of pails) {', '  for (const c of cannons) {', `  for (const r of riders) moveRider(r);
  for (const p of pumps) movePump(p);
  for (const p of trampolines) moveTrampoline(p, dt);
  for (const b of bigBalls) moveBigBall(b, dt);
  for (const c of carousels) moveCarousel(c);
  for (const s of stompers) moveStomper(s);
  for (const t of charges) moveCharge(t, dt);
`);
swap("    if (p.flood) riseLava(p, dt);\n", "    if (p.flood) riseLava(p, dt);\n    if (p.quick) moveQuicksand(p, dt);\n");
cut('function movePress(p) {', '// Cracked ice and planks shake, fall apart');
cut('function touchPails() {', 'let toldCannon = false;');

for (const name of ['flip', 'clang']) cut(`  ${name}: () => {`, '\n', '\u0000');
s = s.split('\u0000\n').join('');
swap('  hit: () => {', `  fuse: () => { for (let i = 0; i < 6; i++) tone('square', 1900, 2600, 0.12, 0.025, i * 0.28); },
  boom: () => { tone('sawtooth', 110, 28, 0.9, 0.4); tone('square', 220, 40, 0.4, 0.25); tone('sawtooth', 800, 60, 0.3, 0.12); },
  gulp: () => { tone('sine', 280, 70, 0.5, 0.22); tone('sine', 190, 60, 0.4, 0.14, 0.25); },
  hit: () => {`);
cut('const BOUNCE = 14, HIGH_BOUNCE = 21;', 'const LONG_FALL = 26;');
swap('// flattened by a press while above 0', '// flattened while above 0');
swap("'steam' (out of a vent), 'bounce' (off cream), 'shot' (out of a cannon) or 'hit' (by a snowball, fire or pail)",
  "'steam' (out of a vent), 'shot' (out of a cannon), 'blast' (up from dynamite),\n// 'bounce' (off a trampoline) or 'hit' (by a snowball, fire or a cactus)");
swap('  flipSide = 0;\n  flips.forEach(showFlip);\n', '');

// ----- What the cow does -----
swap('  stackHay();\n  resetPeaks();\n', '  stackHay();\n  resetPeaks();\n  resetCharges();\n  carried.set(0, 0, 0);\n');
cut('  if (underPress()) {', '  // Camera-relative movement');
swap('const topSpeed = (low && ground ? CRAWL_SPEED : SPEED) * pace;', 'const topSpeed = (low && ground ? CRAWL_SPEED : SPEED) * pace * (ground?.quick ? QUICK_PACE : 1);');
cut('    if (ground?.belt) {   // takes the push of the belt along', '    jumpBuffer = coyote = 0;\n    rollTime = Math.min(rollTime, 0);   // jumping ends a roll early');
swap("  if (rollTime > 0 || jumpKind === 'kick' || jumpKind === 'dive') smashPanes();\n", "  if (rollTime > 0 || jumpKind === 'kick' || jumpKind === 'dive') smashPanes();\n  if (rollTime > 0 || jumpKind === 'kick' || jumpKind === 'dive') lightCharges();\n");
swap('  if (ground?.belt) {\n    blow.x += ground.belt.x;\n    blow.z += ground.belt.z;\n  }\n', `  if (!ground) blow.add(carried);
  else if (ground.pace) carried.copy(ground.pace);
  else carried.set(0, 0, 0);
`);
cut('  if (ground?.cream !== undefined) {', '  const vent = ground && vents.find(', '  if (ground?.bed) bounceUp();\n\n');
swap('  if (hitMountain()) {\n', `  if (ground?.quick && ground.base.y - ground.y > QUICK_DEEP) {
    burst(pos.x, ground.base.y, pos.z, 16, ground.dust, 1.8);
    sfx.gulp();
    respawn();
  } else if (hitMountain()) {
`);
swap('!ground.lava && !ground.press && !ground.belt && ground.flip === undefined) landHere();', '!ground.lava && !ground.quick && !ground.charge && !ground.act) landHere();');
swap('  touchPails();\n  getInCannon();\n  if (loaded) return;\n', '  touchCacti();\n  touchHoops();\n  touchStomps();\n  getInCannon();\n  if (loaded) return;\n');

cut('  for (const p of creams) {', '  if (stage) return;\n  for (const c of cubes) c.mesh.rotation');
// ----- The way there, and the corner of the square to practice in -----
// Moojave Desert comes third, and Mount Moocano last. Moocano keeps the times that the player has, which are saved under its old number.
swap('stagePad(peaksTop, 4, 0, 22.2, volcano);', 'stagePad(peaksTop, 4, 0, 22.2, desert);');
swap('stagePad(volcanoTop, 4, 10.1, 41, works);', 'stagePad(desertTop, -4, 63, 138, null);\nstagePad(desertTop, 4, 63, 138, volcano);');
swap("-stage-${number}`, best: 0 };", "-stage-${o.was ?? number}`, best: 0 };");
cut('  // South-west: the machines. Belts', '  // Snowballs\n', `  // South-west: what the desert is full of. Quicksand first, and it does swallow the cow.
  quicksand(layout(0, LOBBY_Z, 0, DESERT), -10.25, 1.5, -26, 7, 13);
  // Dynamite that throws the cow up onto a high block
  rug(-20, -26, 5, 5);
  dynamite(plaza, -20, 0.06, -26);
  block(-20, 7.6, -31.5, 5, 5);
  // A trampoline, and a burning hoop on the way from there to a block
  rug(-29, -27, 6, 6);
  trampoline(plaza, -29, 1.4, -27);
  hoop(plaza, -29, 6.9, -22.2, 2.5, 6.8);
  block(-29, 4, -17, 5, 5);
  // Cacti, and an oil pump to ride
  rug(-38, -7.5, 9, 6);
  for (const [x, depth] of [[-40.5, -6.2], [-38, -9], [-35.5, -6.2]]) cactus(plaza, x, 0.06, depth);
  rug(-9, -40, 5, 5);
  pump(plaza, -9, 3.2, -40, { amp: 2.2, speed: 1.2, side: -1, down: 8.6 });
`);
cut('  // Wheels of cheese\n', '  // The cannon in the south-west shoots');
swap('[-20, 1.4, -38.4], [-27.5, 6, -29.5], [-27.5, 6.4, -14], [-7.5, 4.75, -40],', '[-10.25, 1.5, -26], [-20, 7.6, -31.5], [-29, 4, -17], [-9, 5.4, -40],');

fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.match(/<script type="module">([\s\S]*?)<\/script>/)[1]);
console.log('long16 done');
