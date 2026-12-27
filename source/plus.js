/* ===================================================================
   Mise à niveau Micro Math : espace élève, badges, certificats,
   rapports parents, suivi de classe, réglages.
   Tout reste sur l'appareil (localStorage) : aucun serveur.
   =================================================================== */
const SITE = 'https://micromathma.com';
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const dateFr = iso => { const [y, m, d] = String(iso).split('-').map(Number); return `${d} ${MOIS[m - 1]} ${y}`; };

/* ---------- totaux et statistiques réelles ---------- */
function totals(p){
  if (!p.tot){ const t = {q:0, ok:0}; for (const d of Object.values(p.days || {})){ t.q += d.q || 0; t.ok += d.ok || 0; } p.tot = t; }
  return p.tot;
}
const isEvalIt = it => !!(it.gen && it.gen.startsWith('eval'));
function kidStats(p){
  const s = {done:0, perfect:0, evals:0, units:0, lessons:0};
  for (const lv of LEVELS) for (const u of units(lv)){
    let full = !u.custom && u.items.length > 0;
    for (const it of u.items){
      const st = p.stars[it.key] || 0;
      if (!isEvalIt(it)){ if (st >= 1) s.done++; if (st >= 3) s.perfect++; }
      else if (st >= 2) s.evals++;
      if (st < 2) full = false;
    }
    if (full) s.units++;
  }
  s.bestStreak = Math.max(p.best || 0, streakNow(p));
  s.daily = p.dailyOk || 0; s.xp = p.xp; s.certs = (p.certs || []).length; s.ok = totals(p).ok;
  return s;
}

/* ---------- niveaux de points ---------- */
const RANKS = [[1, 'Débutant'], [3, 'Apprenti'], [6, 'Explorateur'], [11, 'Champion'], [21, 'Expert'], [41, 'Grand maître']];
const lvlOf = xp => Math.floor((xp || 0) / 100) + 1;
const rankOf = xp => { const n = lvlOf(xp); let r = RANKS[0][1]; for (const [m, t] of RANKS) if (n >= m) r = t; return r; };

/* ---------- badges (attribués seulement à partir des résultats enregistrés) ---------- */
const BADGES = [
  {id:'premiere', ic:'🎯', t:'Premier pas', d:'Terminer sa première leçon', ok:s => s.done >= 1},
  {id:'l10', ic:'📘', t:'Bon élève', d:'Terminer 10 leçons', ok:s => s.done >= 10},
  {id:'l25', ic:'📚', t:'Grand lecteur', d:'Terminer 25 leçons', ok:s => s.done >= 25},
  {id:'l50', ic:'🏛️', t:'Savant', d:'Terminer 50 leçons', ok:s => s.done >= 50},
  {id:'parfait', ic:'⭐', t:'Sans faute', d:'Réussir une leçon sans aucune erreur', ok:s => s.perfect >= 1},
  {id:'parfait10', ic:'🌟', t:'Perfectionniste', d:'Réussir 10 leçons sans faute', ok:s => s.perfect >= 10},
  {id:'unite', ic:'🧩', t:'Unité maîtrisée', d:'Avoir au moins 2 étoiles à toutes les leçons d\'une unité', ok:s => s.units >= 1},
  {id:'eval', ic:'📝', t:'Évaluation réussie', d:'Avoir au moins 8 sur 10 à une évaluation', ok:s => s.evals >= 1},
  {id:'serie3', ic:'🔥', t:'En route', d:'Apprendre 3 jours d\'affilée', ok:s => s.bestStreak >= 3},
  {id:'serie7', ic:'🚀', t:'Une semaine', d:'Apprendre 7 jours d\'affilée', ok:s => s.bestStreak >= 7},
  {id:'serie30', ic:'🏅', t:'Un mois', d:'Apprendre 30 jours d\'affilée', ok:s => s.bestStreak >= 30},
  {id:'defi', ic:'🎲', t:'Défi relevé', d:'Réussir un défi du jour', ok:s => s.daily >= 1},
  {id:'defi7', ic:'🎖️', t:'Champion des défis', d:'Réussir 7 défis du jour', ok:s => s.daily >= 7},
  {id:'xp500', ic:'💎', t:'500 points', d:'Gagner 500 points', ok:s => s.xp >= 500},
  {id:'xp2000', ic:'👑', t:'2 000 points', d:'Gagner 2 000 points', ok:s => s.xp >= 2000},
  {id:'certif', ic:'🎓', t:'Diplômé', d:'Obtenir un certificat de réussite', ok:s => s.certs >= 1},
];
function checkBadges(quiet){
  if (!cur) return []; const p = P(); p.badges = p.badges || {};
  const s = kidStats(p); const got = [];
  for (const b of BADGES) if (!p.badges[b.id] && b.ok(s)){ p.badges[b.id] = dayKey(); got.push(b); }
  if (got.length){ saveP(p); if (!quiet) got.forEach((b, i) => setTimeout(() => toast(`Nouveau badge : ${b.ic} ${b.t}`), 600 + i * 1800)); }
  return got;
}
const badgeHtml = (b, when) => `<div class="badge${when ? ' got' : ''}" title="${esc(b.d)}"><span class="bic" aria-hidden="true">${b.ic}</span><b>${esc(b.t)}</b><small>${when ? 'Obtenu le ' + dateFr(when) : esc(b.d)}</small></div>`;

