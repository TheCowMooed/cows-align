import fs from 'fs';
let s = fs.readFileSync('long.base.html', 'utf8').replace(/\r\n/g, '\n');
export const swap = (a, b, n = 1) => {
  const c = s.split(a).length - 1;
  if (c !== n) throw new Error(`${c} instead of ${n} of: ${a.slice(0, 90)}`);
  s = s.split(a).join(b);
};
// ---------- Page: the clock sits at the top middle ----------
swap(`  #hud #time { font-variant-numeric: tabular-nums; }`,
`  #hud #time {
    position: fixed; top: 14px; left: 50%; transform: translateX(-50%); padding: 0; background: none; border: 0;
    font-size: 20px; white-space: nowrap; text-shadow: 0 2px 0 #0007, 0 0 12px #0006;
  }
  #hud #time.running { font-size: 32px; font-variant-numeric: tabular-nums; }
  @media (max-width: 800px) { #hud #time { position: static; transform: none; } }`);
swap("  $('time').textContent = stage ? `${time.toFixed(1)}s` : 'Step on a teleporter to start a stage';",
"  $('time').textContent = stage ? showTime(time) : 'Step on a teleporter to start a stage';\n  $('time').classList.toggle('running', !!stage);");

// ---------- Horizon: further out, around the bigger stages ----------
swap(`scene.fog = new THREE.Fog(HORIZON, 60, 370);`, `scene.fog = new THREE.Fog(HORIZON, 60, 540);`);
swap(`  ring(38, 110, 360, 62, 110), o =>`, `  ring(46, 110, 460, 95, 145), o =>`);
swap(`  ring(30, 300, 370, WATER_Y - 2, WATER_Y - 2), (o, color) => {`, `  ring(42, 485, 545, WATER_Y - 2, WATER_Y - 2), (o, color) => {`);
swap(`    o.scale.set(pick(18, 45), pick(8, 34), pick(18, 45));`, `    o.scale.set(pick(24, 50), pick(12, 44), pick(24, 50));`);

// ---------- Lanes with a height of their own ----------
swap(`// yaw is the way a lane runs, as a camera angle: 0 is toward -z, a quarter turn is toward -x.
function layout(ox, oz, yaw, style = {}) {`, `// yaw is the way a lane runs, as a camera angle: 0 is toward -z, a quarter turn is toward -x.
// Heights along a lane are measured from its level.
function layout(ox, oz, yaw, style = {}, level = 0) {`);
swap(`    const p = platform(px, top, pz, c ? w : d, c ? d : w, { ...style, ...o, move });`, `    const p = platform(px, level + top, pz, c ? w : d, c ? d : w, { ...style, ...o, move });`);
swap(`      p.spawn = new THREE.Vector3(px + s * back, top + 0.3, pz + c * back);`, `      p.spawn = new THREE.Vector3(px + s * back, level + top + 0.3, pz + c * back);`);
swap(`  // The next part of a path that turns right at this depth
  const turnRight = depth => layout(...spot(0, depth), yaw - Math.PI / 2, style);
  return { spot, land, mound, turnRight, yaw };`, `  // The next part of a path, straight on from this depth or turning right there. Its level is \`rise\` higher.
  const ahead = (depth, rise = 0) => layout(...spot(0, depth), yaw, style, level + rise);
  const turnRight = (depth, rise = 0) => layout(...spot(0, depth), yaw - Math.PI / 2, style, level + rise);
  return { spot, land, mound, ahead, turnRight, yaw, level };`);
swap(`    const [wx, wz] = lane.spot(x, depth), mesh = makeCan(low ? 1.1 : 1.4);
    mesh.position.set(wx, y, wz);
    stage.cans.push({ x: wx, y, z: wz, mesh, hover: low ? 0 : 0.55, eaten: false });`,
`    const [wx, wz] = lane.spot(x, depth), mesh = makeCan(low ? 1.1 : 1.4);
    mesh.position.set(wx, lane.level + y, wz);
    stage.cans.push({ x: wx, y: lane.level + y, z: wz, mesh, hover: low ? 0 : 0.55, eaten: false });`);
swap(`  mesh.position.set(wx, y, wz);
  beam(1.1, 45, 0xfff0a0, 0.45, 0, 0, 0, mesh);   // can be seen from the square
  stage.goal = { x: wx, y, z: wz, mesh, eaten: false };`, `  mesh.position.set(wx, lane.level + y, wz);
  beam(1.1, 45, 0xfff0a0, 0.45, 0, 0, 0, mesh);   // can be seen from the square
  stage.goal = { x: wx, y: lane.level + y, z: wz, mesh, eaten: false };`);
