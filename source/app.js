/* ---------- outils ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function hashCode(v){ try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('micromath|' + v)); return 'h:' + [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) { return String(v); } }
async function codeOk(v, stored){ if (!stored) return false; if (String(stored).startsWith('h:')) return (await hashCode(v)) === stored; return v === stored; }
const store = {get(k, d){try{return JSON.parse(localStorage.getItem(k)) ?? d}catch(e){return d}}, set(k, v){try{localStorage.setItem(k, JSON.stringify(v))}catch(e){}}};
const dayKey = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const STAR = c => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2 6.1 20.4l1.3-6.5L2.5 9.3l6.6-.8z" fill="${c ? '#ffd400' : 'var(--lock)'}" stroke="${c ? '#b38f00' : 'var(--line)'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
const starsHtml = n => `<span class="stars" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 3">${[0, 1, 2].map(i => STAR(i < n)).join('')}</span>`;
const mina = (s = 64, happy = true) => `<svg width="${s}" height="${s * 1.25}" viewBox="0 0 64 80" aria-hidden="true"><g transform="rotate(-12 32 40)"><rect x="20" y="4" width="24" height="12" rx="5" fill="#ff8fb1"/><rect x="20" y="14" width="24" height="6" fill="#b9c2d8"/><rect x="20" y="20" width="24" height="38" fill="#ffd23f"/><rect x="20" y="20" width="7" height="38" fill="#f2b705"/><path d="M20 58h24L32 76z" fill="#f4d3a1"/><path d="M28.5 69h7L32 76z" fill="#2b2b3a"/><circle cx="29" cy="33" r="3" fill="#141a3a"/><circle cx="38" cy="33" r="3" fill="#141a3a"/><circle cx="30" cy="32" r="1" fill="#fff"/><circle cx="39" cy="32" r="1" fill="#fff"/><path d="${happy ? 'M27 41q6 7 13 0' : 'M28 43q5-3 10 0'}" fill="none" stroke="#141a3a" stroke-width="2.4" stroke-linecap="round"/><circle cx="25" cy="39" r="2.4" fill="#ff8fb1" opacity=".7"/><circle cx="42" cy="39" r="2.4" fill="#ff8fb1" opacity=".7"/></g></svg>`;
function toast(t){ const d = document.createElement('div'); d.className = 'toast pop'; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2600); }

const normA = s => String(s).toLowerCase().replace(/[\s €]/g, '').replace(/,/g, '.').replace(/−/g, '-').replace(/\.$/, '');
function numA(s){ const m = s.match(/^(-?\d+(?:\.\d+)?)(?:\/(-?\d+(?:\.\d+)?))?$/); if (!m) return null; return m[2] ? +m[1] / +m[2] : +m[1]; }
function check(given, want){
  const g = normA(given), w = normA(want);
  if (!g) return false;
  if (g === w) return true;
  const b = numA(w); if (b === null) return false;
  const a = numA(g.replace(/[a-zéèàûôç²³°%h]+$/i, ''));
  return a !== null && Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
}

/* ---------- leçons ajoutées (format texte) ---------- */
function parse(src){
  const out = []; let cur = null;
  for (const raw of String(src).split(/\r?\n/)){
    const l = raw.trim();
    if (l.startsWith('#')){ cur = {title:l.replace(/^#+\s*/, '') || 'Sans titre', text:[], qs:[]}; out.push(cur); continue; }
    if (!l && !cur) continue;
    if (!cur){ cur = {title:'Sans titre', text:[], qs:[]}; out.push(cur); }
    if (/^(th[èe]me|niveau)\s*:/i.test(l)) continue;
    if (l.startsWith('?')){
      const q = l.slice(1).trim(); const opts = [...q.matchAll(/\[(\*?)([^\]]+)\]/g)];
      if (opts.length >= 2){ cur.qs.push({q:q.replace(/\[[^\]]*\]/g, '').trim(), opts:opts.map(o => ({t:o[2].trim(), ok:!!o[1]}))}); continue; }
      let i = q.lastIndexOf('→'), w = 1; if (i < 0){ i = q.lastIndexOf('->'); w = 2; } if (i < 0){ i = q.lastIndexOf('='); w = 1; }
      if (i > 0) cur.qs.push({q:q.slice(0, i).trim(), a:q.slice(i + w).trim()});
      continue;
    }
    cur.text.push(l);
  }
  return out.filter(x => x.text.some(Boolean) || x.qs.length);
}

/* ---------- état ---------- */
const COLORS = ['#1b2fa6', '#e0343f', '#0f8a5f', '#d9480f', '#7b2cbf', '#0077b6'];
let profiles = store.get('mm-profiles', []);
let cur = store.get('mm-cur', null);
let mine = store.get('mm-mine2', []);              // {id, level, src}
let db = null, uid = null, sampleFn = null;
let unlocked = store.get('mm-unlock', {});
const FREE = true; // site gratuit : tout est ouvert (mettre false pour réactiver les codes des manuels)
const isOpen = id => FREE || !!unlocked[id];
let CODES = null;
if (!FREE) fetch('codes.json').then(r => r.ok ? r.json() : null).then(j => { CODES = j; }).catch(() => {});
async function tryCode(raw){
  const c = String(raw).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const m = c.match(/^MM(CP|CE1|CE2|CM1|CM2|6E)[A-Z0-9]{8}$/);
  if (!m) return {ok:false, msg:'Ce code n\'a pas le bon format. Exemple : MM-CE2-AB3K-7QXT'};
  if (!CODES || !crypto?.subtle) return {ok:false, msg:'Vérification impossible pour le moment. Réessaie dans un instant.'};
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(c));
  const hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 20);
  const lv = {CP:'cp', CE1:'ce1', CE2:'ce2', CM1:'cm1', CM2:'cm2', '6E':'6e'}[m[1]];
  if (!(CODES[lv] || []).includes(hex)) return {ok:false, msg:'Code inconnu. Vérifie les lettres et les chiffres au dos du manuel.'};
  unlocked[lv] = dayKey(); store.set('mm-unlock', unlocked);
  return {ok:true, lv, msg:`Manuel ${LV(lv).name} activé : toutes les leçons sont ouvertes.`};
}
const kid = () => profiles.find(p => p.id === cur) || null;
const PDEF = () => ({xp:0, stars:{}, streak:{last:'', n:0}, daily:'', days:{}, hist:[]});
const PK = id => ({...PDEF(), ...store.get('mm-p-' + id, {})});
const P = () => PK(cur);
const saveP = p => store.set('mm-p-' + cur, p);
const ctrl = k => ({limit:0, from:0, to:24, lock:false, pause:'', ...(k && k.ctrl || {})});
function logDay(f){ if (!cur) return; const p = P(); const d = p.days[dayKey()] || {sec:0, q:0, ok:0}; const b0 = {q:d.q, ok:d.ok}; const t = totals(p); f(d); t.q += d.q - b0.q; t.ok += d.ok - b0.ok; p.days[dayKey()] = d; const keys = Object.keys(p.days); if (keys.length > 40) delete p.days[keys[0]]; saveP(p); }
const LV = id => LEVELS.find(l => l.id === id) || unavailable(id);
const streakNow = p => (p.streak.last === dayKey() || p.streak.last === dayKey(-1)) ? p.streak.n : 0;
function addXp(n){
  if (!cur) return; const p = P(); p.xp += n;
  if (p.streak.last !== dayKey()) p.streak = {last:dayKey(), n:p.streak.last === dayKey(-1) ? p.streak.n + 1 : 1};
  p.best = Math.max(p.best || 0, p.streak.n);
  saveP(p); renderChip();
}
/* toutes les étapes d'un niveau, unités du manuel + leçons ajoutées */
function units(lv){
  const U = lv.units.map((u, ui) => ({u:u.u, s:u.s, items:u.items.map((it, ii) => ({key:it[5] || lv.id + ':' + ui + ':' + ii, n:it[0], title:it[1], gen:it[2], retiens:it[3], page:it[4], ui, locked:ui > 0 && !isOpen(lv.id)}))}));
  const extra = mine.filter(m => m.level === lv.id && !m.archived).map(m => { const l = parse(m.src)[0]; return l && {key:'m:' + m.id, n:'+', title:l.title, custom:l, retiens:l.text.join('\n')}; }).filter(Boolean);
  if (extra.length) U.push({u:'+', s:0, items:extra, custom:true});
  return U;
}
const lessonCount = lv => units(lv).reduce((s, u) => s + u.items.length, 0);
const starsOf = (lv, p) => units(lv).reduce((s, u) => s + u.items.reduce((t, it) => t + (p.stars[it.key] || 0), 0), 0);

/* photo de profil : recadrée en carré, réduite, gardée sur l'appareil */
async function photoData(file){
  const bmp = await createImageBitmap(file); const m = Math.min(bmp.width, bmp.height);
  const c = document.createElement('canvas'); c.width = c.height = 200;
  c.getContext('2d').drawImage(bmp, (bmp.width - m) / 2, (bmp.height - m) / 2, m, m, 0, 0, 200, 200);
  return c.toDataURL('image/jpeg', .82);
}
const okPhoto = u => typeof u === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(u);
const avStyle = k => okPhoto(k.photo) ? `background:${esc(k.color)} url(${k.photo}) center/cover` : `background:${esc(k.color)}`;
const avTxt = k => okPhoto(k.photo) ? '' : esc(k.name[0].toUpperCase());
function renderChip(){
  const k = kid(); const p = P();
  $('chip-av').textContent = k ? (okPhoto(k.photo) ? '' : k.name[0].toUpperCase()) : '?'; const ca = $('chip-av').style; ca.backgroundColor = k ? k.color : '#1b2fa6'; ca.backgroundImage = k && okPhoto(k.photo) ? `url(${k.photo})` : 'none'; ca.backgroundSize = 'cover'; ca.backgroundPosition = 'center';
  $('chip-name').textContent = k ? k.name : 'Se connecter';
  $('logout').classList.toggle('hide', !k); $('chip').href = k ? '#moi' : '#profils';
  $('chip-xp').textContent = k ? p.xp + ' pts' : '';
}

/* ---------- accueil ---------- */
function renderHome(){
  const k = kid(), p = P();
  $('hello').textContent = k ? 'Bonjour ' + k.name + ' ! Choisis ton année' : 'Choisis ton année';
  $('covers').innerHTML = LEVELS.map(lv => { const tot = lessonCount(lv), st = starsOf(lv, p);
    const locked = k && ctrl(k).lock && k.level !== lv.id;
    return `<button class="cover${locked ? ' locked' : ''}" style="--c:${lv.color}" data-lv="${lv.id}"${locked ? ' aria-disabled="true"' : ''}><span class="bg" aria-hidden="true">${esc(lv.short)}</span>${k && k.level === lv.id ? '<span class="mine">Mon année</span>' : locked ? '<span class="mine">Verrouillé</span>' : ''}<span class="lv">${esc(lv.short)}</span><span class="nm">${esc(lv.name)} du primaire</span><small>${lv.units.length} unités · ${tot} étapes · ${st} ★ sur ${tot * 3}</small><span class="meter"><i style="width:${Math.round(100 * st / (tot * 3))}%"></i></span></button>`; }).join('');
  $('s-xp').textContent = p.xp; $('s-lvl').textContent = 'points · niveau ' + (Math.floor(p.xp / 100) + 1);
  $('s-bar').style.width = (p.xp % 100) + '%';
  $('s-streak').textContent = streakNow(p);
  $('s-stars').textContent = LEVELS.reduce((s, lv) => s + starsOf(lv, p), 0);
  renderDaily(); if(!k || LV(k.level))renderStrip();else $('mystrip').classList.remove('hide'); V.home(k);
}
$('covers').addEventListener('click', e => { const b = e.target.closest('[data-lv]'); if (!b) return; if (b.classList.contains('locked')){ toast('Cette année est verrouillée par un adulte.'); return; } location.hash = b.dataset.lv; });

function renderDaily(){
  const box = $('daily'); box.removeAttribute('data-done');
  const k = kid(); const lv = k ? LV(k.level) : LV(V.lastLevel) || LEVELS[0];
  if (!lv || hiddenBook(lv.id)) { box.innerHTML='<p>Cette année est indisponible.</p>';return; } const p = P();
  const items = units(lv).flatMap(u => u.items).filter(it => it.gen && !it.gen.startsWith('eval') && !it.locked);
  if (cur && blockReason(kid())){ box.innerHTML = `<div class="row" style="gap:16px">${mina(56, false)}<div><p class="kicker">Défi du jour</p><p class="qbig" style="margin:0">Pause pour aujourd'hui.</p></div></div>`; return; }
  if (p.daily === dayKey()){ box.innerHTML = `<div class="row" style="gap:16px">${mina(56)}<div><p class="kicker">Défi du jour</p><p class="qbig" style="margin:0">Fait ! Reviens demain.</p></div></div>`; return; }
  let h = 0; for (const c of dayKey() + (cur || '')) h = (h * 31 + c.charCodeAt(0)) % 100003;
  const ordered=seqLocked(lv,k);for(let i=items.length-1;i>=0;i--)if(ordered.has(items[i].key))items.splice(i,1);if(!items.length){box.textContent='Pas encore de défi pour cette année.';return;} const it=items[h % items.length];const q=V.daily(it.gen);
  box.innerHTML = `<p class="kicker">Défi du jour · ${esc(lv.name)} · ${esc(it.title)} · +20 points</p>` + qHtml(q);
  qWidget(q, box, ok => { if (!cur) return; const p2 = P(); p2.daily = dayKey(); if (ok) p2.dailyOk = (p2.dailyOk || 0) + 1; saveP(p2); logDay(d => { d.q++; if (ok) d.ok++; }); if (ok){ addXp(20); box.classList.add('pop'); } checkBadges(); });
}

