/* ---------- « Calcul mental » : les séries du manuel sur une ardoise ----------
   L'enfant choisit sa réponse ; un haut-parleur lit la question et chaque réponse.
   Données : source/mental/<année>.json, copiées par build.py dans /mental/ et chargées à la demande. */
const MENTAL_V = /*MENTAL_V*/{}; // version de chaque fichier, ajoutée par build.py
const MENTAL_N = /*MENTAL_N*/{}; // nombre de séries de chaque leçon, ajouté par build.py
const CM = (() => {
  const cache = {}, unitOf = {}, guest = {};
  const load = id => cache[id] ??= fetch(`mental/${id}.json?v=${MENTAL_V[id]}`)
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .catch(e => { delete cache[id]; throw e; });
  const hash = (it, lv) => { const n = it.preview ? 0 : C.posOf(it, lv); return n && MENTAL_N[lv.id]?.[n - 1] ? `mental/${lv.id}/${n}` : ''; };

  /* meilleur score de chaque série, gardé dans le profil de l'enfant */
  const scores = () => kid() ? P().mental || {} : guest;
  function keep(key, n){
    if (n <= (scores()[key] ?? -1)) return;
    if (!kid()){ guest[key] = n; return; }
    const p = P(); p.mental = {...p.mental, [key]: n}; saveP(p);
  }

  /* lecture à voix haute */
  const SIGNS = {'<': 'plus petit que', '>': 'plus grand que', '=': 'égal', '≠': 'différent'};
  function spoken(t){
    if (SIGNS[t]) return SIGNS[t];
    let s = t.replace(/ – /g, ', ').replace(/, …$/, ', et après ?').replace(/c’est…$/, 'c’est combien ?').replace(/environ…$/, 'environ combien ?').replace('= ou ≠', 'égal ou différent')
      .replace(/< …/, '< quel nombre ?').replace(/(^|, )…(?=,)/g, '$1quel nombre').replace(/=\s*\?/, 'égale combien ?')
      .replace(/([\d ]) … ([\d ])/, '$1, quel signe, $2').replace(/…/g, 'combien')
      .replace(/([\d\s])cL\b/g, '$1centilitres').replace(/([\d\s])L\b/g, '$1litres')
      .replace(/(\d\s)m(?![\wÀ-ÿ²³’])/g, '$1mètres').replace(/(\d\s)g(?![\wÀ-ÿ])/g, '$1grammes').replace(/(\d\s)t(?![\wÀ-ÿ’])/g, '$1tonnes');
    return speakable(s);
  }
  let talking = false;
  function hush(){
    if (talking) try { speechSynthesis.cancel(); } catch (e) {}
    talking = false;
    document.querySelectorAll('.cm-sp.on').forEach(e => e.classList.remove('on'));
  }
  function speak(t, btn){
    V.stop(); hush();
    if (!('speechSynthesis' in window)){ toast('La lecture à voix haute ne marche pas sur cet appareil.'); return; }
    const fr = speechSynthesis.getVoices().filter(v => /^fr([-_]|$)/i.test(v.lang));
    const u = new SpeechSynthesisUtterance(spoken(t));
    u.lang = 'fr-FR'; u.rate = .88;
    const voice = fr.find(v => v.localService) || fr[0]; if (voice){ u.voice = voice; u.lang = voice.lang; }
    talking = true; btn?.classList.add('on');
    u.onend = () => btn?.classList.remove('on');
    u.onerror = e => { btn?.classList.remove('on'); if (!['canceled', 'interrupted'].includes(e.error)) toast('Aucune voix française sur cet appareil. Tu peux lire le texte à l’écran.'); };
    speechSynthesis.speak(u);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
  window.addEventListener('hashchange', hush);
  window.addEventListener('pagehide', hush);
  const sp = (t, label) => `<button type="button" class="cm-sp" data-say="${esc(t)}" aria-label="${esc(label)}">${SPK}</button>`;

  /* dessins à compter */
  const DRAW = {
    billes: n => svg(n * 44, 44, Array.from({length: n}, (_, i) => `<circle cx="${22 + i * 44}" cy="22" r="17" fill="${['#ff8a1f', '#a5dcff', '#ffb3c7', '#ffe27a', '#9be08a'][i]}" stroke="#fff" stroke-width="3"/><circle cx="${16 + i * 44}" cy="16" r="4.5" fill="#fff" opacity=".8"/>`).join('')),
    feutres: n => svg(n * 32, 92, Array.from({length: n}, (_, i) => `<g transform="translate(${i * 32} 0)" fill="${['#ff8a1f', '#a5dcff', '#ffb3c7', '#ffe27a', '#9be08a'][i]}"><path d="M13 3h6l3 15H10z" fill="#fff"/><rect x="6" y="18" width="20" height="30" rx="4"/><rect x="6" y="51" width="20" height="38" rx="4" fill="#fff"/><rect x="6" y="59" width="20" height="9"/></g>`).join('')),
    doigts: n => svg(140, 128, `<g transform="translate(22 0)" fill="#ffd9b0" stroke="#7b4519" stroke-width="3">${[36, 55, 74, 93].map((x, i) => i < Math.min(n, 4)
      ? `<rect x="${x - 9}" y="${[16, 6, 12, 26][i]}" width="18" height="70" rx="9"/>` : `<rect x="${x - 9}" y="56" width="18" height="24" rx="9"/>`).join('')}${n === 5
      ? '<rect x="24" y="46" width="19" height="64" rx="9.5" transform="rotate(-42 34 104)"/>' : ''}<rect x="25" y="66" width="80" height="58" rx="20"/>${n < 5 ? '<rect x="28" y="84" width="46" height="18" rx="9"/>' : ''}</g>`)
  };
  const svg = (w, h, body) => `<svg class="cm-draw" viewBox="0 0 ${w} ${h}" style="width:${Math.round(w * 1.15)}px" role="img" aria-label="Dessin à compter">${body}</svg>`;
  const MONSTER = '<svg class="cm-mo" viewBox="0 0 100 100" aria-hidden="true"><path d="M30 24 22 6l16 12M70 24 78 6 62 18" fill="#ffe9c7" stroke="#15234c" stroke-width="3" stroke-linejoin="round"/><path d="M36 84v10M64 84v10M14 56 4 46M86 56l10-12" stroke="#15234c" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="52" r="35" fill="#ff8a1f" stroke="#15234c" stroke-width="3"/><circle cx="38" cy="45" r="10" fill="#fff"/><circle cx="62" cy="45" r="10" fill="#fff"/><circle cx="40" cy="46" r="4.5" fill="#15234c"/><circle cx="60" cy="46" r="4.5" fill="#15234c"/><path d="M34 62q16 18 32 0z" fill="#8c1226"/></svg>';

  const head = sub => `<h2>Calcul mental</h2><p class="sub">${sub}</p>`;

  /* une série sur l'ardoise */
  function play(box, id, pos, no, data, lv, openIt, trial){
    const d = data[pos - 1], serie = d.series[no - 1], total = serie.q.length, res = [];
    const stars = () => `<span class="cm-st" role="img" aria-label="${res.filter(Boolean).length} bonnes réponses">${res.map(x => x ? '★' : '☆').join('')}</span>`;
    let next = no < d.series.length ? [pos, no + 1] : null;
    if (trial) next = null; else if (!next){ const list = C.lessons(lv); for (let i = pos; i < data.length; i++) if (data[i].series.length && !C.shut(list[i].it, lv)){ next = [i + 1, 1]; break; } }
    box.innerHTML = head(`${esc(lv.short)} · Unité ${esc(d.unite)} · Leçon ${esc(d.lecon)} : ${esc(d.titre)}`) +
      `<div class="cm-bd"></div><div class="cm-led" aria-hidden="true"><i></i><i></i><i></i>${MONSTER}</div>` +
      `<p class="cm-links"><button type="button" class="ghost" data-open>Ouvrir la leçon</button><a class="btnlink" href="#mental/${id}">Toutes les séries ${esc(lv.short)}</a></p>`;
    const bd = box.querySelector('.cm-bd');
    box.onclick = e => {
      const s = e.target.closest('[data-say]'); if (s){ speak(s.dataset.say, s); return; }
      if (e.target.closest('[data-open]')) openIt(pos);
    };
    const paint = (body, focus) => {
      hush();
      bd.innerHTML = `<div class="cm-top"><span>${res.length < total ? `Question ${res.length + 1} sur ${total}` : 'Série terminée'}</span>${stars()}</div>${body}`;
      if (focus) bd.querySelector('.cm-q,.cm-end').focus({preventScroll: true});
      const r = bd.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) bd.scrollIntoView({block: 'start'});
    };
    const auto = t => { if (autoRead()) speak(t, bd.querySelector('.cm-sp')); };
    function ask(focus, seen){
      const q = serie.q[res.length];
      if (!q) return end();
      const intro = res.length ? '' : `<p class="cm-c">${sp(serie.c, 'Écouter la consigne')}<span>${esc(serie.c)}</span></p>`;
      if (q.m && !seen){
        paint(`${intro}<p class="cm-h">Retiens cette série :</p><p class="cm-q${q.m.length > 12 ? ' t' : ''}" tabindex="-1">${sp(q.m, 'Écouter la série')}<span>${esc(q.m)}</span></p><button type="button" class="cm-nx" data-hide>Je l’ai retenue, cache-la</button>`, focus);
        bd.querySelector('[data-hide]').onclick = () => ask(true, true);
        auto(q.m); return;
      }
      const opts = shuf([q.ok, ...q.no]), long = opts.some(x => x.length > 8);
      paint(`${q.m ? '' : intro}${q.d ? DRAW[q.d[0]](q.d[1]) : ''}<p class="cm-q${q.q.length > 34 ? ' p' : q.q.length > 13 ? ' t' : ''}" tabindex="-1">${sp(q.q, 'Écouter la question')}<span>${esc(q.q)}</span></p>` +
        `<div class="cm-ch${long ? ' lg' : ''}" style="--n:${opts.length}">${opts.map((x, i) => `<div class="cm-o"><button type="button" class="cm-a${x.length > 26 ? ' s' : x.length > 5 ? ' m' : ''}" data-i="${i}">${esc(x)}</button>${sp(x, 'Écouter la réponse ' + spoken(x))}</div>`).join('')}</div>` +
        '<div class="cm-fb" aria-live="polite"><p>Calcule dans ta tête, puis touche la bonne réponse.</p></div>', focus);
      const btns = [...bd.querySelectorAll('.cm-a')];
      btns.forEach(b => b.onclick = () => {
        const good = opts[b.dataset.i] === q.ok;
        res.push(good); hush();
        btns.forEach(x => { x.disabled = true; if (opts[x.dataset.i] === q.ok) x.classList.add('ok'); });
        if (!good) b.classList.add('no');
        bd.querySelector('.cm-st').outerHTML = stars();
        const why = `La bonne réponse est ${q.ok}. ${serie.a}`;
        bd.querySelector('.cm-fb').innerHTML = (good ? `<p>${CHEERS[Math.floor(Math.random() * CHEERS.length)]} C’est juste.</p>`
          : `<div class="cm-c">${sp(why, 'Écouter l’explication')}<p>Pas encore. La bonne réponse est <b>${esc(q.ok)}</b>.<br>${esc(serie.a)}</p></div>`) +
          `<button type="button" class="cm-nx" data-next>${res.length < total ? 'Question suivante' : 'Voir mon score'}</button>`;
        const nx = bd.querySelector('[data-next]'); nx.onclick = () => ask(true); nx.focus();
      });
      auto(q.q);
    }
    function end(){
      const n = res.filter(Boolean).length; if (!trial) keep(`${id}/${pos}/${no}`, n);
      paint(`<div class="cm-end" tabindex="-1"><b>${n} / ${total}</b><p>${n === total ? 'Parfait, tout est juste !' : n * 2 >= total ? 'Bien joué ! Recommence pour tout réussir.' : 'Continue, tu vas y arriver. Relis l’astuce et recommence.'}</p>${n === total ? '' : `<div class="cm-c">${sp(serie.a, 'Écouter l’astuce')}<p>${esc(serie.a)}</p></div>`}` +
        `<p class="cm-go"><button type="button" class="cm-nx${n === total && next ? ' alt' : ''}" data-again>Recommencer</button>${next ? `<a class="cm-nx${n === total ? '' : ' alt'}" href="#mental/${id}/${next.join('/')}">Série suivante</a>` : ''}</p></div>`, true);
      bd.querySelector('[data-again]').onclick = () => { res.length = 0; ask(true); };
    }
    ask(false);
  }

  async function render(id, pos, no){
    const lv = LV(id), box = $('mental-box'), here = location.hash;
    document.documentElement.style.setProperty('--lv', lv.color);
    V.lastLevel = id;
    show('mental');
    box.onclick = null; box.innerHTML = '<p role="status">Chargement…</p>';
    let data;
    try { data = await load(id); }
    catch (e) {
      if (location.hash !== here) return;
      box.innerHTML = head('') + '<p role="alert">Impossible de charger les séries. Vérifie ta connexion.</p><button type="button" id="cm-retry">Réessayer</button>';
      $('cm-retry').onclick = () => render(id, pos, no); return;
    }
    if (location.hash !== here) return;
    const list = C.lessons(lv), openIt = n => { const x = list[n - 1]; openLesson(x.it, x.u, lv); };
    const d1 = pos && data[pos - 1];
    if (d1) unitOf[id] = d1.unite;
    if (d1 && d1.series[no - 1] && !C.shut(list[pos - 1].it, lv)){ play(box, id, pos, no, data, lv, openIt); return; }
    const names = [...new Set(data.map(d => d.unite))], k = kid(), lock = k && ctrl(k).lock;
    function draw(){
      const cu = names.includes(unitOf[id]) ? unitOf[id] : names[0], sc = scores();
      box.innerHTML = head('Les questions de calcul mental de ton manuel. Choisis une série, calcule dans ta tête et touche la bonne réponse.') +
        `<div class="cp-lv" role="navigation" aria-label="Choisir une année">${LEVELS.filter(l => MENTAL_V[l.id] && (!lock || l.id === k.level)).map(l => `<a href="#mental/${l.id}" style="--c:${l.color}"${l.id === id ? ' aria-current="page"' : ''}>${esc(l.short)}</a>`).join('')}</div>` +
        `<div class="cp-un" role="group" aria-label="Choisir une unité">${names.map(u => `<button type="button" data-unit="${esc(u)}" aria-pressed="${u === cu}">Unité ${esc(u)}</button>`).join('')}</div>` +
        data.map((d, i) => d.unite !== cu || !d.series.length ? '' : `<article class="cm-card"><h3><b>Leçon ${esc(d.lecon)}</b> ${esc(d.titre)}</h3>` + (C.shut(list[i].it, lv)
          ? '<p>Cette leçon est verrouillée. Termine d’abord les leçons d’avant.</p>'
          : d.series.map((s, j) => { const n = sc[`${id}/${i + 1}/${j + 1}`], t = s.q.length;
            return `<a class="cm-row" href="#mental/${id}/${i + 1}/${j + 1}"><span>${esc(s.c)}</span><i>${n == null ? 'Commencer' : n === t ? '★ ' + n + ' / ' + t : n + ' / ' + t}</i></a>`; }).join('')) + '</article>').join('');
    }
    box.onclick = e => { const u = e.target.closest('[data-unit]'); if (u){ unitOf[id] = u.dataset.unit; draw(); box.querySelector('.cp-un [aria-pressed=true]').focus(); } };
    draw();
  }

  /* #mental, #mental/ce2, #mental/ce2/5 (leçon), #mental/ce2/5/2 (deuxième série de la leçon) */
  function route(h){
    const m = h.match(/^mental(?:\/([a-z0-9]+)(?:\/(\d{1,2})(?:\/(\d))?)?)?$/); if (!m) return false;
    const id = C.pick('mental', m[1], MENTAL_V);
    if (id) render(id, id === m[1] ? +m[2] || 0 : 0, +m[3] || 1);
    return true;
  }
  /* une série dans la page d'accueil : rien n'est enregistré */
  const trial = async (box, lv, pos) => play(box, lv.id, pos, 1, await load(lv.id), lv, null, true);
  return {route, hash, trial, hush};
})();