/* ---------- ordre des leçons (réglage parent facultatif) ---------- */
function seqLocked(lv, k){
  const out = new Set(); if (!k || !ctrl(k).order) return out;
  const p = PK(k.id); let prevDone = true;
  for (const u of units(lv)) for (const it of u.items){ if (!prevDone) out.add(it.key); prevDone = (p.stars[it.key] || 0) >= 1; }
  return out;
}
function nextLesson(k){
  const lv = LV(k.level); if (!lv || hiddenBook(k.level)) return null; const p = PK(k.id); const seq = seqLocked(lv, k);
  const U = units(lv); let firstWeak = null;
  for (const u of U) for (const it of u.items){
    if (it.locked || seq.has(it.key)) continue;
    const st = p.stars[it.key] || 0;
    if (!st) return {it, u, lv};
    if (st < 3 && !firstWeak) firstWeak = {it, u, lv};
  }
  return firstWeak || {it:U[0].items[0], u:U[0], lv};
}
const levelProgress = (lv, p) => { const its = units(lv).filter(u => !u.custom).flatMap(u => u.items).filter(it => !isEvalIt(it)); const d = its.filter(it => (p.stars[it.key] || 0) >= 1).length; return {d, n:its.length, pct:its.length ? Math.round(100 * d / its.length) : 0}; };

/* ---------- certificats ---------- */
const CERT_DEF = {pct:100, stars:2, evalA:true};
const certRules = () => ({...CERT_DEF, ...store.get('mm-cert-rules', {})});
function certStatus(k, lvId){
  const lv = LV(lvId), p = PK(k.id), r = certRules();
  const its = units(lv).filter(u => !u.custom).flatMap(u => u.items);
  const les = its.filter(it => !isEvalIt(it)), fin = its.filter(it => it.gen === 'evalA');
  const good = les.filter(it => (p.stars[it.key] || 0) >= r.stars).length;
  const need = Math.ceil(les.length * r.pct / 100);
  const evalOk = !r.evalA || !fin.length || fin.every(it => (p.stars[it.key] || 0) >= 2);
  const avg = les.length ? les.reduce((a, it) => a + (p.stars[it.key] || 0), 0) / les.length : 0;
  return {ok:good >= need && evalOk, good, need, total:les.length, evalOk, hasEval:r.evalA && fin.length > 0, avg, rules:r};
}
const mention = avg => avg >= 2.8 ? 'Excellent' : avg >= 2.4 ? 'Très bien' : avg >= 2 ? 'Bien' : 'Assez bien';
const B32 = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
function sig(s){ let h = 0x811c9dc5; for (const ch of s + '|micromath-certificat'){ h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } let o = ''; for (let i = 0; i < 5; i++){ o += B32[h & 31]; h >>>= 5; } return o; }
const initials = name => String(name).trim().split(/[\s-]+/).filter(Boolean).map(w => w[0].toUpperCase() + '.').join('');
const certUrl = c => `${SITE}/#verifier?n=${encodeURIComponent(c.num)}&i=${encodeURIComponent(c.ini)}&c=${c.chk}`;
function issueCert(k, lvId){
  const p = PK(k.id); p.certs = p.certs || [];
  const old = p.certs.find(c => c.lv === lvId); if (old) return old;
  const st = certStatus(k, lvId); if (!st.ok) return null;
  const lv = LV(lvId), date = dayKey(); let rnd = ''; const a = new Uint32Array(4); crypto.getRandomValues(a); for (const x of a) rnd += B32[x % 32];
  const num = `MM-${lv.short.toUpperCase()}-${date.replace(/-/g, '')}-${rnd}`, ini = initials(k.name);
  const c = {lv:lvId, num, ini, chk:sig(num + '|' + ini), date, name:k.name, mention:mention(st.avg)};
  p.certs.push(c); store.set('mm-p-' + k.id, p);
  if (k.id === cur) checkBadges();
  return c;
}
function parseNum(n){ const m = String(n).toUpperCase().match(/^MM-([A-Z0-9]{1,14})-(\d{4})(\d{2})(\d{2})-([2-9A-HJ-NP-Z]{4})$/); if (!m) return null; const lv = currentCatalog.books.find(l => l.short.toUpperCase() === m[1] || (m[1] === '6E' && l.id === '6e')); return lv && {lv, date:`${m[2]}-${m[3]}-${m[4]}`}; }