swap(`  makeTeleporter(wx, y, wz, to);
  if (depth < 10) return;`, `  makeTeleporter(wx, lane.level + y, wz, to);
  if (depth < 10) return;`);
swap("  makeSign(sx, y + 1.8, sz, 3, 0.8,", "  makeSign(sx, lane.level + y + 1.8, sz, 3, 0.8,");
swap(`const solid = (lane, x, top, depth, w, d, o = {}) => lane.land(x, top, depth, w, d, { h: top + FLOOR, ...o });`,
`const solid = (lane, x, top, depth, w, d, o = {}) => lane.land(x, top, depth, w, d, { h: lane.level + top + FLOOR, ...o });`);
swap(`w, to - from, { h: top + FLOOR, color: LAVA,`, `w, to - from, { h: lane.level + top + FLOOR, color: LAVA,`);
swap(`  makeSign(x, top + 1.9, z, 2.4, 1, ['→'], lane.yaw, 1.4);`, `  makeSign(x, lane.level + top + 1.9, z, 2.4, 1, ['→'], lane.yaw, 1.4);`);
swap(`    tree(tx, y, tz, shape);`, `    tree(tx, lane.level + y, tz, shape);`);
swap(`mesh = addMesh(flameShape, FLAME, wx, top + 0.05, wz, scene);
    mesh.castShadow = mesh.receiveShadow = false;
    jets.push({ x: wx, y: top, z: wz,`, `mesh = addMesh(flameShape, FLAME, wx, lane.level + top + 0.05, wz, scene);
    mesh.castShadow = mesh.receiveShadow = false;
    jets.push({ x: wx, y: lane.level + top, z: wz,`);
swap(`mesh = addMesh(steamShape, STEAM, wx, top + 0.05, wz, scene);
  mesh.castShadow = mesh.receiveShadow = false;
  vents.push({ x: wx, y: top, z: wz });`, `mesh = addMesh(steamShape, STEAM, wx, lane.level + top + 0.05, wz, scene);
  mesh.castShadow = mesh.receiveShadow = false;
  vents.push({ x: wx, y: lane.level + top, z: wz });`);
swap(`// Every stage is a path of four legs that turns right three times, around the mountain it ends on.`,
`// Every stage is a path that keeps turning right, around the summit it ends on. The later stages wind further in.`);

// ---------- Snowballs, and boulders of lava ----------
swap(`const BRICKS = paintedColor(0x8fa3c9, \``, `const brickwork = \``);
swap(`  diffuseColor.rgb *= 0.62 + 0.38 * smoothstep(0.015, 0.05, min(toEdge.x, toEdge.y));\`);`,
`  diffuseColor.rgb *= 0.62 + 0.38 * smoothstep(0.015, 0.05, min(toEdge.x, toEdge.y));\`;
const BRICKS = paintedColor(0x8fa3c9, brickwork), DARK_BRICKS = paintedColor(0x94685c, brickwork);`);
swap(`const PILLARS = painted(`, `const LAVA_ROCK = paintedColor(0x5d4a4b, \`
  diffuseColor.rgb *= 0.72 + 0.45 * noise3(vSpot * 5.0);
  float seam = abs(noise3(vSpot * 1.5 + 4.0) - 0.5);
  diffuseColor.rgb = mix(\${glsl(0xff7a1c)}, diffuseColor.rgb, smoothstep(0.03, 0.07, seam));\`);
// Pumice with dark cracks in it, about to break
const CRUMBLY = painted(new THREE.MeshLambertMaterial({ vertexColors: true }), \`
  diffuseColor.rgb *= 0.9 + 0.4 * noise3(vSpot * 5.0);
  float seam = abs(noise3(vSpot * 1.6 + 11.0) - 0.5);
  diffuseColor.rgb *= mix(0.25, 1.0, smoothstep(0.015, 0.04, seam));\`);
const PILLARS = painted(`);
swap(`const snowLauncher = yaw => (group, w, h, d) => {`, `const launcherLook = (yaw, bricks, cap) => (group, w, h, d) => {`);
swap(`    [body.translate(0, 0, -0.76), BRICKS],
    [new THREE.BoxGeometry(wide, h, 0.4).translate(0, 0, -1), BRICKS],`, `    [body.translate(0, 0, -0.76), bricks],
    [new THREE.BoxGeometry(wide, h, 0.4).translate(0, 0, -1), bricks],`);