/* ---------- questions ---------- */
function qHtml(q){
  return (q.svg ? `<div class="pic">${q.svg}</div>` : '') + (q.html ? `<div class="scroll">${q.html}</div>` : '') +
    `<div class="qline"><button type="button" class="say" aria-label="Écouter la question">${SPK}</button><p class="qbig">${esc(q.q)}</p></div>` + (q.opts
    ? `<div class="row">${q.opts.map(o => `<button class="opt">${esc(o.t)}</button>`).join('')}</div>`
    : `<div class="row"><input type="text" class="ans" aria-label="Ta réponse" placeholder="?" autocomplete="off" inputmode="${/^[\d\s ,.−/-]+$/.test(q.a) ? 'decimal' : 'text'}">${q.unit ? `<span class="unitlab">${esc(q.unit)}</span>` : ''}<button class="go">Vérifier</button></div>`) +
    `<p class="fb" aria-live="polite"></p>`;
}
/* ---------- lecture à voix haute ---------- */
const SPK = `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
let frVoice = null;
const pickVoice = () => { try { const v = speechSynthesis.getVoices(); frVoice = v.find(x => /^fr[-_](FR|MA)/i.test(x.lang)) || v.find(x => /^fr/i.test(x.lang)) || null; } catch (e) {} };
if ('speechSynthesis' in window){ pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
const UNITS_SAY = [['km/h', 'kilomètres par heure'], ['g/cm³', 'grammes par centimètre cube'], ['cm²', 'centimètres carrés'], ['dm²', 'décimètres carrés'], ['m²', 'mètres carrés'], ['cm³', 'centimètres cubes'], ['dm³', 'décimètres cubes'], ['m³', 'mètres cubes'], ['km', 'kilomètres'], ['hm', 'hectomètres'], ['dam', 'décamètres'], ['dm', 'décimètres'], ['cm', 'centimètres'], ['mm', 'millimètres'], ['kg', 'kilogrammes'], ['hg', 'hectogrammes'], ['dag', 'décagrammes'], ['hl', 'hectolitres'], ['dl', 'décilitres'], ['cl', 'centilitres'], ['ml', 'millilitres'], ['DH', 'dirhams'], ['ha', 'hectares'], ['Ko', 'kilooctets'], ['Mo', 'mégaoctets'], ['Go', 'gigaoctets'], ['To', 'téraoctets'], ['min', 'minutes']];
function speakable(t){
  let s = String(t).replace(/(\d)[   ](?=\d{3}\b)/g, '$1');
  s = s.replace(/=\s*\?/g, '= combien').replace(/\?\s*(?=[×÷+−=/])/g, 'combien ').replace(/([×÷+−])\s*\?/g, '$1 combien');
  for (const [u, w] of UNITS_SAY) s = s.split(new RegExp('(?<=\\d|\\s)' + u.replace(/[/]/g, '\\/') + '(?![\\wÀ-ÿ])')).join(' ' + w);
  s = s.replace(/(\d+)\/(\d+)/g, '$1 sur $2').replace(/×/g, ' fois ').replace(/÷/g, ' divisé par ').replace(/−/g, ' moins ').replace(/\+/g, ' plus ').replace(/=/g, ' égale ')
    .replace(/</g, ' plus petit que ').replace(/>/g, ' plus grand que ').replace(/…/g, ' ... ').replace(/²/g, ' au carré').replace(/³/g, ' au cube').replace(/%/g, ' pour cent').replace(/°/g, ' degrés').replace(/π/g, 'pi');
  return s.replace(/(\d+) h\b/g, '$1 heures').replace(/\s+/g, ' ');
}
function say(text){ V.read(text); }
const qSpeech = q => q.q + (q.opts ? '. Choisis : ' + q.opts.map(o => o.t).join(', ou ') + '.' : '');
const autoRead = () => { const k = kid(); return !!k && (k.autoRead ?? ['cp', 'ce1'].includes(k.level)); };
const CHEERS = ['Bravo !', 'Super !', 'Génial !', 'Bien joué !', 'Exact !', 'Parfait !'];
function qWidget(q, box, onDone){
  const fb = box.querySelector('.fb');
  const done = (ok, msg) => { fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.textContent = msg; if (!ok && q.hint){ const h = document.createElement('span'); h.className = 'hint'; h.textContent = 'Rappel : ' + q.hint; fb.appendChild(h); } onDone(ok); V.answer(box,ok); };
  box.querySelector('.say')?.addEventListener('click', () => say(qSpeech(q)));
  if (q.opts){
    box.querySelectorAll('button.opt').forEach((b, i) => b.addEventListener('click', () => {
      if (box.dataset.done) return; box.dataset.done = 1;
      const ok = q.opts[i].ok;
      box.querySelectorAll('button.opt').forEach((x, j) => { if (q.opts[j].ok) x.classList.add('good'); x.disabled = true; });
      if (!ok) b.classList.add('bad');
      done(ok, ok ? CHEERS[Math.floor(Math.random() * CHEERS.length)] + ' +10' : 'Presque ! La bonne réponse est : ' + q.opts.find(o => o.ok).t + '.');
    }));
  } else {
    const inp = box.querySelector('input'), go = box.querySelector('.go');
    const submit = () => {
      if (box.dataset.done || !inp.value.trim()) return; box.dataset.done = 1;
      const ok = check(inp.value, q.a); inp.disabled = true; go.disabled = true;
      done(ok, ok ? CHEERS[Math.floor(Math.random() * CHEERS.length)] + ' +10' : 'Presque ! La réponse était : ' + q.a + (q.unit ? ' ' + q.unit : ''));
    };
    go.addEventListener('click', submit);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
  }
}

/* ---------- niveau : chemin ---------- */
const WAVE = [0, 6, 10, 6, 0, -6, -10, -6];
let curLevel = null;
function renderLevel(id){
  const lv = LV(id); curLevel = lv; V.lastLevel = lv.id; const p = P();
  document.documentElement.style.setProperty('--lv', lv.color);
  $('lv-title').textContent = lv.short + ' · ' + lv.name + ' du primaire';
  const tot = lessonCount(lv);
  $('lv-act').classList.toggle('hide', isOpen(lv.id));
  $('lv-compris').href = '#compris/' + lv.id; $('lv-compris').classList.toggle('hide', !COMPRIS_V[lv.id]);
  $('lv-mental').href = '#mental/' + lv.id; $('lv-mental').classList.toggle('hide', !MENTAL_V[lv.id]);
  $('act-fb').textContent = '';
  $('lv-sub').textContent = `${tot} étapes · ${starsOf(lv, p)} étoiles sur ${tot * 3}. Lis « Je retiens », puis gagne jusqu'à 3 étoiles par leçon.`;
  $('lv-legend').innerHTML = `<span><i style="background:var(--ok,#0f8a5f)"></i>Terminée (✓)</span><span><i style="background:var(--lv)"></i>Disponible</span><span><i style="background:var(--lock)"></i>Verrouillée</span>` + (kid() && ctrl(kid()).order ? '<span>· Les leçons s\'ouvrent dans l\'ordre</span>' : '');
  const U = units(lv);
  $('lv-jump').innerHTML = U.map((u, i) => `<a href="#${lv.id}" data-jump="u${i}">${u.custom ? 'Leçons ajoutées' : 'Unité ' + esc(u.u)}</a>`).join('');
  let nextSet = false, k = 0; const seq = seqLocked(lv, kid());
  $('lv-units').innerHTML = U.map((u, ui) => `<div class="unit" id="u${ui}"><div class="unit-h"><h3>${u.custom ? 'Leçons ajoutées' : 'Unité ' + esc(u.u)}</h3><small>${u.custom ? 'depuis l\'espace adulte' : u.s === 1 ? '1er semestre' : '2e semestre'}</small></div><div class="path">` +
    u.items.map((it, ii) => {
      const st = p.stars[it.key]; const isEv = it.gen && it.gen.startsWith('eval');
      const lk = it.locked || seq.has(it.key);
      const next = !st && !nextSet && !lk; if (next) nextSet = true;
      const cls = (isEv ? 'ev' : '') + (lk ? ' lockd' : '') + (st ? ' done' : '');
      return `<div class="stone" style="--x:${WAVE[(k++) % WAVE.length]}">
        <button class="node ${cls} ${next ? 'next' : st === undefined && !isEv ? 'todo' : ''}" data-u="${ui}" data-i="${ii}" aria-label="${esc(it.title)}${lk ? ' (verrouillée)' : st ? ' (terminée)' : ' (disponible)'}">${lk ? LOCK : isEv ? '★' : esc(it.n)}</button>
        ${starsHtml(st || 0)}
        <div class="lab">${esc(it.title)}${it.page ? `<small>Manuel p. ${it.page}</small>` : ''}</div>
        ${next ? `<div class="bubble">${mina(44)}<span>${Object.keys(p.stars).some(x => x.startsWith(lv.id)) ? 'À toi !' : 'On commence ?'}</span></div>` : ''}
      </div>`; }).join('') + '</div></div>').join('');
}
const LOCK = `<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>`;
$('act-form').addEventListener('submit', async e => { e.preventDefault(); const r = await tryCode($('act-code').value); const fb = $('act-fb'); fb.className = 'fb ' + (r.ok ? 'ok' : 'no'); fb.textContent = r.msg;
  if (r.ok){ $('act-code').value = ''; toast(r.msg); if (r.lv !== curLevel.id) location.hash = r.lv; else renderLevel(r.lv); } });
$('lv-jump').addEventListener('click', e => { const a = e.target.closest('[data-jump]'); if (!a) return; e.preventDefault(); $(a.dataset.jump)?.scrollIntoView({behavior:'smooth'}); });
$('lv-units').addEventListener('click', e => { const b = e.target.closest('.node'); if (!b) return; const U = units(curLevel);
  const itc = U[+b.dataset.u].items[+b.dataset.i]; if (seqLocked(curLevel, kid()).has(itc.key)){ toast('Termine d\'abord la leçon d\'avant pour ouvrir celle-ci.'); return; }
  if (itc.locked){ toast('Cette leçon s\'ouvre avec le code de ton manuel.'); window.scrollTo(0, 0); $('act-code').focus(); return; } openLesson(U[+b.dataset.u].items[+b.dataset.i], U[+b.dataset.u], curLevel); });

/* ---------- leçon ---------- */
let backHash = 'accueil';
const ideaHtml = t => String(t).split('\n').filter(Boolean).map(l => /^exemple/i.test(l) ? `<p><span class="ex">${esc(l)}</span></p>` : `<p>${esc(l)}</p>`).join('');
function makeQs(it, unit, lv){
  if (it.custom) return it.custom.qs.map(q => q.opts ? {...q, opts:shuf(q.opts)} : q);
  let keys = [it.gen], n = 10;
  if (it.gen.startsWith('eval')){
    n = 10; const all = units(lv).filter(u => !u.custom);
    const pool = it.gen === 'eval' ? unit.items : it.gen === 'evalS' ? all.filter(u => u.s === unit.s).flatMap(u => u.items) : all.flatMap(u => u.items);
    keys = pool.filter(x => x.gen && !x.gen.startsWith('eval')).map(x => x.gen);
  }
  const out = [], seen = new Set();
  for (let t = 0; out.length < n && t < 60; t++){ const q = mmQuestion(keys[(out.length + t) % keys.length]); if (seen.has(q.q) && t < 50) continue; seen.add(q.q); out.push(q); }
  const hint = String(it.retiens || '').split('\n').map(x => x.trim()).find(x => x && !/^exemple/i.test(x)) || '';
  const d = getDiff();
  return (it.gen.startsWith('eval') ? shuf(out) : out).map(q => ({...adapt(q, d), hint:it.gen.startsWith('eval') ? '' : hint}));
}
let curView = '';
/* Page « Espace élève » (#eleve) : c'est elle qu'ouvre le QR code imprimé (micromath.ma/eleve).
   Mêmes liens que la liste du menu, plus le chemin des leçons. */