/* certificat A4 : dessiné sur un canvas puis enveloppé dans un PDF */
const loadImg = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
async function certCanvas(c){
  const lv = LV(c.lv), W = 1240, H = 1754, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  try { await Promise.all(['700 120px Caveat', '700 60px Lexend', '400 30px Lexend', '600 40px Lexend'].map(f => document.fonts.load(f))); } catch (e) {}
  const [logo, jun] = await Promise.all([loadImg('logo-micro.svg'), loadImg('logo-juniors.png')]);
  const g = cv.getContext('2d'), col = lv.color;
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  g.fillStyle = col; g.globalAlpha = .07; g.fillRect(0, 0, W, 420); g.globalAlpha = 1;
  g.strokeStyle = col; g.lineWidth = 16; g.strokeRect(46, 46, W - 92, H - 92);
  g.strokeStyle = '#1b2fa6'; g.lineWidth = 3; g.strokeRect(76, 76, W - 152, H - 152);
  if (logo) g.drawImage(logo, W / 2 - 110, 130, 220, 220);
  const T = (t, y, font, color = '#141a3a') => { g.font = font; g.fillStyle = color; g.textAlign = 'center'; g.fillText(t, W / 2, y); };
  T('CERTIFICAT DE RÉUSSITE', 450, '700 64px Lexend', '#1b2fa6');
  T('Micro Math · Collection Micro · Les Juniors, Édition et Diffusion', 505, '400 26px Lexend', '#5a628a');
  T('Ce certificat est décerné à', 640, '400 34px Lexend');
  let fs = 140; g.font = `700 ${fs}px Caveat`; while (g.measureText(c.name).width > W - 260 && fs > 70){ fs -= 6; g.font = `700 ${fs}px Caveat`; }
  T(c.name, 790, `700 ${fs}px Caveat`, col);
  g.fillStyle = col; g.fillRect(W / 2 - 260, 820, 520, 5);
  T('pour avoir terminé avec succès le programme de mathématiques de la', 910, '400 30px Lexend');
  T(`${lv.name} (${lv.short}) de l'enseignement primaire`, 975, '600 44px Lexend', '#1b2fa6');
  T(`Mention : ${c.mention}`, 1075, '700 46px Lexend', col);
  T(`Délivré le ${dateFr(c.date)}`, 1145, '400 32px Lexend');
  // QR code de vérification
  const qr = qrcode(0, 'M'); qr.addData(certUrl(c)); qr.make();
  const n = qr.getModuleCount(), size = 250, cell = size / n, qx = 150, qy = 1310;
  g.fillStyle = '#fff'; g.fillRect(qx - 12, qy - 12, size + 24, size + 24); g.fillStyle = '#000';
  for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) if (qr.isDark(r, q)) g.fillRect(qx + q * cell, qy + r * cell, Math.ceil(cell), Math.ceil(cell));
  g.textAlign = 'left'; g.fillStyle = '#141a3a'; g.font = '600 26px Lexend'; g.fillText('N° ' + c.num, qx + size + 40, qy + 70);
  g.font = '400 24px Lexend'; g.fillStyle = '#5a628a'; g.fillText('Code de contrôle : ' + c.chk, qx + size + 40, qy + 112);
  g.fillText('Vérifier : micromathma.com, rubrique', qx + size + 40, qy + 160); g.fillText('« Vérifier un certificat »', qx + size + 40, qy + 192);
  if (jun){ const w = 230, h = w * jun.height / jun.width; g.drawImage(jun, W - 150 - w, qy + size - h, w, h); }
  return cv;
}
function jpegPdf(jpg, wPx, hPx){
  const enc = new TextEncoder(), parts = [], off = []; let len = 0;
  const push = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const obj = (i, s, stream) => { off[i] = len; push(`${i} 0 obj\n${s}`); if (stream){ push('\nstream\n'); push(stream); push('\nendstream'); } push('\nendobj\n'); };
  const content = 'q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
  push('%PDF-1.4\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  obj(4, `<< /Type /XObject /Subtype /Image /Width ${wPx} /Height ${hPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>`, jpg);
  obj(5, `<< /Length ${content.length} >>`, content);
  obj(6, '<< /Title (Certificat de reussite Micro Math) /Producer (micromathma.com) >>');
  const x = len; let t = 'xref\n0 7\n0000000000 65535 f \n'; for (let i = 1; i <= 6; i++) t += String(off[i]).padStart(10, '0') + ' 00000 n \n';
  push(t + `trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${x}\n%%EOF\n`);
  return new Blob(parts, {type:'application/pdf'});
}
async function downloadCert(c){
  const cv = await certCanvas(c);
  const bin = atob(cv.toDataURL('image/jpeg', .9).split(',')[1]); const jpg = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) jpg[i] = bin.charCodeAt(i);
  const blob = jpegPdf(jpg, cv.width, cv.height), a = document.createElement('a');
  const safe = String(c.name).normalize('NFD').replace(/[^\w]/g, '').toLowerCase() || 'eleve';
  a.href = URL.createObjectURL(blob); a.download = `certificat-micro-math-${c.lv}-${safe}.pdf`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const certRow = c => { const lv = LV(c.lv); return `<li><span><b>${esc(lv.name)} (${esc(lv.short)})</b> · Mention ${esc(c.mention)}<br><small class="note">N° ${esc(c.num)} · délivré le ${dateFr(c.date)}</small></span><button class="small" data-cert="${esc(c.lv)}">Télécharger mon certificat</button></li>`; };

/* ---------- vue « Mon espace » ---------- */
function renderMoi(){
  const k = kid(); const box = $('moi-box');
  if (!k){ box.innerHTML = '<p>Connecte-toi pour voir ton espace.</p><a class="btnlink" href="#profils">Se connecter</a>'; return; }
  checkBadges(true);
  const p = P(), lv = LV(k.level), pr = levelProgress(lv, p), s = kidStats(p), t = totals(p), nx = nextLesson(k), cs = certStatus(k, k.level);
  const certs = p.certs || [], myCert = certs.find(c => c.lv === k.level);
  const stars = LEVELS.reduce((a, l) => a + starsOf(l, p), 0);
  box.innerHTML = `<div class="me paper" style="--c:${lv.color}">
      <span class="av huge" style="${avStyle(k)}">${avTxt(k)}</span>
      <div class="me-txt"><p class="kicker">Mon espace</p><h2>${esc(k.name)}</h2><p class="sub" style="margin:0">${esc(lv.name)} (${esc(lv.short)}) · Niveau ${lvlOf(p.xp)} · ${rankOf(p.xp)}</p>
        <div class="lvl big"><i style="width:${p.xp % 100}%"></i></div><small class="note">${100 - p.xp % 100} points avant le niveau ${lvlOf(p.xp) + 1}</small></div>
      <div class="me-go">${nx ? `<button id="moi-go" class="big">Continuer mon apprentissage</button><small class="note">${esc(nx.it.title)}</small>` : ''}<a class="btnlink ghost" href="#profils">Changer d'enfant</a></div>
    </div>
    <div class="tiles six">
      <div class="tile"><b>${pr.pct} %</b><span>de la ${esc(lv.name)} terminée</span><div class="lvl"><i style="width:${pr.pct}%"></i></div></div>
      <div class="tile"><b>${s.done}</b><span>leçons terminées</span></div>
      <div class="tile"><b>${t.ok}</b><span>exercices réussis</span></div>
      <div class="tile"><b>${p.xp}</b><span>points</span></div>
      <div class="tile"><b>${stars} ★</b><span>étoiles</span></div>
      <div class="tile"><b>${streakNow(p)} 🔥</b><span>jours d'affilée</span></div>
    </div>
    <div class="cols">
      <div class="box"><h3>Défi du jour</h3><p>${p.daily === dayKey() ? 'Fait aujourd\'hui. Reviens demain pour un nouveau défi !' : 'Un nouveau défi t\'attend sur l\'accueil : +20 points.'}</p>${p.daily === dayKey() ? '' : '<a class="btnlink" href="#accueil">Relever le défi</a>'}</div>
      <div class="box"><h3>Mon certificat de ${esc(lv.name)}</h3>${myCert ? `<p>Bravo, tu as ton certificat (mention ${esc(myCert.mention)}).</p><button data-cert="${esc(myCert.lv)}">Télécharger mon certificat</button>`
        : cs.ok ? `<p>Tu as rempli toutes les conditions. Ton certificat t'attend !</p><button id="moi-cert">Obtenir mon certificat</button>`
        : `<p>Pour l'obtenir : ${cs.need} leçons avec au moins ${cs.rules.stars} étoile${cs.rules.stars > 1 ? 's' : ''}${cs.hasEval ? ', et l\'évaluation de fin d\'année réussie' : ''}.</p><div class="lvl"><i style="width:${Math.min(100, Math.round(100 * cs.good / Math.max(1, cs.need)))}%"></i></div><small class="note">${cs.good} sur ${cs.need} leçons${cs.hasEval ? ' · évaluation de fin d\'année : ' + (cs.evalOk ? 'réussie' : 'à faire') : ''}</small>`}</div>
    </div>
    <h3 style="margin-top:22px">Mes badges <small class="note">${Object.keys(p.badges || {}).length} sur ${BADGES.length}</small></h3>
    <div class="badges">${BADGES.map(b => badgeHtml(b, (p.badges || {})[b.id])).join('')}</div>
    <h3 style="margin-top:22px">Mes certificats</h3>
    ${certs.length ? `<ul class="list">${certs.map(certRow).join('')}</ul>` : '<p class="note">Pas encore de certificat. Termine toutes les leçons d\'une année pour obtenir le premier !</p>'}`;
  $('moi-go')?.addEventListener('click', () => { const n = nextLesson(k); if (n) openLesson(n.it, n.u, n.lv); });
  $('moi-cert')?.addEventListener('click', () => { const c = issueCert(k, k.level); if (c){ renderMoi(); downloadCert(c); } });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-cert]'); if (!b) return; const owner = b.dataset.kid ? profiles.find(x => x.id === b.dataset.kid) : kid(); if (!owner) return; const c = (PK(owner.id).certs || []).find(x => x.lv === b.dataset.cert); if (c) downloadCert(c); });

/* bandeau élève sur l'accueil */
function renderStrip(){
  const k = kid(), box = $('mystrip'); if (!k){ box.classList.add('hide'); return; }
  const p = P(), lv = LV(k.level), pr = levelProgress(lv, p), nx = nextLesson(k);
  box.classList.remove('hide'); box.style.setProperty('--c', lv.color);
  box.innerHTML = `<span class="av" style="${avStyle(k)}">${avTxt(k)}</span><div class="ms-txt"><b>${esc(k.name)} · Niveau ${lvlOf(p.xp)} ${rankOf(p.xp)}</b><div class="lvl"><i style="width:${pr.pct}%"></i></div><small>${esc(lv.name)} terminée à ${pr.pct} % · ${Object.keys(p.badges || {}).length} badges</small></div>
    ${nx ? '<button id="strip-go">Continuer mon apprentissage</button>' : ''}<a class="btnlink ghost" href="#moi">Mon espace</a>`;
  $('strip-go')?.addEventListener('click', () => { const n = nextLesson(k); if (n) openLesson(n.it, n.u, n.lv); });
}

/* ---------- vérification d'un certificat ---------- */
function renderVerif(q){
  const prm = new URLSearchParams(q || ''); const n = (prm.get('n') || '').toUpperCase(), i = prm.get('i') || '', c = (prm.get('c') || '').toUpperCase();
  $('vf-n').value = n; $('vf-i').value = i; $('vf-c').value = c;
  const out = $('vf-out'); if (!n){ out.innerHTML = ''; return; }
  const info = parseNum(n);
  if (info && c === sig(n + '|' + i)){
    out.className = 'box vf ok'; out.innerHTML = `<h3>✓ Certificat reconnu</h3><ul class="list"><li><span>Numéro</span><b>${esc(n)}</b></li><li><span>Élève (initiales)</span><b>${esc(i)}</b></li><li><span>Niveau</span><b>${esc(info.lv.name)} (${esc(info.lv.short)})</b></li><li><span>Date d'obtention</span><b>${dateFr(info.date)}</b></li></ul><p class="note">Le numéro, les initiales et le code de contrôle correspondent à un certificat émis par micromathma.com. Le certificat a été délivré sur l'appareil de l'élève : cette page confirme qu'il n'a pas été modifié.</p>`;
  } else {
    out.className = 'box vf no'; out.innerHTML = '<h3>✗ Certificat non reconnu</h3><p>Le numéro, les initiales ou le code de contrôle ne correspondent pas. Vérifie la saisie, ou scanne le QR code imprimé sur le certificat.</p>';
  }
}

