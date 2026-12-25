// Takes flying (F) out: it was only for testing, and the game is public now. Runs last, on long.html and long.check.mjs.
// For a version to test with, leave this step out: `FLY=1 bash build.sh`.
import fs from 'fs';

// [text, what takes its place, how often it is there]
const CUTS = [
  ["  if (e.code === 'KeyF') { toggleFlying(); return; }\n", ''],
  ['  if (flying) { fly(dt); return; }\n', ''],
  ["let flying = false, flew = false, landing = false;   // the fly key: on now, used in this run, and not back on solid ground yet\n", ''],
  ['  flying = landing = false;\n', ''],
  ['  flew = false;\n', ''],
  [' && !flying', '', 3],
  [' || flying', '', 3],
  ['inside = !flying && inLiftRoom();', 'inside = inLiftRoom();'],
  ['or somebody flew out, and it closes the hole again', 'or the cow got out some other way, and it closes the hole again'],
  ["marked as an `act`: a cow that flew there doesn't start from it.", 'marked as an `act`.'],
  ["  const first = !isBeaten(stage), record = !flew && (!stage.best || time < stage.best);\n  if (flew && first) { saved.flown.push(stage.key); save(); }\n", '  const first = !isBeaten(stage), record = !stage.best || time < stage.best;\n'],
  ["${flew ? ' (flew, so the time is not saved)' : record ? ' (new best!)' : ''}", "${record ? ' (new best!)' : ''}"],
  ['${!flew && time < stage.dev ?', '${time < stage.dev ?'],
  ["const isBeaten = s => s.best > 0 || saved.flown.includes(s.key);\n", "const isBeaten = s => s.best > 0 || saved.flown.includes(s.key);   // `flown` is only in saves from before the game was released\n"],
  [' A stage then starts from its beginning, unless the cow flew there.', ' A stage then starts from its beginning.'],
  ['    if (here && !landing) { startWarp(here); return; }\n    enter(here);\n    flew = landing;\n', '    if (here) { startWarp(here); return; }\n    enter(here);\n'],
  ['  if (landing && ground && !ground.hidden && !ground.move && !ground.crack && !ground.sink && !ground.lava && !ground.quick && !ground.charge && !ground.act) landHere();\n\n', ''],
  ["  $('fly').classList.toggle('hidden', !flying);\n  $('fly').textContent = 'Flying: Space up, Shift down, F to land';\n", ''],
];
const PAGE = [
  ['  #hud #fly { background: #2f62b5cc; }\n', ''],
  ['<div id="fly" class="hidden"></div>', ''],
  ['        <b>F</b><span>Fly, for testing</span>\n', ''],
];
function cut(file, list) {
  let s = fs.readFileSync(file, 'utf8');
  const from = s.indexOf('// ---------- Flying, for testing ----------\n'), to = s.indexOf('const inLava = ', from);
  if (from < 0 || to < 0) throw new Error(`${file}: the functions`);
  s = s.slice(0, from) + s.slice(to);
  for (const [a, b, times = 1] of list) {
    const c = s.split(a).length - 1;
    if (c !== times) throw new Error(`${file}: ${c} times: ${a.slice(0, 90)}`);
    s = s.split(a).join(b);
  }
  const left = s.match(/\b(flying|flew|landing(?= [=&|)])|landHere|toggleFlying|fly\(|FLY_\w+|KeyF)/g);
  if (left) throw new Error(`${file}: still there: ${left}`);
  fs.writeFileSync(file, s);
  return s;
}
cut('long.check.mjs', CUTS);
fs.writeFileSync('long.page.mjs', cut('long.html', [...CUTS, ...PAGE]).match(/<script type="module">([\s\S]*?)<\/script>/)[1]);
console.log('long28 done');
