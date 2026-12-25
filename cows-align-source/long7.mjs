// A stage also starts when the cow gets onto it without the teleporter. Runs after long6.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };
swap("number, cans: [], goal: null, key:", "number, first: platforms.length, cans: [], goal: null, key:");
swap(`// ---------- Main square (the lobby) ----------
`, `// ---------- Main square (the lobby) ----------
const squareFirst = platforms.length;
// The stage that a platform is part of, or null for the main square. They are all made in order.
const stageOf = p => p.order >= squareFirst ? null : stages.findLast(s => p.order >= s.first);
`);
swap(`// Puts the cow at the start of a stage, or in the main square if there is none
function play(to) {
  if (to) {`, `// Makes a stage, or the main square if there is none, the place that the cow is in. A stage starts over.
function enter(to) {
  if (to) {`);
swap(`  updateHud();
  respawn();
  camTarget.set(`, `  updateHud();
}

// Puts the cow at the start of a stage, or in the main square if there is none
function play(to) {
  enter(to);
  respawn();
  camTarget.set(`);
// Signs and bottles are hidden boxes. Some signs stand in another stage than the one they were made with, so those don't count.
swap(`  if (landing && ground && !ground.move`, `  // The cow can also get to a place without a teleporter. A stage then starts from its beginning, unless the cow flew there.
  if (ground && !ground.hidden && stageOf(ground) !== stage) {
    const here = stageOf(ground);
    if (here && !landing) { startWarp(here); return; }
    enter(here);
    flew = landing;
  }

  if (landing && ground && !ground.hidden && !ground.move`);
fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.slice(s.indexOf('<script type="module">') + 22, s.lastIndexOf('</script>')));
console.log('stages start on foot too');