function renderEleve(){
  const k = kid(), lv = k && LV(k.level);
  const lecons = `<a href="#${lv ? (lv.id === '6e' ? 'ce6' : lv.id) : 'accueil'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.7l-5.4 3 1.1-6.1L3.2 9.4l6.1-.8z"/></svg><span><b>Mes leçons</b><small>${lv ? esc(lv.name) : 'Choisis ton année'}</small></span></a>`;
  $('eleve-box').innerHTML = lecons + [...$('esp-eleve').querySelectorAll('a:not(.hide)')].map(a => `<a href="${a.getAttribute('href')}">${a.innerHTML}</a>`).join('');
}
function show(v){
  V.enter(v);
  curView = v;
  $('fab-back').classList.toggle('hide', v === 'accueil' || v === 'pause');
  for (const k of ['manuel','android','eleve','compris','mental','accueil', 'level', 'lesson', 'profils', 'adulte', 'pause', 'reference', 'collections', 'moi', 'verifier']) $('v-' + k).classList.toggle('hide', k !== v);
  for (const [n, on] of [['nav-accueil', v === 'accueil'], ['nav-adulte', v === 'adulte'], ['chip', v === 'profils' || v === 'moi'], ['nav-reference', v === 'reference'], ['nav-collections', v === 'collections'], ['nav-compris', v === 'compris'], ['nav-mental', v === 'mental']]) { if (on) $(n).setAttribute('aria-current', 'page'); else $(n).removeAttribute('aria-current'); }
}
function openLesson(it, unit, lv){
  if (!it.preview && hiddenBook(lv.id)){V.missing();return;}
  if (!it.preview && (it.locked || seqLocked(lv,kid()).has(it.key) || (kid() && ctrl(kid()).lock && kid().level!==lv.id))){toast('Cette leçon est verrouillée.');return;}
  const returnToBook=curView==='manuel',fromHome=curView==='accueil';
  V.beforeLesson(it,lv);
  if (!it.preview && cur && blockReason(kid())){ showPause(); return; }
  show('lesson'); window.scrollTo(0, 0);
  document.documentElement.style.setProperty('--lv', lv.color);
  backHash = returnToBook?'manuel':fromHome?'accueil':lv.id;
  const box = $('lesson-box'); const res = []; let qs = [];
  const isEv = it.gen && it.gen.startsWith('eval');
  const meta = `${esc(lv.short)} · ${unit.custom ? 'Leçon ajoutée' : 'Unité ' + esc(unit.u)}${isEv ? '' : ' · Leçon ' + esc(it.n)}${it.page ? ' · Manuel p. ' + it.page : ''}`;
  const cHash = isEv || it.custom ? '' : C.hash(it, lv);
  const mHash = isEv || it.custom ? '' : CM.hash(it, lv);
  const comprisBtn = (cHash ? ` <button type="button" class="ghost cp-more" data-compris>J’ai compris !<small>Exercices corrigés</small></button>` : '') + (mHash ? ` <button type="button" class="ghost cp-more" data-mental>Calcul mental<small>Avec le son</small></button>` : '');
  box.onclick = e => { if (e.target.closest('[data-compris]')) location.hash = cHash; if (e.target.closest('[data-mental]')) location.hash = mHash; };
  const start = () => { qs = makeQs(it, unit, lv); res.length = 0; step(0); };
  const step = i => { V.stop();
    const dots = `<div class="dots">${qs.map((_, j) => `<i class="${j < i ? (res[j] ? 'ok' : 'no') : j === i ? 'cur' : ''}"></i>`).join('')}</div>`;
    if (i === -1){
      box.innerHTML = `<p class="kicker">${meta}</p><h2>${esc(it.title)}</h2>` + (isEv
        ? `<div class="idea"><p>Un mélange de questions sur ${it.gen === 'eval' ? 'toute l\'unité' : it.gen === 'evalS' ? 'tout le semestre' : 'toute l\'année'}. Prends ton temps !</p></div><button id="start" style="margin-top:8px">Je commence (10 questions)</button>`
        : `<span class="retiens">Je retiens</span> <button type="button" class="say small" id="say-ret" aria-label="Écouter « Je retiens »">${SPK}</button><div class="idea">${ideaHtml(it.retiens)}</div>` + (it.custom && !it.custom.qs.length ? '' : `<div class="diff"><span>Difficulté :</span><div class="seg" id="diff" role="group" aria-label="Difficulté">${DIFF.map(([v, t]) => `<button type="button" data-d="${v}" aria-pressed="${getDiff() === v}">${t}</button>`).join('')}</div></div><button id="start" style="margin-top:8px">Je m'entraîne (${it.custom ? it.custom.qs.length : 10} questions)</button>`) + comprisBtn);
      $('start')?.addEventListener('click', start); V.lesson(box,it,lv);
      $('diff')?.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; setDiff(b.dataset.d); $('diff').querySelectorAll('[data-d]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
      $('say-ret')?.addEventListener('click', () => say(it.title + '. ' + String(it.retiens).replace(/\n/g, '. ')));
      return;
    }
    if (i >= qs.length){
      const sc = res.filter(Boolean).length, n = qs.length, stars = sc >= n ? 3 : sc >= Math.ceil(n * .75) ? 2 : sc >= Math.ceil(n / 2) ? 1 : 0;
      let bonus = 0;
      if (cur && !it.preview){ const p = P(); p.stars[it.key] = Math.max(p.stars[it.key] || 0, stars); p.hist.unshift({key:it.key, lv:lv.id, title:it.title, sc, n, stars, at:Date.now()}); p.hist = p.hist.slice(0, 40); saveP(p); if (sc === n){ bonus = 5; addXp(5); } checkBadges(); const kk = kid(); if (kk && kk.level === lv.id && !(P().certs || []).some(c => c.lv === lv.id) && certStatus(kk, lv.id).ok) setTimeout(() => toast('Bravo ! Ton certificat de ' + lv.name + ' t\'attend dans « Mon espace ».'), 400); }
      box.innerHTML = `<div class="end pop">${mina(110, sc * 2 >= n)}<div><p class="kicker">${esc(it.title)}</p>${starsHtml(stars)}
        <p class="qbig" style="margin:8px 0">${sc} / ${n} · ${sc === n ? 'Parfait !' : sc * 2 >= n ? 'Bien joué !' : 'On réessaie ?'}</p>
        <p class="xp">${cur ? '+' + (sc * 10 + bonus) + ' points' + (bonus ? ' (dont 5 de bonus sans faute)' : '') : 'Crée un profil pour garder tes étoiles.'}</p></div></div>${dots}
        <div class="row"><button id="cont">${it.preview ? 'Retour à l\'espace adulte' : backHash==='manuel'?'Retour au manuel':backHash==='accueil'?'Accueil':'Continuer le chemin'}</button><button class="ghost" id="again">Recommencer</button>${isEv ? '' : '<button class="ghost" id="reread">Relire « Je retiens »</button>'}${comprisBtn}</div>`;
      $('cont').addEventListener('click', () => { if (location.hash.slice(1) === backHash) route(); else location.hash = backHash; });
      $('again').addEventListener('click', start);
      $('reread')?.addEventListener('click', () => step(-1)); return;
    }
    box.removeAttribute('data-done');
    box.innerHTML = `<p class="kicker">${esc(it.title)} · question ${i + 1} sur ${qs.length}</p>${dots}` + qHtml(qs[i]) + `<button class="hide" id="next" style="margin-top:6px">${i + 1 < qs.length ? 'Question suivante' : 'Voir mon score'}</button>`;
    qWidget(qs[i], box, ok => { res[i] = ok; if (!it.preview) logDay(d => { d.q++; if (ok) d.ok++; }); if (ok && !it.preview) addXp(10); $('next').classList.remove('hide'); $('next').focus(); });
    $('next').addEventListener('click', () => step(i + 1));
    if(!isEv && !it.preview) V.help(box, qs[i], it, lv);
    box.querySelector('input')?.focus();

  };
  step(-1);
}
$('back').addEventListener('click', () => { if (location.hash.slice(1) === backHash) route(); else location.hash = backHash; });

$('fab-back').addEventListener('click', () => {
  try { speechSynthesis.cancel(); } catch (e) {}
  const to = curView === 'lesson' ? backHash : 'accueil';
  if (location.hash.slice(1) === to) route(); else location.hash = to;
});
/* ---------- profils ---------- */
let newColor = COLORS[0], newPhoto = null;
function showNewPhoto(){ const v = $('kid-photo-prev'); v.style.background = newPhoto ? `url(${newPhoto}) center/cover` : 'var(--lock)'; v.textContent = newPhoto ? '' : '+'; $('kid-photo-del').classList.toggle('hide', !newPhoto); }
$('kid-photo').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { newPhoto = await photoData(f); } catch (err) { toast('Impossible de lire cette photo.'); } showNewPhoto(); });
$('kid-photo-del').addEventListener('click', () => { newPhoto = null; showNewPhoto(); });
const levelOpts = sel => (hiddenBook(sel)?[LV(sel),...LEVELS]:LEVELS).map(l => `<option value="${l.id}"${l.id === sel ? ' selected' : ''}>${esc(l.name)} (${esc(l.short)})</option>`).join('');
$('kid-level').innerHTML = levelOpts(LEVELS[0].id); $('ad-level').innerHTML = levelOpts(LEVELS[0].id);
function renderKids(){
  $('kids').innerHTML = profiles.map(k => { const p = store.get('mm-p-' + k.id, {xp:0}); const lv = LV(k.level);
    return `<div class="kidwrap"><button class="kid" data-k="${esc(k.id)}"><span class="av" style="${avStyle(k)}">${avTxt(k)}</span>${esc(k.name)}<small>${esc(lv ? lv.name : '')} · ${p.xp} points</small></button></div>`; }).join('') +
    `<button class="kid add" id="add-kid"><span class="av" style="background:var(--lock);color:var(--soft)">+</span>Ajouter un enfant<small>prénom, année, photo</small></button>`;
  $('swatches').innerHTML = COLORS.map(c => `<button type="button" style="background:${c}" aria-label="Couleur" aria-pressed="${c === newColor}" data-c="${c}"></button>`).join('');
}
$('kids').addEventListener('click', e => {
  if (e.target.closest('#add-kid')){ $('newkid').classList.remove('hide'); $('kid-name').focus(); return; }
  const b = e.target.closest('[data-k]'); if (!b) return;
  const k = profiles.find(x => x.id === b.dataset.k);
  if (k && k.code){ loginKid = k.id; $('kl-title').textContent = 'Bonjour ' + k.name + ' !'; $('kl-msg').textContent = ''; $('kl-code').value = ''; $('kidlogin').classList.remove('hide'); $('kl-code').focus(); return; }
  logIn(b.dataset.k);
});
let loginKid = null;
function logIn(id){ cur = id; store.set('mm-cur', cur); $('kidlogin').classList.add('hide'); renderChip(); toast('Connecté : ' + kid().name); if (location.hash.slice(1) === (kid().level||'accueil')) route(); else location.hash = kid().level || 'accueil'; }
$('kidlogin').addEventListener('submit', async e => { e.preventDefault(); const k = profiles.find(x => x.id === loginKid); if (!k) return;
  if (await codeOk($('kl-code').value.trim(), k.code)) logIn(k.id); else { $('kl-msg').textContent = 'Ce n\'est pas le bon code. Demande à un adulte.'; $('kl-code').value = ''; } });
$('kl-cancel').addEventListener('click', () => $('kidlogin').classList.add('hide'));
$('logout').addEventListener('click', () => { const k = kid(); try { speechSynthesis.cancel(); } catch (err) {} cur = null; store.set('mm-cur', null); renderChip(); toast(k ? 'À bientôt ' + k.name + ' !' : 'Déconnecté'); location.hash = 'profils'; });
$('swatches').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b){ newColor = b.dataset.c; renderKids(); } });
$('kid-cancel').addEventListener('click', () => $('newkid').classList.add('hide'));
$('newkid').addEventListener('submit', e => {
  e.preventDefault(); const name = $('kid-name').value.trim(); if (!name){ $('kid-name').focus(); return; }
  const k = {id:'k' + Date.now().toString(36), name, color:newColor, level:$('kid-level').value}; if (newPhoto) k.photo = newPhoto; profiles.push(k); store.set('mm-profiles', profiles);
  cur = k.id; store.set('mm-cur', cur); $('kid-name').value = ''; $('newkid').classList.add('hide');
  newColor = COLORS[profiles.length % COLORS.length]; newPhoto = null; showNewPhoto(); renderChip(); location.hash = k.level;
});

/* ---------- espace adulte ---------- */
const src = $('src');
src.value = store.get('mm-draft2', null) ?? `# Le double et la moitié
Le double d'un nombre, c'est ce nombre + lui-même. La moitié, c'est le partager en 2 parts égales.
Exemple : le double de 6 est 12 ; la moitié de 12 est 6

? Le double de 8 → 16
? La moitié de 20 → 10
? Le double de 15 ? [*30] [25] [20]`;
function renderPreview(){
  store.set('mm-draft2', src.value);
  const L = parse(src.value);
  $('preview').innerHTML = L.length ? L.map(l => `<div><span><b>${esc(l.title)}</b> · ${l.qs.length} question${l.qs.length > 1 ? 's' : ''}${l.text.some(Boolean) ? '' : ' · « Je retiens » manquant'}</span></div>`).join('') : '<p class="note">Commence une leçon par une ligne « # Titre ».</p>';
}
function renderMine(){
  const L = mine.map(d => ({d, l:parse(d.src)[0]})).filter(x => x.l);
  $('mylist').innerHTML = L.length ? '<b>Leçons ajoutées</b>' + L.map(x => `<div><span>${esc(LV(x.d.level)?.short || '')} · ${esc(x.l.title)} · ${x.l.qs.length} q.${x.d.archived ? ' · <i>archivée</i>' : ''}</span><span class="row" style="gap:6px"><button class="ghost small" data-edit="${esc(x.d.id)}">Modifier</button><button class="ghost small" data-dup="${esc(x.d.id)}">Dupliquer</button><button class="ghost small" data-arch="${esc(x.d.id)}">${x.d.archived ? 'Réactiver' : 'Archiver'}</button><button class="del" data-del="${esc(x.d.id)}">Supprimer</button></span></div>`).join('') : '';
}
let editId = null;
$('mylist').addEventListener('click', e => {
  const ed = e.target.closest('[data-edit]'), du = e.target.closest('[data-dup]'), ar = e.target.closest('[data-arch]');
  if (ed){ const m = mine.find(x => x.id === ed.dataset.edit); if (!m) return; editId = m.id; src.value = m.src; $('ad-level').value = m.level; renderPreview(); $('save').textContent = 'Enregistrer les modifications'; $('save-msg').className = 'fb'; $('save-msg').textContent = 'Modification de la leçon en cours.'; src.focus(); return; }
  if (du){ const m = mine.find(x => x.id === du.dataset.dup); if (!m) return; const c = {...m, id:'m' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), src:m.src.replace(/^# (.*)$/m, '# $1 (copie)'), archived:false}; mine.push(c); saveMine([c]).catch(() => {}); renderMine(); toast('Leçon dupliquée'); return; }
  if (ar){ mine = mine.map(x => x.id === ar.dataset.arch ? {...x, archived:!x.archived} : x); saveMine(mine.filter(x => x.id === ar.dataset.arch)).catch(() => {}); renderMine(); toast('Enregistré'); return; }
  const d = e.target.closest('[data-del]'); if (!d) return; if (!d.dataset.sure){ d.dataset.sure = 1; d.textContent = 'Confirmer'; return; } removeMine(d.dataset.del); });
src.addEventListener('input', renderPreview);
let photo = null;
function setPhoto(f){
  if (!f || !f.type.startsWith('image/')) return;
  photo = f; const img = $('ph-img'); img.src = URL.createObjectURL(f); img.classList.remove('hide'); $('ph-txt').classList.add('hide');
  $('transcribe').disabled = !sampleFn; if (sampleFn) $('tr-msg').textContent = '';
}
$('photo').addEventListener('change', e => setPhoto(e.target.files[0]));
const drop = $('drop');
drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); setPhoto(e.dataTransfer.files[0]); });
async function shrink(f){
  try { const bmp = await createImageBitmap(f); const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); return await new Promise(r => c.toBlob(b => r(b || f), 'image/jpeg', .85));
  } catch (e) { return f; }
}
$('transcribe').addEventListener('click', async () => {
  if (!sampleFn || !photo) return;
  const btn = $('transcribe'), msg = $('tr-msg'); btn.disabled = true; msg.textContent = 'Claude lit la page…';
  try {
    const prompt = `Tu transcris une photo de notes manuscrites de mathématiques (école primaire, programme marocain) en leçons pour l'application Micro Math.
Réponds UNIQUEMENT avec le texte au format ci-dessous, en français, sans commentaire ni bloc de code.
# Titre de la leçon
<1 à 3 lignes courtes : l'essentiel à retenir, adapté aux enfants>
Exemple : <un exemple résolu>
? <question à réponse libre> → <réponse courte>
? <question QCM> [*bonne réponse] [mauvaise] [mauvaise]
Plusieurs leçons se suivent, chacune commence par #.
Règles : garde le contenu de l'auteur, corrige seulement l'orthographe évidente. Maths en texte simple (×, ÷, −, ², fractions a/b). Transforme les exercices en lignes « ? ». Si une réponse manque, calcule-la. 3 à 6 questions par leçon. Passage illisible : [illisible].`;
    const r = await sampleFn(prompt, {images:[await shrink(photo)], onText:({text}) => { if (text && text !== 'Thinking...'){ src.value = text; renderPreview(); } }});
    src.value = r.text.replace(/^```\w*\n?|```$/g, '').trim(); renderPreview();
    msg.textContent = 'Transcription terminée. Relis, corrige si besoin, puis ajoute au chemin.';
  } catch (e) {
    msg.textContent = e?.code === 'rate_limited' ? 'Trop de demandes, réessaie dans une minute.' : e?.code === 'not_granted' ? 'Accès à Claude refusé : recopie le texte à droite.' : 'La transcription a échoué. Réessaie ou recopie le texte.';
  }
  btn.disabled = false;
});
async function saveMine(list){
  store.set('mm-mine2', mine);
  if (db && uid) for (const d of list) await db.doc('data/users/' + uid + '/lessons/' + d.id).set({src:d.src, level:d.level, archived:!!d.archived, at:Date.now()});
}
async function removeMine(id){
  mine = mine.filter(d => d.id !== id); store.set('mm-mine2', mine); renderMine();
  try { if (db && uid) await db.doc('data/users/' + uid + '/lessons/' + id).delete(); } catch (e) {}
}
const block = l => ['# ' + l.title, ...l.text, '', ...l.qs.map(q => '? ' + q.q + (q.opts ? ' ' + q.opts.map(o => '[' + (o.ok ? '*' : '') + o.t + ']').join(' ') : ' → ' + q.a))].join('\n');
$('save').addEventListener('click', async () => {
  const L = parse(src.value), m = $('save-msg'), level = $('ad-level').value;
  if (!L.length){ m.className = 'fb no'; m.textContent = 'Rien à ajouter : écris au moins « # Titre » et une question.'; return; }
  if (editId && mine.some(x => x.id === editId)){ const upd = {...mine.find(x => x.id === editId), level, src:block(L[0])}; mine = mine.map(x => x.id === editId ? upd : x); editId = null; $('save').textContent = 'Ajouter au chemin'; try { await saveMine([upd]); } catch (e) {} m.className = 'fb ok'; m.textContent = 'Leçon modifiée.'; renderMine(); return; }
  const add = L.map(l => ({id:'m' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), level, src:block(l)}));
  mine = mine.concat(add);
  try { await saveMine(add); m.className = 'fb ok'; m.textContent = `${add.length} leçon${add.length > 1 ? 's ajoutées' : ' ajoutée'} au chemin de la ${LV(level).name}.`; }
  catch (e) { m.className = 'fb no'; m.textContent = 'Ajoutée sur cet appareil seulement (la sauvegarde en ligne a échoué).'; }
  renderMine();
});
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(src.value); $('save-msg').className = 'fb ok'; $('save-msg').textContent = 'Texte copié.'; }
  catch (e) { src.select(); $('save-msg').className = 'fb'; $('save-msg').textContent = 'Texte sélectionné : copie-le avec Ctrl+C.'; }
});
$('try').addEventListener('click', () => { const l = parse(src.value)[0]; if (!l) return; const lv = LV($('ad-level').value);
  openLesson({key:'preview', n:'+', title:l.title, custom:l, retiens:l.text.join('\n'), preview:true}, {u:'+', custom:true, items:[]}, lv); backHash = 'adulte'; });

