/* ---------- « J'ai compris ! » : exercices corrigés du manuel ----------
   Une question de chaque partie de la leçon, avec sa correction.
   Données : source/compris/<année>.json, copiées par build.py dans /compris/ et chargées à la demande. */
const COMPRIS_V = /*COMPRIS_V*/{}; // version de chaque fichier, ajoutée par build.py
const C = (() => {
  const cache = {};
  const load = id => cache[id] ??= fetch(`compris/${id}.json?v=${COMPRIS_V[id]}`)
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .catch(e => { delete cache[id]; throw e; });
  /* leçons du manuel dans l'ordre du fichier : sans évaluations ni leçons ajoutées */
  const lessons = lv => units(lv).filter(u => !u.custom).flatMap(u => u.items.filter(it => it.n !== 'E').map(it => ({it, u})));
  const posOf = (it, lv) => lessons(lv).findIndex(x => x.it.key === it.key) + 1;
  const hash = (it, lv) => { const n = COMPRIS_V[lv.id] && !it.preview ? posOf(it, lv) : 0; return n ? `compris/${lv.id}/${n}` : ''; };
  const shut = (it, lv) => it.locked || seqLocked(lv, kid()).has(it.key);
  const unitOf = {};

  function card(d, x, lv, pos, single){
    if (shut(x.it, lv)) return `<article class="cp-card"><p class="cp-t"><b>Leçon ${esc(d.lecon)}</b></p><h3>${esc(d.titre)}</h3><p>Cette leçon est verrouillée. Termine d'abord les leçons d'avant.</p></article>`;
    return `<article class="cp-card"><p class="cp-t"><b>Leçon ${esc(d.lecon)}</b><span>Manuel p. ${esc(d.page)}</span></p><h3>${esc(d.titre)}</h3>` +
      d.questions.map(q => `<div class="cp-s"><p class="cp-k">${esc(q.partie)}</p><p class="cp-ex"><b>Exercice ${esc(q.exercice)}</b></p><div class="cp-q">${q.enonce}</div><details><summary>Voir la correction</summary><div class="cp-a">${q.correction}</div></details></div>`).join('') +
      `<p class="cp-go"><button type="button" data-lesson="${pos}">${single ? 'Retour à la leçon' : 'Ouvrir la leçon'}</button></p></article>`;
  }
  const head = sub => `<h2>J’ai compris !</h2><p class="cp-sub">Exercices corrigés</p><p class="sub">${sub}</p>`;

  async function render(id, pos){
    const k = kid(), lv = LV(id), box = $('compris-box'), here = location.hash;
    document.documentElement.style.setProperty('--lv', lv.color);
    V.lastLevel = id;
    show('compris');
    box.innerHTML = '<p role="status">Chargement…</p>';
    let data;
    try { data = await load(id); }
    catch (e) {
      if (location.hash !== here) return;
      box.innerHTML = head('') + '<p role="alert">Impossible de charger les exercices. Vérifie ta connexion.</p><button type="button" id="cp-retry">Réessayer</button>';
      $('cp-retry').onclick = () => render(id, pos); return;
    }
    if (location.hash !== here) return;
    const list = lessons(lv);
    const open = n => { const x = list[n - 1]; openLesson(x.it, x.u, lv); };
    box.onclick = e => {
      const l = e.target.closest('[data-lesson]'); if (l){ open(+l.dataset.lesson); return; }
      const u = e.target.closest('[data-unit]'); if (u){ unitOf[id] = u.dataset.unit; draw(); }
    };
    const d1 = pos && data[pos - 1];
    if (d1){
      unitOf[id] = d1.unite;
      box.innerHTML = head(`${esc(lv.short)} · Unité ${esc(d1.unite)}. Cherche d'abord, puis regarde la correction.`) + card(d1, list[pos - 1], lv, pos, true) +
        `<p><a class="btnlink" href="#compris/${id}">Toutes les leçons ${esc(lv.short)}</a></p>`;
      return;
    }
    const names = [...new Set(data.map(d => d.unite))];
    function draw(){
      const cu = names.includes(unitOf[id]) ? unitOf[id] : names[0];
      const lock = k && ctrl(k).lock;
      box.innerHTML = head('Une question de chaque partie de la leçon. Cherche d\'abord, puis regarde la correction.') +
        `<div class="cp-lv" role="navigation" aria-label="Choisir une année">${LEVELS.filter(l => COMPRIS_V[l.id] && (!lock || l.id === k.level)).map(l => `<a href="#compris/${l.id}" style="--c:${l.color}"${l.id === id ? ' aria-current="page"' : ''}>${esc(l.short)}</a>`).join('')}</div>` +
        `<div class="cp-un" role="group" aria-label="Choisir une unité">${names.map(u => `<button type="button" data-unit="${esc(u)}" aria-pressed="${u === cu}">Unité ${esc(u)}</button>`).join('')}</div>` +
        data.map((d, i) => d.unite === cu ? card(d, list[i], lv, i + 1) : '').join('');
      box.querySelector('.cp-un [aria-pressed=true]').scrollIntoView({block:'nearest', inline:'nearest'});
    }
    draw();
  }
  /* année à afficher dans une rubrique (compris, mental), ou '' si la page montrée est déjà une autre : pause, manuel caché, année verrouillée */
  function pick(page, asked, versions){
    const k = kid();
    if (k && blockReason(k)){ showPause(); return ''; }
    const ok = id => id && versions[id] && LEVELS.some(l => l.id === id);
    if (asked && hiddenBook(asked)){ V.missing(); return ''; }
    const id = [asked, k && k.level, V.lastLevel].find(ok) || 'cp';
    if (k && ctrl(k).lock && k.level !== id){ toast('Cette année est verrouillée par un adulte.'); location.hash = ok(k.level) ? page + '/' + k.level : k.level; return ''; }
    return id;
  }
  /* #compris, #compris/ce2, #compris/ce2/5 */
  function route(h){
    const m = h.match(/^compris(?:\/([a-z0-9]+)(?:\/(\d{1,2}))?)?$/); if (!m) return false;
    const id = pick('compris', m[1], COMPRIS_V);
    if (id) render(id, id === m[1] ? +m[2] || 0 : 0);
    return true;
  }
  /* fiche d'une leçon pour l'essai de la page d'accueil */
  const sheet = async (lv, pos) => card((await load(lv.id))[pos - 1], lessons(lv)[pos - 1], lv, pos, true);
  return {sheet, route, hash, lessons, posOf, shut, pick};
})();