swap(`  box(w + 0.16, 0.26, d + 0.16, SNOW, 0, h / 2 - 0.12, 0, group, 0.12);`, `  box(w + 0.16, 0.26, d + 0.16, cap, 0, h / 2 - 0.12, 0, group, 0.12);`);
swap(`function sendSnowballs(lane, top, from, to, w, holes = []) {
  const side = w / 2 - 1.3;
  const launcher = (x, base, width) =>
    lane.mound(x, base + 3, to + 1.6, width, 2.4, base, { look: snowLauncher(lane.yaw), turf: null, dust: 0xffffff });`,
`const SNOWBALLS = { ball: PACKED_SNOW, ramp: PACKED_SNOW, bricks: BRICKS, cap: SNOW, dust: 0xffffff };
const BOULDERS = { ball: LAVA_ROCK, ramp: ASH, bricks: DARK_BRICKS, cap: ASH, dust: 0xa39599 };
function sendSnowballs(lane, top, from, to, w, holes = [], kind = SNOWBALLS) {
  const side = w / 2 - 1.3, height = lane.level + top;
  const launcher = (x, base, width) =>
    lane.mound(x, base + 3, to + 1.6, width, 2.4, base, { look: launcherLook(lane.yaw, kind.bricks, kind.cap), turf: null, dust: kind.dust });`);
swap(`    addMesh(ramp, PACKED_SNOW, x, top, z, scene);
    const p = lane.land(line * side, top, at + HOLE / 2 + RAMP_LONG / 2, 1.2, RAMP_LONG, { h: 0.5, hidden: true, turf: null, dust: 0xffffff });
    ramps.push({ p, top, x, z, yaw: lane.yaw });`, `    addMesh(ramp, kind.ramp, x, height, z, scene);
    const p = lane.land(line * side, top, at + HOLE / 2 + RAMP_LONG / 2, 1.2, RAMP_LONG, { h: 0.5, hidden: true, turf: null, dust: kind.dust });
    ramps.push({ p, top: height, x, z, yaw: lane.yaw });`);
swap(`    snowballs.push({ lane, top, holes, side, from: to + 1.6, length: to + 1.6 - from, late: i,
      mesh: addMesh(ballShape, PACKED_SNOW, 0, 0, 0, scene), trip: 0, smashed: -1 });
  }
}`, `    snowballs.push({ lane, top: height, holes, side, from: to + 1.6, length: to + 1.6 - from, late: i, dust: kind.dust,
      mesh: addMesh(ballShape, kind.ball, 0, 0, 0, scene), trip: 0, smashed: -1 });
  }
}
// A long bare strip with holes in it that they roll down, up to 49 long. \`floor\` lays each piece of it.
function ballRun(lane, top, from, to, w, holes, kind = SNOWBALLS, floor = solid) {
  let start = from;
  for (const end of [...holes.map(at => at - HOLE / 2), to]) {
    floor(lane, 0, top, (start + end) / 2, w, end - start);
    start = end + HOLE;
  }
  sendSnowballs(lane, top, from, to, w, holes, kind);
}`);
swap(`b.smashed !== b.trip) burst(m.position.x, m.position.y, m.position.z, 10, WHITE, 2);`, `b.smashed !== b.trip) burst(m.position.x, m.position.y, m.position.z, 10, b.dust, 2);`);
swap(`      burst(at.x, at.y, at.z, 18, WHITE, 2.2);`, `      burst(at.x, at.y, at.z, 18, b.dust, 2.2);`);

// ---------- Towers and crumbling rock ----------
swap(`const pillar = (lane, x, top, depth, size) => solid(lane, x, top, depth, size, size, { look: pillars, turf: null, dust: 0xa39599 });`,
`const pillar = (lane, x, top, depth, size) => solid(lane, x, top, depth, size, size, { look: pillars, turf: null, dust: 0xa39599 });
// Rock that breaks soon after it is stood on
const crumbly = (lane, x, top, depth, size) =>
  lane.land(x, top, depth, size, size, { h: 0.8, look: rockSlab(CRUMBLY), crack: true, turf: null, dust: 0xa39599 });

// A square column with ledges winding up around it to the right, each one jump above the last. The first is in front,
// 1.2 above \`base\`. ledge(i, x, top, depth) builds number i, 3 wide. Gives the height of the column's top.
function tower(lane, base, depth, size, count, ledge, o = {}) {
  const r = size / 2 + 1.95, perSide = Math.round(r / 3), gap = 2 * r / perSide;
  for (let i = 0; i < count; i++) {
    const along = (Math.floor(perSide / 2) + i) * gap, side = Math.floor(along / (2 * r) + 0.001), t = along - side * 2 * r - r;
    const [x, z] = [[t, -r], [r, t], [-t, r], [-r, -t]][side % 4];
    ledge(i, x, base + 1.2 + i * 2.1, depth + z);
  }
  const top = base + 1.1 + count * 2.1;
  solid(lane, 0, top, depth, size, size, { fade: true, ...o });
  return top;
}`);

