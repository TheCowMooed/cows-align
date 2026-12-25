// The face of a cow in the north-west corner of the square is a hatch. Once every stage has been beaten, ringing the bell of
// the tower opens it, and a teleporter comes up. The stage it is for doesn't exist yet. Runs after long16.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };

// The paint of the floor, for something at another place than where it is drawn: the doors keep their half of the face as they
// swing. The carpets go by the order of the stages: north, west, south, east.
swap('const PAVING = (([north, west, east, south]) => paintedColor(0xffffff, `${tiled(0xf1f4ff, 0xccd7f5)}',
  'const paving = place => (([north, west, south, east]) => paintedColor(0xffffff, `vec3 here = ${place};` + `${tiled(0xf1f4ff, 0xccd7f5)}');
const at = s.indexOf('const paving = place'), end = '  }`))(GRADES.map(g => glsl(g[1])));\n', j = s.indexOf(end, at);
if (at < 0 || j < 0) throw new Error('paving');
s = s.slice(0, j) + "  }`.replaceAll('vWorld', 'here')))(GRADES.map(g => glsl(g[1])));\nconst PAVING = paving('vWorld');\n" + s.slice(j + end.length);

swap('plaza.land(0, 0, 0, SQUARE * 2, SQUARE * 2, { h: 10, color: DARK, cap: PAVING, r: 0.15 });\n', `// The floor has a hole in it for the hatch: what it looks like is one piece, and what the cow stands on is four around the hole
const HATCH_X = -38.5, HATCH_DEPTH = 38.5, HATCH_W = 13, HATCH_LONG = 12, HATCH_DOWN = 7.5;
{
  const west = HATCH_X - HATCH_W / 2, east = HATCH_X + HATCH_W / 2, south = HATCH_DEPTH - HATCH_LONG / 2, north = HATCH_DEPTH + HATCH_LONG / 2;
  const corners = (w, e, s, n) => [[w, s], [e, s], [e, n], [w, n]].map(q => new THREE.Vector2(...q));
  const floor = new THREE.Shape(corners(-SQUARE, SQUARE, -SQUARE, SQUARE));
  floor.holes.push(new THREE.Path(corners(west, east, south, north).reverse()));
  addMesh(noDrop(new THREE.ExtrudeGeometry(floor, { depth: 10, bevelEnabled: false }).translate(0, 0, -10).rotateX(-Math.PI / 2)), [PAVING, DARK], 0, 0.01, LOBBY_Z, scene);
  for (const [w, e, s, n] of [[-SQUARE, SQUARE, -SQUARE, south], [-SQUARE, SQUARE, north, SQUARE], [-SQUARE, west, south, north], [east, SQUARE, south, north]]) {
    plaza.land((w + e) / 2, 0, (s + n) / 2, e - w, n - s, { h: 10, look: () => {} });
  }
}
// \`t\` is how long ago it began to open, or below 0 while it is shut
const hatch = { t: -1, doors: [], cover: plaza.land(HATCH_X, 0, HATCH_DEPTH, HATCH_W, HATCH_LONG, { h: 0.5, look: () => {} }) };
{
  const [hx, hz] = plaza.spot(HATCH_X, HATCH_DEPTH), NEW = 0xc77dff;
  for (const side of [-1, 1]) {   // half of the face each, hung from the west and the east edge
    const x = hx + side * HATCH_W / 2, g = noDrop(new THREE.BoxGeometry(HATCH_W / 2, 0.4, HATCH_LONG).translate(-side * HATCH_W / 4, -0.2, 0));
    hatch.doors.push(addMesh(g, paving(\`vSpot + vec3(\${x.toFixed(1)}, 0.01, \${hz.toFixed(1)})\`), x, 0.01, hz, scene));
  }
  // The floor that comes up from below, with the teleporter on it
  hatch.lift = plaza.land(HATCH_X, 0, HATCH_DEPTH, HATCH_W - 0.6, HATCH_LONG - 0.3, { h: 7, look: (group, w, h, d) => {
    box(w, h, d, 0x34355a, 0, 0, 0, group);
    addMesh(merge([...[-1, 1].flatMap(s => [[plain(w - 0.8, 0.06, 0.3, 0, h / 2, s * (d / 2 - 0.55)), 0xf2c230], [plain(0.3, 0.06, d - 0.8, s * (w / 2 - 0.55), h / 2, 0), 0xf2c230]]),
      [new THREE.RingGeometry(3.2, 3.5, 40).rotateX(-Math.PI / 2).translate(0, h / 2 + 0.03, 0), NEW]]), SMOOTH, 0, 0, 0, group);
  } });
  makeTeleporter(hx, 0, hz, { color: NEW, soon: true });
  hatch.pad = teleporters[teleporters.length - 1];
  hatch.light = new THREE.Group();   // can be seen from the tower
  hatch.pad.rings[0].parent.add(hatch.light);
  beam(1.1, 45, NEW, 0.45, 0, 0, 0, hatch.light);
  lowerLift(-HATCH_DOWN);
}
function lowerLift(y) {
  shift(hatch.lift, 'y', y);
  hatch.pad.y = hatch.pad.rings[0].parent.position.y = y;
}
function openHatch() {
  hatch.t = 0;
  saved.opened = true;
  save();
  sfx.quake();
}
// The ground shakes, the doors fall open, and then the lift comes up
const QUAKE = 4.4;
const quakePower = () => hatch.t < 0 || hatch.t > QUAKE ? 0 : Math.min(1, hatch.t * 4, (QUAKE - hatch.t) * 1.5);
function moveHatch(dt) {
  hatch.light.visible = hatch.t > 3.2;
  if (hatch.t < 0) return;
  hatch.t += dt;
  const { t } = hatch, fall = Math.min(1, Math.max(0, t - 0.7) / 0.6), after = Math.max(0, t - 1.3);
  const angle = 1.53 * fall * fall - 0.35 * Math.exp(-4 * after) * Math.abs(Math.sin(after * 9));   // they swing back a little
  hatch.doors.forEach((door, i) => { door.rotation.z = i ? angle : -angle; });
  hatch.cover.gone = t > 0.75;
  lowerLift(-HATCH_DOWN * (1 - THREE.MathUtils.smoothstep(t, 1.7, 4)));
  if (t < QUAKE && Math.random() < dt * 24) {
    const along = Math.random() - 0.5, side = Math.random() < 0.5 ? -1 : 1, [x, z] = plaza.spot(HATCH_X, HATCH_DEPTH);
    burst(x + side * HATCH_W / 2, 0.2, z + along * HATCH_LONG, 3, 0xd9cdb4, 1.8);
  }
}
`);

