// The Main Square as a giant picnic (picnic1.js, picnic2.js, picnic3.js) in place of the checkered one. Runs after long19.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };
const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');

// The hatch stays as it is
const from = s.indexOf('// ---------- Main square (the lobby) ----------\n'), to = s.indexOf('// ---------- Grass, flowers, rocks and icicles ----------\n');
const old = s.slice(from, to), h1 = old.indexOf('// `t` is how long ago it began to open'), h2 = old.indexOf('// The bell tower that the cow starts under.');
if (from < 0 || to < from || h1 < 0 || h2 < h1) throw new Error('square');
s = s.slice(0, from) + read('picnic1.js') + old.slice(h1, h2) + read('picnic2.js') + read('picnic3.js') + s.slice(to);

swap('SQUARE = 48;', 'SQUARE = 52;');
// The bell hangs over the top of the cake
swap('Math.hypot(pos.x, pos.z - LOBBY_Z) < 2.6 && pos.y > 14.3 && pos.y < 21)', 'Math.hypot(pos.x, pos.z - LOBBY_Z) < 2.4 && pos.y > CAKE_TOP + 1.2 && pos.y < CAKE_TOP + 7.5)');
const a1 = s.indexOf('let fountainClock = 0;\nfunction animateLobby(dt) {\n'), a2 = s.indexOf('\n}\n', a1);
if (a1 < 0 || a2 < 0) throw new Error('animateLobby');
s = s.slice(0, a1) + `function animateLobby(dt) {
  const { userData } = bigBell;
  userData.swing = Math.max(0, userData.swing - dt);
  bigBell.rotation.z = Math.sin(worldTime * 1.3) * 0.05 + Math.sin(worldTime * 7) * 0.13 * userData.swing;
  candleFlames.forEach((f, i) => f.scale.set(1, 1 + 0.14 * Math.sin(worldTime * 11 + i * 2) + 0.08 * Math.sin(worldTime * 23 + i), 1));
  jellies.forEach(({ jelly, dip }, i) => {
    const press = 0.32 * dip * Math.cos((1 - dip) * 14) + 0.015 * Math.sin(worldTime * 4 + i);
    jelly.scale.set(1 + press * 0.5, 1 - press, 1 + press * 0.5);
  });` + s.slice(a2);
// The cow starts south of the cake
swap('  spawn.set(0, 0.3, LOBBY_Z);\n', '  spawn.set(0, 0.3, LOBBY_Z + 29);\n');
// There are no screens to film the stages for any more
swap(`  } else if (!stage && filmed < films.length && worldTime > 0.3) {
    takePicture(stages[filmed], films[filmed].image);
    films[filmed++].needsUpdate = true;
  }
`, '  }\n');
const f1 = s.indexOf('let filmed = 0;'), f2 = s.indexOf('\n', f1);
if (f1 < 0) throw new Error('filmed');
s = s.slice(0, f1) + s.slice(f2 + 1);
// The sugar cubes lie in other places now, so the count of them starts over
swap("if (saved.opened) hatch.t = 9;   // it stays open\n", "if (saved.opened) hatch.t = 9;   // it stays open\nif (saved.lobby !== 'picnic') { saved.lobby = 'picnic'; saved.sugar = []; }\n");

for (const w of ['films', 'filmed', 'screens', 'milkPool', 'FOUNTAIN', 'TOWER_TOP', 'fountainClock', 'ALL_PALE']) if (new RegExp(`\\b${w}`).test(s)) throw new Error('left over: ' + w);
fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.match(/<script type="module">([\s\S]*?)<\/script>/)[1]);
console.log('long20 done');
