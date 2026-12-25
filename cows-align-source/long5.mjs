// Stage 4 with its machines, and the new square. Runs after long4.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };
const cut = (from, to, b) => { const i = s.indexOf(from), j = s.indexOf(to, i); if (i < 0 || j < 0) throw new Error('cut ' + from); s = s.slice(0, i) + b + s.slice(j); };

// ---------- Page ----------
swap(`  #hud #fly {`, `  #cans.cubes::before { width: 14px; height: 14px; vertical-align: -1px; background: linear-gradient(135deg, #fff 50%, #cfdcea 50%); }
  #hud #fly {`);

// ---------- Placing ----------
cut(`const LOBBY_Z = 37, SQUARE_W`, `const stages = [];`, `const LOBBY_Z = 22.5, SQUARE = 48;   // the main square: its middle is at x = 0 and this z, and this is how far it goes to each side
`);
swap(`// The far side of a corner, where the path turns right`, fs.readFileSync('machines.js', 'utf8') + `// The far side of a corner, where the path turns right`);
cut(`// ---------- Main square (the lobby) ----------`, `// Milk fountain: a basin`, fs.readFileSync('stage4.js', 'utf8') + fs.readFileSync('square.js', 'utf8'));
// The fountain is out in the north-east now
{
  const from = s.indexOf('// Milk fountain: a basin'), to = s.indexOf('// ---------- Practice areas ----------', from), old = s.slice(from, to);
  const moved = old.split('0, 0, LOBBY_Z, scene').join('FOUNTAIN_X, 0, FOUNTAIN_Z, scene').split('0, POOL_Y, LOBBY_Z, scene').join('FOUNTAIN_X, POOL_Y, FOUNTAIN_Z, scene')
    .split('0, 2.29, LOBBY_Z, scene').join('FOUNTAIN_X, 2.29, FOUNTAIN_Z, scene').split('platform(x, top, LOBBY_Z + z').join('platform(FOUNTAIN_X + x, top, FOUNTAIN_Z + z');
  if (moved.includes('LOBBY_Z')) throw new Error('fountain');
  s = s.slice(0, from) + moved.replace('const POOL_Y', 'const FOUNTAIN_X = 24, FOUNTAIN_Z = LOBBY_Z - 12;\nconst POOL_Y') + s.slice(to);
}
swap("toss(MILK, Math.cos(a) * SPLASH, POOL_Y + 0.08, LOBBY_Z + Math.sin(a) * SPLASH,", "toss(MILK, FOUNTAIN_X + Math.cos(a) * SPLASH, POOL_Y + 0.08, FOUNTAIN_Z + Math.sin(a) * SPLASH,");
swap("spawn.set(0, 0.3, LOBBY_Z + 13);", "spawn.set(0, 0.3, LOBBY_Z);");
// Every stage is as far from the middle of the square, and too far to jump to
swap("place: 'Sugar Hills', x: 0, z: -30,", "place: 'Sugar Hills', x: 0, z: -61.5,");
swap("return [Math.cos(a) * r, pick(low, high), 8 + Math.sin(a) * r];", "return [Math.cos(a) * r, pick(low, high), 22.5 + Math.sin(a) * r];");
// The bell, the screens and the island
swap("let fountainClock = 0;", `// The bell of the tower rings when the cow jumps into it, and the island far out says what it is
let inZone = false;
function lookAround() {
  if (bigBell.userData.swing < 2 && Math.hypot(pos.x, pos.z - LOBBY_Z) < 2.6 && Math.abs(pos.y - 16) < 1.7) {
    bigBell.userData.swing = 3;
    burst(pos.x, pos.y + 1, pos.z, 20, 0xf2c230);
    sfx.bell();
  }
  if (ground === zone && !inZone) announce('You found the', 'Udderly Awesome Zone');
  if (ground) inZone = ground === zone || inZone && pos.y < 8 && pos.x > 45;
}

let fountainClock = 0;`);
swap("  milkPool.position.y =", `  const { userData } = bigBell;
  userData.swing = Math.max(0, userData.swing - dt);
  bigBell.rotation.z = Math.sin(worldTime * 1.3) * 0.05 + Math.sin(worldTime * 7) * 0.13 * userData.swing;
  screens.forEach((m, i) => { m.material.map = films[(Math.floor(worldTime / 6) + i) % films.length]; });
  milkPool.position.y =`);
