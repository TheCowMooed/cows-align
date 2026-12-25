// The teleporter that comes up through the hatch leads to a room with a sign and a lift, and the clock starts at the top of that. Runs after long22.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };

// ----- The hatch: the floor comes up with the teleporter on it, and nothing else -----
swap("  makeTeleporter(hx, 0, hz, { color: NEW, soon: true });\n", '  makeTeleporter(hx, 0, hz, works);\n');

// ----- The room with the lift, under the start of the Milkworks -----
swap('  moveWorks(dt);\n', '  moveWorks(dt);\n  moveLift(dt);\n');
swap(`function play(to) {
  enter(to);
  respawn();
`, `// \`ride\`: it came through a teleporter, so it goes to the room with the lift first, where the stage has one
function play(to, ride = false) {
  enter(to);
  respawn();
  callLift(ride && to === works);
`);
swap('if (warpTime > 0.6) play(warpTo);', 'if (warpTime > 0.6) play(warpTo, true);');
swap("if (state === 'play' && stage && !stage.goal.eaten) time +=", "if (state === 'play' && stage && !stage.goal.eaten && !lift.on) time +=");

fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.match(/<script type="module">([\s\S]*?)<\/script>/)[1]);
console.log('long23 done');
