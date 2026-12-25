// ---------- Main square (the lobby) ----------
const MILK = 0xfffdf2;
// How hard each stage is. The color is that of its carpet and banner.
const GRADES = [['Easy', 0x43c983], ['Normal', 0xf2c14b], ['Medium', 0xf4703f], ['Hard', 0xe23f55]];

// Checkered tiles in two colors, with the thin lines of a grid on them up close
const tiled = (light, dark, size = 2) => `
  vec3 facing = step(0.5, abs(normalize(cross(dFdx(vWorld), dFdy(vWorld)))));
  vec3 cell = floor(vWorld / ${size.toFixed(1)} + 0.01), grid = abs(fract(vWorld * ${(4 / size).toFixed(1)}) - 0.5) * (1.0 - facing);
  float odd = mod(cell.x + cell.y + cell.z, 2.0), close = 1.0 - smoothstep(12.0, 45.0, distance(vWorld, cameraPosition));
  float shade = 1.0 - 0.13 * close * smoothstep(0.46, 0.49, max(grid.x, max(grid.y, grid.z)));
  diffuseColor.rgb = mix(${glsl(light)}, ${glsl(dark)}, odd) * shade;`;
const checked = (light, dark) => paintedColor(0xffffff, tiled(light, dark));
const PALE = checked(0xf1f4ff, 0xccd7f5), DARK = checked(0x585b85, 0x474a70);
const ALL_PALE = { color: PALE, cap: null, r: 0.06, fade: true }, ALL_DARK = { ...ALL_PALE, color: DARK };

// The floor, with everything that is painted on it: a dark border with a white line, the face of a cow in each corner,
// a carpet to each gate, and the dark plaza below the tower with a cowhide rug in the middle
const PAVING = (([north, west, east, south]) => paintedColor(0xffffff, `${tiled(0xf1f4ff, 0xccd7f5)}
  vec2 at = vWorld.xz - vec2(0.0, ${LOBBY_Z.toFixed(1)}), out2 = abs(at);
  float away = max(out2.x, out2.y), across = min(out2.x, out2.y), edge = ${SQUARE.toFixed(1)} - away;
  vec3 white = vec3(shade), dim = mix(${glsl(0x585b85)}, ${glsl(0x474a70)}, odd) * shade;
  vec2 face = floor(at - sign(at) * ${(SQUARE - 9.5).toFixed(1)} + vec2(5.5, 5.0));
  if (away > 16.0 && across < 3.0) {
    vec3 carpet = out2.x < out2.y ? (at.y < 0.0 ? ${north} : ${south}) : (at.x < 0.0 ? ${west} : ${east});
    diffuseColor.rgb = across < 2.0 ? carpet * (0.9 + 0.14 * odd) * shade : white;
  } else if (edge < 4.0) diffuseColor.rgb = edge > 1.6 && edge < 2.3 ? white : dim;
  else if (away < 16.0) {
    diffuseColor.rgb = away > 14.0 && away < 14.7 ? white : dim;
    if (away < 6.0) {
      vec2 tile = floor(vWorld.xz + 0.01);
      float spots = noise3(vec3(tile * 0.23, 6.0)) * 0.8 + hash3(vec3(tile, 2.0)) * 0.2;
      diffuseColor.rgb = away > 5.0 ? white : (spots > 0.52 ? ${glsl(0x2f3048)} : vec3(1.0)) * shade;
    }
  } else if (face.x > -2.0 && face.x < 12.0 && face.y > -2.0 && face.y < 11.0) {
    diffuseColor.rgb = dim;
    if (face.x > -1.0 && face.x < 11.0 && face.y > -1.0 && face.y < 10.0) {
      // One bit for each tile of a row
      float whites[10] = float[10](514.0, 774.0, 248.0, 124.0, 60.0, 52.0, 252.0, 0.0, 0.0, 0.0);
      float blacks[10] = float[10](0.0, 0.0, 1025.0, 1923.0, 962.0, 456.0, 256.0, 0.0, 136.0, 0.0);
      float pinks[10] = float[10](0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 508.0, 372.0, 508.0);
      int row = int(face.y + 0.5);
      float bit = exp2(face.x);
      if (mod(floor(whites[row] / bit + 0.0004), 2.0) > 0.5) diffuseColor.rgb = white;
      if (mod(floor(blacks[row] / bit + 0.0004), 2.0) > 0.5) diffuseColor.rgb = ${glsl(0x24253a)} * shade;
      if (mod(floor(pinks[row] / bit + 0.0004), 2.0) > 0.5) diffuseColor.rgb = ${glsl(0xf59ab0)} * shade;
    }
  }`))(GRADES.map(g => glsl(g[1])));