cut(`// ---------- Practice areas ----------`, `// ---------- Grass, flowers, rocks and icicles ----------`, fs.readFileSync('practice.js', 'utf8'));
// A sign can also be a banner in a color, with white writing
swap(`function makeSign(x, y, z, w, h, lines, yaw = 0, post = 0) {
  const texture = drawTexture(512, Math.round(512 * h / w), () => {});`, `function makeSign(x, y, z, w, h, lines, yaw = 0, post = 0, banner = null) {
  const px = banner ? 1024 : 512, texture = drawTexture(px, Math.round(px * h / w), () => {});`);
swap(`    c.fillStyle = '#fff6dc';
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = '#3b2a1a';
    c.textAlign`, `    c.fillStyle = banner ?? '#fff6dc';
    c.fillRect(0, 0, canvas.width, canvas.height);
    if (banner) {
      c.strokeStyle = '#ffffff';
      c.lineWidth = 8;
      c.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);
      c.shadowColor = '#0009';
      c.shadowBlur = 8;
    }
    c.fillStyle = banner ? '#ffffff' : '#3b2a1a';
    c.textAlign`);
swap("c.font = `bold ${Math.min(60, canvas.height / (lines.length + 1) * 0.85)}px", "c.font = `bold ${Math.min(px * 0.117, canvas.height / (lines.length + 1) * 0.85)}px");
swap(`c.fillText(line, 256, canvas.height * (i + 1) / (lines.length + 1), 480));`, `c.fillText(line, px / 2, canvas.height * (i + 1) / (lines.length + 1), px * 0.92));
    c.shadowBlur = 0;`);
swap("s.writeSign([`Stage ${s.number}: ${s.place}`, s.best", "s.writeSign([`Stage ${s.number}: ${s.place}`, `Difficulty: ${GRADES[s.number - 1][0]}`, s.best");

// ---------- Sound and state ----------
swap(`  steam: () => {`, `  flip: () => { tone('square', flipSide ? 520 : 390, flipSide ? 780 : 580, 0.09, 0.05); },
  bounce: () => { tone('sine', 190, 620, 0.22, 0.2); tone('triangle', 380, 900, 0.16, 0.06, 0.05); },
  thud: () => { tone('square', 110, 38, 0.22, 0.2); tone('triangle', 420, 120, 0.09, 0.08); },
  flat: () => { tone('sawtooth', 300, 45, 0.5, 0.22); tone('square', 90, 40, 0.3, 0.2); },
  load: () => { tone('triangle', 260, 180, 0.12, 0.14); tone('square', 900, 700, 0.06, 0.05, 0.08); },
  shoot: () => { tone('square', 150, 40, 0.35, 0.28); tone('sawtooth', 700, 90, 0.3, 0.1); },
  clang: () => { tone('square', 620, 560, 0.35, 0.1); tone('triangle', 930, 850, 0.5, 0.14); },
  steam: () => {`);
