// The spring jump of Stars Align: hold Shift as a dive lands to roll on, and jump out of that roll. Without Shift there is no roll.
// Runs after long12.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };
s = s.replace(/^const SPRING_JUMP = 16, SPRING_TIME = 0\.3;.*$/m, 'const SPRING_JUMP = 16;                         // upward speed of a jump out of the roll that a dive ends in');
s = s.replace(/^let springTime = 0;.*$/m, 'let springRoll = false;                              // the last roll came out of a dive: jumping in it is a spring jump, not a kick');
s = s.replaceAll('milkTime = springTime', 'milkTime');
swap("  springTime -= dt;\n", '');
swap("'spring' (jump just after\n// a dive lands)", "'spring' (jump out of the\n// roll that a dive ends in)");

// A roll from standing is an ordinary one
swap("    rollTime = ROLL_TIME;\n    rollBuffer = spin = 0;\n", "    rollTime = ROLL_TIME;\n    rollBuffer = spin = 0;\n    springRoll = false;\n");
// The end of a dive
swap(`  if (ground && wasAirborne && jumpKind === 'dive') {   // tumbles on, ready to spring
    springTime = SPRING_TIME;
    spin = 0;
  }
`, `  if (ground && wasAirborne && jumpKind === 'dive') {
    rollBuffer = 0;
    if (down('ShiftLeft', 'ShiftRight')) {   // rolls on, ready to spring
      rollTime = ROLL_TIME;
      spin = 0;
      springRoll = true;
      sfx.roll();
    }
  }
`);
// Jumping out of a roll
swap("    if (rollTime > -0.1) {              // during a roll, or just after one\n      jumpKind = 'kick';\n", "    const fromRoll = rollTime > -0.1;   // during a roll, or just after one\n    if (fromRoll && !springRoll) {\n      jumpKind = 'kick';\n");
swap("    } else if (springTime > 0) {\n", "    } else if (fromRoll) {\n");
swap("      springTime = spin = 0;\n", "      leapTilt = somersault(spin);\n      spin = 0;\n");

swap('        <b>Q</b><span>This book</span>\n', `        <b>Hold Shift in a dive</b><span>Roll on when you land</span>
        <b>Space in that roll</b><span>Spring jump, extra high</span>
        <b>Q</b><span>This book</span>
`);
if (/springTime|SPRING_TIME/.test(s)) throw new Error('old spring jump left');
if (!/^const SPRING_JUMP = 16;/m.test(s) || !/^let springRoll = false;/m.test(s)) throw new Error('spring values');
fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.slice(s.indexOf('<script type="module">') + 22, s.lastIndexOf('</script>')));
console.log('spring jump works like in Stars Align');
