/* Générateurs d'exercices Micro Math.
   Chaque générateur renvoie {q, a} (réponse libre) ou {q, opts:[{t,ok}]} (QCM),
   avec éventuellement svg (dessin) ou html (tableau). */
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuf = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const NB = ' ';
const fmt = n => { const s = String(Math.abs(n)); return (n < 0 ? '−' : '') + s.replace(/\B(?=(\d{3})+(?!\d))/g, NB); };
const fmtD = (x, d = 3) => { const r = Math.round(x * 10 ** d) / 10 ** d; const [i, f] = String(Math.abs(r)).split('.'); return (r < 0 ? '−' : '') + fmt(+i) + (f ? ',' + f : ''); };
const NAMES = ['Réda', 'Salma', 'Yassine', 'Imane', 'Amine', 'Nadia', 'Karim', 'Hiba', 'Omar', 'Sara', 'Ilyas', 'Aya'];
const gcd = (a, b) => b ? gcd(b, a % b) : a;
function mcq(q, good, bads, extra = {}) {
  const seen = new Set([String(good)]); const opts = [{t: String(good), ok: true}];
  for (const b of bads) { const s = String(b); if (!seen.has(s) && opts.length < 4) { seen.add(s); opts.push({t: s, ok: false}); } }
  return {q, opts: shuf(opts), ...extra};
}
const free = (q, a, extra = {}) => ({q, a: String(a), ...extra});

/* ---- nombres en lettres ---- */
const U20 = ['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'];
const T10 = ['','dix','vingt','trente','quarante','cinquante','soixante','soixante','quatre-vingt','quatre-vingt'];
function w99(n, fin = true) {
  if (n < 20) return U20[n];
  const t = Math.floor(n / 10), u = n % 10;
  if (t === 7 || t === 9) return T10[t] + (t === 7 && u === 1 ? ' et onze' : '-' + U20[10 + u]);
  if (u === 0) return t === 8 ? (fin ? 'quatre-vingts' : 'quatre-vingt') : T10[t];
  if (u === 1 && t !== 8) return T10[t] + ' et un';
  return T10[t] + '-' + U20[u];
}
function w999(n, fin = true) {
  const h = Math.floor(n / 100), r = n % 100;
  const rest = r ? w99(r, fin) : '';
  if (!h) return rest;
  const c = h === 1 ? 'cent' : U20[h] + ' cent' + (!r && fin ? 's' : '');
  return r ? c + ' ' + rest : c;
}
function words(n) {
  if (n === 0) return 'zéro';
  const parts = []; const G = [[1e9, 'milliard'], [1e6, 'million']];
  for (const [v, name] of G) { const g = Math.floor(n / v) % 1000; if (g) parts.push(w999(g, true) + ' ' + name + (g > 1 ? 's' : '')); }
  const th = Math.floor(n / 1000) % 1000; if (th) parts.push(th === 1 ? 'mille' : w999(th, false) + ' mille');
  const u = n % 1000; if (u) parts.push(w999(u, true));
  return parts.join(' ');
}

/* ---- petits dessins ---- */
const COL = {rouge: '#e0343f', bleu: '#1b6fd1', vert: '#1f9d55', jaune: '#f2b705', violet: '#7b2cbf'};
const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-hidden="true">${body}</svg>`;
function shapeSvg(kind, x, y, s, fill) {
  const st = `fill="${fill}" stroke="#141a3a" stroke-width="2"`;
  switch (kind) {
    case 'carré': return `<rect x="${x - s}" y="${y - s}" width="${2 * s}" height="${2 * s}" ${st}/>`;
    case 'rectangle': return `<rect x="${x - s * 1.5}" y="${y - s * .8}" width="${3 * s}" height="${1.6 * s}" ${st}/>`;
    case 'triangle': return `<path d="M${x} ${y - s}L${x + s * 1.1} ${y + s * .9}L${x - s * 1.1} ${y + s * .9}Z" ${st}/>`;
    case 'cercle': case 'rond': return `<circle cx="${x}" cy="${y}" r="${s}" ${st}/>`;
    case 'losange': return `<path d="M${x} ${y - s * 1.2}L${x + s * .9} ${y}L${x} ${y + s * 1.2}L${x - s * .9} ${y}Z" ${st}/>`;
    case 'parallélogramme': return `<path d="M${x - s * 1.5} ${y + s * .8}L${x - s * .7} ${y - s * .8}L${x + s * 1.5} ${y - s * .8}L${x + s * .7} ${y + s * .8}Z" ${st}/>`;
    case 'trapèze': return `<path d="M${x - s * 1.6} ${y + s * .8}L${x - s * .7} ${y - s * .8}L${x + s * .7} ${y - s * .8}L${x + s * 1.6} ${y + s * .8}Z" ${st}/>`;
  }
  return '';
}
const dots = (n, color = '#f2b705', star = true) => { let b = ''; for (let i = 0; i < n; i++) { const x = 30 + (i % 5) * 52, y = 30 + Math.floor(i / 5) * 52; b += star ? `<path transform="translate(${x} ${y}) scale(1.4)" d="M0-14l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="${color}" stroke="#b38f00" stroke-width="1"/>` : `<circle cx="${x}" cy="${y}" r="15" fill="${color}"/>`; } return svg(270, 30 + Math.ceil(Math.max(n, 1) / 5) * 52, b); };

function clock(h, m) {
  let b = `<circle cx="100" cy="100" r="92" fill="#fff" stroke="#141a3a" stroke-width="5"/>`;
  for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; b += `<text x="${100 + 72 * Math.sin(a)}" y="${100 - 72 * Math.cos(a) + 7}" text-anchor="middle" font-size="20" font-family="Lexend,sans-serif" fill="#141a3a">${i}</text>`; }
  for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r1 = i % 5 ? 86 : 82; b += `<line x1="${100 + r1 * Math.sin(a)}" y1="${100 - r1 * Math.cos(a)}" x2="${100 + 90 * Math.sin(a)}" y2="${100 - 90 * Math.cos(a)}" stroke="#141a3a" stroke-width="${i % 5 ? 1 : 2.5}"/>`; }
  const ah = ((h % 12) + m / 60) * Math.PI / 6, am = m * Math.PI / 30;
  b += `<line x1="100" y1="100" x2="${100 + 45 * Math.sin(ah)}" y2="${100 - 45 * Math.cos(ah)}" stroke="#e0343f" stroke-width="8" stroke-linecap="round"/>`;
  b += `<line x1="100" y1="100" x2="${100 + 70 * Math.sin(am)}" y2="${100 - 70 * Math.cos(am)}" stroke="#1b2fa6" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="6" fill="#141a3a"/>`;
  return svg(200, 200, b);
}
const hm = (h, m) => h + ' h' + (m ? ' ' + String(m).padStart(2, '0') : '');

function grid(n, marks, extra = '') {
  const c = 40, o = 30; let b = '';
  for (let i = 0; i < n; i++) { b += `<text x="${o + i * c + c / 2}" y="20" text-anchor="middle" font-size="16" font-family="Lexend" fill="#141a3a">${'ABCDEFGH'[i]}</text><text x="12" y="${o + i * c + c / 2 + 6}" text-anchor="middle" font-size="16" font-family="Lexend" fill="#141a3a">${i + 1}</text>`; }
  for (let i = 0; i <= n; i++) b += `<line x1="${o}" y1="${o + i * c}" x2="${o + n * c}" y2="${o + i * c}" stroke="#9fb0e0"/><line x1="${o + i * c}" y1="${o}" x2="${o + i * c}" y2="${o + n * c}" stroke="#9fb0e0"/>`;
  b += `<rect x="${o}" y="${o}" width="${n * c}" height="${n * c}" fill="none" stroke="#141a3a" stroke-width="2"/>`;
  for (const [col, row, fill] of marks) b += `<path transform="translate(${o + col * c + c / 2} ${o + row * c + c / 2})" d="M0-14l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="${fill || '#f2b705'}" stroke="#141a3a"/>`;
  return svg(o + n * c + 10, o + n * c + 10, b + extra);
}
const cell = (c, r) => 'ABCDEFGH'[c] + (r + 1);

function angleSvg(deg) {
  const a = deg * Math.PI / 180, x0 = 40, y0 = 150, L = 130;
  let b = `<line x1="${x0}" y1="${y0}" x2="${x0 + L}" y2="${y0}" stroke="#141a3a" stroke-width="4" stroke-linecap="round"/><line x1="${x0}" y1="${y0}" x2="${x0 + L * Math.cos(a)}" y2="${y0 - L * Math.sin(a)}" stroke="#141a3a" stroke-width="4" stroke-linecap="round"/>`;
  b += deg === 90 ? `<path d="M${x0 + 22} ${y0}V${y0 - 22}H${x0}" fill="none" stroke="#e0343f" stroke-width="3"/>` : `<path d="M${x0 + 30} ${y0}A30 30 0 0 0 ${x0 + 30 * Math.cos(a)} ${y0 - 30 * Math.sin(a)}" fill="none" stroke="#e0343f" stroke-width="3"/>`;
  return svg(200 + (deg > 90 ? 0 : 0), 170, `<g transform="translate(${deg > 90 ? 60 : 0} 0)">${b}</g>`).replace('viewBox="0 0 200 170"', `viewBox="0 0 ${deg > 90 ? 260 : 200} 170"`);
}