swap('try { Object.assign(saved, JSON.parse(localStorage.getItem(SAVE))); } catch {}\n', 'try { Object.assign(saved, JSON.parse(localStorage.getItem(SAVE))); } catch {}\nif (saved.opened) hatch.t = 9;   // it stays open\n');
swap('const saved = { found: [], cans: {}, sugar: [], total: 0, sound: 1, turn: 1 };', 'const saved = { found: [], cans: {}, sugar: [], total: 0, sound: 1, turn: 1, opened: false };');
swap('    burst(pos.x, pos.y + 1, pos.z, 20, 0xf2c230);\n    sfx.bell();\n', '    burst(pos.x, pos.y + 1, pos.z, 20, 0xf2c230);\n    sfx.bell();\n    if (hatch.t < 0 && stages.every(s => s.best > 0)) openHatch();\n');
swap('  for (const p of trampolines) moveTrampoline(p, dt);\n', '  for (const p of trampolines) moveTrampoline(p, dt);\n  moveHatch(dt);\n');
swap('  if (pad) { startWarp(pad.to); return; }\n', `  if (pad && !pad.to?.soon) { startWarp(pad.to); return; }   // one that is \`soon\` goes nowhere yet
`);
swap('  camera.position.copy(camTarget).addScaledVector(viewFrom, room);\n  camera.lookAt(camTarget);\n', `  camera.position.copy(camTarget).addScaledVector(viewFrom, room);
  camera.lookAt(camTarget);
  const quake = quakePower();
  if (quake) {
    camera.position.x += Math.sin(worldTime * 47) * 0.22 * quake;
    camera.position.y += Math.sin(worldTime * 59 + 1) * 0.22 * quake;
    camera.position.z += Math.sin(worldTime * 53 + 2) * 0.22 * quake;
    camera.rotateZ(Math.sin(worldTime * 41) * 0.014 * quake);
  }
`);
swap('  bell: () => {', `  quake: () => {
    for (let i = 0; i < 8; i++) tone('sawtooth', 58 - i % 2 * 12, 34, 0.6, 0.16, i * 0.5);
    tone('square', 110, 38, 0.3, 0.25, 1.3);
    [440, 554, 659, 880].forEach((f, i) => tone('triangle', f, f, 0.5, 0.12, 3.9 + i * 0.11));
  },
  bell: () => {`);

fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.match(/<script type="module">([\s\S]*?)<\/script>/)[1]);
console.log('long17 done');
