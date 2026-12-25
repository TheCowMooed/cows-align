// Six new things. Runs after long2.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => {
  const c = s.split(a).length - 1;
  if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`);
  s = s.split(a).join(b);
};

// ---------- Lanes and movers ----------
swap(`//   move: { axis, amp, speed } (axis is 'across', 'along' or 'up' in a lane), ice: slippery, crack: breaks when stood on`,
`//   move: { axis, amp, speed } (axis is 'across', 'along' or 'up' in a lane), ice: slippery, crack: breaks when stood on
//   move can also have late: a head start in radians, and wheel: goes around in a circle instead, over the top along the axis`);
swap(`    const move = o.move && { ...o.move, axis: o.move.axis === 'up' ? 'y' : (o.move.axis === 'across') === !!c ? 'x' : 'z' };`,
`    const move = o.move && { ...o.move, axis: o.move.axis === 'up' ? 'y' : (o.move.axis === 'across') === !!c ? 'x' : 'z' };
    if (move?.wheel) move.amp *= o.move.axis === 'across' ? c - s : -c - s;   // so that it turns the way the lane runs`);
swap(`  const spot = (x, depth) => [ox + x * c - depth * s, oz - x * s - depth * c];`,
`  const spot = (x, depth) => [ox + x * c - depth * s, oz - x * s - depth * c];
  const where = (wx, wz) => [(wx - ox) * c - (wz - oz) * s, (ox - wx) * s + (oz - wz) * c];   // the other way around`);
swap(`  return { spot, land, mound, ahead, turnRight, yaw, level };`, `  return { spot, where, land, mound, ahead, turnRight, yaw, level };`);
swap(`    if (p.move) {
      const { axis, speed, amp } = p.move, v = p.base[axis] + Math.sin(worldTime * speed) * amp;
      p.delta[axis] = v - p[axis];
      p[axis] = v;
      p.group.position.set(p.x, p.y - p.h / 2, p.z);
    }
    if (p.sink) {
      const v = ground === p ? p.y - SINK_SPEED * dt : Math.min(p.base.y, p.y + RISE_SPEED * dt);
      p.delta.y = v - p.y;
      p.y = v;
      p.group.position.y = p.y - p.h / 2;
    }`, `    if (p.move) {
      const { axis, speed, amp, late = 0, wheel } = p.move, turn = worldTime * speed + late;
      shift(p, axis, p.base[axis] + Math.sin(turn) * amp);
      if (wheel) shift(p, 'y', p.base.y + Math.cos(turn) * Math.abs(amp));
    }
    if (p.sink) shift(p, 'y', ground === p ? p.y - SINK_SPEED * dt : Math.min(p.base.y, p.y + RISE_SPEED * dt));
    if (p.flood) riseLava(p, dt);`);
swap(`// ---------- Moving things ----------
function movePlatforms(dt) {`, `// ---------- Moving things ----------
// Moves a platform along one axis. The cow on it is taken along by the same delta.
function shift(p, axis, v) {
  p.delta[axis] = v - p[axis];
  p[axis] = v;
  p.group.position.set(p.x, p.y - p.h / 2, p.z);
}
// The lava comes up while the cow is on the ledges above it, and drains once it stands anywhere else
function riseLava(p, dt) {
  const f = p.flood;
  if (ground && f.on !== f.rungs.includes(ground)) {
    f.on = !f.on;
    if (f.on) { announce('Look down!', 'The lava is rising'); sfx.rumble(); }
  }
  shift(p, 'y', f.on ? Math.min(f.high, p.y + FLOOD_SPEED * dt) : Math.max(p.base.y, p.y - 12 * dt));
}

function movePlatforms(dt) {`);
swap(`    j.mesh.scale.y = j.power || 1;
  }
}`, `    j.mesh.scale.y = j.power || 1;
  }
  for (const w of wheels) w.frame.rotation.x = -worldTime * w.speed;
}`);

