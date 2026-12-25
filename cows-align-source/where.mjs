import { world } from './paper.mjs';
const { platforms, stages } = world, sq = platforms.findIndex(p => p.w === 88);
const box = l => ['x', 'z'].map((k, i) => { const s = i ? 'd' : 'w'; return `${k} ${Math.min(...l.map(p => p[k] - p[s] / 2)).toFixed(0)}…${Math.max(...l.map(p => p[k] + p[s] / 2)).toFixed(0)}`; }).join(', ');
stages.forEach((s, i) => { const own = platforms.slice(s.first, stages[i + 1]?.first ?? sq); console.log(`Stage ${s.number}: from #${s.first}, ground ${box(own.filter(p => !p.hidden))}`); });
console.log(`Square: from #${sq}, ground ${box(platforms.slice(sq).filter(p => !p.hidden))}`);