/* ---------- contrôle parental ---------- */
function blockReason(k){
  if (!k) return null; const c = ctrl(k); const h = new Date().getHours();
  if (c.pause === dayKey()) return {t:'Pause décidée par un adulte', m:`Les maths reprennent demain. Bravo pour ton travail, ${k.name} !`};
  if (!(c.from === 0 && c.to === 24) && (h < c.from || h >= c.to)) return {t:'Ce n\'est pas l\'heure des maths', m:`Tu peux jouer entre ${c.from} h et ${c.to} h.`};
  if (c.limit){ const d = PK(k.id).days[dayKey()]; if (d && d.sec >= c.limit * 60) return {t:'C\'est l\'heure de la pause !', m:`Tu as fait tes ${c.limit} minutes de maths aujourd'hui. À demain, ${k.name} !`}; }
  return null;
}
let fromPause = false;
function showPause(){ const r = blockReason(kid()) || {t:'Pause', m:''}; $('pause-title').textContent = r.t; $('pause-msg').textContent = r.m; $('pause-mina').innerHTML = mina(90, true); fromPause = true; show('pause'); }
let lastAct = Date.now(), warned = '';
for (const ev of ['pointerdown', 'keydown']) document.addEventListener(ev, () => { lastAct = Date.now(); }, true);
setInterval(() => {
  if (!cur || document.hidden || Date.now() - lastAct > 90000) return;
  if (!['lesson', 'level', 'accueil', 'compris', 'mental'].includes(curView)) return;
  logDay(d => { d.sec += 5; });
  const r = blockReason(kid());
  if (r && curView !== 'lesson') showPause();
  else if (r && warned !== dayKey()){ warned = dayKey(); toast('Temps terminé : finis cette leçon, puis c\'est la pause.'); }
}, 5000);

/* ---------- espace adulte ---------- */
let adultOpen = false, adultTab = 'suivi', adultKid = null, gateMode = '', resetAns = 0;
const updKid = (id, patch) => { profiles = profiles.map(p => p.id === id ? {...p, ...patch, ctrl:{...ctrl(p), ...(patch.ctrl || {})}} : p); store.set('mm-profiles', profiles); renderChip(); };
const mins = s => Math.round((s || 0) / 60);
function renderGate(){
  const has = !!store.get('mm-pin', null);
  gateMode = gateMode === 'reset' ? 'reset' : has ? 'enter' : 'create';
  $('pin').value = ''; $('pin2').value = ''; $('gate-fb').textContent = '';
  $('pin2').classList.toggle('hide', gateMode !== 'create');
  $('forgot').classList.toggle('hide', gateMode !== 'enter');
  $('pin').maxLength = gateMode === 'reset' ? 5 : 4;
  if (gateMode === 'create'){ $('gate-msg').textContent = 'Choisissez un code parent à 4 chiffres, puis confirmez-le.'; $('gate-btn').textContent = 'Créer le code'; }
  else if (gateMode === 'enter'){ $('gate-msg').textContent = 'Entrez votre code parent à 4 chiffres.'; $('gate-btn').textContent = 'Entrer'; }
  else { const a = R(12, 19), b = R(12, 19); resetAns = a * b; $('gate-msg').textContent = `Pour créer un nouveau code, réponds à ce calcul : ${a} × ${b} = ?`; $('gate-btn').textContent = 'Valider'; }
  setTimeout(() => $('pin').focus(), 0);
}
$('forgot').addEventListener('click', () => { gateMode = 'reset'; renderGate(); });
$('gate-form').addEventListener('submit', async e => {
  e.preventDefault(); const v = $('pin').value.trim(), fb = $('gate-fb'); fb.className = 'fb no';
  if (gateMode === 'reset'){ if (+v === resetAns){ store.set('mm-pin', null); gateMode = 'create'; renderGate(); } else fb.textContent = 'Ce n\'est pas le bon résultat.'; return; }
  if (!/^\d{4}$/.test(v)){ fb.textContent = 'Le code doit avoir 4 chiffres.'; return; }
  if (gateMode === 'create'){ if (v !== $('pin2').value.trim()){ fb.textContent = 'Les deux codes ne sont pas identiques.'; return; } store.set('mm-pin', await hashCode(v)); }
  else if (!(await codeOk(v, store.get('mm-pin', null)))){ fb.textContent = 'Code incorrect.'; $('pin').value = ''; return; }
  else if (!String(store.get('mm-pin', '')).startsWith('h:')) store.set('mm-pin', await hashCode(v));
  if(location.hash!=='#adulte')return; adultOpen = true; V.resetFamily(!fromPause); if (fromPause && cur){ adultTab = 'regles'; adultKid = cur; } fromPause = false; renderAdult();
});
$('lock').addEventListener('click', () => { adultOpen = false; location.hash = 'accueil'; });
document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b){ adultTab = b.dataset.tab; renderAdult(); } });
$('kidpick').addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b){ adultKid = b.dataset.pick; renderAdult(); } });