swap(`const LONG_FALL = 26; `, `const BOUNCE = 14, HIGH_BOUNCE = 21;           // upward speed off whipped cream, and with Space held
const LONG_FALL = 26; `);
swap(`let safeTime = 0;  `, `let loaded = null;                                   // the cannon the cow is in
let flatTime = 0;                                    // flattened by a press while above 0
let safeTime = 0;  `);
swap(`// a dive lands), 'steam' (out of a vent) or 'hit' (by a snowball or fire)`, `// a dive lands), 'steam' (out of a vent), 'bounce' (off cream), 'shot' (out of a cannon) or 'hit' (by a snowball, fire or pail)`);
swap("  $('cans').classList.toggle('hidden', !stage);\n  if (stage) $('cans').textContent = `Canned sugared grass: ${eatenCans()} / ${stage.cans.length}`;",
"  $('cans').classList.toggle('cubes', !stage);\n  $('cans').textContent = stage ? `Canned sugared grass: ${eatenCans()} / ${stage.cans.length}` : `Sugar cubes: ${cubes.filter(c => c.eaten).length} / ${cubes.length}`;");
swap(`  flying = landing = false;
  safeTime = 1;`, `  flying = landing = false;
  loaded = null;
  flatTime = 0;
  safeTime = 1;`);
swap(`  coyote = jumpBuffer = rollBuffer = milkTime = springTime = hotTime = 0;
  spin = 1;`, `  coyote = jumpBuffer = rollBuffer = milkTime = springTime = hotTime = flatTime = 0;
  loaded = null;
  spin = 1;`);
swap(`!ground.move && !ground.crack && !ground.sink && !ground.lava) landHere();`, `!ground.move && !ground.crack && !ground.sink && !ground.lava && !ground.press && !ground.belt && ground.flip === undefined) landHere();`);

// ---------- Moving things ----------
swap(`  for (const w of wheels) w.frame.rotation.x = -worldTime * w.speed;
}`, `  for (const w of wheels) w.frame.rotation.x = -worldTime * w.speed;
  for (const p of presses) movePress(p);
  for (const a of pails) {
    const turn = worldTime * a.speed + a.late, angle = Math.sin(turn) * a.swing, side = Math.sin(angle) * a.long;
    a.way = Math.sign(Math.cos(turn)) || 1;
    a.g.rotation.z = angle;
    a.at.set(a.x + Math.cos(a.yaw) * side, a.y - Math.cos(angle) * a.long, a.z - Math.sin(a.yaw) * side);
  }
  for (const c of cannons) {
    c.wait -= dt;
    const off = aimOf(c).yaw - c.g.rotation.y;
    c.g.rotation.y += Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-12 * dt));
  }
}

function movePress(p) {
  const { floor, late, every, stay } = p.press, t = (worldTime / every + late) % 1, down = pressDrop(t, stay);
  shift(p, 'y', floor + PRESS_H + 0.2 + (PRESS_OPEN - 0.2) * (1 - down));
  if (t > 0.5 && t < 0.62) p.group.position.x += Math.sin(worldTime * 90) * 0.05;   // the warning
  if (down === 1 && p.press.down < 1 && Math.hypot(pos.x - p.x, pos.y - floor, pos.z - p.z) < (stage ? 28 : 10)) {
    sfx.thud();
    for (let i = 0; i < 8; i++) toss(WHITE, p.x + pick(-0.5, 0.5) * p.w, floor + 0.2, p.z + pick(-0.5, 0.5) * p.d, 7, pick(1, 3), 0.4, 1.3);
  }
  p.press.down = down;
}`);

