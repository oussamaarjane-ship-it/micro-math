/* Extrait les leçons (data.js) et quelques exemples d'exercices (gen.js)
   pour les pages statiques des leçons. Utilisé par build.py :
   node source/lecons.js  ->  JSON sur la sortie standard. */
const fs = require('fs'), path = require('path'), vm = require('vm');

// Hasard reproductible : les mêmes exemples à chaque construction.
function seeded(str){
  let h = 2166136261;
  for (const c of str){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return () => { h = (h + 0x6D2B79F5) >>> 0; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

const ctx = {console, Math: Object.create(Math)};
vm.createContext(ctx);
const src = ['data.js', 'gen.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n');
vm.runInContext(src + '\n;this.__out = {LEVELS, generate};', ctx);
const {LEVELS, generate} = ctx.__out;

const plain = s => typeof s === 'string' && s.length < 160 && !/<[a-z/!]/i.test(s);

function samples(key, gen){
  if (!gen) return [];
  ctx.Math.random = seeded(key);
  const out = [], seen = new Set();
  for (let i = 0; i < 40 && out.length < 3; i++){
    let q;
    try { q = generate(gen); } catch (e) { return out; }
    if (!q || q.svg || q.html || !plain(q.q) || seen.has(q.q)) continue;
    const a = q.opts ? (q.opts.find(o => o.ok) || {}).t : q.a;
    if (!plain(String(a ?? ''))) continue;
    seen.add(q.q);
    out.push({q: q.q, a: String(a)});
  }
  return out;
}

const levels = LEVELS.map(lv => ({
  id: lv.id, name: lv.name, short: lv.short, color: lv.color,
  units: lv.units.map((u, ui) => ({
    u: u.u, s: u.s,
    items: u.items.map((it, ii) => ({
      n: it[0], title: it[1], gen: it[2], retiens: it[3], page: it[4],
      eval: it[0] === 'E',
      samples: it[0] === 'E' ? [] : samples(lv.id + ':' + ui + ':' + ii, it[2]),
    })),
  })),
}));
process.stdout.write(JSON.stringify(levels));