/* ---------- espace parents : rapport de la semaine ---------- */
function weekSum(p, from){ const s = {sec:0, q:0, ok:0, days:0}; for (let i = from; i < from + 7; i++){ const d = p.days[dayKey(-i)]; if (d){ s.sec += d.sec; s.q += d.q; s.ok += d.ok; if (d.q || d.sec >= 60) s.days++; } } return s; }
function weeklyHtml(k){
  const p = PK(k.id), a = weekSum(p, 0), b = weekSum(p, 7), wk = Date.now() - 7 * 864e5;
  const les = p.hist.filter(h => h.at >= wk), newB = BADGES.filter(x => (p.badges || {})[x.id] >= dayKey(-6));
  const rate = s => s.q ? Math.round(100 * s.ok / s.q) : null, ra = rate(a), rb = rate(b);
  const diff = (x, y, u = '') => y === null || x === null ? '' : x > y ? ` <span class="up">▲ ${x - y}${u}</span>` : x < y ? ` <span class="down">▼ ${y - x}${u}</span>` : ' <span class="note">=</span>';
  const weak = {}; for (const h of p.hist) if (h.n && h.sc / h.n < .6) weak[h.title] = (weak[h.title] || 0) + 1;
  const wl = Object.entries(weak).sort((x, y) => y[1] - x[1]).slice(0, 4);
  return `<div class="box report"><div class="bar"><h3>Rapport de la semaine</h3><button class="ghost small" id="print-rep">Imprimer</button></div>
    <ul class="list"><li><span>Jours d'apprentissage</span><b>${a.days} / 7${diff(a.days, b.days)}</b></li>
    <li><span>Temps passé</span><b>${mins(a.sec)} min${diff(mins(a.sec), mins(b.sec), ' min')}</b></li>
    <li><span>Questions répondues</span><b>${a.q}${diff(a.q, b.q)}</b></li>
    <li><span>Bonnes réponses</span><b>${ra === null ? '–' : ra + ' %'}${diff(ra, rb, ' pts')}</b></li>
    <li><span>Leçons faites</span><b>${les.length}</b></li>
    <li><span>Nouveaux badges</span><b>${newB.length ? newB.map(x => x.ic + ' ' + esc(x.t)).join(', ') : 'aucun'}</b></li></ul>
    <p class="note">Comparé à la semaine d'avant (▲ en hausse, ▼ en baisse). Données réelles enregistrées sur cet appareil.</p>
    ${wl.length ? `<h3>Difficultés repérées</h3><ul class="list">${wl.map(([t, n]) => `<li><span>${esc(t)}</span><small class="note">${n} essai${n > 1 ? 's' : ''} sous 60 %</small></li>`).join('')}</ul>` : ''}</div>`;
}
function rewardsHtml(k){
  const p = PK(k.id), certs = p.certs || [];
  return `<div class="box"><h3>Récompenses</h3><p>Niveau ${lvlOf(p.xp)} · ${rankOf(p.xp)} · ${p.xp} points · ${Object.keys(p.badges || {}).length} badges sur ${BADGES.length}</p>
    <div class="badges mini">${BADGES.filter(b => (p.badges || {})[b.id]).map(b => badgeHtml(b, p.badges[b.id])).join('') || '<p class="note">Pas encore de badge.</p>'}</div>
    <h3 style="margin-top:14px">Certificats</h3>${certs.length ? `<ul class="list">${certs.map(c => certRow(c).replace('data-cert=', `data-kid="${esc(k.id)}" data-cert=`).replace('Télécharger mon certificat', 'Télécharger')).join('')}</ul>` : '<p class="note">Aucun certificat pour l\'instant.</p>'}</div>`;
}