// ---------- Fire jets of any height ----------
swap(`function fireRow(lane, top, depth, places, late) {
  for (const x of places) {
    const [wx, wz] = lane.spot(x, depth), mesh = addMesh(flameShape, FLAME, wx, lane.level + top + 0.05, wz, scene);
    mesh.castShadow = mesh.receiveShadow = false;
    jets.push({ x: wx, y: lane.level + top, z: wz, yaw: lane.yaw, late, mesh, power: 0 });
  }
}`, `// \`every\` is how many seconds a turn takes, and \`burn\` the part of it that the fire is up
function fireJet(x, y, z, yaw, late, { every = JET_EVERY, burn = 0.4, high = JET_HIGH } = {}) {
  const mesh = addMesh(flameShape, FLAME, x, y + 0.05, z, scene);
  mesh.castShadow = mesh.receiveShadow = false;
  jets.push({ x, y, z, yaw, late, every, burn, high, mesh, power: 0 });
}
function fireRow(lane, top, depth, places, late) {
  for (const x of places) {
    const [wx, wz] = lane.spot(x, depth);
    fireJet(wx, lane.level + top, wz, lane.yaw, late);
  }
}`);
swap(`  const t = (worldTime / JET_EVERY + j.late) % 1;
  if (t < 0.42) return 0;
  if (t < 0.6) return 0.12 + 0.05 * Math.sin(worldTime * 40);
  return Math.min(1, (t - 0.6) * 14, (1 - t) * 14);`, `  const t = (worldTime / j.every + j.late) % 1, start = 1 - j.burn;
  if (t < start - 0.18) return 0;
  if (t < start) return 0.12 + 0.05 * Math.sin(worldTime * 40);
  return Math.min(1, (t - start) * 14, (1 - t) * 14);`);
swap(`    j.mesh.scale.y = j.power || 1;`, `    j.mesh.scale.y = (j.power || 1) * j.high / JET_HIGH;`);
swap(`pos.y < j.y + JET_HIGH * 0.85 * j.power`, `pos.y < j.y + j.high * 0.85 * j.power`);

// ---------- The six new things ----------
swap(`const lavaLake = (lane, top, from, to, w) =>
  lane.land(0, top, (from + to) / 2, w, to - from, { h: lane.level + top + FLOOR, color: LAVA,`,
`// \`deeper\` is how much further down it goes, for lava that rises
const lavaLake = (lane, top, from, to, w, deeper = 0) =>
  lane.land(0, top, (from + to) / 2, w, to - from, { h: lane.level + top + FLOOR + deeper, color: LAVA,`);
