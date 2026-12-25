// Stage 6, the Milky Way, and the way there: cowbells on Frosty Peaks, the bell on the cake, and an alien ship that crashes into a new field of wheat in stage 1.
// Runs after long25.mjs, on long.html. Uses wheat.js, sky1.js and sky2.js
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };

// ----- A sky that turns to night on the way up -----
swap('scene.add(new THREE.HemisphereLight(0xdcefff, 0x9c9f94, 1.7));\n', 'const daylight = new THREE.HemisphereLight(0xdcefff, 0x9c9f94, 1.7);\nscene.add(daylight);\n');
swap(`const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 20), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
`, `const night = { value: 0 };   // from 0 on the ground to 1 up in space
const sky = new THREE.Mesh(new THREE.SphereGeometry(320, 32, 20), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { night, clock },
`);
swap("  fragmentShader: `\n    varying vec3 dir;\n    void main() {\n      vec3 d = normalize(dir);\n", `  fragmentShader: \`
    varying vec3 dir;
    uniform float night, clock;
    \${NOISE}
    vec3 space(vec3 d) {
      vec3 color = mix(vec3(0.004, 0.004, 0.02), vec3(0.028, 0.012, 0.07), smoothstep(-0.3, 0.9, d.y));
      // The Milky Way: a band of light right across, with dark clouds in it
      float across = dot(d, normalize(vec3(0.62, 0.5, -0.35))), band = exp(-across * across * 16.0), puff = noise3(d * 5.0) * 0.6 + noise3(d * 13.0) * 0.4;
      color += band * mix(vec3(0.05, 0.03, 0.12), vec3(0.34, 0.3, 0.42), smoothstep(0.35, 0.75, puff)) * 0.75;
      for (int i = 0; i < 2; i++) {
        vec3 at = d * (i == 0 ? 60.0 : 115.0), cell = floor(at);
        float pick = hash3(cell + 7.0), size = 0.16 + 0.3 * hash3(cell + 3.0), far = length(fract(at) - 0.5);
        float blink = 0.7 + 0.3 * sin(clock * (1.0 + 3.0 * pick) + pick * 90.0);
        color += step(0.955 - 0.05 * band, pick) * (1.0 - smoothstep(0.0, size, far)) * blink * mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.9, 0.7), hash3(cell));
      }
      // The world, far below
      float down = -d.y, rim = 0.76;
      color += vec3(0.1, 0.3, 0.65) * exp(-max(0.0, rim - down) * 22.0) * step(down, rim);
      if (down > rim) {
        vec2 map = d.xz / down * 5.0;
        float land = noise3(vec3(map, 2.0)) * 0.65 + noise3(vec3(map * 2.7, 5.0)) * 0.35, white = noise3(vec3(map * 1.7 + clock * 0.012, 11.0)) * 0.6 + noise3(vec3(map * 5.0, 14.0)) * 0.4;
        vec3 earth = mix(vec3(0.02, 0.12, 0.36), vec3(0.06, 0.22, 0.07), smoothstep(0.52, 0.56, land));
        earth = mix(earth, vec3(0.55, 0.62, 0.7), 0.85 * smoothstep(0.55, 0.72, white));
        color = mix(earth + vec3(0.1, 0.25, 0.5) * (1.0 - smoothstep(rim, rim + 0.1, down)), color, 1.0 - smoothstep(rim, rim + 0.004, down));
      }
      return color;
    }
    void main() {
      vec3 d = normalize(dir);
`);
swap('      gl_FragColor = vec4(color, 1.0);\n      #include <colorspace_fragment>', '      if (night > 0.0) color = mix(color, space(d) + vec3(1.0, 0.9, 0.7) * (0.12 * pow(sun, 40.0) + smoothstep(0.9985, 0.999, sun)), night);\n      gl_FragColor = vec4(color, 1.0);\n      #include <colorspace_fragment>');

// ----- Stages can be high up -----
swap('...layout(o.x, o.z, o.yaw, o.style), number,', '...layout(o.x, o.z, o.yaw, o.style, o.level), number,');
swap('  stage.start = new THREE.Vector3(x, 0.3, z);\n', '  stage.start = new THREE.Vector3(x, stage.level + 0.3, z);\n');
swap('const solid = (lane, x, top, depth, w, d, o = {}) => lane.land(x, top, depth, w, d, { h: lane.level + top + FLOOR, ...o });',
  '// High up in space it is a slab instead.\nconst solid = (lane, x, top, depth, w, d, o = {}) => lane.land(x, top, depth, w, d, { h: lane.level > 300 ? 2.6 : lane.level + top + FLOOR, ...o });');