// ---------- Stages: developer times, names for the grass, a clock like 01:23.45 ----------
swap("number, cans: [], goal: null, key: `cows-align-best-long-stage-${number}`, best: 0 };",
"number, cans: [], goal: null, key: `cows-align-best-${o.route ?? 'long'}-stage-${number}`, best: 0 };");
swap(`const stages = [];
function addStage(o) {`, `const stages = [];
// A new \`route\` name forgets the best times of an older path. \`dev\` is the developer's time in seconds.
function addStage(o) {`);
swap(`style: GRASSY, color: 0x8dff9a });`, `style: GRASSY, color: 0x8dff9a, dev: 60, prize: 'Peak of the Beef' });`);
swap("function updateStageSign(s) {\n  s.writeSign([`Stage ${s.number}: ${s.place}`, s.best ? `Best: ${s.best.toFixed(1)}s` : 'No time yet']);\n}",
`// Seconds as minutes, seconds and hundredths, like 01:23.45
function showTime(seconds) {
  const all = Math.floor(seconds * 100 + 0.001), two = n => String(Math.floor(n)).padStart(2, '0');
  return \`\${two(all / 6000)}:\${two(all / 100 % 60)}.\${two(all % 100)}\`;
}
function updateStageSign(s) {
  s.writeSign([\`Stage \${s.number}: \${s.place}\`, s.best ? \`Your best: \${showTime(s.best)}\` : 'No time yet', \`Developer's time: \${showTime(s.dev)}\`]);
}`);
swap("  const record = !stage.best || time < stage.best;", "  const first = !stage.best, record = first || time < stage.best;");
swap("  showCard(`Stage ${stage.number} clear!`,\n    `Time: ${time.toFixed(1)}s${record ? ' (new best!)' : ''}\\nCanned sugared grass: ${eaten} / ${all}` +",
"  showCard(first ? 'You got the Grass!' : 'You already got this Grass.',\n    `${stage.prize}\\nTime: ${showTime(time)}${record ? ' (new best!)' : ''}\\n` +\n    `Developer's time: ${showTime(stage.dev)}${time < stage.dev ? ' (beaten!)' : ''}\\nCanned sugared grass: ${eaten} / ${all}` +");
swap(`  #card h1 { margin: 0 0 6px; font-size: 44px; color: #2f8f3a; }`, `  #card h1 { margin: 0 0 6px; font-size: 36px; color: #2f8f3a; }`);

// ---------- A long fall counts as falling in the water ----------
swap(`let ground = null, coyote = 0, jumpBuffer = 0;`, `let ground = null, coyote = 0, jumpBuffer = 0;
let lastFloor = 0;                             // height of the ground the cow last stood on`);
swap(`const CAMERA_DISTANCE = 10;`, `const LONG_FALL = 26;                          // falling this far puts the cow back, so it can't end up on an earlier part
const CAMERA_DISTANCE = 10;`);
swap(`  pos.copy(spawn);
  vel.set(0, 0, 0);
  ground = null;`, `  pos.copy(spawn);
  vel.set(0, 0, 0);
  ground = null;
  lastFloor = pos.y;`);
swap(`  if (ground && wasAirborne && fallSpeed < -5) {`, `  if (ground) lastFloor = pos.y;
  if (ground && wasAirborne && fallSpeed < -5) {`);
swap(`    burst(pos.x, pos.y, pos.z, 20, 0xff9a3c, 1.8);
    sfx.burn();
    respawn();
  }`, `    burst(pos.x, pos.y, pos.z, 20, 0xff9a3c, 1.8);
    sfx.burn();
    respawn();
  } else if (pos.y < lastFloor - LONG_FALL) respawn();`);

// ---------- Stages 2 and 3, rebuilt ----------
const cut = (from, to, text) => {
  const i = s.indexOf(from), j = s.indexOf(to);
  if (i < 0 || j < i) throw new Error('cut ' + from);
  s = s.slice(0, i) + text + s.slice(j);
};
cut('// ---------- Stage 2: Frosty Peaks ----------', '// ---------- Main square (the lobby) ----------',
  fs.readFileSync('stage2.js', 'utf8') + '\n' + fs.readFileSync('stage3.js', 'utf8') + '\n');
fs.writeFileSync('long.html', s);
const code = s.slice(s.indexOf('<script type="module">') + 22, s.lastIndexOf('</script>'));
fs.writeFileSync('long.check.mjs', code);
console.log('patched', s.length);