swap(`// The far side of a corner, where the path turns right`, `// A big wheel to ride. It turns toward the end of the lane, so its near side goes up.
const wheels = [];
function bigWheel(lane, x, hub, depth, r, count, speed) {
  const size = 3, thick = 0.6, wood = 0xb07a48, iron = 0x7089b8, parts = [];
  for (let i = 0; i < count; i++) {
    const late = i / count * Math.PI * 2;
    lane.land(x, hub, depth, size, size, { h: thick, turf: null, dust: 0xffffff, move: { wheel: true, axis: 'along', amp: r, speed, late } });
    for (const side of [-1, 1]) {
      parts.push([new THREE.CylinderGeometry(0.1, 0.1, r, 6).translate(0, r / 2, 0).rotateX(-late).translate(side * (size / 2 + 0.35), 0, 0), wood]);
    }
  }
  for (const side of [-1, 1]) {
    parts.push([new THREE.TorusGeometry(r, 0.13, 6, 40).rotateY(Math.PI / 2).translate(side * (size / 2 + 0.35), 0, 0), iron]);
  }
  parts.push([new THREE.CylinderGeometry(0.3, 0.3, size + 2, 10).rotateZ(Math.PI / 2), iron]);
  const [wx, wz] = lane.spot(x, depth), y = lane.level + hub - thick / 2, stand = new THREE.Group();
  stand.position.set(wx, y, wz);
  stand.rotation.y = lane.yaw;
  scene.add(stand);
  for (const side of [-1, 1]) box(0.45, y - WATER_Y, 0.7, PLANK, side * (size / 2 + 0.85), (WATER_Y - y) / 2, 0, stand);
  wheels.push({ speed, frame: addMesh(merge(parts), SMOOTH, 0, 0, 0, stand) });
}

// Wind that blows across a lane from the left, in gusts. Walls keep it off whoever is right behind them.
const winds = [], GUST_EVERY = 4.2, GUST_SPEED = 6.5;
function windy(lane, top, from, to, w, walls) {
  const x = 0.35 - w / 2;
  for (const depth of walls) lane.mound(x, top + 2, depth, 0.7, 3.6, top);
  winds.push({ lane, y: lane.level + top, from, to, x, walls });
}
// 0 while it is calm, up to 1 in a gust. A faint start is the warning.
function gustPower() {
  const t = worldTime / GUST_EVERY % 1;
  return t < 0.5 ? 0 : t < 0.62 ? 0.15 : Math.min(1, 0.15 + (t - 0.62) * 12, (1 - t) * 12);
}

// Cowbells. Once all of a set have rung, the platforms in \`path\` appear one after another.
const bellSets = [];
const bellShape = merge([
  [new THREE.CylinderGeometry(0.26, 0.5, 0.85, 4).rotateY(Math.PI / 4).scale(1.15, 1, 0.8), 0xf2c230],
  [new THREE.CylinderGeometry(0.54, 0.54, 0.1, 4).rotateY(Math.PI / 4).scale(1.15, 1, 0.8).translate(0, -0.42, 0), 0xc9932a],
  [new THREE.TorusGeometry(0.2, 0.06, 6, 14).translate(0, 0.52, 0), 0x8a5a38],
  [blob(0.13, 0, -0.55, 0), 0x6b4a2a],
]);
function cowbells(lane, spots, path) {
  const bells = spots.map(([x, top, depth]) => {
    const [wx, wz] = lane.spot(x, depth), y = lane.level + top + 1.3, mesh = addMesh(bellShape, FACETED, wx, y, wz, scene);
    const glow = new THREE.Sprite(canGlow);
    glow.scale.setScalar(3.4);
    mesh.add(glow);
    mesh.rotation.y = lane.yaw;
    return { x: wx, y, z: wz, mesh, glow, rung: false, swing: 0 };
  });
  bellSets.push({ bells, path, since: -1 });
  silenceBells();
}
function silenceBells() {
  for (const set of bellSets) {
    set.since = -1;
    for (const b of set.bells) { b.rung = false; b.glow.visible = true; }
    for (const p of set.path) { p.gone = true; p.group.visible = false; }
  }
}

// Lava that rises while the cow is on one of \`rungs\`, by up to \`by\`
const floods = [], FLOOD_SPEED = 1.5;
function flood(p, rungs, by) {
  p.flood = { rungs, high: p.y + by, on: false };
  floods.push(p);
}

// Chili peppers make the cow fast, and too hot for fire and lava to burn it, for a little while
const peppers = [], HOT_TIME = 7, HOT_PACE = 1.5;
const pepperShape = merge([
  [new THREE.CylinderGeometry(0.3, 0.2, 0.5, 10).translate(0, 0.25, 0), 0xe0281a],
  [new THREE.ConeGeometry(0.2, 0.8, 10).rotateX(Math.PI).translate(0, -0.4, 0), 0xe0281a],
  [blob(0.3, 0, 0.5, 0, 2, 0.55), 0xe0281a],
  [new THREE.CylinderGeometry(0.2, 0.26, 0.1, 8).translate(0, 0.64, 0), 0x3f9b45],
  [new THREE.CylinderGeometry(0.05, 0.07, 0.35, 6).rotateZ(0.4).translate(-0.07, 0.82, 0), 0x3f9b45],
]);
const pepperGlow = new THREE.SpriteMaterial({ map: glowTexture, color: 0xff7a24, transparent: true, opacity: 0.6, depthWrite: false });
function pepper(lane, x, top, depth) {
  const [wx, wz] = lane.spot(x, depth), y = lane.level + top + 1.3, mesh = addMesh(pepperShape, SMOOTH, wx, y, wz, scene);
  const glow = new THREE.Sprite(pepperGlow);
  glow.scale.setScalar(3.6);
  mesh.add(glow);
  mesh.rotation.z = 0.35;
  peppers.push({ x: wx, y, z: wz, mesh, away: 0 });
}

// Rings of tall fire spurts around a post. They shoot up one after another, so the fire goes all the way around:
// \`arms\` of it at once, turning at \`speed\` radians per second. Too tall to jump over, so go around with it.
function fireRing(lane, x, top, depth, arms, speed) {
  lane.mound(x, top + 1.3, depth, 1.1, 1.1, top, { look: pillars, turf: null, dust: 0xa39599 });
  const [wx, wz] = lane.spot(x, depth), full = Math.PI * 2, every = full / (arms * Math.abs(speed));
  for (const [out, count] of [[1.9, 6], [3.7, 10]]) for (let i = 0; i < count; i++) {
    const angle = i / count, late = (1 - Math.sign(speed) * angle) * arms % 1;
    fireJet(wx + Math.sin(angle * full) * out, lane.level + top, wz + Math.cos(angle * full) * out, lane.yaw, late, { every, burn: 0.3, high: 6 });
  }
}

// A square of fire spurts that all shoot up together, \`count\` to a side. They knock the cow outward.
function fireSquare(lane, x, top, depth, half, count, high) {
  const [mx, mz] = lane.spot(x, depth);
  for (let i = 0; i < count; i++) {
    const a = half * (2 * i / count - 1);
    for (const [sx, sd] of [[a, -half], [half, a], [-a, half], [-half, -a]]) {
      const [wx, wz] = lane.spot(x + sx, depth + sd);
      fireJet(wx, lane.level + top, wz, Math.atan2(wx - mx, wz - mz), 0, { high });
    }
  }
}

// The far side of a corner, where the path turns right`);