/* ---------- suivi de classe (enseignant, appareil partagé) ---------- */
function classRows(){
  return profiles.map(k => { const p=PK(k.id),lv=LV(k.level)||{name:'Année à renseigner',short:'',units:[]},pr=levelProgress(lv,p),w=weekSum(p, 0), s = kidStats(p);
    const last = p.hist[0]?.at; const weak = p.hist.filter(h => h.n && h.sc / h.n < .6).length;
    return {k, lv, pr, w, s, rate:w.q ? Math.round(100 * w.ok / w.q) : null, last, weak, xp:p.xp, stars:LEVELS.reduce((a, l) => a + starsOf(l, p), 0), certs:(p.certs || []).length}; });
}
function renderClasse(){
  const box = $('tab-classe'), R2 = classRows();
  if (!R2.length){ box.innerHTML = '<div class="box"><p>Aucun élève sur cet appareil pour l\'instant.</p></div>'; return; }
  const avg = f => { const v = R2.map(f).filter(x => x !== null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; };
  const lvF = $('cl-lv')?.value || 'all'; const rows = R2.filter(r => lvF === 'all' || r.k.level === lvF);
  box.innerHTML = `<p class="sub">Vue de tous les élèves enregistrés sur cet appareil (tablette ou ordinateur de la classe). Aucune donnée n'est envoyée en ligne.</p>
    <div class="tiles"><div class="tile"><b>${R2.length}</b><span>élèves</span></div><div class="tile"><b>${avg(r => r.pr.pct)} %</b><span>progression moyenne de l'année</span></div>
    <div class="tile"><b>${avg(r => r.rate) ?? '–'}${avg(r => r.rate) === null ? '' : ' %'}</b><span>bonnes réponses cette semaine</span></div><div class="tile"><b>${R2.filter(r => r.w.days).length}</b><span>élèves actifs cette semaine</span></div></div>
    <div class="row" style="margin:6px 0 12px"><label for="cl-lv">Année :</label><select id="cl-lv"><option value="all">Toutes</option>${LEVELS.map(l => `<option value="${l.id}"${l.id === lvF ? ' selected' : ''}>${esc(l.name)}</option>`).join('')}</select><button class="ghost" id="cl-csv">Exporter le rapport (CSV)</button></div>
    <div class="scroll"><table class="grid"><thead><tr><th>Élève</th><th>Année</th><th>Progression</th><th>Leçons</th><th>Étoiles</th><th>Réussite (7 j)</th><th>Temps (7 j)</th><th>Difficultés</th><th>Dernière activité</th></tr></thead><tbody>
    ${rows.map(r => `<tr><td><span class="av" style="${avStyle(r.k)}">${avTxt(r.k)}</span> ${esc(r.k.name)}</td><td>${esc(r.lv.short)}</td><td><div class="lvl" style="min-width:80px"><i style="width:${r.pr.pct}%"></i></div>${r.pr.pct} %</td><td>${r.s.done}</td><td>${r.stars}</td><td>${r.rate === null ? '–' : r.rate + ' %'}</td><td>${mins(r.w.sec)} min</td><td>${r.weak ? `<span class="down">${r.weak}</span>` : '0'}</td><td>${r.last ? new Date(r.last).toLocaleDateString('fr-FR') : '–'}</td></tr>`).join('')}
    </tbody></table></div><p class="note">« Difficultés » : nombre de leçons terminées avec moins de 60 % de bonnes réponses. Ouvre l'onglet Suivi pour le détail d'un élève.</p>`;
  $('cl-lv').addEventListener('change', renderClasse);
  $('cl-csv').addEventListener('click', () => {
    const q = v => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [['Élève', 'Année', 'Progression (%)', 'Leçons terminées', 'Étoiles', 'Points', 'Réussite 7 jours (%)', 'Temps 7 jours (min)', 'Leçons en difficulté', 'Certificats', 'Dernière activité'].map(q).join(';')]
      .concat(rows.map(r => [r.k.name, r.lv.name, r.pr.pct, r.s.done, r.stars, r.xp, r.rate ?? '', mins(r.w.sec), r.weak, r.certs, r.last ? new Date(r.last).toLocaleDateString('fr-FR') : ''].map(q).join(';')));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], {type:'text/csv;charset=utf-8'})); a.download = `rapport-classe-micro-math-${dayKey()}.csv`; document.body.appendChild(a); a.click(); a.remove();
  });
}

