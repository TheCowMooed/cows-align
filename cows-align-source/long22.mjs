// Stage 5, the Milkworks, behind the hatch in the main square. Runs after long21.mjs, on long.html. Uses works1.js and works2.js
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };

swap('// ---------- Main square (the lobby): a giant picnic ----------\n', fs.readFileSync('works1.js', 'utf8') + fs.readFileSync('works2.js', 'utf8') + '// ---------- Main square (the lobby): a giant picnic ----------\n');

// ----- What moves, and what the cow does -----
swap('  moveHatch(dt);\n', '  moveHatch(dt);\n  moveWorks(dt);\n');
swap('  if (loaded) { waitInCannon(dt); return; }\n', '  if (loaded) { waitInCannon(dt); return; }\n  if (piped) { rideTube(dt); return; }\n');
swap('  else if (ground.pace) carried.copy(ground.pace);\n', '  else if (ground.pace) {\n    carried.copy(ground.pace);\n    if (ground.belt) blow.add(carried);   // a belt stays where it is, and only its top moves\n  }\n');
swap("    jumpKind = 'milk';\n", "    jumpKind = 'milk';\n    pourMilk();\n");
swap('  slopeRamps();\n\n', '  slopeRamps();\n  keepInBottle();\n\n');
swap('  } else if (pos.y < WATER_Y) {\n    burst(pos.x, WATER_Y, pos.z, 16, 0xdff4ff, 1.6);\n', `  } else if (inBottleMilk()) {
    burst(pos.x, bottle.level, pos.z, 20, CREAM, 1.8);
    sfx.gulp();
    respawn();
  } else if (pos.y < WATER_Y) {
    burst(pos.x, WATER_Y, pos.z, 16, stage === works ? CREAM : 0xdff4ff, 1.6);
`);
swap('  touchStomps();\n  getInCannon();\n  if (loaded) return;\n', '  touchStomps();\n  touchPlates();\n  touchPaddles();\n  getInCannon();\n  if (loaded) return;\n  getInTube();\n  if (piped) return;\n');
swap('  resetCharges();\n  carried.set(0, 0, 0);\n', '  resetCharges();\n  resetWorks();\n  carried.set(0, 0, 0);\n');
swap('  loaded = null;\n  spin = 1;\n  jumpKind = \'normal\';\n  vel.set(0, 0, 0);\n  if (flying)', '  loaded = piped = null;\n  spin = 1;\n  jumpKind = \'normal\';\n  vel.set(0, 0, 0);\n  if (flying)');
swap('  animateMachines(dt);\n  const snowing', '  animateMachines(dt);\n  animateWorks(dt);\n  const snowing');

// ----- The way there, through the hatch. What is under the hatch is in long23.mjs -----
swap("['Hard', 0xe23f55]]", "['Hard', 0xe23f55], ['Extreme', 0xc77dff]]");
swap('  for (const stage of stages) {\n    const lane = layout(0, LOBBY_Z, stage.yaw)', '  for (const stage of stages.filter(s => !s.secret)) {\n    const lane = layout(0, LOBBY_Z, stage.yaw)');
swap('hatch.t < 0 && stages.every(isBeaten)', 'hatch.t < 0 && stages.every(s => s.secret || isBeaten(s))');
swap("  if (pad && !pad.to?.soon) { startWarp(pad.to); return; }   // one that is `soon` goes nowhere yet\n", '  if (pad) { startWarp(pad.to); return; }\n');
swap("  if (next) return isFound(next)", "  if (next?.secret && !isFound(next)) return hatch.t < 0 ? 'Ring the bell on top of the cake' : 'See what came up in the Main Square';\n  if (next) return isFound(next)");
swap("'Go through its gate to unlock it'", "s.secret ? 'It is somewhere under the Main Square' : 'Go through its gate to unlock it'");

fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.match(/<script type="module">([\s\S]*?)<\/script>/)[1]);
console.log('long22 done');