// ---------- What they do to the cow ----------
swap(`// Works out how hard the wind is pushing the cow, if at all`, `function touchPails() {
  if (safeTime > 0) return;
  const a = pails.find(({ at }) => Math.hypot(pos.x - at.x, pos.y + 0.7 - at.y, pos.z - at.z) < PAIL_R + 0.5);
  if (!a) return;
  knock(Math.atan2(Math.cos(a.yaw) * a.way, -Math.sin(a.yaw) * a.way));
  burst(a.at.x, a.at.y, a.at.z, 14, MILK, 1.5);
  sfx.clang();
}

// A press on its way down has the cow under it
const underPress = () => presses.some(p => p !== ground && p.delta.y < 0 && overXZ(p, 0.25) && pos.y < p.y - p.h - p.delta.y && pos.y + height > p.y - p.h);

// Swaps the pink and blue blocks
function swapFlips() {
  flipSide = 1 - flipSide;
  flips.forEach(showFlip);
  if (flips.some(p => Math.hypot(pos.x - p.x, pos.y - p.y, pos.z - p.z) < 14)) sfx.flip();
}

let toldCannon = false;
function getInCannon() {
  const c = cannons.find(c => c.wait <= 0 && Math.hypot(pos.x - c.x, pos.z - c.z) < 1.4 && pos.y > c.y - 0.5 && pos.y < c.y + 2.8);
  if (!c) return;
  loaded = c;
  ground = wind = null;
  gusting = low = false;
  height = H;
  rollTime = -1;
  coyote = jumpBuffer = rollBuffer = milkTime = springTime = 0;
  jumpKind = 'normal';
  if (!toldCannon) announce('In the can!', 'Space: fire');
  toldCannon = true;
  sfx.load();
}
function waitInCannon(dt) {
  const shot = aimOf(loaded);
  pos.set(loaded.x, loaded.y + 0.9, loaded.z);
  vel.set(0, 0, 0);
  facing = shot.yaw;
  jumpBuffer -= dt;
  rollBuffer = 0;
  if (jumpBuffer <= 0) return;
  jumpBuffer = 0;
  vel.set(Math.sin(shot.yaw) * shot.speed, loaded.up, Math.cos(shot.yaw) * shot.speed);
  jumpKind = 'shot';
  lastFloor = pos.y;
  spin = 0;
  loaded.wait = 1;
  loaded = null;
  burst(pos.x, pos.y + 1.2, pos.z, 26, MILK, 2);
  sfx.shoot();
}

function eatCubes() {
  for (const c of cubes) {
    if (c.eaten || Math.abs(pos.y - c.y) > 1.5 || Math.hypot(pos.x - c.x, pos.z - c.z) > 1.2) continue;
    c.eaten = true;
    c.mesh.visible = false;
    burst(c.x, c.y, c.z, 7, WHITE);
    sfx.eat();
    updateHud();
    if (cubes.every(q => q.eaten)) announce('Every last cube!', 'Sugar rush');
  }
}

// Works out how hard the wind is pushing the cow, if at all`);
swap(`  if (flying) { fly(dt); return; }
  safeTime -= dt;`, `  if (flying) { fly(dt); return; }
  if (loaded) { waitInCannon(dt); return; }
  if (flatTime > 0) {
    flatTime -= dt;
    squash = 0.85;
    if (flatTime <= 0) respawn();
    return;
  }
  safeTime -= dt;`);
swap(`  // Camera-relative movement
  const [mx, mz, len] = steering();
`, `  if (underPress()) {
    flatTime = 0.7;
    vel.set(0, 0, 0);
    low = false;
    height = H;
    rollTime = -1;
    spin = 1;
    jumpKind = 'normal';
    burst(pos.x, pos.y, pos.z, 16, MILK, 1.6);
    sfx.flat();
    return;
  }

  // Camera-relative movement
  const [mx, mz, len] = steering();
`);
swap(`!onFeet && jumpKind !== 'dive' && jumpKind !== 'milk') {`, `!onFeet && !['dive', 'milk', 'shot'].includes(jumpKind)) {`);
swap(`  } else if (jumpKind !== 'hit') {
    vel.x +=`, `  } else if (jumpKind !== 'hit' && jumpKind !== 'shot') {
    vel.x +=`);
swap(`    if (ground) kickDust(4, ground.dust);
    jumpBuffer = coyote = 0;`, `    if (ground) kickDust(4, ground.dust);
    if (ground?.belt) {   // takes the push of the belt along
      vel.x += ground.belt.x;
      vel.z += ground.belt.z;
    }
    swapFlips();
    jumpBuffer = coyote = 0;`);
swap(`  feelWind();
  pos.x +=`, `  feelWind();
  if (ground?.belt) {
    blow.x += ground.belt.x;
    blow.z += ground.belt.z;
  }
  pos.x +=`);