/* ---------- réglages : conditions des certificats, statistiques ---------- */
function renderReglages(){
  const r = certRules(), box = $('tab-reglages'), R2 = classRows();
  const sel = (id, v, opts) => `<select id="${id}">${opts.map(([x, t]) => `<option value="${x}"${String(x) === String(v) ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
  box.innerHTML = `<div class="cols"><div class="box form"><h3>Conditions du certificat de réussite</h3>
      <div class="field"><label for="cr-pct">Leçons de l'année à réussir</label>${sel('cr-pct', r.pct, [[100, 'Toutes (100 %)'], [90, '90 %'], [80, '80 %']])}</div>
      <div class="field"><label for="cr-st">Étoiles minimum par leçon</label>${sel('cr-st', r.stars, [[1, '1 étoile (au moins 5 sur 10)'], [2, '2 étoiles (au moins 8 sur 10)'], [3, '3 étoiles (sans faute)']])}</div>
      <label class="switch"><input type="checkbox" id="cr-ev"${r.evalA ? ' checked' : ''}> Exiger l'évaluation de fin d'année (au moins 8 sur 10)</label>
      <div class="row"><button id="cr-save">Enregistrer</button><button class="ghost" id="cr-def">Valeurs conseillées</button></div>
      <small class="note">Un certificat n'est délivré qu'une seule fois par enfant et par année, et seulement quand ces conditions sont remplies par les résultats enregistrés.</small></div>
    <div class="box"><h3>Statistiques de cet appareil</h3><ul class="list">
      <li><span>Profils enfants</span><b>${R2.length}</b></li><li><span>Leçons terminées (total)</span><b>${R2.reduce((a, x) => a + x.s.done, 0)}</b></li>
      <li><span>Exercices réussis (total)</span><b>${profiles.reduce((a, k) => a + totals(PK(k.id)).ok, 0)}</b></li><li><span>Certificats délivrés</span><b>${R2.reduce((a, x) => a + x.certs, 0)}</b></li>
      <li><span>Leçons ajoutées</span><b>${mine.length} (${mine.filter(m => m.archived).length} archivée${mine.filter(m => m.archived).length > 1 ? 's' : ''})</b></li></ul></div></div>`;
  const save = v => { store.set('mm-cert-rules', v); toast('Conditions enregistrées'); renderReglages(); };
  $('cr-save').addEventListener('click', () => save({pct:+$('cr-pct').value, stars:+$('cr-st').value, evalA:$('cr-ev').checked}));
  $('cr-def').addEventListener('click', () => save({...CERT_DEF}));
}

/* ---------- difficulté des exercices ---------- */
const DIFF = [['facile', 'Facile'], ['normal', 'Normal'], ['defi', 'Défi']];
const getDiff = () => (kid() && kid().diff) || store.get('mm-diff', 'normal');
const setDiff = v => { if (kid()) updKid(cur, {diff:v}); else store.set('mm-diff', v); };
const NUMRE = /^-?\d[\d\s  ]*$/;
function adapt(q, d){
  if (d === 'facile' && !q.opts && NUMRE.test(q.a.trim())){
    const n = parseInt(q.a.replace(/[\s  ]/g, ''), 10), u = q.unit ? ' ' + q.unit : '';
    const c = shuf([n + 1, n - 1, n + 10, n - 10, n + 2, n * 2 === n ? n + 3 : n + 5]).filter(x => x >= 0 && x !== n);
    const bads = [...new Set(c)].slice(0, 3);
    return {...q, a:undefined, unit:undefined, opts:shuf([{t:fmt(n) + u, ok:true}, ...bads.map(x => ({t:fmt(x) + u, ok:false}))])};
  }
  if (d === 'defi' && q.opts && !q.svg && !q.html){ const g = q.opts.find(o => o.ok); if (g && /^[\d\s  ,.−/-]+$/.test(g.t) && /\d/.test(g.t)) return {...q, opts:undefined, a:g.t}; }
  return q;
}
$('vf-form').addEventListener('submit', e => { e.preventDefault(); const q = new URLSearchParams({n:$('vf-n').value.trim().toUpperCase(), i:$('vf-i').value.trim(), c:$('vf-c').value.trim().toUpperCase()}).toString(); if (location.hash.slice(1) === 'verifier?' + q) renderVerif(q); else location.hash = 'verifier?' + q; });
/* accès pour les tests automatiques (lecture seule des fonctions, aucune donnée envoyée) */
window.__mm = {LEVELS, P, PK, units, LV, saveP, checkBadges, issueCert, certUrl, store, certRules, kid, GEN, generate, adapt, check, hashCode, dayKey};
/* un lien vers la page déjà dans l'adresse (ex. « Accueil » après « Continuer ») doit quand même y ramener */
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && !e.defaultPrevented && a.getAttribute('href') === location.hash && curView !== a.getAttribute('href').slice(1)){ e.preventDefault(); route(); window.scrollTo(0, 0); } });
