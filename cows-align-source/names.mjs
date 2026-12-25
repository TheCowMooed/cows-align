// Lists names that are used in the code but never declared
import fs from 'fs';
let c = fs.readFileSync('long.check.mjs', 'utf8');
const known = new Set('const let var function return if else for of in new typeof await async try catch throw while do break continue true false null undefined this void class instanceof delete switch case default import export yield NaN Infinity document window addEventListener innerWidth innerHeight devicePixelRatio localStorage performance requestAnimationFrame AudioContext Math Array Object Set Map Number String Boolean Symbol Error JSON Float32Array'.split(' '));
// Strip comments, strings and template text, keep ${} parts
let out = '', i = 0; const stack = [];
while (i < c.length) {
  const ch = c[i], two = c.slice(i, i + 2);
  if (stack.at(-1) === '`') { if (ch === '\\') i += 2; else if (two === '${') { stack.push('{'); out += ' ('; i += 2; } else if (ch === '`') { stack.pop(); i++; } else i++; continue; }
  if (two === '//') { while (i < c.length && c[i] !== '\n') i++; continue; }
  if (two === '/*') { i = c.indexOf('*/', i) + 2; continue; }
  if (ch === "'" || ch === '"') { i++; while (c[i] !== ch) i += c[i] === '\\' ? 2 : 1; i++; out += ' 0 '; continue; }
  if (ch === '`') { stack.push('`'); i++; out += ' 0 '; continue; }
  if (ch === '{') stack.push('b'); if (ch === '}') { const top = stack.pop(); if (top === '{') { out += ') '; i++; continue; } }
  out += ch; i++;
}
const declared = new Set();
for (const m of out.matchAll(/\b(?:const|let|function|class)\s+([\s\S]{1,600}?)(?=;|\n\s*\n|=>)/g)) for (const n of m[1].matchAll(/[A-Za-z_$][\w$]*/g)) declared.add(n[0]);
for (const m of out.matchAll(/\(([^()]*)\)\s*(?:=>|\{)/g)) for (const n of m[1].matchAll(/[A-Za-z_$][\w$]*/g)) declared.add(n[0]);
for (const m of out.matchAll(/([A-Za-z_$][\w$]*)\s*=>/g)) declared.add(m[1]);
const strict = new Set();
for (const m of out.matchAll(/\b(?:const|let|function)\s+([A-Za-z_$][\w$]*)/g)) strict.add(m[1]);
for (const m of out.matchAll(/,\s*([A-Za-z_$][\w$]*)\s*=[^=>]/g)) strict.add(m[1]);
const missing = {}, loose = {};
for (const m of out.matchAll(/(?<![.\w$])([A-Za-z_$][\w$]*)(?![\w$])(?!\s*:(?!:))/g)) { if (known.has(m[1])) continue; if (!declared.has(m[1])) missing[m[1]] = (missing[m[1]] ?? 0) + 1; else if (!strict.has(m[1])) loose[m[1]] = (loose[m[1]] ?? 0) + 1; }
console.log('never declared:', missing);
console.log('only as parameter or in a pattern:', Object.keys(loose).filter(n => n.length > 3).join(' '));