function renderAdult(){
  $('gate').classList.toggle('hide', adultOpen); $('adult').classList.toggle('hide', !adultOpen);
  if (!adultOpen){ renderGate(); return; }
  if(V.family())return;
  document.querySelectorAll('.tabs [data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === adultTab));
  for (const t of ['suivi', 'regles', 'classe', 'reglages', 'manuels', 'ajout']) $('tab-' + t).classList.toggle('hide', t !== adultTab);
  if (!profiles.some(p => p.id === adultKid)) adultKid = cur && profiles.some(p => p.id === cur) ? cur : profiles[0]?.id || null;
  $('kidpick').classList.toggle('hide', ['ajout', 'manuels', 'classe', 'reglages'].includes(adultTab));
  $('kidpick').innerHTML = profiles.map(k => `<button data-pick="${esc(k.id)}" aria-pressed="${k.id === adultKid}"><span class="av" style="${avStyle(k)}">${avTxt(k)}</span>${esc(k.name)}</button>`).join('') + `<a class="btnlink ghost" href="#profils">+ Ajouter un enfant</a>`;
  if (adultTab === 'ajout'){ renderPreview(); renderMine(); return; }
  if (adultTab === 'manuels'){ renderManuels(); return; }
  if (adultTab === 'classe'){ renderClasse(); return; }
  if (adultTab === 'reglages'){ renderReglages(); return; }
  const k = profiles.find(p => p.id === adultKid);
  const box = $('tab-' + adultTab);
  if(k && !LV(k.level) && adultTab==='suivi'){box.innerHTML='<p>Renseignez l’année dans Règles et contrôle.</p>';return;} if (!k){ box.innerHTML = '<div class="box"><p>Aucun profil enfant pour l\'instant. Ajoute un enfant pour voir son suivi et régler son temps de jeu.</p></div>'; return; }
  if (adultTab === 'suivi') renderSuivi(k, box); else renderRegles(k, box);
}

function renderManuels(){
  $('tab-manuels').innerHTML = `<p class="sub">Chaque manuel Micro Math contient un code personnel imprimé. Sans code, seule l'unité I de chaque année est ouverte. Avec le code, toutes les leçons et évaluations de l'année sont disponibles sur cet appareil.</p>
    <form class="row" id="ad-act"><input type="text" id="ad-code" placeholder="MM-CE2-AB3K-7QXT" autocomplete="off" aria-label="Code du manuel" style="width:15em;text-transform:uppercase"><button>Activer</button></form><p class="fb" id="ad-fb"></p>
    <ul class="list" style="max-width:560px">${LEVELS.map(lv => `<li><span><b>${esc(lv.short)}</b> · ${esc(lv.name)}</span><span>${isOpen(lv.id) ? 'Activé' : 'Unité I seulement'}</span></li>`).join('')}</ul>`;
  $('ad-act').addEventListener('submit', async e => { e.preventDefault(); const r = await tryCode($('ad-code').value); if (r.ok){ renderManuels(); } $('ad-fb').className = 'fb ' + (r.ok ? 'ok' : 'no'); $('ad-fb').textContent = r.msg; });
}
function renderSuivi(k, box){
  setTimeout(() => $('print-rep')?.addEventListener('click', () => window.print()), 0);
  const p = PK(k.id), c = ctrl(k), lv = LV(k.level);
  const days = []; for (let i = 6; i >= 0; i--){ const d = new Date(); d.setDate(d.getDate() - i); const key = dayKey(-i); days.push({lab:i === 0 ? 'Aujourd\'hui' : i === 1 ? 'Hier' : d.toLocaleDateString('fr-FR', {weekday:'short', day:'numeric'}), ...(p.days[key] || {sec:0, q:0, ok:0})}); }
  const today = days[6], wk = days.reduce((a, d) => ({sec:a.sec + d.sec, q:a.q + d.q, ok:a.ok + d.ok}), {sec:0, q:0, ok:0});
  const tot = lessonCount(lv), st = starsOf(lv, p);
  const maxS = Math.max(c.limit * 60, ...days.map(d => d.sec), 60);
  const U = units(lv); const byKey = {}; U.forEach(u => u.items.forEach(it => { byKey[it.key] = it; }));
  const review = Object.entries(p.stars).filter(([key, s]) => s <= 1 && byKey[key]).map(([key]) => byKey[key]).slice(0, 6);
  const when = t => { const d = new Date(t), diff = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return diff === 0 ? 'aujourd\'hui' : diff === 1 ? 'hier' : d.toLocaleDateString('fr-FR', {day:'numeric', month:'short'}); };
  const rate = wk.q ? Math.round(100 * wk.ok / wk.q) : null;
  const advice = !wk.q ? `${k.name} n'a pas encore joué cette semaine. Dix minutes par jour suffisent pour progresser.` : rate >= 80 ? `${k.name} réussit très bien (${rate} %). Vous pouvez l'encourager à passer aux leçons suivantes.` : rate >= 50 ? `${k.name} progresse. Les leçons « à revoir » ci-dessous sont un bon point de départ.` : `${k.name} rencontre des difficultés. Relisez ensemble les « Je retiens » des leçons à revoir.`;
  box.innerHTML = `<div class="tiles">
      <div class="tile"><b>${mins(today.sec)} min</b><span>aujourd'hui${c.limit ? ' sur ' + c.limit + ' min permises' : ''}</span></div>
      <div class="tile"><b>${mins(wk.sec)} min</b><span>sur les 7 derniers jours</span></div>
      <div class="tile"><b>${rate === null ? '–' : rate + ' %'}</b><span>de bonnes réponses (${wk.q} questions)</span></div>
      <div class="tile"><b>${st} ★</b><span>sur ${tot * 3} en ${esc(lv.name)}</span></div>
    </div>
    <p class="box" style="margin:0 0 18px"><b>En bref :</b> ${esc(advice)}</p>
    <div class="cols">
      <div class="box"><h3>Temps de jeu, 7 derniers jours</h3><div class="days">${days.map(d => `<div><span>${esc(d.lab)}</span><i class="${c.limit && d.sec >= c.limit * 60 ? 'lim' : ''}" style="width:${Math.round(100 * d.sec / maxS)}%"></i><em>${mins(d.sec)} min</em></div>`).join('')}</div>${c.limit ? `<p class="note">En rouge : limite de ${c.limit} min atteinte.</p>` : ''}</div>
      <div class="box"><h3>Dernières leçons</h3>${p.hist.length ? `<ul class="list">${p.hist.slice(0, 7).map(h => `<li><span>${esc(LV(h.lv)?.short || '')} · ${esc(h.title)}<br><small class="note">${when(h.at)} · ${h.sc}/${h.n}</small></span>${starsHtml(h.stars)}</li>`).join('')}</ul>` : '<p class="note">Aucune leçon terminée pour l\'instant.</p>'}</div>
      <div class="box"><h3>À revoir</h3>${review.length ? `<ul class="list">${review.map(it => `<li><span>${esc(it.title)}${it.page ? `<br><small class="note">Manuel p. ${it.page}</small>` : ''}</span>${starsHtml(p.stars[it.key])}</li>`).join('')}</ul>` : '<p class="note">Rien à revoir : toutes les leçons faites ont au moins 2 étoiles.</p>'}</div>
      ${weeklyHtml(k)}
      ${rewardsHtml(k)}
      <div class="box"><h3>Progression en ${esc(lv.name)}</h3><div class="days">${U.map(u => { const n = u.items.length, s = u.items.reduce((a, it) => a + (p.stars[it.key] || 0), 0); return `<div><span>${u.custom ? 'Ajoutées' : 'Unité ' + esc(u.u)}</span><i style="width:${Math.round(100 * s / (n * 3))}%"></i><em>${s}/${n * 3} ★</em></div>`; }).join('')}</div></div>
    </div>`;
}

function renderRegles(k, box){
  const c = ctrl(k), p = PK(k.id), used = mins(p.days[dayKey()]?.sec);
  const hours = (sel, from) => Array.from({length:from ? 24 : 24}, (_, i) => from ? i : i + 1).map(h => `<option value="${h}"${h === sel ? ' selected' : ''}>${h} h</option>`).join('');
  box.innerHTML = `<div class="form">
    <div class="field"><span>Photo</span><div class="row"><span class="av big" style="${avStyle(k)}">${avTxt(k)}</span><label class="btnlink ghost" for="r-photo">${okPhoto(k.photo) ? 'Changer la photo' : 'Ajouter une photo'}</label><input type="file" id="r-photo" accept="image/*" class="hide">${okPhoto(k.photo) ? '<button type="button" class="ghost" id="r-photo-del">Retirer</button>' : ''}</div><small>La photo reste sur cet appareil, elle n'est envoyée nulle part.</small></div>
    <div class="field"><label for="r-name">Prénom</label><input type="text" id="r-name" maxlength="20" value="${esc(k.name)}"></div>
    <div class="field"><label for="r-level">Année</label><select id="r-level">${LV(k.level)?levelOpts(k.level):'<option value="" selected disabled>Année à renseigner</option>'+levelOpts(k.level)}</select></div>
    <div class="field"><span>Temps maximum par jour</span><div class="seg" id="r-limit">${[0, 15, 20, 30, 45, 60].map(v => `<button type="button" data-v="${v}" aria-pressed="${c.limit === v}">${v ? v + ' min' : 'Sans limite'}</button>`).join('')}</div><small>Aujourd'hui : ${used} min utilisées.</small></div>
    <div class="field"><span>Heures autorisées</span><div class="row"><label for="r-from">de</label><select id="r-from">${hours(c.from, true)}</select><label for="r-to">à</label><select id="r-to">${hours(c.to, false)}</select><button type="button" class="ghost" id="r-allday">Toute la journée</button></div><small>${c.from === 0 && c.to === 24 ? 'Actuellement : toute la journée.' : `Actuellement : de ${c.from} h à ${c.to} h.`}</small></div>
    <label class="switch"><input type="checkbox" id="r-read" disabled${(k.autoRead ?? ['cp', 'ce1'].includes(k.level)) ? ' checked' : ''}> La lecture démarre uniquement avec le bouton Écouter.</label>
    <label class="switch"><input type="checkbox" id="r-order"${c.order ? ' checked' : ''}> Débloquer les leçons dans l'ordre (la suivante s'ouvre quand la précédente est terminée)</label>
    <label class="switch"><input type="checkbox" id="r-lock"${c.lock ? ' checked' : ''}> Rester sur son année (les autres années sont verrouillées)</label>
    <div class="field"><span>Aujourd'hui</span><div class="row">
      <button type="button" id="r-pause" class="${c.pause === dayKey() ? '' : 'ghost'}">${c.pause === dayKey() ? 'Reprendre aujourd\'hui' : 'Mettre en pause aujourd\'hui'}</button>
      ${c.limit ? '<button type="button" class="ghost" id="r-bonus">Offrir 15 minutes de plus</button>' : ''}</div>
      <small>${blockReason(k) ? 'Accès bloqué en ce moment : ' + esc(blockReason(k).t.toLowerCase()) + '.' : `Accès ouvert en ce moment pour ${esc(k.name)}.`}</small></div>
    <div class="field"><label for="r-kcode">Code secret de ${esc(k.name)} pour se connecter (facultatif)</label><div class="row"><input type="password" id="r-kcode" inputmode="numeric" maxlength="4" placeholder="••••" aria-label="Code secret de l'enfant" style="width:7em"><button type="button" class="ghost" id="r-kcodebtn">Enregistrer</button>${k.code ? '<button type="button" class="ghost" id="r-kcodedel">Retirer le code</button>' : ''}</div><small>${k.code ? 'Un code est demandé quand ' + esc(k.name) + ' se connecte.' : 'Sans code, il suffit de toucher son prénom pour se connecter.'}</small></div>
    <div class="danger"><button type="button" id="r-reset">Remettre à zéro la progression</button><button type="button" id="r-del">Supprimer le profil</button></div>
    <div class="field" style="border-top:2px dashed var(--line);padding-top:14px"><label for="r-pin">Changer le code parent</label><div class="row"><input type="password" id="r-pin" inputmode="numeric" maxlength="4" placeholder="••••" aria-label="Nouveau code"><button type="button" class="ghost" id="r-pinbtn">Enregistrer le code</button></div></div>
  </div>`;
  const saved = () => { toast('Enregistré'); renderAdult(); };
  $('r-photo').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { updKid(k.id, {photo:await photoData(f)}); saved(); } catch (err) { toast('Impossible de lire cette photo.'); } });
  $('r-photo-del')?.addEventListener('click', () => { updKid(k.id, {photo:null}); saved(); });
  $('r-name').addEventListener('change', e => { const v = e.target.value.trim(); if (v){ updKid(k.id, {name:v}); saved(); } });
  $('r-level').addEventListener('change', e => { updKid(k.id, {level:e.target.value}); saved(); });
  $('r-limit').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b){ updKid(k.id, {ctrl:{limit:+b.dataset.v}}); saved(); } });
  $('r-from').addEventListener('change', e => { const f = +e.target.value; updKid(k.id, {ctrl:{from:f, to:Math.max(f + 1, ctrl(k).to)}}); saved(); });
  $('r-to').addEventListener('change', e => { const t = +e.target.value; updKid(k.id, {ctrl:{to:t, from:Math.min(t - 1, ctrl(k).from)}}); saved(); });
  $('r-allday').addEventListener('click', () => { updKid(k.id, {ctrl:{from:0, to:24}}); saved(); });
  $('r-read').addEventListener('change', e => { updKid(k.id, {autoRead:e.target.checked}); saved(); });
  $('r-order').addEventListener('change', e => { updKid(k.id, {ctrl:{order:e.target.checked}}); saved(); });
  $('r-lock').addEventListener('change', e => { updKid(k.id, {ctrl:{lock:e.target.checked}}); saved(); });
  $('r-pause').addEventListener('click', () => { updKid(k.id, {ctrl:{pause:ctrl(k).pause === dayKey() ? '' : dayKey()}}); saved(); });
  $('r-bonus')?.addEventListener('click', () => { const q = PK(k.id); const d = q.days[dayKey()]; if (d){ d.sec = Math.max(0, d.sec - 900); store.set('mm-p-' + k.id, q); } saved(); });
  $('r-reset').addEventListener('click', e => { const b = e.target; if (!b.dataset.sure){ b.dataset.sure = 1; b.textContent = 'Confirmer : tout remettre à zéro'; return; } store.set('mm-p-' + k.id, PDEF()); saved(); });
  $('r-del').addEventListener('click', e => { const b = e.target; if (!b.dataset.sure){ b.dataset.sure = 1; b.textContent = `Confirmer : supprimer ${k.name}`; return; }
    profiles = profiles.filter(x => x.id !== k.id); store.set('mm-profiles', profiles); try { localStorage.removeItem('mm-p-' + k.id); } catch (err) {}
    if (cur === k.id){ cur = null; store.set('mm-cur', null); } adultKid = null; saved(); });
  $('r-kcodebtn').addEventListener('click', async () => { const v = $('r-kcode').value.trim(); if (!/^\d{4}$/.test(v)){ toast('Le code doit avoir 4 chiffres.'); return; } updKid(k.id, {code:await hashCode(v)}); saved(); });
  $('r-kcodedel')?.addEventListener('click', () => { updKid(k.id, {code:''}); saved(); });
  $('r-pinbtn').addEventListener('click', async () => { const v = $('r-pin').value.trim(); if (!/^\d{4}$/.test(v)){ toast('Le code doit avoir 4 chiffres.'); return; } store.set('mm-pin', await hashCode(v)); $('r-pin').value = ''; toast('Nouveau code enregistré'); });
}

/* ---------- navigation ---------- */
// Guides pédagogiques en PDF (dossier guides/).
const REF_PDF = { cp:'guide-micro-math-cp.pdf', ce1:'guide-micro-math-ce1.pdf', ce2:'guide-micro-math-ce2.pdf', cm1:'guide-micro-math-cm1.pdf', cm2:'guide-micro-math-cm2.pdf', '6e':'guide-micro-math-6e.pdf' };
function renderCollections(){
  $('colgrid').innerHTML = LEVELS.map(l => `<div class="colcard" style="--c:${l.color}">
    <img src="${esc(l.image || BOOKS[l.id] || MM_EMPTY_COVER)}" alt="Couverture Micro Maths ${esc(l.name)} (${esc(l.short)})" width="600" height="800" loading="lazy">
    <h3>${esc(l.name)} · ${esc(l.short)}</h3>
    <a class="btnlink" href="#${l.id}">Voir les leçons</a>
    ${(l.guide || REF_PDF[l.id]) ? `<a class="btnlink ghost" href="${l.guide || ('https://micromath.ma/guides/'+REF_PDF[l.id])}" target="_blank" rel="noopener">Guide pédagogique</a>` : ''}</div>`).join('');
}
function renderRef(){
  $('refgrid').innerHTML = LEVELS.map(l => {
    const f = l.guide || REF_PDF[l.id];
    const n = l.units.reduce((a, u) => a + u.items.length, 0);
    return `<div class="refcard" style="--c:${l.color}"><h3>${esc(l.name)}</h3><p>${esc(l.short)} · ${l.units.length} unités · ${n} leçons</p>`
      + (f ? `<a class="btnlink" href="${l.guide || ('https://micromath.ma/guides/'+f)}" target="_blank" rel="noopener">Ouvrir le guide (PDF)</a>` : `<p class="soon">PDF bientôt disponible</p>`)
      + `<a class="btnlink ghost" href="#${l.id}">Voir les leçons</a></div>`;
  }).join('');
}
/*PLUS*/
/*COMPRIS*/
/*MENTAL*/

