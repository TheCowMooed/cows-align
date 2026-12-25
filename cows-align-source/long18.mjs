// Flying, for testing: what the cow reaches in the air counts, all but the time. Runs after long17.mjs, on long.html.
// The game is to be released without flying: then leave this file out, and take the key and its line in the book out as well.
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };

// Eating gets a function of its own, to be used on foot and in the air
const from = s.indexOf('  // Eating, with either the body or the head\n'), end = '  if (touches(stage.goal, 2)) win();\n}\n', to = s.indexOf(end, from);
if (from < 0 || to < 0) throw new Error('eating');
const eating = s.slice(from, to), cans = eating.indexOf('  for (const t of stage.cans)');
if (cans < 0) throw new Error('cans');
s = s.slice(0, from) + `  graze();
}

` + eating.slice(0, cans).replace(/^  /gm, '') + `function graze() {
` + eating.slice(cans).replace('    if (!flew) keep(', '    keep(') + s.slice(to);
if (s.includes('if (!flew) keep(')) throw new Error('keep');

swap('  if (far > FLY_FAR) { pos.x *= FLY_FAR / far; pos.z *= FLY_FAR / far; }\n', `  if (far > FLY_FAR) { pos.x *= FLY_FAR / far; pos.z *= FLY_FAR / far; }
  if (state !== 'play') return;
  const here = stages.find(s => touches(s.goal, 2) || s.cans.some(t => touches(t, 1.2)));
  if (here && here !== stage) { enter(here); flew = true; }
  if (here) graze();
  lookAround();
`);

// The bell also rings for a cow that flies into its side, higher up than a jump gets
swap('Math.abs(pos.y - 16) < 1.7) {', 'pos.y > 14.3 && pos.y < 21) {');

// A stage that was beaten by flying is beaten, but has no best time
swap('turn: 1, opened: false };', 'turn: 1, opened: false, flown: [] };');
swap('const isFound = s =>', 'const isBeaten = s => s.best > 0 || saved.flown.includes(s.key);\nconst isFound = s =>');
swap('  const first = !stage.best, record = !flew && (first || time < stage.best);\n', `  const first = !isBeaten(stage), record = !flew && (!stage.best || time < stage.best);
  if (flew && first) { saved.flown.push(stage.key); save(); }
`);
swap('stages.every(s => s.best > 0)', 'stages.every(isBeaten)');
swap('stages.find(s => !s.best);', 'stages.find(s => !isBeaten(s));');
swap('stages.find(s => s.best >= s.dev);', 'stages.find(s => !s.best || s.best >= s.dev);');
swap('stages.filter(s => s.best > 0).length', 'stages.filter(isBeaten).length');
swap("${stages[i].best > 0 ? 'got'", "${isBeaten(stages[i]) ? 'got'");
swap("textContent = s.best > 0 ? s.prize", "textContent = isBeaten(s) ? s.prize");
swap("' (flew, so not saved)'", "' (flew, so the time is not saved)'");
swap("$('fly').classList.toggle('hidden', !flying && !(stage && flew));", "$('fly').classList.toggle('hidden', !flying);");
swap("$('fly').textContent = flying ? 'Flying: Space up, Shift down, F to land' : 'You flew, so this run will not be saved';", "$('fly').textContent = 'Flying: Space up, Shift down, F to land';");

fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.match(/<script type="module">([\s\S]*?)<\/script>/)[1]);
console.log('long18 done');