swap(`  if (ground && wasAirborne && fallSpeed < -5) {`, `  if (ground && wasAirborne && jumpKind === 'shot') {   // skids only a little
    vel.x *= 0.35;
    vel.z *= 0.35;
  }
  if (ground && wasAirborne && fallSpeed < -5) {`);
swap(`  const vent = ground && vents.find(`, `  if (ground?.cream !== undefined) {
    const high = keys.has('Space');
    vel.y = high ? HIGH_BOUNCE : BOUNCE;
    ground.cream = 1;
    kickDust(high ? 12 : 6, ground.dust);
    ground = null;
    coyote = jumpBuffer = 0;
    rollTime = Math.min(rollTime, 0);
    jumpKind = 'bounce';
    squash = 0.3;
    if (high) spin = 0;
    sfx.bounce();
  }

  const vent = ground && vents.find(`);
swap(`  touchFire();
  if (!stage) return;`, `  touchFire();
  touchPails();
  getInCannon();
  if (loaded) return;
  if (!stage) { eatPeppers(dt); lookAround(); eatCubes(); return; }`);
swap("announce('Too hot to burn!', 'Run on the lava');", "announce('Too hot to burn!', stage ? 'Run on the lava' : 'Full speed!');");
// The tower is higher than a long fall
swap(`  } else if (pos.y < lastFloor - LONG_FALL) respawn();`, `  } else if (stage && pos.y < lastFloor - LONG_FALL) respawn();`);
swap(`  silenceBells();
}

// Spins the cow up`, `  silenceBells();
  flipSide = 0;
  flips.forEach(showFlip);
}

// Spins the cow up`);

// ---------- How they look ----------
swap(`let trailClock = 0;
function animateExtras(dt) {`, `// Where the shot would go, shown with drops of milk while the cow is in a cannon
const DROPS = 16, drops = Array.from({ length: DROPS }, () => {
  const m = addMesh(crumbShape, mat(WHITE), 0, 0, 0, scene);
  m.scale.setScalar(2.4);
  m.castShadow = false;
  return m;
});
function animateMachines(dt) {
  cow.visible = !loaded;
  const shot = loaded && aimOf(loaded);
  drops.forEach((m, i) => {
    m.visible = !!shot;
    if (!shot) return;
    const t = (i + worldTime * 2 % 1) / DROPS * shot.time;
    m.position.set(loaded.x + Math.sin(shot.yaw) * shot.speed * t, 0, loaded.z + Math.cos(shot.yaw) * shot.speed * t);
    const fall = Math.max(0, t - (loaded.up + 25) / 30);   // the last part goes down at full speed
    m.position.y = loaded.y + 1.4 + loaded.up * (t - fall) - 15 * (t - fall) ** 2 - 25 * fall;
  });
  for (const p of creams) {
    p.cream = Math.max(0, p.cream - dt * 2);
    const wobble = Math.sin(p.cream * 18) * 0.3 * p.cream, k = p.w / 3;
    p.swirl.scale.set(k * (1 + wobble * 0.5), k * (1 - wobble), k * (1 + wobble * 0.5));
  }
  for (const { sprite, x, y, z, late } of puffs) {
    const t = (worldTime * 0.07 + late) % 1;
    sprite.position.set(x + t * 14, y + t * 26, z + Math.sin(late * 20) * t * 5);
    sprite.scale.setScalar(4 + t * 15);
    sprite.material.opacity = 0.75 * (1 - t) * Math.min(1, t * 8);
  }
  if (stage) return;
  for (const c of cubes) c.mesh.rotation.set(0.6, worldTime * 1.6 + c.x + c.z, 0);
}

let trailClock = 0;
function animateExtras(dt) {`);
swap(`  animateExtras(dt);
  const snowing`, `  animateExtras(dt);
  animateMachines(dt);
  const snowing`);
fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.slice(s.indexOf('<script type="module">') + 22, s.lastIndexOf('</script>')));
console.log('stage 4 and the new square added');