// ----- The field of wheat in stage 1. What is in it comes with the ship -----
swap("  stagePad(d, -5, 12.4, 83.5, null);   // on the ground behind the windmill\n", `  stagePad(d, -5, 12.4, 83.5, null);   // on the ground behind the windmill

  // North of the second leg: two daisies, and then a field of wheat. It doesn't lead anywhere, until an alien ship comes down in it.
  const aside = layout(35, -170.5, 0, GRASSY), field = layout(27, -194.5, 0, GRASSY);
  daisy(aside, 0, 5.9, 14.6);
  daisy(aside, 0, 6, 20);
  solid(field, 0, 5.8, 30, 60, 60, { cap: paintedColor(0xb98a45, patches('0.7', '1.15', '1.3')), turf: null, dust: 0xf2cf66 });
  addCans(plains, field, [[-20.5, 5.8, 8.3]]);   // on the nose of the cow
`);

// ----- The new parts themselves -----
const lobby = '// ---------- Main square (the lobby): a giant picnic ----------\n';
swap(lobby, ['wheat.js', 'sky1.js', 'sky2.js'].map(f => fs.readFileSync(f, 'utf8')).join('') + lobby);
swap("['Extreme', 0xc77dff]];", "['Extreme', 0xc77dff], ['Cosmic', 0x6f7bff]];");

// ----- What moves, and what the cow does -----
swap('  moveLift(dt);\n  for (const b of bigBalls)', '  moveLift(dt);\n  moveUfo(dt);\n  moveSpace();\n  for (const b of bigBalls)');
swap('  if (piped) { rideTube(dt); return; }\n', '  if (piped) { rideTube(dt); return; }\n  if (ufo.on) { rideUfo(dt); return; }\n');
swap("    pos.add(ground.delta);   // ride along with a moving platform\n", "    pos.add(ground.delta);   // ride along with a moving platform\n    pull = ground.pull ?? 1;\n    song = ground.tune ?? song;\n");
swap('    jumpBuffer = coyote = 0;\n    rollTime = Math.min(rollTime, 0);   // jumping ends a roll early\n', '    jumpBuffer = coyote = 0;\n    rollTime = Math.min(rollTime, 0);   // jumping ends a roll early\n    swapPanels();\n');
swap("  vel.y -= GRAVITY * dt;\n  if (jumpKind === 'normal' && vel.y > 4 && !keys.has('Space')) vel.y -= 40 * dt;   // tap for a shorter hop\n  vel.y = Math.max(vel.y, -25);\n",
  "  vel.y -= GRAVITY * pull * dt;\n  if (jumpKind === 'normal' && vel.y > 4 && !keys.has('Space')) vel.y -= 40 * pull * dt;   // tap for a shorter hop\n  vel.y = Math.max(vel.y, -25);\n  liftCow(dt);\n");
swap(`    burst(pos.x, pos.y, pos.z, 20, 0xff9a3c, 1.8);
    sfx.burn();
    respawn();
  } else if (stage && pos.y < lastFloor - LONG_FALL) respawn();`, `    burst(pos.x, pos.y, pos.z, 20, ground?.goo ? SLIME : 0xff9a3c, 1.8);
    if (ground?.goo) sfx.gulp(); else sfx.burn();
    respawn();
  } else if (stage && pos.y < lastFloor - (stage === cosmos ? 18 : LONG_FALL)) respawn();`);
swap('  touchPaddles();\n  getInCannon();\n', '  touchPaddles();\n  if (touchSpace(dt)) return;\n  getInCannon();\n');
swap('  if (piped) return;\n  if (!stage) {', '  if (piped) return;\n  if (boardUfo()) return;\n  if (stage === peaks) takeGoldBells();\n  if (!stage) {');
swap('  resetWorks();\n  carried.set(0, 0, 0);\n', '  resetWorks();\n  resetSpace();\n  leaveUfo();\n  carried.set(0, 0, 0);\n');
swap('  loaded = piped = null;\n', '  loaded = piped = null;\n  leaveUfo();\n');
swap('FLY_FAR = 460, FLY_HIGH = 160;', 'FLY_FAR = 460, FLY_HIGH = 540;');
swap("(down('Space') - down('ShiftLeft', 'ShiftRight')) * FLY_UP;", "(down('Space') - down('ShiftLeft', 'ShiftRight')) * (pos.y > 110 ? 75 : FLY_UP);   // it is a long way up to space");
swap('  if (here) graze();\n  touchBigBell();\n', '  if (here) graze();\n  touchBigBell();\n  takeGoldBells();\n');