// ---------- Page and state ----------
swap(`  #cans::before {`, `  #hud #hot { background: #d8431acc; font-variant-numeric: tabular-nums; }
  #cans::before {`);
swap(`<div id="cans"></div><div id="time"></div></div>`, `<div id="cans"></div><div id="hot" class="hidden"></div><div id="time"></div></div>`);
swap(`let safeTime = 0;  `, `let hotTime = 0;                                     // hot from a chili pepper while above 0
let wind = null, gusting = false;                    // the windy part the cow is in, and whether it is being blown at
let safeTime = 0;  `);
swap(`const camTarget = new THREE.Vector3();`, `const camTarget = new THREE.Vector3(), blow = new THREE.Vector3();   // blow = speed that the wind adds to the cow`);
swap(`  rollBuffer = milkTime = springTime = 0;
  safeTime = 1;`, `  rollBuffer = milkTime = springTime = hotTime = 0;
  for (const p of peppers) p.away = 0;
  for (const p of floods) { p.y = p.base.y; p.flood.on = false; }
  safeTime = 1;`);
swap(`    if (p.crack) mend(p);
  }
}`, `    if (p.crack) mend(p);
  }
  silenceBells();
}`);
swap("function showBanner() {\n  $('bannerStage').textContent = `Stage ${stage.number}`;\n  $('bannerPlace').textContent = stage.place;",
"// Big words across the screen for a moment\nfunction announce(small, big) {\n  $('bannerStage').textContent = small;\n  $('bannerPlace').textContent = big;");
swap("  if (to) { startRun(to); showBanner(); } else enterSquare();", "  if (to) { startRun(to); announce(`Stage ${to.number}`, to.place); } else enterSquare();");
swap(`  steam: () =>`, `  bell: () => { tone('square', 740, 700, 0.5, 0.1); tone('triangle', 1110, 1050, 0.7, 0.12); },
  appear: () => tone('triangle', 420, 1000, 0.15),
  wind: () => tone('triangle', 620, 260, 1.3, 0.05),
  rumble: () => { tone('sawtooth', 60, 42, 1.4, 0.3); tone('square', 95, 50, 1.1, 0.12, 0.1); },
  hot: () => { tone('sawtooth', 300, 1200, 0.3, 0.12); tone('square', 600, 1600, 0.25, 0.06, 0.12); },
  steam: () =>`);

