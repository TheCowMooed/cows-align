// No signs with an arrow at the corners. Runs after long9.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const from = s.indexOf('// The far side of a corner, where the path turns right\nfunction cornerSign('), to = s.indexOf('\n}\n', from) + 3;
if (from < 0) throw new Error('cornerSign');
s = (s.slice(0, from) + s.slice(to)).replace(/^ *cornerSign\(.*\);\n/gm, '');
if (s.includes('cornerSign')) throw new Error('a corner sign is left');
fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.slice(s.indexOf('<script type="module">') + 22, s.lastIndexOf('</script>')));
console.log('no more arrow signs');
