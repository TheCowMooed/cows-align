// The spring jump. Runs after long1.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => {
  const c = s.split(a).length - 1;
  if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`);
  s = s.split(a).join(b);
};
swap(`const VENT_BOOST = 19; `, `const SPRING_JUMP = 16, SPRING_TIME = 0.3;      // upward speed of a jump right after a dive lands, and how long there is for it
const VENT_BOOST = 19; `);
swap(`// 'normal', 'long' (jump out of a roll), 'dive' (roll in mid-air), 'milk' (jump out of a dive), 'steam' (out of a vent)
// or 'hit' (by a snowball or fire)`, `// 'normal', 'long' (jump out of a roll), 'dive' (roll in mid-air), 'milk' (jump out of a dive), 'spring' (jump just after
// a dive lands), 'steam' (out of a vent) or 'hit' (by a snowball or fire)`);
swap(`let milkTime = 0;  `, `let springTime = 0;                                  // a dive has just landed while above 0: jumping now is a spring jump
let milkTime = 0;  `);
swap(`  rollBuffer = milkTime = 0;
  safeTime = 1;`, `  rollBuffer = milkTime = springTime = 0;
  safeTime = 1;`);
swap(`  longJump: () =>`, `  spring: () => { tone('triangle', 180, 900, 0.3, 0.16); tone('sine', 420, 1500, 0.35, 0.08, 0.06); },
  longJump: () =>`);
swap(`  jumpBuffer -= dt;
  if (jumpBuffer > 0 && coyote > 0) {`, `  jumpBuffer -= dt;
  springTime -= dt;
  if (jumpBuffer > 0 && coyote > 0) {`);
swap(`      sfx.longJump();
    } else {
      vel.y = JUMP;`, `      sfx.longJump();
    } else if (springTime > 0) {
      jumpKind = 'spring';
      vel.y = SPRING_JUMP;
      springTime = spin = 0;
      squash = 0.35;
      if (ground) kickDust(12, ground.dust);
      sfx.spring();
    } else {
      vel.y = JUMP;`);
swap(`  } else if (jumpBuffer > 0 && jumpKind === 'dive') {
    // Milk boost: cancels the dive, stops dead and pops up a little`, `  } else if (jumpBuffer > 0 && jumpKind === 'dive' && !aboutToLand()) {
    // Milk boost: cancels the dive, stops dead and pops up a little`);
swap(`function step(dt) {
  safeTime -= dt;`, `// Whether the cow lands within a tenth of a second. A jump pressed this late in a dive waits for the landing.
const aboutToLand = () => vel.y < 0 && platforms.some(p => overXZ(p, R) && pos.y >= p.y && pos.y + vel.y * 0.1 <= p.y);

function step(dt) {
  safeTime -= dt;`);
swap(`  if (ground) lastFloor = pos.y;`, `  if (ground) lastFloor = pos.y;
  if (ground && wasAirborne && jumpKind === 'dive') {   // tumbles on, ready to spring
    springTime = SPRING_TIME;
    spin = 0;
  }`);
swap(`// A plain jump climbs 2.7 and a milk boost 3.8, so walls that must not be skipped are 4 or higher.`,
`// A plain jump climbs 2.7, a milk boost 3.8 and a spring jump 4.5, or 5.8 with a dive and a milk boost after it.`);
// A bale to try it on in the square, with room for a run from the middle
swap(`  // Ice: a rink, then slippery blocks`, `  // High enough to need a spring jump
  floor(0xd9c9f0, -10, 36.5, 44, 12);
  bale(-13, 4.2, 40.2, 5, 5);
  // Ice: a rink, then slippery blocks`);
fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.slice(s.indexOf('<script type="module">') + 22, s.lastIndexOf('</script>')));
console.log('spring jump added');