// ---------- What they do to the cow ----------
swap(`function touchFire() {
  if (safeTime > 0) return;
  const j = jets.find(`, `function touchFire() {
  if (safeTime > 0 || hotTime > 0) return;
  const j = jets.find(`);
swap(`// ---------- Physics ----------`, `// Works out how hard the wind is pushing the cow, if at all
function feelWind() {
  blow.set(0, 0, 0);
  let x, depth;
  wind = winds.find(({ lane, y, from, to }) => {
    [x, depth] = lane.where(pos.x, pos.z);
    return Math.abs(x) < 12 && depth > from && depth < to && pos.y > y - 4 && pos.y < y + 9;
  }) ?? null;
  const power = wind ? gustPower() : 0;
  if (power > 0.2 && !gusting) sfx.wind();
  gusting = power > 0.2;
  if (!gusting) return;
  if (pos.y < wind.y + 1.6 && x > wind.x && x < wind.x + 5.5 && wind.walls.some(at => Math.abs(depth - at) < 1.9)) return;   // behind a wall
  const speed = GUST_SPEED * power * (low ? 0.6 : 1);
  blow.set(Math.round(Math.cos(wind.lane.yaw)) * speed, 0, -Math.round(Math.sin(wind.lane.yaw)) * speed);
}

function ringBells(dt) {
  for (const set of bellSets) {
    for (const b of set.bells) {
      if (b.rung || Math.hypot(pos.x - b.x, pos.z - b.z) > 1.3 || Math.abs(pos.y + 0.8 - b.y) > 1.5) continue;
      b.rung = true;
      b.swing = 1.5;
      b.glow.visible = false;
      burst(b.x, b.y, b.z, 14, 0xf2c230);
      sfx.bell();
      const count = set.bells.filter(q => q.rung).length;
      announce('Cowbells', \`\${count} / \${set.bells.length}\`);
      if (count === set.bells.length) set.since = 0;
    }
    if (set.since < 0) continue;
    set.since += dt;
    set.path.forEach((p, i) => {
      if (!p.gone || set.since < 0.5 + i * 0.3) return;
      p.gone = false;
      p.group.visible = true;
      burst(p.x, p.y, p.z, 12, p.dust, 1.6);
      sfx.appear();
    });
  }
}

function eatPeppers(dt) {
  for (const p of peppers) {
    p.away -= dt;
    if (p.away > 0 || Math.hypot(pos.x - p.x, pos.z - p.z) > 1.7 || Math.abs(pos.y + 0.8 - p.y) > 1.8) continue;
    p.away = hotTime = HOT_TIME;
    burst(p.x, p.y, p.z, 16, 0xff7a24, 1.6);
    announce('Too hot to burn!', 'Run on the lava');
    sfx.hot();
  }
}

// ---------- Physics ----------`);
swap(`function step(dt) {
  safeTime -= dt;`, `const inLava = () => ground?.lava || floods.some(p => overXZ(p, 0) && pos.y < p.y && pos.y > p.y - p.h);

function step(dt) {
  safeTime -= dt;
  hotTime -= dt;
  const pace = hotTime > 0 ? HOT_PACE : 1;`);
swap(`    vel.set(Math.sin(facing) * DIVE_SPEED, Math.max(vel.y, DIVE_HOP), Math.cos(facing) * DIVE_SPEED);`,
`    vel.set(Math.sin(facing) * DIVE_SPEED * pace, Math.max(vel.y, DIVE_HOP), Math.cos(facing) * DIVE_SPEED * pace);`);
swap(`  const topSpeed = low && ground ? CRAWL_SPEED : SPEED;`, `  const topSpeed = (low && ground ? CRAWL_SPEED : SPEED) * pace;`);
swap(`    vel.x = Math.sin(facing) * ROLL_SPEED;
    vel.z = Math.cos(facing) * ROLL_SPEED;`, `    vel.x = Math.sin(facing) * ROLL_SPEED * pace;
    vel.z = Math.cos(facing) * ROLL_SPEED * pace;`);
