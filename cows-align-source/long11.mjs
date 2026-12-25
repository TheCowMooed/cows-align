// The jump out of a roll is a kick: it breaks hay and sheets of ice, and has an animation of its own. Runs after long10.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };
swap("  if (rollTime > 0 || jumpKind === 'dive') smashHay();", "  if (rollTime > 0 || jumpKind === 'long' || jumpKind === 'dive') smashHay();");
swap("  if (jumpKind === 'dive') smashPanes();", "  if (rollTime > 0 || jumpKind === 'long' || jumpKind === 'dive') smashPanes();");

swap("    if (rollTime > 0 || jumpKind === 'dive') {\n      b.smashed = b.trip;", "    if (rollTime > 0 || jumpKind === 'long' || jumpKind === 'dive') {\n      b.smashed = b.trip;");

// The state of the kick
swap("let rollTime = -1, rollBuffer = 0, spin = 1;", `// A kick: the cow turns its back, shoots out both back legs, and turns on around before it lands. kickTurn runs 0 to 1 over
// all of that, and the legs are out from KICK_FROM to KICK_TO. kickPose is how far they are out, leapTilt is what was left of
// the somersault when it took off, and tuckPose is how far the cow is still curled up.
let kickTurn = 1, kickPose = 0, leapTilt = 0, tuckPose = 0;
const KICK_TIME = 0.7, KICK_FROM = 0.2, KICK_TO = 0.72;
const eased = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
function somersault(part) {
  const angle = eased(part) * Math.PI * 2;
  return angle > Math.PI ? angle - Math.PI * 2 : angle;
}
let rollTime = -1, rollBuffer = 0, spin = 1;`);
swap("      jumpKind = 'long';\n", "      jumpKind = 'long';\n      leapTilt = somersault(spin);\n      spin = 1;\n      kickTurn = 0;\n");
swap("const headTucked = () => rollTime > 0 || spin < 1;", "const headTucked = () => rollTime > 0 || spin < 1 || kickTurn < KICK_TO;   // in a kick the legs go first");
swap("  stackHay();\n  resetPeaks();\n", "  stackHay();\n  resetPeaks();\n  kickTurn = 1;\n  leapTilt = 0;\n");
swap("  longJump: () => tone('triangle', 260, 640, 0.35),", "  kick: () => { tone('triangle', 260, 640, 0.3); tone('square', 170, 60, 0.13, 0.12, 0.12); },");

// How it looks
swap("  divePose += ((diving ? 1 : 0) - divePose) * (1 - Math.exp(-16 * dt));\n", `  divePose += ((diving ? 1 : 0) - divePose) * (1 - Math.exp(-16 * dt));
  const kicking = jumpKind === 'long' && !ground, turned = kickTurn;
  kickTurn = Math.min(1, kickTurn + dt / KICK_TIME * (kicking ? 1 : 3));   // hurries up if the kick ends early
  kickPose += ((kicking && kickTurn > KICK_FROM * 0.7 && kickTurn < KICK_TO ? 1 : 0) - kickPose) * (1 - Math.exp(-26 * dt));
  leapTilt *= Math.exp(-12 * dt);
  if (kicking && turned < KICK_FROM && kickTurn >= KICK_FROM) {
    for (let i = 0; i < 9; i++) toss(WHITE, pos.x + Math.sin(facing) * 1.5, pos.y + 0.8, pos.z + Math.cos(facing) * 1.5, 5, pick(0, 3), 0.3, 1.1);
  }
`);
swap("(i < 2 ? -1 : 1) * (0.7 + 0.8 * divePose);\n", "(i < 2 ? -0.7 : 0.7) + (i < 2 ? -0.8 : 0.8) * divePose + (i < 2 ? 0.9 : 0.7) * kickPose;\n");
swap("Math.sin(walk * 2) * 0.06 * speed;", "Math.sin(walk * 2) * 0.06 * speed - 0.35 * kickPose;");
swap("  for (const leg of legs) {\n    leg.scale.y = 1 - 0.7 * lowPose;\n    leg.position.y = 0.58 * leg.scale.y;\n  }\n", `  legs.forEach((leg, i) => {
    leg.scale.y = 1 - 0.7 * lowPose;
    leg.position.y = 0.58 * leg.scale.y;
    if (i > 1) leg.scale.y *= 1 + 0.5 * kickPose;
  });
`);
swap("  const tuck = Math.min(1, Math.sin(spin * Math.PI) * 1.6);\n", "  const tuck = tuckPose = Math.max(Math.min(1, Math.sin(spin * Math.PI) * 1.6), tuckPose - dt * 12);\n");
swap("* Math.PI * 2 + divePose * (0.15 - vel.y * 0.03);\n  const middle = 0.6;\n  cow.rotation.y = facing;\n", `* Math.PI * 2 + divePose * (0.15 - vel.y * 0.03) + leapTilt + 0.3 * kickPose;
  const middle = 0.6 + 0.3 * kickPose;
  cow.rotation.y = facing + (eased(kickTurn / KICK_FROM) + eased((kickTurn - KICK_TO) / (1 - KICK_TO))) * Math.PI;
`);
swap(`  cow.position.set(
    pos.x - Math.sin(angle) * Math.sin(facing) * middle,
    pos.y + (1 - Math.cos(angle)) * middle - 0.3 * divePose,
    pos.z - Math.sin(angle) * Math.cos(facing) * middle
  );
`, `  const hub = new THREE.Vector3(0, middle, 0).applyEuler(cow.rotation);
  cow.position.set(pos.x - hub.x, pos.y + middle - hub.y - 0.3 * divePose, pos.z - hub.z);
`);

// Its new name everywhere
swap('<span>Long jump, or milk boost in the air</span>', '<span>Kick, or milk boost in the air</span>');
swap("'normal', 'long' (jump out of a roll)", "'normal', 'kick' (jump out of a roll)");
swap('// Long jumps and dives', '// Kicks and dives');
s = s.replaceAll("jumpKind === 'long'", "jumpKind === 'kick'").replaceAll("jumpKind = 'long'", "jumpKind = 'kick'")
  .replaceAll('LONG_JUMP_SPEED', 'KICK_SPEED').replaceAll('sfx.longJump', 'sfx.kick').replaceAll('long jump', 'kick');
const old = s.match(/.*(long ?jump|roll-?jump).*/i);
if (old) throw new Error('old name left: ' + old[0]);
fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.slice(s.indexOf('<script type="module">') + 22, s.lastIndexOf('</script>')));
console.log('the jump out of a roll is a kick');