// ----- The way there -----
swap('    if (hatch.t < 0 && stages.every(s => s.secret || isBeaten(s))) openHatch();\n', '    if (hatch.t < 0 && stages.every(s => s.secret || isBeaten(s))) openHatch();\n    else if (allOthers() && saved.cowbells.length === goldBells.length) callUfo();\n');
swap('turn: 1, opened: false, flown: [] };', 'turn: 1, opened: false, flown: [], cowbells: [], called: false, crashed: false };');
swap('if (saved.opened) hatch.t = 9;   // it stays open\n', "if (saved.opened) hatch.t = 9;   // it stays open\nif (saved.called) setUfo(saved.crashed ? 'down' : 'circle');\n");
swap("  if (next?.secret && !isFound(next)) return hatch.t < 0", `  if (next === cosmos && !isFound(cosmos)) {
    if (saved.called) return 'Look in the wheat field of Grassy Plains';
    if (saved.cowbells.length === goldBells.length) return 'Ring the bell on top of the cake';
    return \`Find the cowbells on Frosty Peaks: \${saved.cowbells.length} / \${goldBells.length}\`;
  }
  if (next?.secret && !isFound(next)) return hatch.t < 0`);
swap("s.secret ? 'It is somewhere under the Main Square'", "s === cosmos ? 'It is out of this world' : s.secret ? 'It is somewhere under the Main Square'");

swap('if (before < 1 && k.down === 1 && away < 16 && stage === works) sfx.thud();', 'if (before < 1 && k.down === 1 && away < 16 && Math.abs(pos.y - k.floor) < 20) sfx.thud();');

// ----- For the eyes -----
swap('  let free = CAMERA_DISTANCE;\n', '  let free = ufo.on ? 19 : CAMERA_DISTANCE;\n');
swap('  const quake = quakePower();\n', '  const quake = Math.max(quakePower(), ufoQuake());\n');
swap('  animateWorks(dt);\n', '  animateWorks(dt);\n  animateUfo(dt);\n  animateSpace(dt);\n');
swap('  fadeBlockers(dt);\n\n  sky.position.copy(camera.position);\n', '  fadeBlockers(dt);\n\n  lightSky(camera.position.y);\n  sky.position.copy(camera.position);\n');
swap('  lens.aspect = width / height;\n  lens.updateProjectionMatrix();\n', '  lightSky(goal.y + 15);\n  lens.aspect = width / height;\n  lens.far = camera.far;\n  lens.updateProjectionMatrix();\n');

