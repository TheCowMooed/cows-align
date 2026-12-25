// ---------- Main square (the lobby): a giant picnic ----------
const squareFirst = platforms.length;
// The stage that a platform is part of, or null for the main square. They are all made in order.
const stageOf = p => p.order >= squareFirst ? null : stages.findLast(s => p.order >= s.first);
const MILK = 0xfffdf2;
// How hard each stage is. The color is that of its ribbon, its drinks and its sign.
const GRADES = [['Easy', 0x43c983], ['Normal', 0xf2c14b], ['Medium', 0xf4703f], ['Hard', 0xe23f55]];

// Everything is measured from the middle: x to the east, and depth to the north. A south part has a depth below 0.
const plaza = layout(0, LOBBY_Z, 0);
const HATCH_X = -36, HATCH_DEPTH = 36, HATCH_W = 13, HATCH_LONG = 12, HATCH_DOWN = 7.5;
const CLOTH = 46;   // how far the cloth goes to each side. The lawn goes on to SQUARE

// The cloth: checks, a ribbon to each gate, and the face of a cow on a patch in the north-west corner. `place` is where in the
// world a spot belongs, so that the two doors in the patch keep their half of the face as they swing.
// The ribbons go by the order of the stages: north, west, south, east.
const paving = place => (([north, west, south, east]) => paintedColor(0xffffff, `
  vec3 here = ${place};
  vec2 at = here.xz - vec2(0.0, ${LOBBY_Z.toFixed(1)}), out2 = abs(at), stripe = step(0.5, fract(at / 6.0 + 0.25)), thread = step(0.5, fract(at * 4.0));
  float away = max(out2.x, out2.y), across = min(out2.x, out2.y), close = 1.0 - smoothstep(8.0, 40.0, distance(vWorld, cameraPosition));
  float woven = 1.0 - 0.09 * close * abs(thread.x - thread.y);
  vec3 cloth = mix(vec3(1.0, 0.985, 0.95), ${glsl(0xd8414a)}, 0.5 * (stripe.x + stripe.y));
  if (away > 44.4 && away < 45.0) cloth = vec3(1.0);
  if (away > 17.0 && across < 2.6) {
    vec3 ribbon = out2.x < out2.y ? (at.y < 0.0 ? ${north} : ${south}) : (at.x < 0.0 ? ${west} : ${east});
    bool stitch = across > 1.95 && across < 2.12 && fract(away * 0.9) > 0.4;
    cloth = across > 2.35 || stitch ? vec3(1.0) : ribbon;
  }
  vec2 patch2 = at - vec2(${HATCH_X.toFixed(1)}, ${(-HATCH_DEPTH).toFixed(1)}), face = floor(patch2 + vec2(5.5, 5.0));
  if (face.x > -2.0 && face.x < 12.0 && face.y > -2.0 && face.y < 11.0) {
    cloth = ${glsl(0x4f6fb5)};
    float rim = max(abs(patch2.x) - ${(HATCH_W / 2).toFixed(1)}, abs(patch2.y) - ${(HATCH_LONG / 2).toFixed(1)});
    if (rim > -0.5 && rim < -0.33 && fract((patch2.x + patch2.y) * 0.9) > 0.4) cloth = vec3(1.0);
    if (face.x > -1.0 && face.x < 11.0 && face.y > -1.0 && face.y < 10.0) {
      // One bit for each tile of a row
      float whites[10] = float[10](514.0, 774.0, 248.0, 124.0, 60.0, 52.0, 252.0, 0.0, 0.0, 0.0);
      float blacks[10] = float[10](0.0, 0.0, 1025.0, 1923.0, 962.0, 456.0, 256.0, 0.0, 136.0, 0.0);
      float pinks[10] = float[10](0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 508.0, 372.0, 508.0);
      int row = int(face.y + 0.5);
      float bit = exp2(face.x);
      if (mod(floor(whites[row] / bit + 0.0004), 2.0) > 0.5) cloth = vec3(1.0);
      if (mod(floor(blacks[row] / bit + 0.0004), 2.0) > 0.5) cloth = ${glsl(0x24253a)};
      if (mod(floor(pinks[row] / bit + 0.0004), 2.0) > 0.5) cloth = ${glsl(0xf59ab0)};
    }
  }
  diffuseColor.rgb = cloth * woven;`))(GRADES.map(g => glsl(g[1])));
const PAVING = paving('vWorld');

// The lawn and the cloth on it, both with a hole for the hatch. What the cow stands on is flat pieces around that hole.
{
  const west = HATCH_X - HATCH_W / 2, east = HATCH_X + HATCH_W / 2, south = HATCH_DEPTH - HATCH_LONG / 2, north = HATCH_DEPTH + HATCH_LONG / 2;
  // A square with round corners and a wavy edge
  const sheet = (size, wave, thick) => {
    const shape = new THREE.Shape(Array.from({ length: 260 }, (_, i) => {
      const a = i / 260 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const r = size * (Math.abs(c) ** 16 + Math.abs(s) ** 16) ** (-1 / 16) + wave * (Math.sin(a * 23) + Math.sin(a * 41 + 1)) / 2;
      return new THREE.Vector2(c * r, s * r);
    }));
    shape.holes.push(new THREE.Path([[west, south], [west, north], [east, north], [east, south]].map(q => new THREE.Vector2(...q))));
    const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false }).translate(0, 0, -thick).rotateX(-Math.PI / 2);
    const { position } = g.attributes;
    g.setAttribute('drop', new THREE.Float32BufferAttribute(Array.from({ length: position.count }, (_, i) => -position.getY(i)), 1));
    return g;
  };
  addMesh(sheet(SQUARE, 0.5, FLOOR), [TURF, EARTH], 0, -0.07, LOBBY_Z, scene);
  addMesh(sheet(CLOTH, 0.45, 0.07), [PAVING, mat(0xf3d9d4)], 0, 0.01, LOBBY_Z, scene);
  const ground = (w, e, s, n, turf = null) => plaza.land((w + e) / 2, 0, (s + n) / 2, e - w, n - s, { h: FLOOR, look: () => {}, turf });
  ground(-CLOTH, CLOTH, -CLOTH, south);
  ground(-CLOTH, CLOTH, north, CLOTH);
  ground(-CLOTH, west, south, north);
  ground(east, CLOTH, south, north);
  for (const s of [-1, 1]) {
    ground(-SQUARE, SQUARE, s < 0 ? -SQUARE : CLOTH, s < 0 ? -CLOTH : SQUARE, 'grass');
    ground(s < 0 ? -SQUARE : CLOTH, s < 0 ? -CLOTH : SQUARE, -CLOTH, CLOTH, 'grass');
  }
}