// Explications indépendantes de la validation de la série.
function mmMath(m,cp=false){
  if(!m)return null;
  const {kind,a,b,n,k}=m;
  if(Object.values(m).some(v=>typeof v==='number'&&(!Number.isSafeInteger(v)||v<0)))return null;
  const divs=v=>Array.from({length:v},(_,i)=>i+1).filter(d=>v%d===0);
  let hint='',why='',pic='';
  if(kind==='multiple' && a>=2){
    const t=Math.floor(n/a),r=n%a,lo=t*a,hi=lo+a;
    hint=`Compte de ${a} en ${a} à partir de ${Math.max(t-2,0)*a}. Arrives-tu à ${n} ?`;
    why=r?`Non. ${t} × ${a} = ${lo} et ${t+1} × ${a} = ${hi}. ${n} est entre ces deux multiples consécutifs. Il reste ${r} point${r===1?'':'s'}.`:
      `Oui. ${t} × ${a} = ${n}. On peut faire ${t} rangée${t===1?'':'s'} de ${a} points. Donc ${n} est un multiple de ${a}.`;
    if(n>0&&n<=160 && a<=14){
      const size=Math.ceil(n/a)*a;
      const desc=`${t} rangées complètes de ${a} points`+(r?`, puis ${r} points et ${a-r} emplacement(s) vide(s)`:'');
      pic=`<div role="img" class="mm-dots" style="--cols:${a}" aria-label="${desc}">${Array.from({length:size},(_,i)=>i>=n?'<i class="vacant"></i>':i>=lo?'<i class="gold"></i>':'<i></i>').join('')}</div>`;
    }
  }else if(kind==='divis'){
    const clues={2:'Regarde si le dernier chiffre est pair.',3:'Additionne les chiffres et teste la somme dans la table de 3.',4:'Les deux derniers chiffres forment-ils un multiple de 4 ?',5:'Le chiffre des unités doit être 0 ou 5.',6:'Vérifie à la fois la parité et la divisibilité par 3.',9:'Additionne les chiffres et cherche un multiple de 9.'};
    hint=clues[a];
    const rem=n%a,parts=Math.floor(n/a);
    why=`${rem?'Non':'Oui'}. ${fmt(n)} = ${a} × ${fmt(parts)}${rem?' + '+rem:''}. ${rem?'Il reste '+rem+', donc la division n’est pas exacte.':'La division est exacte.'}`;
  }else if(kind==='mean'){
    const sum=m.v.reduce((s,v)=>s+v,0);
    hint='Additionne les notes puis partage le total en autant de parts qu’il y a de notes.';
    why=`${m.v.join(' + ')} = ${sum}. Il y a ${k} notes, donc la moyenne est ${sum} ÷ ${k} = ${sum/k}.`;
  }else if(kind==='quot'||kind==='rem'){
    hint=`Cherche le plus grand multiple de ${b} qui ne dépasse pas ${fmt(a)}. Soustrais-le à ${fmt(a)} pour obtenir le reste.`;
    why=`${fmt(a)} = ${b} × ${m.q} + ${m.r}. Le reste ${m.r} est plus petit que ${b}. Le quotient est ${m.q} et le reste est ${m.r}.`;
  }else if(kind==='prime'||kind==='nextprime'){
    const value=kind==='prime'?n:m.p;
    const divisors=divs(value);
    hint=(kind==='prime'?'':'Avance à partir du nombre suivant. ')+'Un nombre premier possède exactement deux diviseurs positifs distincts.';
    const between=kind==='nextprime'?Array.from({length:value-n-1},(_,i)=>n+i+1).map(x=>{const d=divs(x)[1];return `${x} = ${d} × ${x/d}`}):[];
    why=(between.length?between.join(', ')+'. ':'')+(divisors.length===2?`${value} est premier. Ses seuls diviseurs sont 1 et ${value}.`:`${value} = ${divisors[1]} × ${value/divisors[1]}. Il possède un diviseur autre que 1 et lui-même, donc il n’est pas premier.`);
  }else if(kind==='hole'){
    hint='Compte les pas pour atteindre le total.';
    why=`${m.total} − ${a} = ${m.total-a}. On vérifie en ajoutant ${m.total-a} à ${a}.`;
    if(m.total>0)pic=mmCaps([a,m.total-a],true);
  }else if(kind==='rank'){
    hint='Multiplie le nombre de départ par le rang demandé.';
    why=`Pour trouver le multiple de rang ${k}, calcule ${a} × ${k} = ${a*k}.`;
  }else if(kind==='gcd'){
    const common=divs(a).filter(d=>b%d===0);
    hint='Liste les diviseurs de chaque nombre. Entoure ceux des deux listes.';
    why=`Les diviseurs communs de ${a} et ${b} sont ${common.join(', ')}. Le plus grand est ${common.at(-1)}.`;
  }else if(kind==='div'){
    const list=divs(n);
    hint='Cherche toutes les paires de nombres dont le produit donne ce nombre.';
    why=`${n} a ${list.length} diviseurs. Les voici dans l’ordre croissant : ${list.join(', ')}.`;
  }else if(kind==='cmp'){
    const x=String(a),y=String(b),i=[...x].findIndex((c,j)=>c!==y[j]);
    hint=cp?'Lequel vient en premier quand tu comptes ?':'Compare le nombre de chiffres, puis lis de gauche à droite.';
    why=(a===b?'Les deux nombres sont identiques.':x.length!==y.length?`${fmt(a)} a ${x.length} chiffre(s) et ${fmt(b)} en a ${y.length}.`:`La première différence en partant de la gauche est entre ${x[i]} et ${y[i]}.`)+` Donc ${fmt(a)} ${a>b?'>':a<b?'<':'='} ${fmt(b)}.`;
  }else if(kind==='add'||kind==='sub'){
    const add=kind==='add',sign=add?'+':'−',res=add?a+b:a-b;
    hint=cp?(add?'Pars du premier nombre et avance.':'Pars du premier nombre et recule.'):'Décompose le deuxième nombre par rangs, puis calcule par étapes.';
    const parts=[...String(b)].map((c,i)=>Number(c)*10**(String(b).length-1-i)).filter(Boolean);
    let sum=a;
    why=parts.length<2?`${fmt(a)} ${sign} ${fmt(b)} = ${fmt(res)}. Pour vérifier, ${fmt(res)} ${add?'−':'+'} ${fmt(b)} = ${fmt(a)}.`:
      `${fmt(b)} = ${parts.map(fmt).join(' + ')}. `+parts.map(v=>{const before=sum;sum+=add?v:-v;return `${fmt(before)} ${sign} ${fmt(v)} = ${fmt(sum)}.`}).join(' ');
    if(Math.max(a,b,res)<=12&&a+b>0)pic=mmCaps([add?a:res,b],true,!add);
  }else return null;
  return {hint,why,pic};
}
function mmCaps(groups,together=false,cross=false){
  const count=groups.reduce((a,b)=>a+b,0);
  return `<div class="mm-caps ${together?'together':''} ${count>6?'many':''}" role="img" aria-label="${count} bouchons. ${groups.join(' puis ')}${cross?', dernier groupe barré':''}">${groups.map((n,i)=>n?`<span class="${(i===groups.length-1&&i>0&&(!groups.every(g=>g===n)||together))?'yellow':''} ${cross&&i?'cross':''}">${'<i></i>'.repeat(n)}</span>`:'').join('')}</div>`;
}
function mmActivity(it,lv){
  const gen=it?.gen||'', extra=lv?.units.flatMap(u=>u.items).find(r=>r[5]===it?.key)?.[6];
  if(extra)return {...extra,before:extra.image?`<img class="mm-ill" src="${extra.image}" alt="Illustration de l’activité">`:''};
  if(['multdiv','divis','diveu','partage'].includes(gen)){
    return {question:'Fais des groupes de quatre avec ces quatorze bouchons. Est-ce qu’il en reste ?',
      answer:'Oui, il en reste deux. On a trois groupes de quatre et deux bouchons à part.',
      help:'On fait le premier groupe ensemble ?',before:mmCaps([14]),after:mmCaps([4,4,4,2]),
      more:'Et si on en ajoute deux ?',solution:'Avec 16 bouchons, on fait quatre groupes de quatre. Il ne reste rien.',
      error:'Je crois que 14 est un multiple de 4. Tu peux vérifier ?',truth:'Non. 3 × 4 = 12 et 4 × 4 = 16. Avec 14, il reste deux bouchons.'};
  }
  if(gen.startsWith('cmp:'))return {question:'Regarde ces deux rangées de bouchons. Laquelle en a le plus ?',answer:'Celle de cinq. Cinq est plus grand que trois.',help:'Compare les bouchons deux par deux.',before:mmCaps([5])+mmCaps([3]),error:'Je crois que trois est plus grand que cinq. Tu peux vérifier ?',truth:'Trois est plus petit que cinq. Il manque deux bouchons pour en avoir cinq.'};
  if(gen.startsWith('sub:'))return {question:'Voici neuf bouchons. J’en retire deux. Combien en reste-t-il ?',answer:'Il en reste sept. 9 − 2 = 7.',before:mmCaps([9]),after:mmCaps([7,2],true,true),help:'Cache deux bouchons avec ton doigt.'};
  if(!it||gen.startsWith('add:')){
    const little=!lv||lv.id==='cp'||parseInt(gen.split(':')[1])<10;
    return little?{question:'Voici deux bouchons. J’en ajoute un. Combien y en a-t-il maintenant ?',answer:'Il y en a trois.',help:'On les compte ensemble ?',before:mmCaps([2,1]),after:mmCaps([2,1],true),error:'Je crois que deux et un font quatre. Tu peux vérifier ?',truth:'Deux et un font trois. Compte les deux bleus, puis le jaune.'}:
    {question:'Voici huit bouchons bleus et cinq jaunes. Combien y en a-t-il en tout ?',answer:'Il y en a treize. Ajoute deux à huit pour faire dix, puis encore trois.',help:'On complète la dizaine ensemble ?',before:mmCaps([8,5]),after:mmCaps([10,3]),error:'Je crois que huit et cinq font douze. Tu peux vérifier ?',truth:'Huit et deux font dix. Il reste trois à ajouter, donc treize.'};
  }
  return null;
}

// Filtre de bornes de l’aperçu. Le générateur et le barème restent ceux du manuel.
// Pour la borne 9 999, les deux plages utilisent N/10 comme minimum. Avec N=10 000,
// ce minimum est entier et la somme maximale atteint 6 000 + 3 500, donc reste sous 9 999.
function mmQuestion(gen){
  if(!features.bounds)return generate(gen);
  const limit=parseInt(gen.split(':')[1]);
  for(let i=0;i<75;i++){
    const q=generate(gen==='add:9999'?'add:10000':gen),m=q.mm;
    if(m?.kind==='add'&&(!Number.isInteger(m.a+m.b)||m.a+m.b>limit||/[nr]$/.test(gen)&&((m.a%10+m.b%10>=10)!==gen.endsWith('r'))))continue;
    if(m?.kind==='sub'&&gen.endsWith('n')&&m.a%10<m.b%10)continue;
    if(m?.kind==='cmp'&&Math.max(m.a,m.b)>limit)continue;
    return q;
  }
  throw Error('Aucun tirage conforme pour '+gen);
}