// ----- For the ears -----
swap("  moosic.play(lift.on ? 'lift' : moosic.of(stage), state === 'menu');\n", "  moosic.play(lift.on ? 'lift' : ufo.on ? 'ship' : stage === cosmos ? song ?? 'space' : moosic.of(stage), state === 'menu');\n");
swap("const OF_STAGE = ['plains', 'peaks', 'desert', 'moocano', 'works'];", "const OF_STAGE = ['plains', 'peaks', 'desert', 'moocano', 'works', 'space'];");
swap("  steam: () => { tone('sawtooth', 160, 900, 0.35, 0.1); tone('triangle', 260, 760, 0.4); },\n", `  steam: () => { tone('sawtooth', 160, 900, 0.35, 0.1); tone('triangle', 260, 760, 0.4); },
  ready: () => [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.4, 0.14, 0.25 + i * 0.13)),
  saucer: () => { for (let i = 0; i < 10; i++) tone('sine', i % 2 ? 340 : 620, i % 2 ? 620 : 340, 0.42, 0.1, i * 0.4); },
  falling: () => { tone('sine', 1300, 160, 2.3, 0.2); tone('sawtooth', 700, 90, 2.3, 0.06); },
  quake2: () => { for (let i = 0; i < 3; i++) tone('sawtooth', 62 - i * 8, 30, 0.7, 0.2, i * 0.28); },
  lift: () => { tone('sine', 240, 760, 0.55, 0.12); tone('triangle', 360, 1140, 0.5, 0.05, 0.06); },
  swap: up => tone('square', up ? 420 : 560, up ? 560 : 420, 0.09, 0.07),
  zap: () => { tone('sawtooth', 1500, 120, 0.22, 0.16); tone('square', 900, 200, 0.16, 0.08, 0.03); },
  caught: () => { tone('square', 880, 880, 0.12, 0.12); tone('square', 660, 660, 0.12, 0.12, 0.14); tone('sine', 700, 130, 0.5, 0.18, 0.28); },
  aligned: () => [784, 988, 1175, 1568].forEach((f, i) => tone('sine', f, f, 0.6, 0.09, i * 0.07)),
`);
swap("  const bass = (to, t, n, long, vol) => voice(to, t, 'triangle', hertz(n), Math.max(long, 0.22), vol, { cuts: [900, 350] });\n", `  // Played by waving at it: it slides into each note, and shivers
  const theremin = (to, t, n, long, vol) => voice(to, t, 'sine', hertz(n), Math.max(long, 0.3), vol * 0.8, { attack: 0.07, hold: true, wobble: 34, bend: [0.93, 1, 1, 1, 1], cuts: [6000] });
  const bass = (to, t, n, long, vol) => voice(to, t, 'triangle', hertz(n), Math.max(long, 0.22), vol, { cuts: [900, 350] });
`);
swap("    // What plays in a lift\n", `    // The Milky Way: floating
    space: compose({ steps: 8, sec: 60 / 112 / 2, vol: 0.085,
      parts: {
        a: { chords: 'Cmaj7 Am7 Fmaj7 G Em7 Am7 Dm7 G7', line: \`
          E5 - - - B5 - - -   C6 - - B5 G5 - E5 -   A5 - - - E5 - - -   D5 - - E5 G5 - - -
          B5 - - - G5 - - -   C6 - - D6 C6 - A5 -   F5 - - A5 C6 - - -   B5 - - G5 D5 - . .\` },
        b: { chords: 'F G Em Am F G C C', line: \`
          A5 - C6 - A5 - F5 -   B5 - D6 - B5 - G5 -   G5 - B5 - G5 - E5 -   C6 - - - A5 - E5 -
          A5 - G5 - F5 - C5 -   D5 - G5 - B5 - D6 -   C6 - - - G5 - E5 -   C6 - - - - - . .\` },
      },
      form: [['a', theremin], ['a', chime, 0, 1.25], ['b', whistle], ['a', theremin], ['b', cow, -1], ['b', theremin]],
      back(to, t, s, c, bar, sec) {
        if (s === 0) { bass(to, t, from(c, 0, 36), sec * 6, 0.18); near(c, 55).forEach(n => whistle(to, t, n, sec * 7.6, 0.017)); }
        if (s === 5) bass(to, t, from(c, 2, 36), sec * 2, 0.12);
        chime(to, t, from(c, [0, 2, 1, 3, 4, 2, 3, 1][s], 67), sec, s % 4 ? 0.013 : 0.02);
        if (s % 4 === 0) boom(to, t, s ? 0.05 : 0.09);
        if (s % 2) sleigh(to, t, 0.01);
        if (bar.last && s === 4) cowbell(to, t, 0.035);
      } }),

    // The ship of the aliens: sneaking
    ship: compose({ steps: 8, sec: 60 / 132 / 2, vol: 0.085,
      parts: {
        a: { chords: 'Em Em F F Em Em B7 Em', line: \`
          E4 . G4 . B4 . Bb4 .   G4 . A4 . E4 - - .   F4 . A4 . C5 . B4 .   A4 . F4 . C4 - - .
          E4 . G4 . B4 . E5 .   B4 . D5 . E5 - - .   F#5 . D#5 . B4 . A4 .   E4 - - - . . B4 .\` },
        b: { chords: 'C B7 Em Em C B7 Em Em', line: \`
          G5 - - E5 C5 - E5 -   F#5 - - D#5 B4 - - -   E5 - - B4 G4 - B4 -   E5 - F#5 - G5 - - -
          E5 - - G5 C6 - G5 -   A5 - - F#5 D#5 - B4 -   E5 - - G5 B5 - G5 -   E5 - - - - - . .\` },
      },
      form: [['a', organ, 0, 1.2], ['a', bottles, 1, 1.5], ['b', theremin], ['a', brass, 0, 1.1], ['b', cow, -1], ['b', theremin]],
      back(to, t, s, c, bar, sec) {
        if (s === 0 || s === 3 || s === 6) growl(to, t, from(c, s === 6 ? 2 : 0, 33), sec * 0.9, 0.15);
        if (s % 4 === 0) boom(to, t, 0.13);
        if (s % 4 === 2) { near(c, 60).forEach(n => organ(to, t, n, sec * 0.5, 0.018)); clank(to, t, 0.03); }
        if (s % 2) clop(to, t, 0.035, s % 4 === 1);
        if (bar.i % 2 && s === 7) theremin(to, t, from(c, 4, 72), sec * 1.4, 0.02);
        if (bar.last && s === 6) cowbell(to, t, 0.04);
      } }),

    // What plays in a lift
`);

fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.match(/<script type="module">([\s\S]*?)<\/script>/)[1]);
console.log('long26 done');