// Everything is measured from the middle: x to the east, and depth to the north. A south part has a depth below 0.
const plaza = layout(0, LOBBY_Z, 0);
plaza.land(0, 0, 0, SQUARE * 2, SQUARE * 2, { h: 10, color: DARK, cap: PAVING, r: 0.15 });

// The bell tower that the cow starts under. Its roof goes up in steps, each one jump high.
const DECK = 12.2, TOWER_TOP = 37.4;
let bigBell;
{
  const part = (x, top, depth, w, h, o = ALL_PALE) => plaza.land(x, top, depth, w, w, { ...o, h });
  const four = (out, top, w, h, o) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(sx * (out - w / 2), top, sz * (out - w / 2), w, h, o); };
  const HIDE = { ...ALL_PALE, color: COWHIDE };
  four(11.9, 0.8, 4.8, 0.8, ALL_DARK);
  four(11.5, 7.4, 4, 6.6);
  four(11.5, 8.4, 6, 1);
  four(11.5, 9.4, 8.6, 1);
  // Stripes in all the colors go around below the deck
  plaza.land(0, 11.2, 0, 24, 24, { h: 1.8, turf: null, fade: true, look: (group, w, h) => {
    addMesh(roundedBox(w, h, w, 0.06), DARK, 0, 0, 0, group);
    const count = 11, long = w / count, colors = GRADES.map(g => g[1]);
    addMesh(merge([0, 1, 2, 3].flatMap(turn => Array.from({ length: 6 }, (_, i) =>
      [new THREE.BoxGeometry(long, 1.1, 0.24).translate((i * 2 + 0.5) * long - w / 2, 0, w / 2 + 0.06).rotateY(turn * Math.PI / 2), colors[(i + turn) % 4]]))), SMOOTH, 0, 0, 0, group);
  } });
  part(0, DECK, 0, 27, 1, ALL_DARK);
  // The belfry, and the roof
  four(7.7, 19.2, 2.6, 7, HIDE);
  four(7.7, 20.2, 4.4, 1, HIDE);
  part(0, 21.8, 0, 15.4, 1.6, HIDE);
  part(0, 22.8, 0, 20, 1, ALL_DARK);
  [[15.5, 25.2], [12, 27.6], [9, 30], [7, 32.4]].forEach(([w, top]) => part(0, top, 0, w, 2.4, ALL_DARK));
  part(0, 34.9, 0, 5, 2.5);
  part(0, TOWER_TOP, 0, 3, 2.5, ALL_DARK);
  part(0, TOWER_TOP + 7, 0, 0.5, 7, { color: 0x474a70, cap: null });
  // A golden bunch of grass on the tip
  addMesh(merge([[blob(0.6, 0, 0.3, 0, 2), 0xffc93d], ...Array.from({ length: 9 }, (_, i) =>
    [new THREE.ConeGeometry(0.22, 2.6, 5).translate(0, 1.3, 0).rotateX(i ? 0.5 : 0).rotateY(i * 0.8).translate(0, 0.5, 0), i % 2 ? 0xffd95e : 0xf2b52a])]), SMOOTH, 0, TOWER_TOP + 7, LOBBY_Z, scene);
  bigBell = addMesh(bellShape, SMOOTH, 0, 20, LOBBY_Z, scene);
  bigBell.scale.setScalar(3.4);
  bigBell.userData.swing = 0;
}

// A bridge to each stage, with an arch at the end. Its banner says how hard the stage is, and the teleporter is below it.
function gate(stage) {
  const lane = layout(0, LOBBY_Z, stage.yaw), color = GRADES[stage.number - 1][1];
  lane.land(0, 0, 54, 10, 12, { h: 1.6, color: DARK, cap: PAVING });
  for (const s of [-1, 1]) {
    lane.land(s * 3.6, -1.6, 57, 1.4, 1.4, { ...ALL_DARK, h: 8.4 });
    lane.land(s * 4.5, 1.1, 59.4, 0.8, 0.8, { ...ALL_DARK, h: 1.1 });
    lane.land(s * 4.3, 0.8, 55, 2.8, 3, { ...ALL_DARK, h: 0.8 });
    lane.land(s * 4.3, 6.2, 55, 2.2, 2.4, { ...ALL_PALE, h: 5.4 });
    lane.land(s * 3.7, 7, 55, 3.4, 2.4, { ...ALL_PALE, h: 0.8 });
  }
  lane.land(0, 8.2, 55, 10.8, 2.4, { ...ALL_PALE, h: 1.2 });
  lane.land(0, 8.7, 55, 11.8, 3.2, { ...ALL_DARK, h: 0.5 });
  const [x, z] = lane.spot(0, 55), [sx, sz] = lane.spot(0, 54.4);
  makeTeleporter(x, 0, z, stage);
  stage.writeSign = makeSign(sx, 10.55, sz, 10, 3.4, [''], stage.yaw, 0, `#${color.toString(16)}`);
}
stages.forEach(s => gate(s));