function barChart(labels, vals, unit) {
  const max = Math.max(...vals), top = Math.ceil(max / 5) * 5 || 5, W = 320, H = 200, o = 34;
  let b = '';
  for (let t = 0; t <= 5; t++) { const v = top / 5 * t, y = H - 30 - (H - 50) * v / top; b += `<line x1="${o}" x2="${W - 6}" y1="${y}" y2="${y}" stroke="#c9d3f5"/><text x="${o - 6}" y="${y + 5}" text-anchor="end" font-size="12" font-family="Lexend" fill="#141a3a">${v}</text>`; }
  const bw = (W - o - 20) / labels.length;
  labels.forEach((l, i) => { const h = (H - 50) * vals[i] / top, x = o + 10 + i * bw; b += `<rect x="${x + 6}" y="${H - 30 - h}" width="${bw - 16}" height="${h}" fill="${Object.values(COL)[i]}" rx="3"/><text x="${x + bw / 2 - 2}" y="${H - 10}" text-anchor="middle" font-size="13" font-family="Lexend" fill="#141a3a">${l}</text>`; });
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>` + b + (unit ? `<text x="${o}" y="12" font-size="12" font-family="Lexend" fill="#5a628a">${unit}</text>` : ''));
}
function tableHtml(head, rows) { return `<table class="dt"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th>${c}</th>`).join('')}</tr>`).join('')}</tbody></table>`; }

function fracSvg(n, d) {
  let b = '';
  if (Math.random() < .5 && d <= 12) {
    for (let i = 0; i < d; i++) { const a1 = i / d * 2 * Math.PI - Math.PI / 2, a2 = (i + 1) / d * 2 * Math.PI - Math.PI / 2; b += `<path d="M90 90L${90 + 80 * Math.cos(a1)} ${90 + 80 * Math.sin(a1)}A80 80 0 0 1 ${90 + 80 * Math.cos(a2)} ${90 + 80 * Math.sin(a2)}Z" fill="${i < n ? '#1b6fd1' : '#fff'}" stroke="#141a3a" stroke-width="2"/>`; }
    return svg(180, 180, d === 1 ? `<circle cx="90" cy="90" r="80" fill="${n ? '#1b6fd1' : '#fff'}" stroke="#141a3a" stroke-width="2"/>` : b);
  }
  const w = 300 / d; for (let i = 0; i < d; i++) b += `<rect x="${10 + i * w}" y="20" width="${w}" height="60" fill="${i < n ? '#f2b705' : '#fff'}" stroke="#141a3a" stroke-width="2"/>`;
  return svg(320, 100, b);
}
const fr = (n, d) => n + '/' + d;
function simp(n, d) { const g = gcd(Math.abs(n), Math.abs(d)); return [n / g, d / g]; }

function solidSvg(k) {
  const s = 'stroke="#141a3a" stroke-width="2.5" stroke-linejoin="round"';
  switch (k) {
    case 'cube': return svg(200, 170, `<path d="M40 60h90v90H40z" fill="#f2b705" ${s}/><path d="M40 60l35-35h90l-35 35z" fill="#ffe38a" ${s}/><path d="M130 60l35-35v90l-35 35z" fill="#d29b00" ${s}/>`);
    case 'pavé': return svg(240, 170, `<path d="M30 70h140v70H30z" fill="#1b6fd1" ${s}/><path d="M30 70l35-35h140l-35 35z" fill="#7fb0ec" ${s}/><path d="M170 70l35-35v70l-35 35z" fill="#124f99" ${s}/>`);
    case 'boule': return svg(200, 170, `<circle cx="100" cy="85" r="70" fill="#e0343f" ${s}/><ellipse cx="75" cy="60" rx="18" ry="11" fill="#fff" opacity=".5"/>`);
    case 'cylindre': return svg(200, 190, `<path d="M45 40v110a55 18 0 0 0 110 0V40" fill="#1f9d55" ${s}/><ellipse cx="100" cy="40" rx="55" ry="18" fill="#7ed3a3" ${s}/>`);
    case 'cône': return svg(200, 190, `<path d="M100 15L40 155a60 18 0 0 0 120 0z" fill="#7b2cbf" ${s}/><ellipse cx="100" cy="155" rx="60" ry="18" fill="#a66ad9" ${s}/>`);
    case 'pyramide': return svg(220, 180, `<path d="M110 15L30 140l70 25z" fill="#f2b705" ${s}/><path d="M110 15l-10 150 90-30z" fill="#d29b00" ${s}/>`);
    case 'prisme': return svg(240, 180, `<path d="M30 150l40-110 40 110z" fill="#e0343f" ${s}/><path d="M70 40h110l40 110H110z" fill="#ff8b8b" ${s}/><path d="M110 150h110" ${s}/>`);
  }
}

/* ---- conversions ---- */
const CONV = {
  len1: [['m', 100], ['cm', 1]],
  mass1: [['kg', 1000], ['g', 1]],
  cap1: [['l', 100], ['cl', 1]],
  len2: [['m', 1000], ['dm', 100], ['cm', 10], ['mm', 1]],
  len3: [['km', 1e6], ['hm', 1e5], ['dam', 1e4], ['m', 1000], ['dm', 100], ['cm', 10], ['mm', 1]],
  mass2: [['kg', 1000], ['hg', 100], ['dag', 10], ['g', 1]],
  mass3: [['t', 1e6], ['q', 1e5], ['kg', 1000], ['g', 1]],
  cap2: [['l', 1000], ['dl', 100], ['cl', 10], ['ml', 1]],
  cap3: [['hl', 1e5], ['l', 1000], ['dl', 100], ['cl', 10], ['ml', 1]],
  area: [['m²', 1e4], ['dm²', 100], ['cm²', 1]],
  agr: [['ha', 1e4], ['a', 100], ['ca', 1], ['m²', 1]],
  vol: [['m³', 1e6], ['dm³', 1000], ['l', 1000], ['cm³', 1], ['ml', 1]],
  data: [['To', 1e12], ['Go', 1e9], ['Mo', 1e6], ['Ko', 1e3]]
};
function conv(kind) {
  if (kind === 'mix') kind = pick(['len3', 'mass2', 'cap2']);
  if (kind === 'mix2') kind = pick(['len3', 'mass3', 'area']);
  const T = CONV[kind]; let i, j;
  do { i = R(0, T.length - 1); j = R(0, T.length - 1); } while (T[i][1] === T[j][1]);
  const [u1, f1] = T[i], [u2, f2] = T[j];
  let v;
  if (f1 > f2) v = R(2, 30);                       // grande → petite unité : entier
  else { const k = f2 / f1; v = k * R(1, 12); }     // petite → grande : multiple exact
  return free(`${fmt(v)} ${u1} = ? ${u2}`, fmtD(v * f1 / f2, 6), {unit: u2});
}

/* ---- générateurs ---- */
const GEN = {
  tri() {
    const kinds = ['carré', 'triangle', 'rond', 'rectangle'], cols = Object.keys(COL);
    const byColor = Math.random() < .5; const odd = R(0, 3);
    const k = pick(kinds), c = pick(cols); const ok = pick(byColor ? cols.filter(x => x !== c) : []) || null;
    const k2 = pick(kinds.filter(x => x !== k));
    let b = ''; for (let i = 0; i < 4; i++) { const kk = !byColor && i === odd ? k2 : k, cc = byColor && i === odd ? ok : c; b += shapeSvg(kk, 50 + i * 90, 55, 28, COL[cc]) + `<text x="${50 + i * 90}" y="120" text-anchor="middle" font-size="20" font-family="Lexend" fill="#141a3a">${i + 1}</text>`; }
    return mcq(byColor ? 'Quel objet n\'a pas la même couleur que les autres ?' : 'Quel objet n\'a pas la même forme que les autres ?', odd + 1, [1, 2, 3, 4].filter(x => x !== odd + 1), {svg: svg(370, 130, b)});
  },
  corresp() {
    const a = R(1, 8), b = Math.random() < .25 ? a : R(1, 8);
    let s = ''; for (let i = 0; i < a; i++) s += `<circle cx="${25 + i * 40}" cy="30" r="14" fill="#e0343f"/>`; for (let i = 0; i < b; i++) s += `<circle cx="${25 + i * 40}" cy="90" r="14" fill="#1b6fd1"/>`;
    return mcq('Où y a-t-il le plus de jetons ?', a > b ? 'Les rouges' : a < b ? 'Les bleus' : 'Autant', ['Les rouges', 'Les bleus', 'Autant'], {svg: svg(340, 120, s)});
  },
  compte(N) {
    const n = R(N >= 10 ? 0 : 1, N);
    if (Math.random() < .35 && n > 0) return mcq(`Comment s'écrit « ${U20[n]} » en chiffres ?`, n, shuf([n - 1, n + 1, n + 2, Math.max(0, n - 2)]));
    return free('Combien y a-t-il d\'étoiles ?', n, {svg: n ? dots(n) : svg(270, 80, '<rect x="10" y="10" width="250" height="60" rx="10" fill="none" stroke="#c9d3f5" stroke-dasharray="6"/>')});
  },
  cmp(N) {
    let a = R(0, N), b;
    if (Math.random() < .2) b = a; else if (N > 100) { const d = Math.pow(10, R(0, String(N).length - 2)); b = Math.max(0, a + pick([-1, 1]) * R(1, 9) * d); } else do b = R(0, N); while (b === a);
    if (N <= 10) { a = Math.max(a, N === 10 ? 0 : 1); b = Math.max(b, N === 10 ? 0 : 1); }
    return {...mcq(`Compare : ${fmt(a)} … ${fmt(b)}`, a < b ? '<' : a > b ? '>' : '=', ['<', '>', '=']),mm:{kind:'cmp',a,b}};
  },
  pos() {
    const w = pick(['sur', 'sous', 'à gauche de', 'à droite de']);
    const p = {sur: [150, 52], sous: [150, 140], 'à gauche de': [45, 140], 'à droite de': [255, 140]}[w];
    const b = `<rect x="85" y="75" width="130" height="14" fill="#a0632b"/><rect x="95" y="89" width="10" height="70" fill="#a0632b"/><rect x="195" y="89" width="10" height="70" fill="#a0632b"/><line x1="10" y1="160" x2="290" y2="160" stroke="#5a628a" stroke-width="2"/><circle cx="${p[0]}" cy="${p[1]}" r="20" fill="#e0343f" stroke="#141a3a" stroke-width="2"/><path d="M${p[0] - 20} ${p[1]}h40M${p[0]} ${p[1] - 20}v40" stroke="#fff" stroke-width="3"/>`;
    return mcq('Où est le ballon ? Le ballon est … la table.', w, ['sur', 'sous', 'à gauche de', 'à droite de'], {svg: svg(300, 170, b)});
  },
  add(arg) {
    const N = parseInt(arg), mode = arg.replace(/\d/g, ''); let a, b, t = 0;
    do { if (N <= 10) { a = R(0, N); b = R(0, N - a); } else { a = R(Math.floor(N / 10), N); b = R(1, N - a > 0 ? N - a : 1); if (N >= 1000) { a = R(N / 10, N * .6 | 0); b = R(N / 10, N * .35 | 0); } }
      const carry = (a % 10) + (b % 10) >= 10; t++; if (mode === 'n' && carry) continue; if (mode === 'r' && !carry) continue; break; } while (t < 50);
    if (N <= 10 && Math.random() < .4) return free(`${a + b} = ${a} + ?`, b,{mm:{kind:'hole',a,total:a+b}});
    return {...free(`${fmt(a)} + ${fmt(b)} = ?`, fmt(a + b)),mm:{kind:'add',a,b}};
  },
  sub(arg) {
    const N = parseInt(arg), mode = arg.replace(/\d/g, ''); let a, b, t = 0;
    do { a = R(N <= 10 ? 1 : Math.floor(N / 10), N); b = R(N <= 10 ? 0 : 1, a); const borrow = (a % 10) < (b % 10); t++; if (mode === 'n' && borrow) continue; if (!mode && N > 100 && !borrow && t < 20) continue; break; } while (t < 60);
    if (N <= 10) return pick([free(`${a} − ${b} = ?`, a - b,{mm:{kind:'sub',a,b}}), free(`J'ai ${a} billes, j'en donne ${b}. Combien m'en reste-t-il ?`, a - b,{mm:{kind:'sub',a,b}})]);
    return {...free(`${fmt(a)} − ${fmt(b)} = ?`, fmt(a - b)),mm:{kind:'sub',a,b}};
  },
  long() {
    const names = shuf(['rouge', 'bleu', 'vert']); const L = shuf([160, 210, 260]);
    let b = ''; names.forEach((n, i) => { b += `<rect x="20" y="${20 + i * 45}" width="${L[i]}" height="24" rx="4" fill="${COL[n]}"/><path d="M${20 + L[i]} ${20 + i * 45}l22 12-22 12z" fill="#f4d3a1"/><line x1="20" y1="10" x2="20" y2="150" stroke="#141a3a" stroke-dasharray="4"/>`; });
    const most = Math.random() < .5; const idx = L.indexOf(most ? 260 : 160);
    return mcq(`Quel crayon est le plus ${most ? 'long' : 'court'} ?`, 'le ' + names[idx], names.map(n => 'le ' + n), {svg: svg(320, 160, b)});
  },
  num(arg) {
    const N = Number(arg); const n = N <= 20 ? R(11, 20) : N <= 99 ? R(N === 50 ? 21 : 21, N) : R(Math.ceil(N / 10), N);
    const r = Math.random();
    if (N >= 1e6 && r < .5) {
      const places = [['unités', 1], ['dizaines', 10], ['centaines', 100], ['unités de mille', 1e3], ['dizaines de mille', 1e4], ['centaines de mille', 1e5], ['unités de millions', 1e6], ['dizaines de millions', 1e7], ['centaines de millions', 1e8], ['unités de milliards', 1e9]].filter(p => p[1] <= n);
      const [name, v] = pick(places); return free(`Dans ${fmt(n)}, quel est le chiffre des ${name} ?`, Math.floor(n / v) % 10);
    }
    if (r < .45) { const bad = new Set(); while (bad.size < 3) { const d = pick([1, 10, 100, 1000, 1e4, 1e5, 1e6].filter(x => x < n)) || 1; const m = n + pick([-1, 1]) * d * R(1, 3); if (m > 0 && m !== n) bad.add(words(m)); } return mcq(`Comment s'écrit ${fmt(n)} en lettres ?`, words(n), [...bad]); }
    if (r < .8 || N > 1e4) return free(`Écris en chiffres : « ${words(n)} »`, fmt(n));
    const c = Math.floor(n / 100), d = Math.floor(n / 10) % 10, u = n % 10;
    return free(`${c ? c + ' centaine' + (c > 1 ? 's' : '') + ', ' : ''}${d} dizaine${d > 1 ? 's' : ''} et ${u} unité${u > 1 ? 's' : ''} = ?`, fmt(n));
  },
  decomp() {
    const r = Math.random();
    if (r < .4) { const a = R(1, 9) * 10; return free(`100 = ${a} + ?`, 100 - a); }
    if (r < .7) { const d = R(2, 10); return free(`${d} dizaines = ? unités`, d * 10); }
    const n = R(20, 99); return free(`Combien manque-t-il à ${n} pour faire 100 ?`, 100 - n);
  },
  regle(L) {
    const start = L >= 2 && Math.random() < .5 ? R(1, 3) : 0, len = R(2, 9);
    let b = `<rect x="10" y="60" width="380" height="50" fill="#fff6c7" stroke="#141a3a" stroke-width="1.5"/>`;
    for (let i = 0; i <= 12; i++) { const x = 20 + i * 30; b += `<line x1="${x}" y1="60" x2="${x}" y2="80" stroke="#141a3a" stroke-width="2"/><text x="${x}" y="100" text-anchor="middle" font-size="14" font-family="Lexend" fill="#141a3a">${i}</text>`; if (i < 12) b += `<line x1="${x + 15}" y1="60" x2="${x + 15}" y2="70" stroke="#141a3a"/>`; }
    b += `<line x1="${20 + start * 30}" y1="40" x2="${20 + (start + len) * 30}" y2="40" stroke="#e0343f" stroke-width="6" stroke-linecap="round"/>`;
    if (L >= 2 && Math.random() < .3) return conv('len1');
    return free('Combien mesure le trait rouge (en cm) ?', len, {svg: svg(400, 120, b), unit: 'cm'});
  },
  balance() {
    const objs = shuf([['la pastèque', '#1f9d55', 34], ['la pomme', '#e0343f', 18], ['le livre', '#1b6fd1', 26], ['la plume', '#f2b705', 12]]).slice(0, 2);
    const eq = Math.random() < .2; const heavyLeft = objs[0][2] > objs[1][2];
    const tilt = eq ? 0 : heavyLeft ? -12 : 12;
    const b = `<path d="M150 170l-30 0 30-120 30 120z" fill="#5a628a"/><g transform="rotate(${-tilt} 150 50)"><line x1="40" y1="50" x2="260" y2="50" stroke="#141a3a" stroke-width="6"/><path d="M40 50l-30 50h60z" fill="#c9d3f5" stroke="#141a3a"/><path d="M260 50l-30 50h60z" fill="#c9d3f5" stroke="#141a3a"/><circle cx="40" cy="${100 - objs[0][2]}" r="${objs[0][2]}" fill="${objs[0][1]}"/><circle cx="260" cy="${100 - objs[1][2]}" r="${objs[1][2]}" fill="${objs[1][1]}"/></g>`;
    const good = eq ? 'Ils sont aussi lourds' : (heavyLeft ? objs[0][0] : objs[1][0]);
    return mcq(`Qui est le plus lourd : ${objs[0][0]} (à gauche) ou ${objs[1][0]} (à droite) ?`, good, [objs[0][0], objs[1][0], 'Ils sont aussi lourds'], {svg: svg(300, 180, b)});
  },
  cal(L) {
    const J = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], M = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    const i = R(0, 6), m = R(0, 11), k = R(2, 5);
    const bank = [
      () => mcq(`Quel jour vient après ${J[i]} ?`, J[(i + 1) % 7], [J[(i + 2) % 7], J[(i + 6) % 7], J[(i + 3) % 7]]),
      () => mcq(`Quel jour vient avant ${J[i]} ?`, J[(i + 6) % 7], [J[(i + 1) % 7], J[(i + 5) % 7], J[(i + 2) % 7]]),
      () => free('Combien de jours y a-t-il dans une semaine ?', 7),
      () => mcq(`Quel mois vient après ${M[m]} ?`, M[(m + 1) % 12], [M[(m + 11) % 12], M[(m + 2) % 12], M[(m + 5) % 12]]),
      () => free('Combien de mois y a-t-il dans une année ?', 12)];
    if (L >= 2) bank.push(() => free('Combien d\'heures y a-t-il dans un jour ?', 24), () => free(`Combien de jours y a-t-il dans ${k} semaines ?`, 7 * k), () => mcq(`Combien de jours a le mois de ${M[m]} (année normale) ?`, [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m], [30, 31, 28, 29]));
    if (L >= 3) bank.push(() => free('Combien de jours y a-t-il dans une année normale ?', 365), () => free(`Aujourd'hui, c'est le ${R(1, 10)} ${M[m]}. Quel jour du mois serons-nous dans 2 semaines ? (écris le nombre)`, null), () => mcq(`Si aujourd'hui est ${J[i]}, quel jour serons-nous dans ${k + 7} jours ?`, J[(i + k + 7) % 7], [J[(i + k) % 7 === (i + k + 7) % 7 ? (i + k + 1) % 7 : (i + k) % 7], J[(i + k + 2) % 7], J[(i + 1) % 7]]));
    let q = pick(bank)(); if (q.a === 'null') { const d = R(1, 10); q = free(`Aujourd'hui, c'est le ${d} ${M[m]}. Quelle date serons-nous dans 2 semaines ? (écris le nombre du jour)`, d + 14); } return q;
  },
  tableau(L) {
    const fruits = ['Pommes', 'Oranges', 'Bananes'], days = ['Lundi', 'Mardi', 'Mercredi'];
    const big = L >= 3 ? 100 : 10; const v = fruits.map(() => days.map(() => R(1, big)));
    const html = tableHtml(['', ...days], fruits.map((f, i) => [f, ...v[i]]));
    const i = R(0, 2), j = R(0, 2);
    const bank = [() => free(`Combien de ${fruits[i].toLowerCase()} ont été vendues le ${days[j].toLowerCase()} ?`, v[i][j], {html})];
    if (L >= 2) bank.push(() => free(`Combien de ${fruits[i].toLowerCase()} ont été vendues en tout ?`, v[i].reduce((a, b) => a + b), {html}), () => { const best = days[v[i].indexOf(Math.max(...v[i]))]; return mcq(`Quel jour a-t-on vendu le plus de ${fruits[i].toLowerCase()} ?`, best, days, {html}); });
    if (L >= 3) bank.push(() => free(`Le ${days[j].toLowerCase()}, combien de fruits ont été vendus au total ?`, v[0][j] + v[1][j] + v[2][j], {html}), () => { const a = v[0][j], b = v[1][j]; return free(`Le ${days[j].toLowerCase()}, quel est l'écart entre les pommes et les oranges ?`, Math.abs(a - b), {html}); });
    if (L >= 6) bank.push(() => { const t = v[i].reduce((a, b) => a + b); return free(`Quelle est la moyenne des ventes de ${fruits[i].toLowerCase()} par jour ? (arrondie au dixième)`, fmtD(Math.round(t / 3 * 10) / 10, 1), {html}); });
    return pick(bank)();
  },
  quad(L) {
    const n = 5, c = R(0, 4), r = R(0, 4);
    if (L === 1 || Math.random() < .5) return free('Dans quelle case est l\'étoile ? (exemple : B3)', cell(c, r), {svg: grid(n, [[c, r]])});
    let x = c, y = r, path = []; for (let k = 0; k < 3; k++) { const mv = shuf([['→', 1, 0], ['←', -1, 0], ['↓', 0, 1], ['↑', 0, -1]]).find(m => x + m[1] >= 0 && x + m[1] < n && y + m[2] >= 0 && y + m[2] < n); x += mv[1]; y += mv[2]; path.push(mv[0]); }
    return free(`L'étoile part de sa case et suit le chemin ${path.join(' ')}. Dans quelle case arrive-t-elle ?`, cell(x, y), {svg: grid(n, [[c, r]])});
  },
  heure(L) {
    let h = R(1, 12), m = 0;
    if (L === 2) m = pick([0, 15, 30, 45]); if (L === 3) m = R(0, 11) * 5; if (L >= 4) m = R(0, 59);
    if (L >= 3 && Math.random() < .35) { const h0 = R(7, 17), m0 = R(0, 11) * 5, d = pick([15, 20, 25, 35, 40, 45, 50, 75]); const t = h0 * 60 + m0 + d; const g = hm(Math.floor(t / 60), t % 60); return mcq(`Il est ${hm(h0, m0)}. Quelle heure sera-t-il dans ${d >= 60 ? '1 h ' + (d - 60) + ' min' : d + ' min'} ?`, g, [hm(Math.floor((t + 10) / 60), (t + 10) % 60), hm(Math.floor((t - 10) / 60), (t - 10) % 60), hm(Math.floor(t / 60) + 1, t % 60)]); }
    const g = hm(h, m); const bads = [hm(h % 12 + 1, m), hm(h, (m + 30) % 60), hm((h + 10) % 12 + 1, m), hm(m === 0 ? 12 - h || 12 : h, m === 0 ? 0 : 60 - m)];
    return mcq('Quelle heure indique l\'horloge ?', g, bads, {svg: clock(h, m)});
  },
  formes(L) {
    const ks = L === 1 ? ['triangle', 'carré', 'rectangle', 'cercle'] : L === 2 ? ['triangle', 'carré', 'rectangle', 'cercle', 'losange'] : ['carré', 'rectangle', 'losange', 'parallélogramme', 'trapèze'];
    const props = {carré: [4, 4], rectangle: [4, 4], losange: [4, 0], 'parallélogramme': [4, 0], 'trapèze': [4, 0], triangle: [3, 0]};
    const k = pick(ks);
    if (L >= 2 && Math.random() < .35 && props[k]) { return mcq(`Combien d'angles droits a ${k === 'losange' || k === 'trapèze' || k === 'triangle' ? 'ce ' : 'ce '}${k} ?`, props[k][1], [0, 1, 2, 4], {svg: svg(240, 160, shapeSvg(k, 120, 80, 48, '#ffe38a'))}); }
    return mcq('Comment s\'appelle cette figure ?', k, ks.filter(x => x !== k), {svg: svg(240, 160, shapeSvg(k, 120, 80, 48, pick(Object.values(COL))))});
  },
  mulrep() { const a = R(2, 9), n = R(2, 5); return Math.random() < .5 ? free(`${Array(n).fill(a).join(' + ')} = ? × ${a}`, n) : free(`${Array(n).fill(a).join(' + ')} = ?`, a * n); },
  mul(arg) { const t = pick(arg.split(',').map(Number)), b = R(1, 10); return Math.random() < .25 ? free(`${t} × ? = ${t * b}`, b) : free(`${b} × ${t} = ?`, t * b); },
  conv(kind) { return conv(kind); },
  prob(L) {
    const n = pick(NAMES), m = pick(NAMES.filter(x => x !== n)); const big = L >= 3 ? 1000 : 100;
    const T = [
      () => { const a = R(10, big / 2), b = R(5, big / 2); return free(`${n} a ${a} billes. ${m} lui en donne ${b}. Combien de billes a ${n} maintenant ?`, a + b); },
      () => { const a = R(20, big), b = R(5, a - 5); return free(`Une boîte contient ${a} craies. On en utilise ${b}. Combien en reste-t-il ?`, a - b); },
      () => { const a = R(2, 9), b = R(3, 10); return free(`${n} achète ${a} cahiers à ${b} DH chacun. Combien paie-t-il ?`, a * b, {unit: 'DH'}); },
      () => { const b = R(2, 6), q = R(3, 10); return free(`On partage ${b * q} bonbons entre ${b} enfants. Combien chaque enfant reçoit-il ?`, q); }];
    return pick(T)();
  },
  frise() {
    const pat = shuf(['triangle', 'carré', 'rond']).slice(0, R(2, 3)); const col = {triangle: '#e0343f', carré: '#1b6fd1', rond: '#1f9d55'};
    const n = 7; let b = ''; for (let i = 0; i < n; i++) b += shapeSvg(pat[i % pat.length], 30 + i * 52, 40, 18, col[pat[i % pat.length]]);
    b += `<text x="${30 + n * 52}" y="52" text-anchor="middle" font-size="34" font-family="Caveat" fill="#141a3a">?</text>`;
    return mcq('Quelle forme vient ensuite dans la frise ?', pat[n % pat.length], ['triangle', 'carré', 'rond'], {svg: svg(30 + n * 52 + 30, 80, b)});
  },
  solides(L) {
    const ks = L === 1 ? ['cube', 'pavé', 'boule', 'cylindre', 'cône'] : L === 2 ? ['cube', 'pavé', 'cylindre', 'pyramide'] : L === 3 ? ['cube', 'pavé', 'pyramide', 'prisme'] : ['cube', 'pavé', 'prisme', 'cylindre'];
    if (L >= 2 && Math.random() < .35) { const q = pick([['Combien de faces a un cube ?', 6], ['Combien d\'arêtes a un pavé droit ?', 12], ['Combien de sommets a un cube ?', 8], ['Combien de bases a un cylindre ?', 2], ['Combien de faces a une pyramide à base carrée ?', 5], ['Combien de faces a un prisme à base triangulaire ?', 5]]); return free(q[0], q[1]); }
    const k = pick(ks); const nm = {pavé: 'pavé droit', prisme: 'prisme droit'}; const lab = x => nm[x] || x;
    return mcq('Comment s\'appelle ce solide ?', lab(k), ks.filter(x => x !== k).map(lab), {svg: solidSvg(k)});
  },
  ligne() {
    const k = pick(['droite', 'segment', 'triangle']); let b;
    if (k === 'droite') b = `<line x1="0" y1="110" x2="300" y2="30" stroke="#141a3a" stroke-width="4"/><text x="250" y="70" font-size="20" font-family="Lexend" fill="#141a3a">(d)</text>`;
    else if (k === 'segment') b = `<line x1="50" y1="100" x2="250" y2="40" stroke="#141a3a" stroke-width="4"/><path d="M44 92l12 16M244 32l12 16" stroke="#e0343f" stroke-width="4"/><text x="30" y="130" font-size="20" font-family="Lexend" fill="#141a3a">A</text><text x="255" y="30" font-size="20" font-family="Lexend" fill="#141a3a">B</text>`;
    else b = `<path d="M60 120L150 20L250 120Z" fill="none" stroke="#141a3a" stroke-width="4"/>`;
    return mcq('Qu\'est-ce que c\'est ?', k === 'triangle' ? 'un triangle' : k === 'droite' ? 'une droite' : 'un segment', ['une droite', 'un segment', 'un triangle'], {svg: svg(300, 140, b)});
  },
  ops(L) { const big = L >= 4 ? 999999 : 999; const k = pick(L >= 4 ? ['add', 'sub'] : ['add', 'sub', 'mul']); if (k === 'mul') return GEN.mulpose(2); const a = R(big / 10 | 0, big * .6 | 0), b = R(big / 20 | 0, big * .35 | 0); if (k === 'add') return free(`${fmt(a)} + ${fmt(b)} = ?`, fmt(a + b)); const [x, y] = a >= b ? [a, b] : [b, a]; return free(`${fmt(x)} − ${fmt(y)} = ?`, fmt(x - y)); },
  monnaie() {
    const items = []; const kinds = [[1, 'c'], [2, 'c'], [5, 'c'], [10, 'c'], [20, 'b'], [50, 'b']]; const k = R(2, 5); for (let i = 0; i < k; i++) items.push(pick(kinds));
    items.sort((a, b) => b[0] - a[0]); let x = 10, b = '';
    for (const [v, t] of items) { if (t === 'b') { b += `<rect x="${x}" y="20" width="110" height="60" rx="6" fill="${v === 20 ? '#a66ad9' : '#1f9d55'}" stroke="#141a3a"/><text x="${x + 55}" y="58" text-anchor="middle" font-size="22" font-family="Lexend" font-weight="700" fill="#fff">${v} DH</text>`; x += 120; } else { b += `<circle cx="${x + 32}" cy="50" r="${22 + v}" fill="${v === 10 ? '#f2b705' : '#c9ced6'}" stroke="#141a3a"/><text x="${x + 32}" y="56" text-anchor="middle" font-size="16" font-family="Lexend" font-weight="700" fill="#141a3a">${v} DH</text>`; x += 74 + v; } }
    return free('Combien d\'argent y a-t-il en tout ?', items.reduce((s, i) => s + i[0], 0), {svg: svg(x + 10, 100, b), unit: 'DH'});
  },
  angle(L) {
    if (L === 1) { const d = pick([90, 90, 50, 130, 70]); return mcq('Cet angle est-il un angle droit ?', d === 90 ? 'Oui' : 'Non', ['Oui', 'Non'], {svg: angleSvg(d)}); }
    if (L === 2) { const d = pick([90, 35, 60, 120, 150]); return mcq('Cet angle est :', d === 90 ? 'droit' : d < 90 ? 'aigu' : 'obtus', ['droit', 'aigu', 'obtus'], {svg: angleSvg(d)}); }
    if (L === 3) { const d = pick([30, 45, 60, 90, 120, 135, 150]); return Math.random() < .5 ? mcq('Quelle est la mesure de cet angle ?', d + '°', [30, 45, 60, 90, 120, 135, 150].filter(x => x !== d).sort(() => Math.random() - .5).map(x => x + '°'), {svg: angleSvg(d)}) : mcq(`Un angle de ${d}° est :`, d === 90 ? 'droit' : d < 90 ? 'aigu' : 'obtus', ['droit', 'aigu', 'obtus']); }
    const a = R(20, 70), b = R(20, 80);
    return pick([() => free(`Deux angles sont complémentaires. L'un mesure ${a}°. Combien mesure l'autre (en °) ?`, 90 - a, {unit: '°'}), () => free(`Deux angles sont supplémentaires. L'un mesure ${a + 40}°. Combien mesure l'autre (en °) ?`, 140 - a, {unit: '°'}), () => free(`Un triangle a deux angles de ${a}° et ${b}°. Combien mesure le troisième (en °) ?`, 180 - a - b, {unit: '°'}), () => free(`Un quadrilatère a trois angles de 90°, 90° et ${a + 60}°. Combien mesure le quatrième (en °) ?`, 120 - a, {unit: '°'})])();
  },
  droites() {
    const k = pick(['parallèles', 'perpendiculaires', 'sécantes']); let b;
    if (k === 'parallèles') b = `<line x1="20" y1="40" x2="280" y2="80" stroke="#1b6fd1" stroke-width="4"/><line x1="20" y1="100" x2="280" y2="140" stroke="#e0343f" stroke-width="4"/>`;
    else if (k === 'perpendiculaires') b = `<line x1="40" y1="90" x2="260" y2="90" stroke="#1b6fd1" stroke-width="4"/><line x1="150" y1="10" x2="150" y2="170" stroke="#e0343f" stroke-width="4"/><path d="M150 72h18v18" fill="none" stroke="#141a3a" stroke-width="2"/>`;
    else b = `<line x1="30" y1="150" x2="270" y2="40" stroke="#1b6fd1" stroke-width="4"/><line x1="30" y1="40" x2="270" y2="120" stroke="#e0343f" stroke-width="4"/>`;
    return mcq('Ces deux droites sont :', k, ['parallèles', 'perpendiculaires', 'sécantes (non perpendiculaires)'].map(x => x.startsWith(k) ? k : x), {svg: svg(300, 180, b)});
  },
  graph(L) {
    const labels = shuf(['Lait', 'Jus', 'Eau', 'Thé']).slice(0, 4); const step = L >= 5 ? 10 : L >= 4 ? 5 : 1; const vals = labels.map(() => R(1, 9) * step);
    const s = barChart(labels, vals, L >= 4 ? 'litres vendus' : 'bouteilles'); const i = R(0, 3), j = (i + R(1, 3)) % 4;
    const bank = [() => mcq('Quelle boisson est la plus vendue ?', labels[vals.indexOf(Math.max(...vals))], labels, {svg: s}), () => free(`Combien de ${labels[i].toLowerCase()} a-t-on vendu ?`, vals[i], {svg: s})];
    if (L >= 4) bank.push(() => free(`Quelle est la différence entre ${labels[i]} et ${labels[j]} ?`, Math.abs(vals[i] - vals[j]), {svg: s}));
    if (L >= 5) bank.push(() => free('Combien a-t-on vendu en tout ?', vals.reduce((a, b) => a + b), {svg: s}));
    if (Math.max(...vals) === Math.min(...vals) || vals.filter(v => v === Math.max(...vals)).length > 1) return bank[1]();
    return pick(bank)();
  },
  mulpose(L) { let a, b; if (L === 2) { do { a = R(11, 433); b = R(2, 3); } while (String(a).split('').some(d => d * b >= 10)); } else if (L === 3) { a = R(102, 999); b = R(2, 9); } else if (L === 4) { a = R(12, 99); b = R(11, 39); } else { a = R(102, 999); b = R(12, 89); } return free(`${fmt(a)} × ${b} = ?`, fmt(a * b)); },
  partage() { const b = R(2, 6), q = R(2, 9); const n = pick(NAMES); return Math.random() < .5 ? free(`${n} partage ${b * q} billes entre ${b} amis. Combien chacun en reçoit-il ?`, q) : free(`Avec ${b * q} œufs, combien de boîtes de ${b} peut-on remplir ?`, q); },
  perim(L) {
    const k = L >= 2 ? pick(['carré', 'rectangle', 'triangle']) : pick(['carré', 'rectangle']); let a = R(2, 15), b = R(2, 15), c = R(3, 12);
    if (k === 'triangle') { c = Math.min(c, a + b - 1); const s = svg(260, 170, `<path d="M30 150L230 150L120 20Z" fill="#ffe38a" stroke="#141a3a" stroke-width="3"/><text x="130" y="168" text-anchor="middle" font-size="16" font-family="Lexend" fill="#141a3a">${a} cm</text><text x="190" y="80" font-size="16" font-family="Lexend" fill="#141a3a">${b} cm</text><text x="40" y="80" font-size="16" font-family="Lexend" fill="#141a3a">${c} cm</text>`); return free('Quel est le périmètre de ce triangle (en cm) ?', a + b + c, {svg: s, unit: 'cm'}); }
    if (k === 'carré') b = a; if (k === 'rectangle' && a === b) a++;
    const s = svg(280, 160, `<rect x="40" y="20" width="${k === 'carré' ? 120 : 200}" height="120" fill="#cfe3ff" stroke="#141a3a" stroke-width="3"/><text x="${k === 'carré' ? 100 : 140}" y="155" text-anchor="middle" font-size="16" font-family="Lexend" fill="#141a3a">${Math.max(a, b)} cm</text><text x="${k === 'carré' ? 170 : 250}" y="85" font-size="16" font-family="Lexend" fill="#141a3a">${Math.min(a, b)} cm</text>`);
    return Math.random() < .2 ? free(`Un carré a un périmètre de ${4 * a} cm. Combien mesure son côté (en cm) ?`, a, {unit: 'cm'}) : free(`Quel est le périmètre de ce ${k} (en cm) ?`, 2 * (a + b), {svg: s, unit: 'cm'});
  },
  div(L) {
    if (L === 3) { const b = R(2, 9), q = R(2, L === 3 ? 12 : 30); return free(`${b * q} ÷ ${b} = ?`, q); }
    if (L === 4) { const b = R(3, 15), q = R(5, 30), r = R(0, b - 1), a = b * q + r; return Math.random() < .5 ? free(`Dans la division de ${a} par ${b}, quel est le quotient ?`, q) : free(`Dans la division de ${a} par ${b}, quel est le reste ?`, r); }
    const b = R(2, 9), q = R(25, 240); return free(`${fmt(b * q)} ÷ ${b} = ?`, fmt(q));
  },
  frac(L) {
    if (L >= 2 && Math.random() < .35) { const d = pick([2, 3, 4, 5, 10]), k = R(2, 9); return free(`Combien font ${fr(1, d)} de ${d * k} ?`, k); }
    const d = R(2, L >= 2 ? 10 : 8), n = R(1, d - 1); const bads = [fr(d - n, d), fr(n, d + 1), fr(d, n), fr(n + 1, d)].filter(x => x !== fr(n, d));
    return mcq('Quelle fraction de la figure est colorée ?', fr(n, d), bads, {svg: fracSvg(n, d)});
  },
  fraccmp(L) {
    const d = R(3, 12); let a = R(1, d + (L >= 2 ? 3 : -1)), b;
    if (L >= 2 && Math.random() < .4) { return mcq(`Compare : ${fr(a, d)} … 1`, a < d ? '<' : a > d ? '>' : '=', ['<', '>', '=']); }
    b = R(1, d + (L >= 2 ? 3 : -1)); if (Math.random() < .5) { const n = R(1, 5), d2 = d + R(1, 4); return mcq(`Compare : ${fr(n, d)} … ${fr(n, d2)}`, '>', ['<', '>', '=']); }
    return mcq(`Compare : ${fr(a, d)} … ${fr(b, d)}`, a < b ? '<' : a > b ? '>' : '=', ['<', '>', '=']);
  },
  fracadd(L) { const d = R(3, 12), a = R(1, d - 1), b = R(1, d - 1); if (L >= 2 && Math.random() < .5) return GEN.fracsub(); return free(`${fr(a, d)} + ${fr(b, d)} = ?`, fr(a + b, d)); },
  fracsub() { const d = R(3, 12), a = R(2, d), b = R(1, a - 1); return free(`${fr(a, d)} − ${fr(b, d)} = ?`, fr(a - b, d)); },
  triangles() {
    const k = pick(['équilatéral', 'isocèle', 'rectangle']);
    if (Math.random() < .35) { const a = R(30, 80), b = R(20, 70); return free(`Dans un triangle, deux angles mesurent ${a}° et ${b}°. Combien mesure le troisième (en °) ?`, 180 - a - b, {unit: '°'}); }
    let b; if (k === 'équilatéral') b = `<path d="M40 150L200 150L120 12Z" fill="#cfe3ff" stroke="#141a3a" stroke-width="3"/><path d="M115 155l10-10M75 80l12 6M155 86l12-6" stroke="#e0343f" stroke-width="3"/>`;
    else if (k === 'isocèle') b = `<path d="M70 150L170 150L120 10Z" fill="#ffe38a" stroke="#141a3a" stroke-width="3"/><path d="M88 80l12 4M140 84l12-4" stroke="#e0343f" stroke-width="3"/>`;
    else b = `<path d="M50 150L210 150L50 30Z" fill="#c8f0d8" stroke="#141a3a" stroke-width="3"/><path d="M50 130h20v20" fill="none" stroke="#e0343f" stroke-width="3"/>`;
    return mcq('Ce triangle est :', k, ['équilatéral', 'isocèle', 'rectangle'], {svg: svg(240, 165, b)});
  },
  sym() {
    if (Math.random() < .5) { const f = pick([['un carré', '4'], ['un rectangle', '2'], ['un triangle équilatéral', '3'], ['un losange', '2'], ['un triangle isocèle', '1'], ['un cercle', 'une infinité']]); return mcq(`Combien d'axes de symétrie a ${f[0]} ?`, f[1], ['1', '2', '3', '4', 'une infinité']); }
    const c = R(0, 2), r = R(0, 4); const ax = `<line x1="${30 + 3 * 40}" y1="20" x2="${30 + 3 * 40}" y2="240" stroke="#e0343f" stroke-width="4" stroke-dasharray="8 5"/>`;
    return free('La ligne rouge est l\'axe de symétrie. Dans quelle case est le symétrique de l\'étoile ? (ex. E2)', cell(5 - c, r), {svg: grid(6, [[c, r]], ax)});
  },
  prop(L) {
    const k = R(2, 9), xs = shuf([1, 2, 3, 4, 5, 6, 8, 10]).slice(0, 4).sort((a, b) => a - b); const miss = R(1, 3);
    if (L >= 2 && Math.random() < .4) { const n = R(2, 6), p = R(2, 15), m = R(2, 9); return free(`${n} stylos coûtent ${n * p} DH. Combien coûtent ${m} stylos ?`, m * p, {unit: 'DH'}); }
    const html = tableHtml(['Cahiers', ...xs.map(String)], [['Prix (DH)', ...xs.map((x, i) => i === miss ? '?' : String(x * k))]]);
    return free('Ce tableau est proportionnel. Quel nombre remplace « ? » ?', xs[miss] * k, {html});
  },
  cercle(L) {
    if (L === 1) { const r = R(2, 15); return Math.random() < .5 ? free(`Un cercle a un rayon de ${r} cm. Quel est son diamètre (en cm) ?`, 2 * r, {unit: 'cm'}) : free(`Un cercle a un diamètre de ${2 * r} cm. Quel est son rayon (en cm) ?`, r, {unit: 'cm'}); }
    const r = R(1, 10);
    if (L === 2 || Math.random() < .5) return free(`Calcule le périmètre d'un cercle de diamètre ${2 * r} cm (π = 3,14).`, fmtD(2 * r * 3.14, 2), {unit: 'cm'});
    return free(`Calcule l'aire d'un disque de rayon ${r} cm (π = 3,14).`, fmtD(r * r * 3.14, 2), {unit: 'cm²'});
  },
  transl() {
    if (Math.random() < .35) { const t = pick(['translation', 'rotation']); const f = `<path d="M0 0h40v20h-20v40h-20z" fill="#1b6fd1" stroke="#141a3a" stroke-width="2"/>`; const b = `<g transform="translate(30 40)">${f}</g><g transform="${t === 'translation' ? 'translate(170 60)' : 'translate(210 80) rotate(90)'}">${f.replace('#1b6fd1', '#e0343f')}</g>`; return mcq('La figure bleue devient la figure rouge par :', 'une ' + t, ['une translation', 'une rotation'], {svg: svg(300, 150, b)}); }
    const c = R(0, 2), r = R(2, 5), dx = R(1, 3), dy = R(1, 2);
    return free(`On fait glisser l'étoile de ${dx} case${dx > 1 ? 's' : ''} vers la droite et de ${dy} case${dy > 1 ? 's' : ''} vers le haut. Dans quelle case arrive-t-elle ?`, cell(c + dx, r - dy), {svg: grid(6, [[c, r]])});
  },
  multdiv() {
    const a = R(2, 9), k = R(2, 12);
    return pick([() => mcq(`${a * k} est-il un multiple de ${a} ?`, 'Oui', ['Oui', 'Non'], {mm:{kind:'multiple',n:a*k,a}}), () => { const n = a * k + R(1, a - 1); return mcq(`${n} est-il un multiple de ${a} ?`, 'Non', ['Oui', 'Non'], {mm:{kind:'multiple',n,a}}); }, () => free(`Quel est le ${k}e multiple de ${a} (en commençant par ${a} × 1) ?`, a * k,{mm:{kind:'rank',a,k}}), () => { const p = pick([[12, 18, 6], [20, 8, 4], [24, 36, 12], [15, 25, 5], [14, 21, 7], [16, 40, 8]]); return free(`Quel est le plus grand diviseur commun de ${p[0]} et ${p[1]} ?`, p[2],{mm:{kind:'gcd',a:p[0],b:p[1]}}); }, () => { const n = pick([12, 18, 20, 16, 15]); const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return free(`Combien ${n} a-t-il de diviseurs ?`, d.length,{mm:{kind:'div',n}}); }])();
  },
  dec() {
    const n = R(1, 99) + R(1, 99) / 100;
    return pick([() => { const s = fmtD(n, 2); const dg = s.split(',')[1] || '0'; return free(`Dans ${s}, quel est le chiffre des dixièmes ?`, dg[0]); }, () => { const u = R(1, 9), c = R(1, 9); return free(`Écris le nombre : ${u} unités et ${c} centièmes`, fmtD(u + c / 100, 2)); }, () => { const k = R(1, 99); return free(`Écris ${k}/100 sous forme de nombre décimal`, fmtD(k / 100, 2)); }, () => { const k = R(1, 9); return free(`Écris ${k}/10 sous forme de nombre décimal`, fmtD(k / 10, 1)); }])();
  },
  deccmp() { const a = R(100, 999) / 100; const b = Math.random() < .5 ? Math.round(a * 10) / 10 + (Math.random() < .5 ? .05 : -.05) : R(100, 999) / 100; return mcq(`Compare : ${fmtD(a, 2)} … ${fmtD(b, 2)}`, a < b ? '<' : a > b ? '>' : '=', ['<', '>', '=']); },
  decadd() { const a = R(100, 9999) / 100, b = R(10, 999) / 10; return free(`${fmtD(a, 2)} + ${fmtD(b, 1)} = ?`, fmtD(a + b, 2)); },
  decsub() { const a = R(500, 9999) / 100, b = R(10, a * 10 - 1) / 10; return free(`${fmtD(a, 2)} − ${fmtD(b, 1)} = ?`, fmtD(a - b, 2)); },
  decaddsub() { return Math.random() < .5 ? GEN.decadd() : GEN.decsub(); },
  decmul() { if (Math.random() < .4) { const a = R(100, 9999) / 100, p = pick([10, 100, 1000]); return free(`${fmtD(a, 2)} × ${fmt(p)} = ?`, fmtD(a * p, 2)); } const a = R(11, 99) / 10, b = R(2, 9); return free(`${fmtD(a, 1)} × ${b} = ?`, fmtD(a * b, 1)); },
  decdiv() { if (Math.random() < .4) { const a = R(100, 9999) / 10, p = pick([10, 100, 1000]); return free(`${fmtD(a, 1)} ÷ ${fmt(p)} = ?`, fmtD(a / p, 4)); } const b = pick([2, 4, 5, 0.5, 0.2]), q = R(2, 40) / (b < 1 ? 1 : 10); return free(`${fmtD(b * q, 2)} ÷ ${fmtD(b, 1)} = ?`, fmtD(q, 2)); },
  decops() { return pick([GEN.decadd, GEN.decsub, GEN.decmul])(); },
  agrand(L) {
    const a = R(2, 8), b = R(2, 6), k = L >= 2 ? pick([2, 3, 0.5, 1.5]) : pick([2, 3, 4]);
    if (L >= 2 && Math.random() < .35) { const kk = pick([2, 3]); return free(`On agrandit une figure de coefficient ${kk}. Par combien son aire est-elle multipliée ?`, kk * kk); }
    if (L >= 2 && Math.random() < .5) return free(`Un segment de ${a * 2} cm devient ${fmtD(a * 2 * k, 1)} cm. Quel est le coefficient ?`, fmtD(k, 1));
    return free(`Un rectangle de ${a} cm sur ${b} cm est agrandi ${k} fois. Quelle est sa nouvelle longueur (en cm) ?`, fmtD(Math.max(a, b) * k, 1), {unit: 'cm'});
  },
  aire(L) {
    if (L >= 2 && Math.random() < .5) return conv('area');
    const a = R(2, 8), b = R(2, 5);
    if (Math.random() < .5) { let s = ''; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) s += `<rect x="${10 + i * 30}" y="${10 + j * 30}" width="30" height="30" fill="#cfe3ff" stroke="#1b2fa6"/>`; return free('Combien de carreaux mesure l\'aire de ce rectangle ?', a * b, {svg: svg(20 + a * 30, 20 + b * 30, s)}); }
    return free(`Aire d'un rectangle de ${a * 3} m sur ${b} m (en m²) ?`, a * 3 * b, {unit: 'm²'});
  },
  solfaces() { const q = pick([['Combien de faces a un cube ?', 6], ['Combien d\'arêtes a un cube ?', 12], ['Combien de sommets a un parallélépipède rectangle ?', 8], ['Combien de faces a un parallélépipède rectangle ?', 6], ['Combien d\'arêtes a un parallélépipède rectangle ?', 12]]); return free(q[0], q[1], {svg: solidSvg(q[0].includes('cube') ? 'cube' : 'pavé')}); },
  echelle() { const e = pick([10, 20, 50, 100]), d = R(2, 12); return Math.random() < .6 ? free(`Sur un plan, 1 cm représente ${e} m. Quelle distance réelle représentent ${d} cm (en m) ?`, d * e, {unit: 'm'}) : free(`Sur un plan, 1 cm représente ${e} m. Une distance réelle de ${d * e} m mesure combien de cm sur le plan ?`, d, {unit: 'cm'}); },
  divis() { const d = pick([2, 3, 4, 5, 6, 9]); const yes = Math.random() < .5; let n; do n = R(100, 9999); while ((n % d === 0) !== yes); return mcq(`${fmt(n)} est-il divisible par ${d} ?`, yes ? 'Oui' : 'Non', ['Oui', 'Non'],{mm:{kind:'divis',n,a:d}}); },
  airepoly(L) {
    const b = R(2, 15) * 2, h = R(2, 12), B = b + R(2, 10);
    const T = [() => free(`Aire d'un triangle de base ${b} cm et de hauteur ${h} cm (en cm²) ?`, b * h / 2, {unit: 'cm²'}), () => free(`Aire d'un losange de diagonales ${b} cm et ${h * 2} cm (en cm²) ?`, b * h, {unit: 'cm²'})];
    if (L >= 2) T.push(() => free(`Aire d'un parallélogramme de base ${b} cm et de hauteur ${h} cm (en cm²) ?`, b * h, {unit: 'cm²'}), () => free(`Aire d'un trapèze de bases ${B} cm et ${b} cm, de hauteur ${h * 2} cm (en cm²) ?`, (B + b) * h, {unit: 'cm²'}), () => free(`Périmètre d'un losange de côté ${h} cm (en cm) ?`, 4 * h, {unit: 'cm'}));
    return pick(T)();
  },
  puiss() { const n = R(2, 12), m = R(2, 6); return pick([() => free(`${n}² = ?`, n * n), () => free(`${m}³ = ?`, m ** 3), () => free(`Quel nombre a pour carré ${n * n} ?`, n), () => free(`Volume d'un cube d'arête ${m} cm (en cm³) ?`, m ** 3, {unit: 'cm³'})])(); },
  moyenne() { const k = R(3, 5); let v; do v = Array.from({length: k}, () => R(5, 20)); while (v.reduce((a, b) => a + b) % k); const n = pick(NAMES); return free(`Les notes de ${n} sont ${v.join(' ; ')}. Quelle est sa moyenne ?`, v.reduce((a, b) => a + b) / k,{mm:{kind:'mean',v,k}}); },
  sexa() {
    const h1 = R(0, 3), m1 = R(10, 55), h2 = R(0, 2), m2 = R(10, 55); const add = Math.random() < .6;
    const t1 = h1 * 60 + m1, t2 = h2 * 60 + m2; const t = add ? t1 + t2 : Math.abs(t1 - t2);
    const f = x => (Math.floor(x / 60) ? Math.floor(x / 60) + ' h ' : '') + (x % 60) + ' min';
    const [x, y] = add ? [t1, t2] : [Math.max(t1, t2), Math.min(t1, t2)];
    return mcq(`${f(x)} ${add ? '+' : '−'} ${f(y)} = ?`, f(t), [f(t + 40), f(t - 40 > 0 ? t - 40 : t + 100), f(t + 60)]);
  },
  pct() { const p = pick([10, 20, 25, 50, 5, 15, 75]), base = pick([20, 40, 60, 80, 100, 120, 200, 400]); return Math.random() < .7 ? free(`Combien font ${p} % de ${base} ?`, fmtD(p * base / 100, 2)) : (() => { const tot = pick([20, 25, 50]), part = R(1, tot - 1); return free(`${part} élèves sur ${tot} portent des lunettes. Quel pourcentage cela représente-t-il ?`, fmtD(part / tot * 100, 1), {unit: '%'}); })(); },
  fracmul() { const a = R(1, 6), b = R(2, 7), c = R(1, 6), d = R(2, 7); return Math.random() < .6 ? free(`${fr(a, b)} × ${fr(c, d)} = ?`, fr(a * c, b * d)) : free(`${fr(a, b)} ÷ ${fr(c, d)} = ?`, fr(a * d, b * c)); },
  fracops() { const r = Math.random(); if (r < .5) { const b = R(2, 6), d = pick([2, 3, 4, 5, 6].filter(x => x !== b)), a = R(1, b), c = R(1, d); const add = r < .3; const n = add ? a * d + c * b : a * d - c * b; if (!add && n < 0) return free(`${fr(c, d)} − ${fr(a, b)} = ?`, fr(-n, b * d)); return free(`${fr(a, b)} ${add ? '+' : '−'} ${fr(c, d)} = ?`, fr(n, b * d)); } return GEN.fracmul(); },
  vitesse() { const v = pick([40, 50, 60, 70, 80, 90, 100]), t = R(2, 5); return pick([() => free(`Une voiture parcourt ${v * t} km en ${t} h. Quelle est sa vitesse moyenne (en km/h) ?`, v, {unit: 'km/h'}), () => free(`Un car roule à ${v} km/h pendant ${t} h. Quelle distance parcourt-il (en km) ?`, v * t, {unit: 'km'}), () => free(`Un train roule à ${v} km/h. Combien d'heures lui faut-il pour ${v * t} km ?`, t, {unit: 'h'}), () => { const e = pick([1000, 5000, 10000]), d = R(2, 12); return free(`Sur une carte à l'échelle 1/${fmt(e * 10)}, 1 cm représente ${e / 10} m. Combien de mètres représentent ${d} cm ?`, d * e / 10, {unit: 'm'}); }])(); },
  airelat() { const h = R(3, 12); if (Math.random() < .5) { const a = R(2, 9), b = R(2, 9); return free(`Un prisme droit a une base rectangulaire de ${a} cm sur ${b} cm et une hauteur de ${h} cm. Quelle est son aire latérale (en cm²) ?`, 2 * (a + b) * h, {unit: 'cm²'}); } const r = R(1, 6); return free(`Un cylindre a un rayon de ${r} cm et une hauteur de ${h} cm. Quelle est son aire latérale (π = 3,14, en cm²) ?`, fmtD(2 * r * 3.14 * h, 2), {unit: 'cm²'}); },
  premier() { const P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]; if (Math.random() < .3) { const n = R(10, 90); return free(`Quel est le plus petit nombre premier plus grand que ${n} ?`, P.find(p => p > n),{mm:{kind:'nextprime',n,p:P.find(p => p > n)}}); } const n = R(2, 99); return mcq(`${n} est-il un nombre premier ?`, P.includes(n) ? 'Oui' : 'Non', ['Oui', 'Non'],{mm:{kind:'prime',n}}); },
  volume(L) {
    const a = R(2, 9), b = R(2, 8), c = R(2, 7);
    if (L === 1) return Math.random() < .5 ? free(`Volume d'un pavé droit de ${a} cm × ${b} cm × ${c} cm (en cm³) ?`, a * b * c, {unit: 'cm³'}) : free(`Volume d'un cube d'arête ${c} cm (en cm³) ?`, c ** 3, {unit: 'cm³'});
    return pick([() => free(`Un prisme droit a une base de ${a * b} cm² et une hauteur de ${c} cm. Quel est son volume (en cm³) ?`, a * b * c, {unit: 'cm³'}), () => { const r = R(1, 5); return free(`Volume d'un cylindre de rayon ${r} cm et de hauteur ${c} cm (π = 3,14, en cm³) ?`, fmtD(r * r * 3.14 * c, 2), {unit: 'cm³'}); }, () => { const v = R(1, 9) * 1000; return free(`Un récipient a un volume de ${fmt(v)} cm³. Combien de litres contient-il ?`, v / 1000, {unit: 'l'}); }])();
  },
  interet() { const C = R(2, 20) * 1000, t = pick([2, 3, 4, 5, 6, 8, 10]); return Math.random() < .6 ? free(`Un capital de ${fmt(C)} DH est placé à ${t} % par an. Quel est l'intérêt annuel (en DH) ?`, fmt(C * t / 100), {unit: 'DH'}) : free(`Un capital de ${fmt(C)} DH rapporte ${fmt(C * t / 100)} DH en un an. Quel est le taux (en %) ?`, t, {unit: '%'}); },
  massevol() { if (Math.random() < .5) { const r = pick([[1, 'L\'eau'], [7.8, 'Le fer'], [2.7, 'L\'aluminium']]), v = R(2, 20); return free(`${r[1]} a une masse volumique de ${fmtD(r[0], 1)} g/cm³. Quelle est la masse de ${v} cm³ (en g) ?`, fmtD(r[0] * v, 1), {unit: 'g'}); } return GEN.echelle(); },
  diveu() { const b = R(6, 25), q = R(8, 60), r = R(0, b - 1), a = b * q + r; return Math.random() < .5 ? free(`Division euclidienne de ${a} par ${b} : quel est le quotient ?`, q,{mm:{kind:'quot',a,b,q,r}}) : free(`Division euclidienne de ${a} par ${b} : quel est le reste ?`, r,{mm:{kind:'rem',a,b,q,r}}); },
  quotapp() { const b = pick([3, 6, 7, 9]), a = R(10, 99); const p = Math.random() < .5 ? 1 : 2; const v = Math.floor(a / b * 10 ** p) / 10 ** p; return free(`Quotient de ${a} ÷ ${b} à ${p === 1 ? '0,1' : '0,01'} près par défaut ?`, fmtD(v, p)); },
  pctv() { return Math.random() < .5 ? GEN.pct() : GEN.vitesse(); }
};

function generate(key) {
  const [name, arg] = key.split(':');
  const g = GEN[name]; if (!g) throw new Error('générateur inconnu ' + key);
  const num = arg !== undefined && /^\d+$/.test(arg) ? +arg : arg;
  return g(num !== undefined ? (name === 'add' || name === 'sub' || name === 'mul' || name === 'conv' ? String(arg) : num) : undefined);
}