// Interface d’essai, entièrement en français et sans service distant.
const MM_EMPTY_COVER='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="300" height="400" fill="#1b2fa6"/><text x="150" y="205" font-size="35" fill="white" text-anchor="middle">Micro Math</text></svg>');
const mmRelease={"enabled": false, "approved": false, "url": "", "version": "", "bytes": 0, "sha256": "", "appId": "", "android": "", "googlePlay": ""};
const V=(()=>{
  const all=l=>units(l).flatMap(u=>u.items.map(it=>({it,u,lv:l})));
  const mark=(it,l)=>it&&l?`<span class="mm-tag" data-lesson="${esc(it.key)}">${esc(l.short)}${it.page?' · Manuel p. '+it.page:''}</span>`:'';
  const listen=`<button type="button" class="mm-link" data-play>${SPK} Écouter</button>`;
  const audioBtn=document.createElement('button');
  audioBtn.textContent='Arrêter';audioBtn.id='mm-stop';audioBtn.hidden=true;
  document.body.append(audioBtn);
  let speaking=null;
  function stop(){
    if(speaking)try{speechSynthesis.cancel()}catch{}
    speaking=null;audioBtn.hidden=true;
  }
  audioBtn.onclick=stop;
  function read(t){
    stop();
    const fallback=()=>toast('Aucune voix française locale disponible. Tu peux lire le texte à l’écran.');
    try{
      const voice=speechSynthesis.getVoices().find(v=>v.localService&&/^fr([-_]|$)/i.test(v.lang));
      if(!voice)return fallback();
      const s=new SpeechSynthesisUtterance(speakable(t));s.lang=voice.lang;s.voice=voice;s.rate=.9;
      speaking=s;audioBtn.hidden=false;
      s.onend=()=>{if(speaking===s)stop()};
      s.onerror=()=>{if(speaking===s){stop();fallback()}};
      speechSynthesis.speak(s);
    }catch{stop();fallback()}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('pagehide',stop);
  const familyBox=$('family');
  const title=features.parents?'Espace Parents':'Espace adulte';
  $('chip-av').setAttribute('aria-hidden','true');
  $('gate').querySelector('h2').textContent=title;
  $('adult').querySelector('h2').textContent=title;
  $('lock').textContent='Quitter';
  $('gate-fb').setAttribute('role','alert');
  if(features.manual)$('nav-manuel').classList.remove('hide');
  const tabs=[...document.querySelectorAll('#menu [aria-controls]')];
  const openTab=()=>tabs.find(t=>t.getAttribute('aria-expanded')==='true');
  const setMenu=tab=>{for(const t of tabs){t.setAttribute('aria-expanded',String(t===tab));$(t.getAttribute('aria-controls')).hidden=t!==tab}};
  for(const t of tabs)t.addEventListener('click',()=>setMenu(t===openTab()?null:t));
  document.addEventListener('click',e=>{if(openTab()&&(!e.target.closest('#menu .grp')||e.target.closest('.panel a,.panel button')))setMenu(null)});
  document.addEventListener('keydown',e=>{const t=openTab();if(e.key==='Escape'&&t){setMenu(null);t.focus()}});
  document.addEventListener('focusin',e=>{const t=openTab();if(t&&!t.parentNode.contains(e.target))setMenu(null)});
  window.addEventListener('hashchange',()=>setMenu(null));
  if(features.android){
    document.querySelector('footer a[href="#collections"]').insertAdjacentHTML('afterend',' <a href="#android">Application Android</a>');
  }
  const opts=l=>`<option value="">Année</option>`+LEVELS.map(x=>`<option value="${x.id}" ${l===x.id?'selected':''}>${esc(x.name)} · ${esc(x.short)} ${esc(x.edition||'')}</option>`).join('');
  let chosen=null,stage='ask',simple=true;
  function resetFamily(start){
    stop();chosen=null;simple=start&&features.parents;stage='ask';familyBox.replaceChildren();
    $('adult').classList.remove('mm-simple');
    if(start){for(const id of ['kidpick','tab-suivi','tab-regles','tab-classe','tab-reglages'])$(id).replaceChildren()}
  }
  const kidBtn=p=>`<button data-k="${esc(p.id)}" class="mm-kid" aria-pressed="${p.id===chosen}"><span class="av" style="${avStyle(p)}">${avTxt(p)}</span>${esc(p.name)}</button>`;
  function family(){
    $('adult').classList.toggle('mm-simple',simple);
    if(!simple){
      familyBox.innerHTML=features.parents?'<button class="mm-link" data-do="simple">← Activité en famille</button>':'';
      return false;
    }
    const p=profiles.length===1?profiles[0]:profiles.find(k=>k.id===chosen);
    if(p){chosen=p.id;adultKid=p.id}
    const settings='<button class="mm-link" data-do="settings">Réglages</button>';
    const create='<a href="#profils">Créer un profil</a>';
    if(!p&&chosen!=='demo'){
      familyBox.innerHTML=`<article class="mm-family">${profiles.length?`<h2>Avec qui voulez-vous jouer ?</h2><div class="mm-choose">${profiles.map(kidBtn).join('')}</div>`:`<h2>Un moment en famille</h2><p>Lisez une petite question à votre enfant, puis découvrez ensemble la réponse.</p><button data-do="demo">Essayer un exemple</button> ${create}`}</article>${settings}`;
      return true;
    }
    const lv=p&&LEVELS.find(l=>l.id===p.level), items=lv?all(lv):[];
    const history=(p?PK(p.id).hist||[]:[]).filter(h=>h.lv===lv?.id&&h.n>0&&h.sc>=0&&h.sc<=h.n&&items.some(x=>x.it.key===h.key));
    const valid=items.filter(x=>!x.it.locked&&!seqLocked(lv,p).has(x.it.key)&&mmActivity(x.it,lv));
    const recent=history.slice(0,6).filter((h,i,a)=>a.findIndex(v=>v.key===h.key)===i);
    const match=h=>valid.find(x=>x.it.key===h.key);
    const link=recent.filter(h=>h.sc/h.n<.7).map(match).find(Boolean)||history.map(match).find(Boolean);
    const prefer={cp:'add:5',ce1:'add:999',ce2:'partage',cm1:'multdiv',cm2:'divis','6e':'diveu'};
    const pick=link||valid.find(x=>x.it.gen===prefer[lv.id])||valid[0];
    const act=mmActivity(pick?.it,lv), tag=mark(pick?.it,lv);
    const switcher=profiles.length===2?`<div class="mm-choose" aria-label="Changer d’enfant">${profiles.map(kidBtn).join('')}</div>`:profiles.length>2?'<button class="mm-link" data-do="switch">Changer d’enfant</button>':'';
    const head=`<div class="mm-fhead"><strong>${p?'Avec '+esc(p.name):'Exemple en famille'}</strong>${switcher}</div>`;
    let body='',phrase='';
    const go=(id,label,cls='')=>`<button class="${cls}" data-do="${id}">${label}</button>`;
    if(stage==='progress'){
      const lesson=h=>{const x=items.find(y=>y.it.key===h.key);return esc(x.it.title)+' '+mark(x.it,lv)};
      const review=recent.find(h=>h.sc<h.n*.7),win=recent.find(h=>h.sc>0&&h!==review);
      body=`<h2>Les progrès de ${esc(p.name)}</h2>${win?`<p>${win.sc} bonne${win.sc>1?'s':''} réponse${win.sc>1?'s':''} sur ${win.n} pour « ${lesson(win)} ».</p>`:''}${review?`<p>À revoir ensemble, « ${lesson(review)} » (${review.sc}/${review.n}).</p>`:''}${history.length?'':'<p>Aucune série terminée pour cette année sur cet appareil.</p>'}${go('ask','Retour au jeu')} ${LV(p.level)?go('report','Bilan détaillé','mm-link'):''}`;
    }else if(stage==='done'){
      body=`<h2>Bravo pour ce moment ensemble !</h2><p>Ce jeu en famille ne change pas les points des exercices.</p><a class="btnlink" href="#accueil">Terminer et quitter</a> ${act.error?go('prof','Le prof, c’est toi !','mm-link'):''} ${!p?create:''}`;
    }else{
      const states={
        ask:[act.question,act.before,'answer','Voir la réponse','À dire à l’enfant'],
        answer:[act.answer,act.after||act.before,'done','Terminer','La réponse'],
        more:[act.more,mmCaps([14,2]),'solution','Voir la réponse','Pour aller plus loin'],
        solution:[act.solution,mmCaps([4,4,4,4]),'done','Terminer','La réponse'],
        prof:[act.error,act.before,'truth','Vérifier','Faites exprès de vous tromper'],
        truth:[act.truth,act.after||act.before,'done','Terminer','Le prof, c’est toi !']
      };
      const [line,pic,to,label,heading]=states[stage];phrase=line;
      body=`<div class="mm-row">${tag}<small>${link?'Pour reprendre la leçon':'Activité découverte'}</small></div>
        <div class="mm-row"><b class="mm-label">${heading}</b>${listen}</div>
        <h2>${esc(line)}</h2>${pic||''}<div class="mm-actions">${go(to,label)}${stage==='answer'&&act.more?go('more',act.more,'mm-link'):''}</div>
        ${stage==='answer'&&act.help?`<p>Si besoin, demandez « ${esc(act.help)} »</p>`:''}`;
    }
    familyBox.innerHTML=head+`<article class="mm-family" aria-live="polite">${body}</article><div class="mm-row">${p&&stage!=='progress'?go('progress','Voir les progrès','mm-link'):''}${settings}</div>`;
    familyBox.querySelector('[data-play]')?.addEventListener('click',()=>read(phrase));
    return true;
  }
  familyBox.onclick=e=>{
    const b=e.target.closest('button');if(!b||!adultOpen||b.hasAttribute('data-play'))return;
    stop();
    const d=b.dataset.do;
    if(b.dataset.k){chosen=b.dataset.k;stage='ask'}
    else if(d==='demo'){chosen='demo';stage='ask'}
    else if(d==='switch'){chosen=null;stage='ask'}
    else if(d==='simple'){chosen=adultKid;simple=true;stage='ask'}
    else if(d==='settings'||d==='report'){simple=false;adultTab=d==='report'?'suivi':profiles.length?'regles':'reglages'}
    else stage=d;
    renderAdult();
    const el=familyBox.querySelector('h2');if(el){el.tabIndex=-1;el.focus({preventScroll:true})}
  };
  let lastLevel='',previous='',scrollY=0,lastKid=null,search=null,layout='path';
  function enter(v){
    stop();
    document.body.dataset.view=v;
    if(!kid())$('chip-name').textContent='Mes profils';
    for(const n of ['manuel','android']){
      const a=$('nav-'+n);if(a){if(v===n)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
    }
    if(lastKid!==cur){search=null;lastLevel=curLevel&&v==='level'?curLevel.id:'';lastKid=cur}
    if(v===previous && curView==='lesson')requestAnimationFrame(()=>{if(curView===v)window.scrollTo(0,scrollY)});
  }
  // Le dessin utilise le numéro saisi, jamais une page supposée.
  const signature=`Une page, un clic, <span>la leçon continue.</span>`;
  const bookIcon=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q6 2 2 4v15q5-2 10 1 5-3 10-1V4q-4-2-10 2v14"/></svg>`;
  const printArt=`<svg class="mm-print-art" viewBox="0 0 320 210" aria-hidden="true">
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M45 115C-2 102 29 44 74 66c62 30 157 23 173-14 15-35-27-31-23-8 6 36 85 11 77 63" stroke="#719af0" stroke-width="2.4" stroke-dasharray="5 7"/>
      <path d="M28 66l-10-6m19-8-4-12m19 5 5-10M278 135l17 5m-24 8 10 13" stroke="#f6af0b" stroke-width="4"/>
      <g transform="rotate(-9 156 112)">
        <path d="M41 63q54-18 105 3 55-20 112-3v118q-61-18-112 0-51-18-105-3Z" fill="#163480" stroke="#102c78" stroke-width="7"/>
        <path d="M44 55q52-18 102 4 54-22 109-4v117q-57-17-109 0-49-20-102-3Z" fill="#d2e3ff" stroke="#3873de" stroke-width="3"/>
        <path d="M51 47q44-15 95 9 44-25 102-8v113q-54-16-102 8-45-24-95-11Z" fill="#fffdf7" stroke="#1942a4" stroke-width="3"/>
        <path d="M146 56v112" stroke="#96aed7" stroke-width="3"/><path d="M66 51v97" stroke="#fa9a9f" stroke-width="1.7"/>
        <path d="M75 66q28-3 54 7M75 83q28-3 54 7M75 100q28-3 54 7M75 117q28-3 54 7M75 134q28-3 54 7" stroke="#aac4f0" stroke-width="3"/>
        <path d="M73 87q24-2 44 5" stroke="#ffe54c" stroke-width="11"/><path d="M75 87q22-2 40 4" stroke="#3558ae" stroke-width="2.4"/>
        <path d="M206 42q11-1 22 1v42l-12-9-10 8z" stroke="#c99000" stroke-width="1.6" fill="#ffe346"/>
        <text data-art-page x="196" y="126" text-anchor="middle" fill="#193da2" font-family="Caveat, cursive" font-weight="700" font-size="46">?</text>
        <path d="M174 134q20-6 44-4" stroke="#f7be1b" stroke-width="4"/>
      </g>
      <path d="m222 134 14 55 10-16 15 18 10-9-15-17 20-6Z" fill="#fff" stroke="#132662" stroke-width="4"/>
      <path d="M221 123v-10m-9 13-9-8m6 18-13 3" stroke="#ed5466" stroke-width="3.6"/>
    </g></svg>`;
  function paperHome(hero,k){
    if(!features.manual){hero.replaceChildren();return}
    const selected=k?.level||lastLevel||'';
    const sample=LEVELS.find(l=>l.id==='cm1'&&!l.edition);
    const demo=!k&&sample&&all(sample).some(x=>x.it.key==='cm1:1:2'&&x.it.page===40&&!x.it.locked);
    hero.innerHTML=`<section class="mm-print" aria-label="J’ai mon manuel">
      <div class="mm-print-text"><div class="mm-ribbon">${bookIcon} J’ai mon manuel</div>
      <h1>${signature}</h1>
      <p>Choisis ton année et saisis la page de ton livre pour retrouver ta leçon et ses exercices.</p>
      <form id="quick-book" novalidate>
        <label>Mon année<select aria-label="Année du manuel">${opts(selected)}</select></label>
        <label>Page<input type="text" aria-label="Page du manuel" inputmode="numeric" placeholder="Ex. 40" maxlength="4" autocomplete="off"></label>
        <button type="submit">Ouvrir ma leçon <span aria-hidden="true">→</span></button>
      </form>
      <div class="mm-print-links"><a href="#manuel" id="by-title">Chercher par titre</a>${demo?'<button id="mm-example" type="button">Essayer avec le CM1, page 40 <span aria-hidden="true">→</span></button>':''}</div>
      <div class="mm-issue" role="status"></div></div>
      <div class="mm-print-drawing">${printArt}</div></section>`;
    const f=$('quick-book'),year=f.querySelector('select'),page=f.querySelector('input'),issue=hero.querySelector('.mm-issue');
    function previewPage(){
      issue.textContent='';
      const num=page.value.trim();
      const svgLabel=hero.querySelector('[data-art-page]');
      svgLabel.textContent=/^[1-9]\d{0,3}$/.test(num)?num:'?';
      svgLabel.setAttribute('font-size',num.length>3?31:42);
    }
    const follow=(id,p)=>{
      search={year:id,page:p,title:'',run:true,openOnce:true};
      location.hash='manuel';
    };
    year.onchange=()=>{
      const lv=LEVELS.find(l=>l.id===year.value);
      if(lv&&!all(lv).some(x=>x.it.page)){
        page.disabled=true;page.value='';f.querySelector('button').textContent='Chercher par titre';
        issue.textContent='Ce manuel se consulte par titre ou par unité.';
      }else{
        page.disabled=false;f.querySelector('button').innerHTML='Ouvrir ma leçon <span aria-hidden="true">→</span>';previewPage();
      }
    };
    year.onchange();page.oninput=previewPage;
    f.onsubmit=e=>{
      e.preventDefault();const p=page.value.trim();
      if(!year.value){issue.textContent='Choisis ton année pour retrouver la bonne édition.';year.focus();return}
      if(page.disabled){$('by-title').click();return}
      if(!/^[1-9]\d{0,3}$/.test(p)){issue.textContent='Indique un numéro de page entier, supérieur à zéro.';page.focus();return}
      follow(year.value,p);
    };
    $('by-title').onclick=()=>{search={year:year.value,page:'',title:'',titleFocus:true}};
    if(demo)$('mm-example').onclick=()=>follow('cm1','40');
  }

  function home(k){
    const hero=$('mm-hero');
    $('hello').innerHTML=k?`Bonjour ${esc(k.name)} !`:'Quelle leçon veux-tu <span>travailler ?</span>';
    $('hello').nextElementSibling.textContent=features.manual?'Choisis ton année ou retrouve la page de ton manuel.':'Choisis ton année pour commencer.';
    paperHome(hero,k);
    $('hello').nextElementSibling.hidden=features.manual;
    if(features.manual){
      const wrap=hero.parentNode;
      wrap.insertBefore(hero,$('hello'));
      wrap.insertBefore($('mystrip'),$('hello'));
    }
    if(features.design)$('covers').innerHTML=LEVELS.map(l=>{
      const locked=k&&ctrl(k).lock&&l.id!==k.level,src=l.image||BOOKS[l.id],total=lessonCount(l);
      const stars=k?starsOf(l,P()):0;
      return `<button type="button" class="mm-cover ${locked?'locked':''}" data-lv="${l.id}" style="--c:${l.color}" aria-disabled="${!!locked}">
        ${src?`<img src="${src}" width="72" height="96" alt="">`:`<i>${esc(l.short)}</i>`}
        <span><b>${esc(l.short)}</b><strong>${esc(l.name)}</strong><small>${locked?'Année verrouillée':esc(l.edition||l.units.length+' unités')+' · '+total+' étapes'}</small>${stars?`<small>${stars} étoiles</small>`:''}</span><em aria-hidden="true">${locked?LOCK:'→'}</em></button>`;
    }).join('');
    if(k){
      let next=nextLesson(k);
      const lv=LV(k.level);
      if(next){
        const valid=all(lv).filter(x=>!x.it.locked&&!seqLocked(lv,k).has(x.it.key));
        next=P().hist.filter(h=>h.lv===lv.id).map(h=>valid.find(x=>x.it.key===h.key)).find(Boolean)||next;
      }
      $('mystrip').innerHTML=`<div class="ms-txt"><strong>${esc(lv?.name||'Mon année')}</strong><br>${next?esc(next.it.title):'Année indisponible. Tes résultats restent sur cet appareil.'}</div>${next?`<button id="strip-go">${P().hist.some(h=>h.lv===k.level)?'Reprendre':'Commencer'}</button>`:''}<a href="#moi">Mon espace</a><a href="#profils">Changer de profil</a>`;
      if(next)$('strip-go').onclick=()=>openLesson(next.it,next.u,next.lv);
    }
    const stats=$('daily').nextElementSibling;
    stats.hidden=!k||!P().hist.length&&!P().xp;
    $('daily').parentNode.classList.toggle('mm-single',stats.hidden);
    $('mm-app').innerHTML=`<p class="mm-save">${k?'Tes résultats restent sur cet appareil.':'Tu peux essayer sans profil. Tes résultats ne seront pas enregistrés.'}</p>`+(features.android?`<div class="mm-promo"><span>Micro Math sur ton téléphone</span><a href="#android">Application Android →</a></div>`:'');
    if(features.android&&isAndroid())download($('mm-app').lastElementChild,true);
  }
  function path(){
    const view=$('mm-view');
    view.innerHTML=features.list?'<button data-layout="path">Mon chemin</button><button data-layout="list">Liste des leçons</button>':'';
    const refresh=()=>{
      $('lv-units').classList.toggle('mm-list',layout==='list');
      view.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout===layout)));
    };
    view.onclick=e=>{if(e.target.dataset.layout){layout=e.target.dataset.layout;refresh()}};
    $('lv-units').querySelectorAll('.node').forEach(b=>{
      const note=document.createElement('small');note.className='mm-state';
      note.textContent=b.classList.contains('lockd')?'Verrouillée':b.classList.contains('done')?'✓ Terminée':'○ Disponible';
      b.parentElement.querySelector('.lab').append(note);
    });
    refresh();
  }
  function unavailableView(){
    $('book-form').innerHTML='<h2>Cette année est indisponible.</h2><p>Les résultats déjà enregistrés sont conservés.</p><a class="btnlink" href="#accueil">Retour à l’accueil</a>';
    show('manuel');
  }
  const clean=t=>String(t).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[\s’'-]+/g,' ').trim();
  function openPage(id,p){search={year:id,page:String(p),title:'',run:true,openOnce:true};book();}
  function book(){
    show('manuel');
    const box=$('book-form'),s=search||{year:kid()?.level||lastLevel||''};
    const direct=!!s.openOnce;s.openOnce=false;
    box.innerHTML=`<div class="mm-print-heading"><span class="mm-ribbon">${bookIcon} Mon manuel</span>
      <h2>${signature}</h2></div><p>Choisis ton année, puis saisis la page ou quelques mots du titre.</p>
      <form class="mm-book" id="mm-find" novalidate>
        <label>Année<select id="mm-year">${opts(s.year)}</select></label>
        <label>Page<input id="mm-page" maxlength="4" inputmode="numeric" placeholder="40" value="${esc(s.page||'')}"></label>
        <label>Titre ou unité<input id="mm-key" placeholder="Les multiples…" value="${esc(s.title||'')}"></label>
        <button>Rechercher</button>
      </form><div id="mm-found" aria-live="polite"></div>`;
    const year=$('mm-year'),page=$('mm-page'),title=$('mm-key'),out=$('mm-found');
    function suggest(){
      const l=LV(year.value);page.disabled=!!l&&!all(l).some(x=>x.it.page);
      if(page.disabled){page.value='';out.textContent='Recherche par titre ou par unité pour cette année.'}
    }
    function run(e,openNow=false,live=false){
      e?.preventDefault();
      const p=page.value.trim(),t=clean(title.value),l=LV(year.value);
      search={year:year.value,page:p,title:title.value,run:true};
      if(!l||hiddenBook(l.id)){if(live)return;out.textContent='Choisis d’abord une année.';return}
      if(kid()&&ctrl(kid()).lock&&l.id!==kid().level){out.textContent='Cette année est verrouillée par un adulte.';return}
      lastLevel=l.id;
      if(p&&!/^[1-9]\d{0,3}$/.test(p)){out.textContent='Indique un numéro de page entier, supérieur à zéro.';return}
      if(!p&&!t){if(live){out.replaceChildren();return}out.textContent='Écris une page, un titre ou le nom d’une unité.';return}
      const matches=all(l).filter(({it,u})=>p?mmPrintPages(l,it).includes(Number(p)):clean(it.title).includes(t)||clean('unité '+u.u)===t||clean(u.u)===t);
      if(!matches.length){if(live&&p){out.replaceChildren();return}out.textContent=p?'Je ne trouve pas cette page. Cherche le titre de ta leçon.':'Aucun titre trouvé. Essaie un autre mot.';return}
      const locks=seqLocked(l,kid());
      const display=it=>p&&it.page!==Number(p)?{...it,page:Number(p)}:it;
      out.innerHTML=(matches.length>1?'<p>Plusieurs leçons correspondent. Choisis la tienne.</p>':'')+matches.map(({it,u},i)=>{
        const locked=it.locked||locks.has(it.key);
        return `<button type="button" class="mm-result" data-result="${i}" ${locked?'disabled':''}>${mark(display(it),l)}<span>${esc(it.title)}<small>${u.custom?'Leçon ajoutée':'Unité '+esc(u.u)}${locked?' · Verrouillée':''}</small></span>${locked?LOCK:'→'}</button>`;
      }).join('');
      const choose=x=>{
        if(curView!=='manuel'||!x)return;
        openLesson(display(x.it),x.u,l);
      };
      out.onclick=ev=>{const b=ev.target.closest('[data-result]');if(b&&!b.disabled)choose(matches[b.dataset.result])};
      if(openNow&&matches.length===1&&!matches[0].it.locked&&!locks.has(matches[0].it.key))choose(matches[0]);
    }
    const refresh=()=>run(null,false,true);
    year.onchange=()=>{out.replaceChildren();suggest();search=null;if(page.value||title.value)refresh()};
    page.oninput=()=>{title.value='';refresh()};
    title.oninput=()=>{page.value='';refresh()};
    $('mm-find').onsubmit=e=>run(e,true);
    suggest();if(s.run)run(null,direct);if(s.titleFocus){s.titleFocus=false;title.focus()}
  }
  let lessonMark='';
  function beforeLesson(it,l){
    handlers.delete($('lesson-box'));
    previous=curView;scrollY=window.scrollY;lessonMark=mark(it,l);
    $('back').textContent=previous==='manuel'?'← Retour à la recherche':previous==='accueil'?'← Accueil':'← Retour au chemin';
  }
  function lesson(box,it,l){
    const kicker=box.querySelector('.kicker');
    if(kicker){const label=kicker.textContent.split(' · ').slice(1).filter(t=>!t.startsWith('Manuel p.')).join(' · ');
      kicker.innerHTML=lessonMark+' '+esc(label)}
  }
  const handlers=new WeakMap();
  function help(box,q,it,l){
    if(!features.yanis)return;
    const detail=mmMath(q.mm,l.id==='cp');
    const hint=detail?.hint || String(it.retiens||'').split('\n').find(t=>t.trim()&&!/^exemple/i.test(t))||'Relis doucement la question.';
    const node=document.createElement('div');node.className='mm-yanis';
    const fb=box.querySelector('.fb');fb.before(node);
    const top=box.querySelector('.kicker');if(top)top.innerHTML=lessonMark+' '+esc(top.textContent.split(' · ').filter(t=>!t.startsWith('Manuel p.')&&t!==l.short).join(' · '));
    node.innerHTML=`<button class="mm-link" aria-expanded="false"><i>?</i>${detail?'Un indice avec Yanis':'Revoir la règle'}</button><div hidden><p>${esc(hint)}</p>${listen}</div>`;
    node.querySelector('button').onclick=e=>{
      stop();const d=node.querySelector('div');d.hidden=!d.hidden;e.currentTarget.setAttribute('aria-expanded',!d.hidden);
    };
    node.querySelector('[data-play]').onclick=()=>read(hint);
    handlers.set(box,ok=>{
      if(!detail){node.remove();return}
      fb.after(node);
      node.innerHTML=`<div><div class="mm-row"><b>Yanis t’explique</b>${listen}</div><p>${esc(detail.why)}</p>${detail.pic}</div>`;
      node.querySelector('[data-play]').onclick=()=>read(detail.why);
      if(ok)return;
      node.insertAdjacentHTML('beforeend','<button class="mm-link" data-try>Refaire un exemple sans points</button>');
      node.querySelector('[data-try]').onclick=()=>{
        stop();let retry;
        if(q.mm.kind==='multiple'){
          const {a,n}=q.mm,target=n%a?n+a-n%a:n+1;
          retry=mcq(`${target} est-il un multiple de ${a} ?`,target%a?'Non':'Oui',['Oui','Non'],{mm:{...q.mm,n:target}});
        }else{
          for(let i=0;i<60;i++){retry=mmQuestion(it.gen);if(retry.q!==q.q&&retry.mm?.kind===q.mm.kind)break}
        }
        const sub=document.createElement('div');sub.className='mm-practice';
        node.querySelector('[data-try]').replaceWith(sub);
        sub.innerHTML='<b>Entraînement sans points</b>'+qHtml(retry);
        qWidget(retry,sub,()=>{
          const d=mmMath(retry.mm);
          if(d)sub.insertAdjacentHTML('beforeend',`<p>${esc(d.why)}</p>${d.pic}`);
        });
      };
    });
  }
  function answer(box,ok){stop();const f=handlers.get(box);handlers.delete(box);if(f)f(ok)}
  const daily=mmQuestion;
  const isAndroid=()=>/Android/i.test(navigator.userAgent);
  const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1);
  const publicPage='https://micromath.ma/#android';
  async function download(el,mini=false){
    const r=mmRelease;
    if(!r.enabled||isIOS())return;
    if(!/^https:\/\/micromath\.ma\/applications\/micro-math-[0-9]+(?:\.[0-9]+){1,3}\.apk$/.test(r.url)||!r.url.endsWith('-'+r.version+'.apk')||!Number.isSafeInteger(r.bytes)||r.bytes<1||!r.approved||!/^[a-f0-9]{64}$/.test(r.sha256)||!r.appId||!r.android)return;
    try{
      const meta=await fetch(r.url,{method:'HEAD',redirect:'error',cache:'no-store',credentials:'omit'});
      if(!meta.ok||Number(meta.headers.get('content-length'))!==r.bytes||meta.headers.get('content-type')?.split(';')[0]!=='application/vnd.android.package-archive'||!/^attachment/i.test(meta.headers.get('content-disposition')||''))throw Error();
      const link=`<a class="btnlink" download href="${r.url}">Télécharger l’application Android</a>`;
      if(mini){el.innerHTML=link+' <a href="#android">Comment installer ?</a>';return}
      el.innerHTML=`<p>Fichier APK · Version ${esc(r.version)} · ${r.bytes.toLocaleString('fr-FR')} octets · ${esc(r.android)}</p>`;
      if(isAndroid()){el.insertAdjacentHTML('afterbegin',link);return}
      const qr=qrcode(0,'M');qr.addData(publicPage);qr.make();
      el.insertAdjacentHTML('beforeend',`<div class="mm-qr">${qr.createSvgTag(5,20)}</div><p>Scanne ce code avec ton téléphone Android</p><a href="${publicPage}">${publicPage}</a>`);
    }catch{if(!mini)el.textContent='Le fichier est momentanément indisponible. Tu peux continuer les exercices sur le site.'}
  }
  function android(){
    const box=$('app-detail');
    box.innerHTML=`<article class="mm-family"><p class="mm-label">Application Android</p><h2>Micro Math sur ton téléphone</h2><p>Retrouve Micro Math sur ta tablette ou ton téléphone Android.</p><div id="mm-release" role="status">${isIOS()?'Le fichier APK est réservé aux appareils Android. ':''}Le téléchargement sera bientôt disponible.</div>
      <a class="btnlink" href="#accueil">Continuer sur le site</a><details><summary>Comment installer l’application ?</summary><ol><li>Demande l’aide d’un adulte.</li><li>Télécharge le fichier depuis micromath.ma lorsqu’il sera disponible.</li><li>Ouvre le fichier et confirme l’installation sur Android si tu reconnais l’application.</li></ol><p>Le téléphone peut demander une autorisation pour cette source. En cas d’avertissement, arrête-toi et demande à un adulte.</p></details></article>`;
    show('android');download($('mm-release'));
  }
  return {enter,home,path,book,openPage,android,missing:unavailableView,resetFamily,family,stop,read,beforeLesson,lesson,help,answer,daily,
    get lastLevel(){return lastLevel},set lastLevel(id){lastLevel=id}};
})();

