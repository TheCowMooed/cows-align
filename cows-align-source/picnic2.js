
// ---------- What is on the cloth ----------
// The food is drawn as a whole. What the cow bumps into and stands on is boxes that can't be seen.
const GLAZE = new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x666666, shininess: 70 });
const GLASS = new THREE.MeshPhongMaterial({ color: 0xe4f5ff, specular: 0xffffff, shininess: 120, transparent: true, opacity: 0.3, depthWrite: false });
const cubes = [];                     // sugar cubes to collect in the square
const jellies = [], candleFlames = [];
const CAKE = [[13, 0.28, 4.4], [9, 4.4, 8.6], [5.2, 8.6, 12.8]], CAKE_TOP = 12.8;   // of each tier: radius, and height from and to
let bigBell;
{
  const unseen = (x, top, depth, w, d, h = top, o = {}) => plaza.land(x, top, depth, w, d, { h, hidden: true, turf: null, ...o });
  // Boxes that fill a circle, each one reaching the edge of it with its corners
  const slices = (r, use) => {
    const n = r < 1 ? 1 : r < 2 ? 3 : r < 5 ? 5 : r < 10 ? 8 : 12;
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * Math.PI / 2, size = r * (n === 1 ? 1.2 : 1.02);
      use(Math.cos(a) * size, Math.sin(a) * size);
    }
  };
  const round = (x, top, depth, r, h = top, o = {}) => slices(r, (a, b) => unseen(x, top, depth, a * 2, b * 2, h, o));
  // The rim of a bowl or a cup
  const wall = (x, top, depth, r, thick, h = top) => {
    for (let n = Math.ceil(r * 6.3 / thick * 1.3), i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      unseen(x + Math.sin(a) * r, top, depth + Math.cos(a) * r, thick, thick, h);
    }
  };
  // Puts [geometry, color] parts down as one mesh. In them, z goes to the south. `fade` is the width, height and depth of what
  // turns see-through when it hides the cow.
  const put = (parts, x, y, depth, { turn = 0, fade = null, material = SMOOTH } = {}) => {
    const z = LOBBY_Z - depth, m = addMesh(merge(parts), material, x, y, z, scene);
    m.rotation.y = turn;
    if (fade) fadeOut([m], { x, y: y + fade[1], z, w: fade[0], h: fade[1], d: fade[2] ?? fade[0] });
    return m;
  };
  const lathe = (outline, sides = 32) => new THREE.LatheGeometry(outline.map(q => new THREE.Vector2(...q)), sides);
  const drum = (r, h, y = 0, x = 0, z = 0, top = r, sides = 28) => new THREE.CylinderGeometry(top, r, h, sides).translate(x, y + h / 2, z);
  const flat = (r, y, x = 0, z = 0) => new THREE.CircleGeometry(r, 28).rotateX(-Math.PI / 2).translate(x, y, z);
  const around = (count, use) => Array.from({ length: count }, (_, i) => use(i / count * Math.PI * 2, i));
  const striped = (r, long, y, count, colors, x = 0, z = 0) =>
    around(count, (_, i) => [new THREE.CylinderGeometry(r, r, long / count, 14).translate(x, y + (i + 0.5) * long / count, z), colors[i % colors.length]]);

  // ----- Things that are used more than once -----
  const marshmallow = (x, top, depth, r = 1.6, color = 0xffffff) => {
    put([[lathe([[0, 0], [r - 0.3, 0], [r - 0.08, 0.1], [r, 0.35], [r, top - 0.35], [r - 0.08, top - 0.1], [r - 0.3, top], [0, top]]), color]], x, 0, depth);
    round(x, top, depth, r);
  };
  const cookies = (x, depth, r, count, thick, base = 0) => {
    const parts = [], high = count * thick;
    for (let i = 0; i < count; i++) {
      const dx = 0.13 * Math.sin(i * 2.3), dz = 0.13 * Math.cos(i * 3.1), y = i * thick;
      parts.push([lathe([[0, 0], [r - 0.3, 0], [r, thick * 0.4], [r - 0.1, thick * 0.8], [r - 0.4, thick], [0, thick]]).translate(dx, y, dz), i % 2 ? 0xdba663 : 0xcc924c]);
      parts.push(...around(9, (a, k) => [blob(0.2, Math.sin(a + i) * (r - 0.14) + dx, y + thick * (0.35 + 0.3 * (k % 2)), Math.cos(a + i) * (r - 0.14) + dz), 0x4d2c1c]));
    }
    parts.push(...around(8, (a, k) => [blob(0.24, Math.sin(a) * r * (k % 2 ? 0.35 : 0.68), high - 0.06, Math.cos(a) * r * (k % 2 ? 0.35 : 0.68)), 0x4d2c1c]));
    put(parts, x, base, depth, { fade: [r * 2, high] });
    round(x, base + high, depth, r, high);
  };
  const macarons = (x, depth, r, colors, base = 0, thick = 1.2) => {
    const parts = colors.flatMap((color, i) => [
      [lathe([[0, 0], [r * 0.82, 0], [r * 0.97, thick * 0.1], [r, thick * 0.24], [r * 1.04, thick * 0.36], [0, thick * 0.36]]), color],
      [drum(r * 0.92, thick * 0.3, thick * 0.35), 0xfff4e0],
      [lathe([[0, thick * 0.64], [r * 1.04, thick * 0.64], [r, thick * 0.76], [r * 0.97, thick * 0.9], [r * 0.82, thick], [0, thick]]), color],
    ].map(([g, c]) => [g.translate(0.1 * Math.sin(i * 2), i * thick, 0.1 * Math.cos(i * 2.6)), c]));
    put(parts, x, base, depth, { fade: [r * 2, colors.length * thick] });
    round(x, base + colors.length * thick, depth, r, colors.length * thick);
  };
  const plate = (x, depth, r, line, top = 0.28) => {
    put([[lathe([[0, 0], [r * 0.7, 0], [r, top * 0.8], [r - 0.1, top + 0.03], [r * 0.8, top - 0.02], [0, top - 0.02]], 56), 0xffffff],
      [new THREE.RingGeometry(r * 0.83, r * 0.87, 56).rotateX(-Math.PI / 2).translate(0, top + 0.02, 0), line]], x, 0, depth, { material: GLAZE });
    round(x, top, depth, r);
  };
  // Throws the cow up, like a trampoline
  const jelly = (x, base, depth, r, h, color) => {
    const p = plaza.land(x, base + h, depth, r * 1.6, r * 1.6, { h, turf: null, dust: color, look: (group, w, high, d, p) => {
      const g = new THREE.LatheGeometry([[0, 0], [r, 0], [r * 1.02, h * 0.12], [r * 0.86, h * 0.82], [r * 0.76, h * 0.97], [r * 0.6, h], [0, h]].map(q => new THREE.Vector2(...q)), 40);
      const { position } = g.attributes;
      for (let i = 0; i < position.count; i++) {   // grooves down the sides, as from a mold
        const px = position.getX(i), pz = position.getZ(i), groove = 1 + 0.045 * Math.cos(Math.atan2(px, pz) * 10) * Math.min(1, Math.hypot(px, pz) / r);
        position.setX(i, px * groove);
        position.setZ(i, pz * groove);
      }
      g.computeVertexNormals();
      p.jelly = addMesh(g, new THREE.MeshPhongMaterial({ color, specular: 0xffffff, shininess: 90, transparent: true, opacity: 0.86 }), 0, -high / 2, 0, group);
      p.bed = { position: { y: 0 } };
    } });
    p.act = p.fade = true;   // `fade`, so that the camera isn't kept out
    p.dip = 0;
    trampolines.push(p);
    jellies.push(p);
  };
  const candle = (x, base, depth, r, h, color, lit = true) => {
    put([...striped(r, h, 0, 6, [color, 0xffffff]), [new THREE.CylinderGeometry(0.05, 0.05, 0.35, 5).translate(0, h + 0.15, 0), 0x3b2a26]], x, base, depth);
    unseen(x, base + h, depth, r * 1.8, r * 1.8, h);
    if (!lit) return;
    const f = addMesh(lathe([[0, 0], [0.2, 0.1], [0.28, 0.34], [0.16, 0.75], [0, 1.15]], 12), new THREE.MeshBasicMaterial({ color: 0xffb93b }), x, base + h + 0.2, LOBBY_Z - depth, scene);
    f.castShadow = f.receiveShadow = false;
    candleFlames.push(f);
  };

  // ----- The middle: a cake with the bell on top, on a plate. A quarter of it, the south-east one, has been eaten. -----
  plate(0, 0, 18, 0x3f73c9);
  CAKE.forEach(([r, from, to], tier) => {
    const h = to - from, [coat, icing] = [[0xfdfaf3, 0xf58fb0], [0xf9b9cd, 0xfffaf0], [0x70432c, 0xfff1da]][tier];
    // Two pieces, so that each one only turns see-through when it is itself in the way. Angles go from south to east.
    for (const [start, end] of [[Math.PI, Math.PI * 2], [Math.PI / 2, Math.PI]]) {
      const west = end > 4, sides = west ? 48 : 24, parts = [];
      const side = new THREE.CylinderGeometry(r, r, h, sides, 1, true, start, end - start).translate(0, h / 2, 0);
      parts.push([new THREE.CircleGeometry(r, sides, west ? Math.PI / 2 : 0, end - start).rotateX(-Math.PI / 2).translate(0, h + 0.01, 0), icing]);
      if (tier) parts.push([side, coat]);
      const cut = (y, high, color, near = 0, out = r) => parts.push([west ? plain(0.06, high, out - near, -0.03, y + high / 2, (near + out) / 2)
        : plain(out - near, high, 0.06, (near + out) / 2, y + high / 2, -0.03), color]);
      const unit = (h - 0.3) / 3;
      for (let i = 0; i < 3; i++) {
        cut(i * unit, unit - 0.42, [0xf4cf7e, 0xf7dc9b, 0xa9683f][tier], 0, r - 0.3);
        cut(i * unit + unit - 0.42, 0.18, 0xcf3d55, 0, r - 0.3);
        cut(i * unit + unit - 0.24, 0.24, 0xfff8ea, 0, r - 0.3);
      }
      cut(h - 0.3, 0.3, icing);
      cut(0, h - 0.3, coat, r - 0.3);
      for (let a = start + 0.05; a < end - 0.03; a += 0.95 / r) {   // icing runs down the side, and there is cream along the foot
        const long = 0.45 + 1.1 * Math.abs(Math.sin(a * 7.3 + tier));
        parts.push([new THREE.CapsuleGeometry(0.38, long, 3, 8).translate(Math.sin(a) * r, h - long / 2 - 0.22, Math.cos(a) * r), icing]);
        parts.push([blob(0.45, Math.sin(a) * (r + 0.1), 0.22, Math.cos(a) * (r + 0.1)), 0xfffaf0]);
      }
      const meshes = [addMesh(merge(parts), SMOOTH, 0, from, LOBBY_Z, scene)];
      if (!tier) meshes.push(addMesh(noDrop(side), COWHIDE, 0, from, LOBBY_Z, scene));   // the lowest tier is spotted like a cow
      fadeOut(meshes, west ? { x: -r / 2, y: to, z: LOBBY_Z, w: r, h, d: r * 2 } : { x: r / 2, y: to, z: LOBBY_Z - r / 2, w: r, h, d: r });
    }
    slices(r, (a, b) => {
      unseen(-a / 2, to, 0, a, b * 2, h, { dust: icing });
      unseen(a / 2, to, b / 2, a, b, h, { dust: icing });
    });
  });
  // The way up: cookies, a macaron on the first tier, and two candles on the second
  const on = (degrees, out) => [Math.sin(degrees * Math.PI / 180) * out, -Math.cos(degrees * Math.PI / 180) * out];   // [x, depth], 180 is north
  const [cookieX, cookieDepth] = on(300, 15.25), [macaronX, macaronDepth] = on(180, 11.05);
  cookies(cookieX, cookieDepth, 2.2, 3, 0.68, 0.28);
  macarons(macaronX, macaronDepth, 1.45, [0x9fd8a4], CAKE[0][2], 2.1);
  for (const [degrees, h, color] of [[228, 1.8, 0x5aa9e6], [258, 3, 0xf2c14b]]) {
    const [x, depth] = on(degrees, 7.2);
    candle(x, CAKE[1][2], depth, 0.75, h, color, false);
  }
  [105, 130, 155, 207, 232, 257, 330, 352].forEach((degrees, i) => {
    const [x, depth] = on(degrees, 12);
    candle(x, CAKE[0][2], depth, 0.3, 2, [0x5aa9e6, 0xf2c14b, 0x7fcf6a, 0xef6f8e][i % 4]);
  });
  // An arch of candy cane holds the bell
  const ARCH = 3.68, POST = 4.4;
  put([...[-1, 1].flatMap(s => striped(0.34, POST, 0, 8, [0xe2404c, 0xffffff], s * ARCH)),
    ...Array.from({ length: 16 }, (_, i) => [new THREE.TorusGeometry(ARCH, 0.34, 10, 4, Math.PI / 16).rotateZ(i * Math.PI / 16).translate(0, POST, 0), i % 2 ? 0xffffff : 0xe2404c]),
    [new THREE.TorusGeometry(0.34, 0.09, 8, 16).translate(0, POST + ARCH - 0.6, 0), 0xf2c230]], 0, CAKE_TOP, 0, { turn: Math.PI / 4 });
  for (const s of [-1, 1]) unseen(s * ARCH * 0.707, CAKE_TOP + POST, s * ARCH * 0.707, 0.7, 0.7, POST);
  for (let i = 1; i < 9; i++) {
    const a = i / 9 * Math.PI, out = Math.cos(a) * ARCH * 0.707;
    unseen(out, CAKE_TOP + POST + Math.sin(a) * ARCH + 0.34, out, 0.9, 0.9, 0.7);
  }
  bigBell = addMesh(bellShape, SMOOTH, 0, CAKE_TOP + 4.9, LOBBY_Z, scene);
  bigBell.scale.setScalar(3.4);
  bigBell.rotation.y = Math.PI / 4;
  bigBell.userData.swing = 0;
  // Crumbs where the slice was
  put(Array.from({ length: 26 }, () => [blob(pick(0.08, 0.24), pick(1, 12), 0.05, pick(1, 12), 0), pick(0, 1) < 0.6 ? 0xf4cf7e : 0xcf3d55]), 0, 0.28, 0);

  // ----- A gate for each stage: two drinks, with the sign on their straws and the teleporter on a saucer in between -----
  for (const stage of stages) {
    const lane = layout(0, LOBBY_Z, stage.yaw), color = GRADES[stage.number - 1][1], at = 48.6;
    const [x, z] = lane.spot(0, at), [sx, sz] = lane.spot(0, at - 0.45), parts = [];
    parts.push([lathe([[0, 0], [2.2, 0], [2.95, 0.16], [2.85, 0.22], [2.2, 0.18], [0, 0.18]], 40).translate(0, 0, -at), 0xffffff]);
    lane.land(0, 0.2, at, 4.8, 4.8, { h: 0.2, hidden: true });
    for (const s of [-1, 1]) {
      const move = g => g.translate(s * 5.2, 0, -at);
      parts.push([move(drum(1.45, 3.9, 0.15, 0, 0, 1.68)), color],
        ...striped(0.3, 12, 0.2, 14, [0xffffff, color], s * 5.2, -at),
        [pole([s * 5.2, 12.1, -at], [s * 3.5, 13.3, -at], 0.3), 0xffffff],
        ...around(3, a => [move(plain(0.75, 0.75, 0.75, Math.sin(a) * 0.95, 4, Math.cos(a) * 0.95)), 0xf4fbff]));
      const [gx, gz] = lane.spot(s * 5.2, at), glass = addMesh(lathe([[0, 0], [1.6, 0], [1.72, 0.12], [1.95, 4.8], [1.85, 4.8]]), GLASS, gx, 0, gz, scene);
      glass.castShadow = false;
      lane.land(s * 5.2, 4.6, at, 3.2, 3.2, { h: 4.6, hidden: true });
      lane.land(s * 5.2, 12.2, at, 0.6, 0.6, { h: 7.6, hidden: true });
    }
    fitted(lane, parts);
    makeTeleporter(x, 0.2, z, stage);
    stage.writeSign = makeSign(sx, 10.4, sz, 10, 3.4, [''], stage.yaw, 0, `#${color.toString(16)}`);
  }

  // ----- North-west: breakfast. From the pancakes over the toaster to a tower of cookies. -----
  marshmallow(-35.4, 2.1, 10.5);
  {
    const r = 5.2, thick = 1.1, parts = [];
    for (let i = 0; i < 4; i++) {
      const dx = 0.2 * Math.sin(i * 2.4), dz = 0.2 * Math.cos(i * 1.7);
      parts.push([lathe([[0, 0], [r - 0.45, 0], [r, 0.3], [r, thick - 0.3], [r - 0.45, thick], [0, thick]], 44).translate(dx, i * thick, dz), 0xf5d08c],
        [new THREE.CylinderGeometry(r - 0.32, r - 0.32, 0.12, 44).translate(dx, (i + 1) * thick - 0.05, dz), 0xc78743]);
    }
    parts.push([flat(3.7, 4 * thick + 0.03), 0x9a4a12], ...around(15, (a, i) => {
      const long = 0.5 + 2 * Math.abs(Math.sin(i * 2.7));
      return [new THREE.CapsuleGeometry(0.4, long, 3, 8).translate(Math.sin(a) * (r - 0.02), 4 * thick - long / 2 - 0.3, Math.cos(a) * (r - 0.02)), 0x9a4a12];
    }), ...around(15, a => [new THREE.BoxGeometry(0.75, 0.1, 2).rotateY(a).translate(Math.sin(a) * 4.4, 4 * thick, Math.cos(a) * 4.4), 0x9a4a12]));
    put(parts, -28, 0, 13, { fade: [r * 2, 4.4], material: GLAZE });
    round(-28, 4.4, 13, r, 4.4, { dust: 0xf5d08c });
    plaza.land(-28.6, 5, 13.6, 2.6, 2.6, { h: 0.6, color: 0xfbe27a, cap: null, r: 0.2, ice: true, turf: null, dust: 0xfbe27a });   // butter: slippery
  }
  // The toaster. Its toast goes up and down.
  plaza.land(-39.5, 5.6, 21.5, 5, 8, { h: 5.6, color: 0x5fb7b2, cap: null, r: 1, turf: null, fade: true, dust: 0xffffff });
  put([[plain(5.1, 0.5, 8.1, 0, 0.25, 0), 0x39424f], ...[-1.2, 1.2].map(x => [plain(1.5, 0.06, 6.6, x, 5.6, 0), 0x2b2b30]),
    [plain(0.4, 2.6, 0.1, 0, 3, 4.01), 0x2b2b30], [plain(1.3, 0.4, 0.7, 0, 3.9, 4.3), 0x39424f],
    [new THREE.CylinderGeometry(0.5, 0.5, 0.3, 18).rotateX(Math.PI / 2).translate(1.5, 1.6, 4.1), 0xffffff]], -39.5, 0, 21.5);
  [-1.2, 1.2].forEach((x, i) => plaza.land(-39.5 + x, 6.7, 21.5, 1.15, 6, { h: 5, turf: null, dust: 0xe0a860, move: { axis: 'up', amp: 1.4, speed: 1.3, late: i * Math.PI }, look: (group, w, h, d) => {
    box(w, h, d, 0xb5733a, 0, 0, 0, group, 0.4);
    box(w + 0.03, h - 0.7, d - 0.7, 0xf0cd8f, 0, 0, 0, group, 0.4);
  } }));
  cookies(-28.5, 24.5, 2.4, 8, 1.03);   // a dive away from the toast
  // Creme brulee: the crust breaks, and the custard is right below. It has to be less than 0.55 below: then crust that grows
  // back lifts the cow up. With more room, it closed over the cow and there was no way out.
  {
    const x = -10.8, depth = 33, r = 3.8;
    put([[lathe([[0, 0], [r - 0.2, 0], [r, 0.3], [r, 1.9], [r - 0.1, 2], [r - 0.5, 2], [r - 0.55, 1.8], [r - 0.55, 0.3], [0, 0.3]], 44), 0xffffff],
      ...around(26, a => [new THREE.CylinderGeometry(0.13, 0.13, 1.4, 6).translate(Math.sin(a) * r, 1, Math.cos(a) * r), 0xe9e4f2]), [flat(r - 0.5, 1.45), 0xffe08a]], x, 0, depth, { material: GLAZE });
    round(x, 1.45, depth, r - 0.5);
    wall(x, 2, depth, r - 0.3, 0.62);
    const CRUST = paintedColor(0xc26a1e, 'diffuseColor.rgb *= mix(0.55, 1.35, noise3(vWorld * 1.6)) * mix(0.8, 1.15, noise3(vWorld * 5.0));');
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      plaza.land(x + i * 1.75, 1.85, depth + j * 1.75, 1.75, 1.75, { h: 0.18, color: CRUST, cap: null, r: 0.03, crack: true, turf: null, dust: 0xc26a1e });
    }
    for (const s of [-1, 1]) {   // the round rest of the crust
      plaza.land(x + s * 2.9, 1.85, depth, 0.6, 3, { h: 0.18, color: CRUST, cap: null, r: 0.03, crack: true, turf: null, dust: 0xc26a1e });
      plaza.land(x, 1.85, depth + s * 2.9, 3, 0.6, { h: 0.18, color: CRUST, cap: null, r: 0.03, crack: true, turf: null, dust: 0xc26a1e });
    }
  }

  // ----- North-east: cheese to roll and dive through, butter to slide on, and a bottle of milk to boost up -----
  {
    // A wedge that gets thinner to the west. One hole goes through it along the ground, and one is up in its side.
    const x = 29, depth = 12.5, HIGH = 4.8, half = t => 1 + (t + 7) / 14 * 4, low = Math.asin(0.4);
    const shape = new THREE.Shape().moveTo(-7, 0).lineTo(-2 - Math.cos(low), 0).absarc(-2, 0.4, 1, Math.PI + low, -low, true)
      .lineTo(7, 0).lineTo(7, HIGH).lineTo(-7, HIGH).lineTo(-7, 0);
    shape.holes.push(new THREE.Path().absarc(3.5, 2.9, 1.3, 0, Math.PI * 2, true));
    const wedge = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false, curveSegments: 20 }), { position } = wedge.attributes;
    for (let i = 0; i < position.count; i++) position.setZ(i, (position.getZ(i) * 2 - 1) * half(position.getX(i)));
    wedge.computeVertexNormals();
    const lean = Math.atan(4 / 14), dent = (t, y, r) => [-1, 1].map(s =>
      [new THREE.CircleGeometry(r, 22).rotateY(s > 0 ? -lean : Math.PI + lean).translate(t, y, s * (half(t) + 0.02)), 0xdf9d1f]);
    put([[wedge, 0xffcf45], [plain(0.3, HIGH + 0.02, 10.1, 7.1, HIGH / 2, 0), 0xf0a02c], ...dent(0.6, 1, 0.5), ...dent(-4.6, 3, 0.75), ...dent(-0.4, 3.5, 0.6), ...dent(5.7, 1.1, 0.55),
      ...[[4, 1.5, 0.9], [5.4, -2, 0.6], [1.5, -0.8, 0.7], [-1.6, 0.6, 0.5]].map(([a, b, r]) => [flat(r, HIGH + 0.02, a, b), 0xdf9d1f])], x, 0, depth, { fade: [14, HIGH, 10] });
    const edges = [-7, -6, -5, -4, -2.9, -1.1, -0.2, 0.7, 1.7, 2.65, 4.35, 5.2, 6.1, 7.2];
    for (let i = 1; i < edges.length; i++) {
      const w = edges[i] - edges[i - 1], t = (edges[i] + edges[i - 1]) / 2, d = half(t) * 2;
      if (Math.abs(t + 2) < 0.01) unseen(x + t, HIGH, depth, w, d, HIGH - 1.25);
      else if (Math.abs(t - 3.5) < 0.01) { unseen(x + t, 1.72, depth, w, d); unseen(x + t, HIGH, depth, w, d, HIGH - 3.9); }
      else unseen(x + t, HIGH, depth, w, d);
    }
  }
  marshmallow(38.8, 2.3, 12.5, 1.6, 0xffc9d6);
  // Milk: the ledge below the neck is a milk boost up from the cheese, and the lid is another one up
  put([[lathe([[0, 0], [3.9, 0], [4.2, 0.4], [4.2, 7.5], [4, 7.95], [2.6, 8.05], [2.25, 8.6], [2.15, 10.6], [0, 10.6]], 48), 0xffffff],
    [drum(4.24, 3, 2.4), 0x4fa3f7], [drum(4.27, 0.3, 2.3), 0xffffff], [drum(4.27, 0.3, 5.2), 0xffffff],
    [drum(2.3, 0.8, 10.6, 0, 0, 2.3, 36), 0xe2404c], ...around(24, a => [plain(0.16, 0.7, 0.12, 0, 0, 2.3).rotateY(a).translate(0, 11, 0), 0xc42f3b])], 31, 0, 23.5, { fade: [8.4, 11.4], material: GLAZE });
  round(31, 8, 23.5, 4.15);
  round(31, 11.4, 23.5, 2.2, 3.4);
  // Butter on a dish, and a knife to balance along
  plaza.land(13.5, 0.28, 33, 12, 7.8, { h: 0.28, color: 0xffffff, cap: null, r: 0.12, turf: null });
  plaza.land(13.5, 1.9, 33, 9, 5, { h: 1.65, color: 0xfbe27a, cap: null, r: 0.25, ice: true, turf: null, dust: 0xfbe27a });
  plaza.land(21, 2.15, 33, 9, 0.9, { h: 0.24, color: 0xd3dbe6, cap: null, r: 0.1, turf: null });
  plaza.land(28, 2.25, 33, 5, 1.1, { h: 0.45, color: 0x9c5b34, cap: null, r: 0.2, turf: null });
  marshmallow(28.6, 1.8, 33);

  // ----- South-east: sweets. The jelly throws the cow up from the cloth to the chocolate, and from there to the ice cream. -----
  jelly(13, 0, -26.5, 2, 1.5, 0x4fd06a);
  plaza.land(19.5, 5, -29, 6, 6, { h: 5, turf: null, fade: true, dust: 0x6b3f2a, look: (group, w, h, d) => {
    [0x5b3423, 0xfff0d2, 0x8a5230, 0x4a2a1c].forEach((color, i) => box(w - (i % 2) * 0.3, 1.25, d - (i % 2) * 0.3, color, 0, i * 1.25 - 1.88, 0, group, 0.12));
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) box(1.75, 0.2, 1.75, 0x5b3423, i * 1.95, h / 2 - 0.07, j * 1.95, group, 0.09);
  } });
  jelly(20.4, 5, -30, 1.5, 1.4, 0xef4056);
  put([[lathe([[0, 0], [2.4, 0], [2.6, 0.4], [3.05, 9.4], [0, 9.4]], 36), 0xf58fb0], ...[[1.7, 1.5, 0xfff4dc], [4.4, 1.6, 0x7a4a30], [7, 1.2, 0xfff4dc]].map(([y, h, color]) =>
    [drum(2.63 + y * 0.05, h, y, 0, 0, 2.63 + (y + h) * 0.05, 36), color]), ...around(12, a => [blob(0.8, Math.sin(a) * 2.45, 9.3, Math.cos(a) * 2.45, 2), 0xfffaf0]),
    [drum(2.95, 0.5, 9.7, 0, 0, 2.95, 36), 0xdba663], ...around(5, (_, i) => [plain(4.2, 0.04, 0.12, 0, 10.2, i - 2), 0xb27b3c])], 26.5, 0, -31, { fade: [6.2, 10.2], material: GLAZE });
  round(26.5, 10.2, -31, 2.95);
  cannon(plaza, 26.5, 10.2, -31, [[-2.2, CAKE_TOP, 2.2]], 24);   // past the bell, onto the top of the cake
  // A donut on its side, to dive through
  {
    const R2 = 2.9, y = 3.4, parts = [[new THREE.TorusGeometry(R2, 1.15, 16, 48), 0xd9a05a], [new THREE.TorusGeometry(R2, 1.13, 16, 48).translate(0, 0, 0.2), 0xf58fb0]];
    for (let i = 0; i < 46; i++) {
      const a = pick(0, 6.28), t = pick(-0.95, 0.95), out = R2 + Math.sin(t) * 1.13;
      parts.push([new THREE.CylinderGeometry(0.07, 0.07, 0.42, 6).rotateZ(pick(0, 3)).translate(Math.cos(a) * out, Math.sin(a) * out, Math.cos(t) * 1.13 + 0.24), [0xffffff, 0xf2c230, 0x5aa9e6, 0x7fcf6a][i % 4]]);
    }
    put(parts.map(([g, color]) => [g.translate(0, y, 0), color]), 25, 0, -13.5, { fade: [8.1, 7.4, 2.4] });
    around(12, a => unseen(25 + Math.cos(a) * R2, y + Math.sin(a) * R2 + 0.85, -13.5, 1.7, 2.2, 1.7));
  }
  // Towers of macarons, each one higher
  macarons(36, -8, 1.4, [0xf7a8c4, 0xfff0a8]);
  macarons(40.5, -13, 1.4, [0xb9a4ea, 0x9fd8a4, 0xf7a8c4, 0x8fd0ee]);
  macarons(37, -18.5, 1.4, [0xfff0a8, 0x8fd0ee, 0xf7a8c4, 0xb9a4ea, 0x9fd8a4, 0xf9b27c]);
  plate(10.5, -38.5, 2.4, 0xe2404c);
  pepper(plaza, 10.5, 0.28, -38.5);
  // The basket
  {
    const x = 37, depth = -38, WICKER = paintedColor(0xd2a05a, `
      vec2 q = vec2((vSpot.x + vSpot.z) * 1.15, vSpot.y * 1.9), cell = floor(q), part = fract(q);
      if (abs(normalize(cross(dFdx(vSpot), dFdy(vSpot))).y) > 0.7) { q = vSpot.xz * 1.15; cell = floor(q); part = fract(q); }
      float over = mod(cell.x + cell.y, 2.0);
      diffuseColor.rgb *= mix(0.62 + 0.4 * sin(part.y * 3.14), 0.75 + 0.45 * sin(part.x * 3.14), over) * mix(0.9, 1.08, hash3(vec3(cell, 1.0)));`);
    plaza.land(x, 6.4, depth, 13, 10, { h: 6.4, color: WICKER, cap: null, r: 0.5, turf: null, fade: true, dust: 0xd2a05a });
    for (const s of [-1, 1]) plaza.land(x + s * 3.35, 6.8, depth, 6.5, 10.6, { h: 0.45, color: WICKER, cap: null, r: 0.2, turf: null, fade: true, dust: 0xd2a05a });
    put([[new THREE.TorusGeometry(6.1, 0.38, 10, 36, Math.PI).translate(0, 6, 0), 0xb27b3c], ...[-1, 1].map(s => [blob(0.6, s * 6.4, 5.9, 0, 2), 0x8a5a2c]),
      ...Array.from({ length: 13 }, (_, i) => [new THREE.TorusGeometry(0.42, 0.09, 6, 12).rotateY(Math.PI / 2).rotateZ((i + 1) / 14 * Math.PI - Math.PI / 2)
        .translate(Math.cos((i + 1) / 14 * Math.PI) * 6.1, 6 + Math.sin((i + 1) / 14 * Math.PI) * 6.1, 0), 0xe0b878])], x, 0, depth);
    for (let i = 1; i < 12; i++) {
      const a = i / 12 * Math.PI;
      unseen(x + Math.cos(a) * 6.1, 6.4 + Math.sin(a) * 6.1, depth, 1.3, 0.8, 0.8);
    }
    // A napkin hangs out of it
    const NAPKIN = paintedColor(0xffffff, `vec2 k = step(0.5, fract(vSpot.xy * 1.1)); diffuseColor.rgb = mix(vec3(1.0), ${glsl(0x3f73c9)}, 0.5 * (k.x + k.y));`);
    addMesh(noDrop(new THREE.BoxGeometry(4.4, 2.8, 0.12)), NAPKIN, x - 2.6, 5, LOBBY_Z - depth - 5.06, scene);
  }
  // Lollipops
  for (const [x, depth, h, color] of [[16.5, -40.5, 8, 0xef6f8e], [22, -38, 6.6, 0x5aa9e6], [42.5, -26, 7.4, 0x7fcf6a]]) {
    put([[drum(0.2, h, 0, 0, 0, 0.2, 10), 0xffffff], [new THREE.CylinderGeometry(1.9, 1.9, 0.6, 32).rotateX(Math.PI / 2).translate(0, h, 0), color],
      ...[-1, 1].flatMap(s => [1.45, 0.85, 0.3].map(r => [new THREE.TorusGeometry(r, 0.13, 6, 28).translate(0, h, s * 0.29), 0xffffff]))], x, 0, depth, { turn: 0.5 });
    unseen(x, h, depth, 0.5, 0.5);
  }

  // ----- South-west: fruit, and tea that steams -----
  // Half an orange, the way up to the spout
  put([[lathe([[0, 0], [1.4, 0], [2.5, 0.8], [3, 2.25], [2.9, 2.3], [0, 2.3]], 40), 0xf58b1f], [flat(2.8, 2.31), 0xfff3d6],
    ...around(9, a => [new THREE.CircleGeometry(2.55, 8, a, 0.6).rotateX(-Math.PI / 2).translate(Math.cos(a + 0.3) * 0.12, 2.33, -Math.sin(a + 0.3) * 0.12), 0xffa53a])], -26.5, 0, -22);
  round(-26.5, 2.3, -22, 2.95);
  // The teapot, its spout to the north
  {
    const spout = new THREE.QuadraticBezierCurve3(new THREE.Vector3(3.4, 2.2, 0), new THREE.Vector3(6.4, 2.4, 0), new THREE.Vector3(7.1, 6.2, 0));
    const flower = (a, y, r) => [[blob(0.28, 0, 0, r + 0.08, 1), 0xf2c230], ...around(5, b => [blob(0.3, Math.cos(b) * 0.42, Math.sin(b) * 0.42, r, 1), 0xef6f8e])].map(([g, c]) => [g.rotateY(a).translate(0, y, 0), c]);
    put([[lathe([[0, 0], [2.5, 0], [2.6, 0.3], [4.1, 1.4], [4.65, 3.2], [4.4, 4.8], [3.5, 6], [2.4, 6.5], [2.4, 6.8]], 44), 0xf4f7ff], [lathe([[2.55, 6.7], [2.5, 6.95], [1.9, 7.4], [0, 7.55]]), 0x5aa9e6],
      [blob(0.6, 0, 7.95, 0, 2), 0xf2c230], [new THREE.TubeGeometry(spout, 16, 0.72, 14), 0xf4f7ff], [new THREE.TorusGeometry(0.72, 0.14, 8, 18).rotateX(Math.PI / 2 - 0.15).translate(7.1, 6.2, 0), 0x5aa9e6],
      [new THREE.CircleGeometry(0.66, 16).rotateX(-Math.PI / 2 - 0.15).translate(7.1, 6.22, 0), 0x6b3a1c],
      [new THREE.TorusGeometry(2, 0.42, 10, 24, Math.PI).rotateZ(Math.PI / 2).translate(-4, 3.5, 0), 0x5aa9e6], ...flower(0, 3.2, 4.6), ...flower(2.2, 3.4, 4.6), ...flower(Math.PI, 3.2, 4.6), ...flower(4.1, 3.4, 4.6)],
    -31, 0, -29, { turn: Math.PI / 2, fade: [9.3, 7.6], material: GLAZE });
    round(-31, 5, -29, 4.45);
    round(-31, 6.2, -29, 3.3, 2);
    round(-31, 7.5, -29, 2.3, 2);
    unseen(-31, 8.5, -29, 1, 1, 1);
    unseen(-31, 3.9, -23.6, 1.6, 1.7, 2.4);
    unseen(-31, 6.35, -22, 1.6, 1.6, 4);
    unseen(-31, 4.6, -35, 0.9, 0.9, 2.4);
    unseen(-31, 5.9, -33.6, 0.9, 1.6, 0.9);
  }
  // A cup of tea. The steam lifts the cow up to the lid of the pot.
  plate(-22.5, -33, 4.4, 0x5aa9e6);
  put([[lathe([[0, 0.2], [1.5, 0.2], [1.6, 0.5], [2.5, 1.2], [3, 2.6], [2.85, 2.6], [2.6, 2]], 40), 0xffffff], [new THREE.TorusGeometry(2.93, 0.09, 8, 40).rotateX(Math.PI / 2).translate(0, 2.6, 0), 0x5aa9e6],
    [flat(2.72, 2.2), 0xa8602b], [new THREE.TorusGeometry(0.75, 0.2, 8, 18, Math.PI).rotateZ(-Math.PI / 2).translate(2.75, 1.6, 0), 0xffffff]], -22.5, 0.1, -33, { material: GLAZE });
  round(-22.5, 2.3, -33, 2.5);
  wall(-22.5, 2.7, -33, 2.75, 0.5);
  steamVent(plaza, -22.5, 2.3, -33);
  // A slice of watermelon to climb over
  {
    const half = (r, thick) => {
      const s = new THREE.Shape().moveTo(-r, 0).absarc(0, 0, r, Math.PI, 0, true).lineTo(-r, 0);
      return new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, -thick / 2);
    };
    put([[half(6.5, 2.4), 0x3f9e4d], [half(6, 2.44), 0xe6f5cf], [half(5.7, 2.48), 0xf0525f], ...[-1, 1].flatMap(s => [[-3.6, 1.2], [-2.6, 3], [-1.4, 1.4], [-0.6, 4.2], [0.6, 2.6], [1.8, 1], [2.2, 3.7], [3.6, 2]].map(([x, y]) =>
      [new THREE.IcosahedronGeometry(0.22, 1).scale(0.75, 1.25, 0.3).translate(x, y, s * 1.25), 0x33211d]))], -13.7, 0, -40, { fade: [13, 6.5, 2.4] });
    for (let i = 0; i < 20; i++) {
      const x = (i + 0.5) * 0.65 - 6.5;
      unseen(-13.7 + x, Math.sqrt(6.5 ** 2 - x * x), -40, 0.65, 2.4);
    }
  }
  // Grapes
  {
    const r = 1.25, spots = [[0, r, 0], ...around(6, a => [Math.sin(a) * 2.35, r, Math.cos(a) * 2.35]), ...around(3, a => [Math.sin(a + 0.5) * 1.36, 3.25, Math.cos(a + 0.5) * 1.36]), [0, 5.2, 0]];
    put([...spots.map(([x, y, z], i) => [blob(r, x, y, z, 3), [0x7a3fa0, 0x8a4bb3, 0x6b3591][i % 3]]), [pole([0, 6.3, 0], [0.5, 7.5, 0.3], 0.14), 0x6f8f3a],
      [new THREE.SphereGeometry(0.9, 10, 6).scale(1, 0.12, 0.6).rotateZ(0.4).translate(1.2, 7.2, 0.3), 0x5fae45]], -37.5, 0, -11.5, { fade: [7, 6.4], material: GLAZE });
    for (const [x, y, z] of spots) unseen(-37.5 + x, y + r - 0.08, -11.5 - z, 1.6, 1.6, y < 2 ? y + r - 0.08 : 1.7);
  }
  // An apple
  put([[lathe([[0, 0.35], [1.1, 0], [2.3, 0.5], [2.95, 1.9], [2.9, 3.2], [2.2, 4.3], [1.3, 4.6], [0.8, 4.4], [0, 4.2]], 40), 0xd9343a],
    [new THREE.SphereGeometry(1.1, 12, 6).scale(1, 0.12, 0.5).rotateZ(0.5).translate(-2.2, 5.3, 0.4), 0x5fae45], [pole([-1, 4.3, 0.3], [-1.3, 5.6, 0.4], 0.12), 0x6b4a2a]], -38.5, 0, -38, { fade: [5.8, 4.6], material: GLAZE });
  round(-38.5, 3.3, -38, 2.85);
  round(-38.5, 4.5, -38, 1.95, 1.4);
  put([[blob(1.25, 0, 1.2, 0, 3), 0x8a4bb3]], -33.2, 0, -41, { material: GLAZE });   // a loose grape, to get up onto the apple
  unseen(-33.2, 2.35, -41, 1.7, 1.7);
  // A banana
  {
    const curve = Array.from({ length: 9 }, (_, i) => [Math.cos(0.5 + i * 0.26) * 4.6, Math.sin(0.5 + i * 0.26) * 4.6]);
    put([[new THREE.TorusGeometry(4.6, 0.95, 6, 26, 2.1).rotateZ(0.5).rotateX(Math.PI / 2).translate(0, 0.8, 0), 0xffdc3f], ...[curve[0], curve[8]].map(([x, z], i) => [blob(0.86, x, 0.8, z, 1), i ? 0x6b4a2a : 0xd6b52f])], -40, 0, -20.5);
    for (const [x, z] of curve) unseen(-40 + x, 1.65, -20.5 - z, 1.4, 1.4);
  }

  // ----- Far out in the north-east: a bowl of cereal, which the cannon shoots to -----
  put([[lathe([[0, -10.5], [3.6, -10.5], [4, -9.4], [6.3, -6], [7.5, -1], [7.8, 2.2], [7.35, 2.2], [7.1, 0.5]], 56), 0x5aa9e6], [new THREE.TorusGeometry(7.58, 0.26, 8, 56).rotateX(Math.PI / 2).translate(0, 2.2, 0), 0xffffff],
    [new THREE.TorusGeometry(7.3, 0.2, 6, 56).rotateX(Math.PI / 2).translate(0, -1.6, 0), 0xffffff], [flat(7.2, 0.6), MILK],
    ...[[-3.8, 2], [-1.5, 4.6], [3.6, 3.4], [4.6, -1.6], [-4.4, -2.6], [1.2, -5]].map(([x, z], i) => [new THREE.TorusGeometry(0.85, 0.4, 10, 22).rotateX(Math.PI / 2).translate(x, 0.75, z), [0xe2404c, 0xf2c230, 0x7fcf6a, 0xf58b1f, 0x8a4bb3, 0x5aa9e6][i]])],
  60, 0, 60, { material: GLAZE });
  round(60, 0.6, 60, 7, 4);
  wall(60, 2.3, 60, 7.45, 0.9, 5);
  for (const [x, z] of [[-3.8, 2], [-1.5, 4.6], [3.6, 3.4], [4.6, -1.6], [-4.4, -2.6], [1.2, -5]]) unseen(60 + x, 1.15, 60 - z, 1.9, 1.9, 0.6);
  cannon(plaza, 39.5, 0, 39.5, [[60, 0.6, 58]], 30);
  cannon(plaza, 60, 0.6, 61.5, [[0, 0, 31]], 26);
