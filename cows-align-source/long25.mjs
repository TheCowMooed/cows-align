// Music: a tune for each place, and a slider for it in the settings. Runs after long24.mjs, on long.html. Uses music.js
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };

// Right after the sounds
const sounds = s.indexOf('// ---------- Sound ----------\n'), next = s.indexOf('\n// ---------- ', sounds + 10) + 1;
if (sounds < 0 || next < sounds) throw new Error('the sounds are not there');
s = s.slice(0, next) + fs.readFileSync('music.js', 'utf8') + s.slice(next);

swap('  animate(dt);\n  renderer.render(scene, camera);\n', "  animate(dt);\n  moosic.play(lift.on ? 'lift' : moosic.of(stage), state === 'menu');\n  renderer.render(scene, camera);\n");
swap("  sfx.moo();\n  const first = ", "  sfx.moo();\n  moosic.cheer();\n  const first = ");

// ----- The slider -----
swap('sound: 1, turn: 1, opened: false', 'sound: 1, music: 0.5, turn: 1, opened: false');
swap("for (const id of ['sound', 'turn']) {", "for (const id of ['sound', 'music', 'turn']) {");
swap('const { sound = 1, turn = 1 } = JSON.parse', 'const { sound = 1, music = 0.5, turn = 1 } = JSON.parse');
swap('JSON.stringify({ sound, turn })', 'JSON.stringify({ sound, music, turn })');
swap('      <label>Camera speed <input id="turn"', '      <label>Music <input id="music" type="range" min="0" max="1" step="0.05"></label>\n      <label>Camera speed <input id="turn"');
// The page was full, so all on it moves a little closer together
swap('gap: 1em; margin-top: 0.5em; font-size: 1.5em; font-weight: bold; text-align: right; }', 'gap: 1em; margin-top: 0.25em; font-size: 1.5em; font-weight: bold; text-align: right; }\n  #pageKeys h1 { font-size: 3em; }');
swap('gap: 0.18em 1.6em; margin: 0.9em 0 0; font-size: 1.35em;', 'gap: 0.18em 1.6em; margin: 0.7em 0 0; font-size: 1.25em;');

fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.match(/<script type="module">([\s\S]*?)<\/script>/)[1]);
console.log('long25 done');