swap(`      const airSpeed = jumpKind === 'dive' ? DIVE_SPEED : LONG_JUMP_SPEED;`, `      const airSpeed = (jumpKind === 'dive' ? DIVE_SPEED : LONG_JUMP_SPEED) * pace;`);
swap(`      vel.set(Math.sin(facing) * LONG_JUMP_SPEED, JUMP, Math.cos(facing) * LONG_JUMP_SPEED);`, `      vel.set(Math.sin(facing) * LONG_JUMP_SPEED * pace, JUMP, Math.cos(facing) * LONG_JUMP_SPEED * pace);`);
swap(`  pos.x += vel.x * dt;
  stopAtWalls('x', 'w');
  pos.z += vel.z * dt;`, `  feelWind();
  pos.x += (vel.x + blow.x) * dt;
  stopAtWalls('x', 'w');
  pos.z += (vel.z + blow.z) * dt;`);
swap(`  } else if (ground?.lava) {`, `  } else if (hotTime <= 0 && inLava()) {`);
swap(`  touchFire();
  if (!stage) return;`, `  touchFire();
  if (!stage) return;
  ringBells(dt);
  eatPeppers(dt);`);

// ---------- How they look in motion ----------
swap(`const viewFrom = new THREE.Vector3(), viewTo = new THREE.Vector3();
function animate(dt) {`, `// Streaks of snow that fly past in a gust
const streaks = new THREE.Group();
const streakMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
scene.add(streaks);
for (let i = 0; i < 70; i++) {
  const m = addMesh(new THREE.BoxGeometry(pick(1.5, 3.5), 0.04, 0.04), streakMat, 0, pick(0.2, 4.5), 0, streaks);
  m.castShadow = m.receiveShadow = false;
  m.userData = { speed: pick(18, 30), start: pick(0, 28), along: pick(-0.5, 0.5) };
}
function animateWind(dt) {
  streakMat.opacity += ((wind ? gustPower() * 0.75 : 0) - streakMat.opacity) * (1 - Math.exp(-10 * dt));
  streaks.visible = streakMat.opacity > 0.01;
  if (!wind) return;
  const { lane, y, from, to } = wind, [x, z] = lane.spot(0, (from + to) / 2);
  streaks.position.set(x, y, z);
  streaks.rotation.y = lane.yaw;
  for (const m of streaks.children) {
    m.position.x = (worldTime * m.userData.speed + m.userData.start) % 28 - 14;
    m.position.z = m.userData.along * (to - from);
  }
}

let trailClock = 0;
function animateExtras(dt) {
  for (const { bells } of bellSets) for (const b of bells) {
    b.swing = Math.max(0, b.swing - dt);
    b.mesh.rotation.z = b.rung ? Math.sin(worldTime * 16) * 0.45 * b.swing : Math.sin(worldTime * 2.5) * 0.14;
    b.mesh.position.y = b.y + (b.rung ? 0 : Math.sin(worldTime * 3) * 0.1);
  }
  for (const p of peppers) {
    p.mesh.visible = p.away <= 0;
    p.mesh.rotation.y = worldTime * 2;
    p.mesh.position.y = p.y + Math.sin(worldTime * 3) * 0.1;
  }
  $('hot').classList.toggle('hidden', hotTime <= 0);
  if (hotTime <= 0) return;
  $('hot').textContent = \`Hot: \${hotTime.toFixed(1)}\`;
  for (trailClock += dt; trailClock > 1 / 40; trailClock -= 1 / 40) {
    toss(Math.random() < 0.5 ? 0xff7a1c : 0xffc94d, pos.x, pos.y + pick(0.1, 0.9), pos.z, 2.5, pick(1, 3), 0.45, 2);
  }
}

const viewFrom = new THREE.Vector3(), viewTo = new THREE.Vector3();
function animate(dt) {`);
swap(`  animateVolcano(dt);
  const snowing`, `  animateVolcano(dt);
  animateWind(dt);
  animateExtras(dt);
  const snowing`);
fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.slice(s.indexOf('<script type="module">') + 22, s.lastIndexOf('</script>')));
console.log('six new things added');