function route(){
  /* La 6e année s'appelle CE6 : l'identifiant interne reste « 6e », l'adresse affichée est #ce6. */
  const h = location.hash.slice(1).replace(/^((?:compris|mental|manuel)\/)?ce6(?=\/|$)/, (_, p) => (p || '') + '6e');
  const shown = h.replace(/^((?:compris|mental|manuel)\/)?6e(?=\/|$)/, '$1ce6');
  if (shown !== location.hash.slice(1)) try { history.replaceState(null, '', '#' + shown); } catch (e) {}
  renderChip();
  if (h !== 'adulte'){adultOpen=false; V.resetFamily(true);}
  if(h==='android' && features.android){V.android();return;}
  if(h==='manuel' && features.manual && !blockReason(kid())){V.book();return;}
  { const m = h.match(/^manuel\/(cp|ce1|ce2|cm1|cm2|6e)\/(\d{1,4})$/); if (m && features.manual && !blockReason(kid()) && !hiddenBook(m[1])){ V.openPage(m[1], m[2]); return; } }
  if(hiddenBook(h)){V.missing();return;}
  if(C.route(h)||CM.route(h))return;
  if (h === 'adulte'){ renderAdult(); show('adulte'); return; }
  if (h === 'moi'){ if(kid()&&!LV(kid().level)){V.missing();return;}renderMoi(); show('moi'); return; }
  if (h.startsWith('verifier')){ renderVerif(h.split('?')[1]); show('verifier'); return; }
  if (h === 'collections'){ renderCollections(); show('collections'); return; }
  if (h === 'guides' || h === 'reference'){ renderRef(); show('reference'); return; }
  if(h==='profils'){renderKids();show('profils');$('newkid').classList.add('hide');return;}
  const k = kid();
  if (k && blockReason(k)){ showPause(); return; }
  if (h === 'eleve'){ renderEleve(); show('eleve'); return; }
  if (LV(h)){ if (k && ctrl(k).lock && k.level !== h){ toast('Cette année est verrouillée par un adulte.'); location.hash = k.level; return; } renderLevel(h); show('level'); V.path(); return; }
  renderHome(); show('accueil');
}
window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); });
{ const m = location.pathname.match(/\/(cp|ce1|ce2|cm1|cm2|ce6|6e)\/?$/i); if (m && !location.hash){ try { history.replaceState(null, '', '/#' + m[1].toLowerCase()); } catch (e) { location.hash = m[1].toLowerCase(); } } }
route();
$('tr-msg').textContent = 'Ajoute une photo pour activer la transcription.';

(async () => {
  const c = null; if (!c?.use){ $('tr-msg').textContent = 'Transcription automatique indisponible ici : recopie le texte.'; return; }
  c.use('sample').then(s => { sampleFn = s; if (!s) $('tr-msg').textContent = 'Transcription automatique indisponible ici : recopie le texte.'; else if (photo) $('transcribe').disabled = false; }).catch(() => {});
  try {
    const [d, u] = await Promise.all([c.use('db'), c.use('user')]);
    if (!d || !u) return;
    const id = await u.id(); if (!id) return;
    db = d; uid = id;
    const snap = await db.collection('data/users/' + uid + '/lessons').get();
    if (snap.metadata?.fromCache && !snap.docs.length) return;
    const remote = snap.docs.map(x => ({id:x.id, src:x.data().src, level:x.data().level || 'cp', archived:!!x.data().archived, at:x.data().at || 0})).sort((a, b) => a.at - b.at);
    const known = new Set(remote.map(r => r.id));
    const localOnly = mine.filter(m => !known.has(m.id));
    mine = remote.map(r => ({id:r.id, level:r.level, src:r.src, archived:!!r.archived})).concat(localOnly);
    store.set('mm-mine2', mine);
    if (localOnly.length) await saveMine(localOnly).catch(() => {});
    if (!$('v-lesson').classList.contains('hide')) return;
    route();
  } catch (e) {}
})();
