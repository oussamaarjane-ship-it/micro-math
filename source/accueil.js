/* ---------- page d'accueil : présentation de la collection ----------
   Hero, démonstration animée, étapes, application.
   Les images de l'interface (accueil/*.jpg) sont de vraies captures du site : node outils/captures_accueil.js */
const AC = (() => {
  const shot = (name, alt = '') => `<img src="accueil/${name}.jpg" alt="${alt}" decoding="async">`;
  const book = (id, extra = '') => { const l = LEVELS.find(x => x.id === id), src = l && (l.image || BOOKS[id]); return src ? `<span class="ac-livre ${extra}"><img src="${src}" alt="" decoding="async"></span>` : ''; };
  const tablet = img => `<div class="ac-tab">${img}</div>`, phone = img => `<div class="ac-tel">${img}</div>`;
  const PLAY = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>';
  const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* « J'ai mon manuel » (form) garde son fonctionnement ; il est seulement placé dans le hero */
  const hero = (signature, form) => `<section class="ac-hero"><div class="ac-in">
    <div class="ac-txt"><h1>${signature}</h1>
      <p>Du manuel papier à l’expérience numérique, Micro Math accompagne chaque élève du CP au CE6 dans l’apprentissage des mathématiques.</p>
      <div class="ac-cta"><button type="button" class="ac-jaune" data-ac="demo">${PLAY} Découvrir Micro Math</button></div></div>
    ${form}
    <div class="ac-scene" aria-hidden="true"><i class="ac-rond"></i>
      <div class="ac-p" style="--z:.5">${tablet(shot('lecon-tablette'))}</div>
      <div class="ac-p" style="--z:1"><div class="ac-pile">${book('6e')}${book('ce1')}${book('cm1')}</div></div>
      <div class="ac-p" style="--z:1.7">${phone(shot('mental-telephone'))}</div></div>
    <a class="ac-mode" href="guide-emploi/">${MOBILE.qr('https://micromathma.com/guide-emploi')}<span><b>Guide d’emploi</b>Scanne ce code pour apprendre à utiliser le site, étape par étape.<i>Ouvrir ici</i></span></a>
  </div></section>`;

  /* ---------- sections sous les manuels ---------- */
  const STEPS = [
    ['Ouvre ton manuel', 'Choisis ton niveau et retrouve la page de ton livre.',
      `<ellipse cx="120" cy="150" rx="92" ry="9" fill="#1b2fa6" opacity=".12"/><path d="M120 50C97 33 60 31 28 40v92c32-8 69-6 92 11 23-17 60-19 92-11V40c-32-9-69-7-92 10z" fill="#1b2fa6"/><path d="M120 46C99 31 64 29 36 37v88c28-7 63-5 84 10z" fill="#fff"/><path d="M120 46c21-15 56-17 84-9v88c-28-7-63-5-84 10z" fill="#eef2ff"/><path d="M50 56c18-3 36-2 54 6M50 72c18-3 36-2 54 6M50 88c18-3 36-2 54 6" stroke="#b9c4f2" stroke-width="5" stroke-linecap="round" fill="none"/><g class="ac-bouge"><rect x="140" y="52" width="50" height="50" rx="14" fill="#ffe94d"/><text x="165" y="87" text-anchor="middle" font-family="Caveat,cursive" font-weight="700" font-size="34" fill="#1b2fa6">40</text></g><path d="M58 28v26l9-7 9 7V29c-6-1-12-1-18-1z" fill="#e0343f"/>`],
    ['Découvre ta leçon', 'Lis, écoute et comprends les notions essentielles.',
      `<ellipse cx="120" cy="152" rx="86" ry="8" fill="#1b2fa6" opacity=".12"/><rect x="38" y="20" width="164" height="126" rx="16" fill="#141a3a"/><rect x="48" y="30" width="144" height="106" rx="8" fill="#fff"/><path d="M62 30v106" stroke="#e0343f" stroke-width="2.5"/><rect x="74" y="44" width="66" height="17" rx="8.5" fill="#e0343f"/><path d="M76 78h98M76 94h82M76 110h60" stroke="#b9c4f2" stroke-width="6" stroke-linecap="round"/><g class="ac-bouge"><circle cx="190" cy="54" r="27" fill="#ffe94d"/><path d="M177 48v12h7l10 8V40l-10 8z" fill="#1b2fa6"/><path d="M199 47c4 4 4 10 0 14M204 42c7 7 7 17 0 24" stroke="#1b2fa6" stroke-width="3.4" stroke-linecap="round" fill="none"/></g>`],
    ['Entraîne-toi', 'Réalise les exercices interactifs et découvre tes résultats.',
      `<ellipse cx="120" cy="152" rx="86" ry="8" fill="#1b2fa6" opacity=".12"/><rect x="32" y="22" width="176" height="122" rx="16" fill="#1b2fa6"/><rect x="42" y="32" width="156" height="102" rx="9" fill="#fff"/><text x="120" y="70" text-anchor="middle" font-family="Caveat,cursive" font-weight="700" font-size="36" fill="#1b2fa6">6 × 4 = ?</text><rect x="54" y="86" width="40" height="34" rx="9" fill="#eef2ff"/><rect x="146" y="86" width="40" height="34" rx="9" fill="#eef2ff"/><g font-family="Lexend,sans-serif" font-weight="700" font-size="17" text-anchor="middle" fill="#141a3a"><text x="74" y="109">20</text><text x="166" y="109">28</text></g><g class="ac-bouge"><rect x="98" y="82" width="44" height="42" rx="11" fill="#ffe94d"/><text x="120" y="110" text-anchor="middle" font-family="Lexend,sans-serif" font-weight="700" font-size="20" fill="#1b2fa6">24</text></g><path d="m196 8 6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z" fill="#ffc814" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`]
  ];
  const steps = () => `<section class="ac-plein ac-etapes" aria-labelledby="ac-h-etapes"><div class="ac-in"><h2 id="ac-h-etapes">Comment ça marche ?</h2><ol>${STEPS.map(([t, d, art], i) =>
    `<li class="ac-r" style="--i:${i}"><svg viewBox="0 0 240 165" aria-hidden="true">${art}</svg><h3><span>ÉTAPE 0${i + 1}</span> ${t}</h3><p>${d}</p></li>`).join('')}</ol></div></section>`;
  const app = () => `<section class="ac-plein ac-app" aria-labelledby="ac-h-app"><div class="ac-in">
    <div><h2 id="ac-h-app">Micro Math partout avec toi !</h2><p>Retrouve ton manuel interactif sur smartphone et tablette. Apprends, joue et progresse où que tu sois.</p>
      ${MOBILE.stores()}
      <div class="ac-qr">${MOBILE.qr()}<div><b>Scanne ce code</b><span>Un seul code pour Android, iPhone et iPad.</span></div></div>
      <a class="ac-plus" href="#application">En savoir plus sur l’application mobile</a>${MOBILE.legal()}</div>
    ${MOBILE.visual('ac-r')}</div></section>`;

  /* ---------- fenêtres ---------- */
  function open(id, label, body, onClose){
    const d = document.createElement('dialog');
    d.id = id; d.className = 'ac-fen'; d.setAttribute('aria-label', label); d.innerHTML = body;
    const from = document.activeElement, away = () => d.close();
    document.body.append(d);
    d.addEventListener('close', () => { window.removeEventListener('hashchange', away); onClose?.(); d.remove(); from?.focus?.({preventScroll: true}); });
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-fermer]')) d.close(); });
    window.addEventListener('hashchange', away);
    d.showModal(); return d;
  }
  const X = '<button type="button" class="ac-x" data-fermer aria-label="Fermer">Fermer</button>';

  /* visite guidée : toutes les animations partagent la même horloge, d'où pause, retour et curseur */
  const LIEUX = /*VISITE*/{}; // place des boutons sur les captures de accueil/visite/ : node outils/captures_visite.js
  const vue = nom => pas => `<div class="ac-v" data-vue="${nom}"><div class="ac-v-c"><img src="accueil/visite/${nom}.jpg" alt="" decoding="async">${pas.map(p => { const r = LIEUX[nom][p.ou]; return r ? `<i style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%;--s:${p.s}s;--d:${p.n}s"></i>` : ''; }).join('')}</div></div>`;
  /* [chapitre, image, [endroit montré, phrase dite et écrite], …] ; un chapitre vide continue le précédent */
  const PARCOURS = [
    ['Bienvenue', () => `<div class="ac-d-logo ac-m"><img src="logo-micro.svg" alt=""><b>Micro <span>Math</span></b></div><div class="ac-d-six">${LEVELS.map((l, i) => `<div class="ac-m" style="--o:${.5 + i * .15}s">${book(l.id)}</div>`).join('')}</div>`,
      ['', 'Bienvenue dans Micro Math, du CP au CE6. Suis la visite, étape par étape.']],
    ['Mon profil', vue('profils'), ['menu', 'Commence par « Mes profils », en haut à droite.'], ['ajouter', 'Touche « Ajouter un enfant ».']],
    ['', vue('nouveau-profil'), ['prenom', 'Écris le prénom.'], ['annee', 'Choisis l’année.'], ['creer', 'Touche « Créer le profil ». Tes résultats restent sur cet appareil.']],
    ['Mon manuel', () => `<div class="ac-d-livre ac-m"><div class="ac-d-page">${shot('page-manuel')}</div><div class="ac-d-couv"><img src="${BOOKS.cm1}" alt=""></div></div>`,
      ['', 'Ouvre ton manuel à la page de ta leçon.']],
    ['', () => `<div class="ac-d-form ac-m">${shot('formulaire-vide')}<div class="ac-d-puis">${shot('formulaire-rempli')}</div><svg class="ac-d-main" viewBox="0 0 32 40" aria-hidden="true"><path d="M3 2v29l8-7 5 13 6-3-5-12h11z" fill="#fff" stroke="#141a3a" stroke-width="2.6" stroke-linejoin="round"/></svg></div>`,
      ['', 'Sur l’accueil, choisis ton année, écris le numéro de la page, puis touche « Ouvrir ma leçon ».']],
    ['La leçon', vue('lecon'), ['retiens', 'Lis « Je retiens ». C’est l’essentiel de la leçon.'], ['son', 'Le bouton jaune lit le texte à voix haute.'], ['difficulte', 'Choisis la difficulté : facile, normal ou défi.'], ['entraine', 'Touche « Je m’entraîne ». Dix questions t’attendent.']],
    ['', vue('question'), ['reponses', 'Lis la question et touche ta réponse.'], ['yanis', 'Tu hésites ? Yanis te donne un indice.']],
    ['', vue('question-corrigee'), ['correction', 'Après ta réponse, Yanis t’explique le résultat.']],
    ['J’ai compris !', vue('menu-eleve'), ['panneau', 'Dans « Espace élève », tu retrouves toutes tes activités.'], ['compris', '« J’ai compris ! » contient des exercices de ton manuel, corrigés.']],
    ['', vue('compris'), ['exercice', 'Cherche d’abord l’exercice sur ton cahier.'], ['voir', 'Puis touche « Voir la correction ».']],
    ['', vue('compris-corrige'), ['correction', 'Compare avec ta réponse, étape par étape.']],
    ['Calcul mental', vue('menu-eleve'), ['mental', 'Toujours dans « Espace élève », ouvre « Calcul mental ».']],
    ['', vue('mental'), ['son', 'Écoute le calcul, ou lis-le sur l’ardoise.'], ['reponses', 'Calcule dans ta tête, puis touche la bonne réponse.']],
    ['Mes progrès', vue('progres'), ['nom', 'Touche ton prénom, en haut à droite, pour ouvrir ton espace.'], ['continuer', 'Ce bouton t’emmène à ta prochaine leçon.']],
    ['', vue('progres-chiffres'), ['chiffres', 'Ici, tu vois tes leçons terminées, tes points et tes étoiles.']],
    ['Parents', vue('parents-code'), ['code', 'L’espace parents est protégé par un code à quatre chiffres, choisi par les parents.']],
    ['', vue('parents-suivi'), ['page', 'Ils suivent le temps passé, les bonnes réponses et les dernières leçons.']],
    ['', vue('parents-regles'), ['temps', 'Ils peuvent limiter le temps par jour.'], ['heures', 'Ils choisissent aussi les heures autorisées.']],
    ['', vue('parents-classe'), ['page', 'Le suivi de classe montre tous les élèves de l’appareil.']],
    ['Enseignants', vue('enseignant-code'), ['code', 'L’espace enseignant s’ouvre avec le code enseignant, remis par l’éditeur.']],
    ['', vue('enseignant'), ['annees', 'L’enseignant choisit l’année.'], ['lecons', 'Puis il choisit la leçon et trouve les solutions du manuel.'], ['cacher', 'Ce bouton cache ou montre les réponses, pour projeter en classe.']],
    ['', vue('guides'), ['ouvrir', 'Les guides pédagogiques s’ouvrent en PDF.']],
    ['Application', () => `<div class="ac-d-duo ac-m">${phone(shot('lecon-telephone'))}<div class="ac-m ac-d-qr" style="--o:.7s">${MOBILE.qr()}<b>micromathma.com/app</b><span>${MOBILE.status()}</span></div></div>`,
      ['', MOBILE.sentence()]],
    ['', () => `<div class="ac-d-fin ac-m"><b>Une page, un clic,</b><b class="ac-m" style="--o:.8s"><span>la leçon continue.</span></b></div>`,
      ['', 'Une page, un clic, la leçon continue.']]
  ];
  /* horloge : chaque phrase (PAS) dure selon sa longueur, une scène réunit les phrases d'une même image */
  let T = 0;
  const PAS = [], CHAPITRES = [], SCENES = PARCOURS.map(([titre, html, ...pas], scene) => {
    if (titre) CHAPITRES.push({titre, s: T});
    const s = T, liste = pas.map(([ou, phrase]) => { const texte = phrase.replace(/« /g, '«\u00a0').replace(/ ([»?!:])/g, '\u00a0$1'), p = {ou, texte, scene, chapitre: CHAPITRES.length - 1, s: +T.toFixed(1), n: +Math.max(ou ? 3 : 4, 1.3 + texte.length * .062).toFixed(1)}; T += p.n; PAS.push(p); return p; });
    return {s: +s.toFixed(1), n: +(T - s).toFixed(1), pas: liste, html: () => html(liste)};
  });
  const END = Math.round(T * 1000), pasA = t => Math.max(0, PAS.findLastIndex(p => t >= p.s * 1000 - 1));
  /* la vue s'approche de chaque bouton montré */
  function camera(d){
    const petit = innerWidth < 700, max = petit ? 2.2 : 1.6, part = petit ? 90 : 76;
    d.querySelectorAll('.ac-v').forEach(v => {
      const sc = SCENES[[...d.querySelectorAll('.ac-s')].indexOf(v.closest('.ac-s'))], cadre = ou => {
        const r = LIEUX[v.dataset.vue][ou]; if (!r) return 'translate(0%,0%) scale(1)';
        const z = Math.max(1, Math.min(max, part / r[2], part / r[3])), c = (p, l) => Math.min(0, Math.max(100 - 100 * z, 50 - (p + l / 2) * z)).toFixed(1);
        return `translate(${c(r[0], r[2])}%,${c(r[1], r[3])}%) scale(${z.toFixed(2)})`; };
      const cles = [{offset: 0, transform: 'translate(0%,0%) scale(1)'}]; let avant = cles[0].transform;
      sc.pas.forEach((p, i) => { const t = p.s - sc.s, apres = cadre(p.ou), de = Math.min(.999, (t + (i ? .05 : .7)) / sc.n), va = Math.min(1, (t + (still() ? .06 : i ? .9 : 1.5)) / sc.n);
        cles.push({offset: de, transform: avant, easing: 'ease-in-out'}, {offset: Math.max(va, de), transform: apres}); avant = apres; });
      cles.push({offset: 1, transform: avant});
      v.firstChild.animate(cles, {delay: sc.s * 1000, duration: sc.n * 1000, fill: 'both'});
    });
  }
  /* voix française de l'appareil et petites notes ; sans voix française, il reste les notes et les légendes */
  function narrator(){
    const synth = window.speechSynthesis, AC2 = window.AudioContext || window.webkitAudioContext;
    let ctx = null, cur = null, since = 0;
    try { ctx = AC2 && new AC2(); ctx?.resume(); } catch (e) {}
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch (e) {} /* iPhone : la voix doit être lancée pendant le toucher */
    const hush = () => { if (cur) try { synth.cancel(); } catch (e) {} cur = null; };
    const note = (f, at) => { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .02); g.gain.exponentialRampToValueAtTime(.0005, t + .7); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .75); };
    return {
      hush, close(){ hush(); ctx?.close().catch(() => {}); },
      busy: () => !!cur && performance.now() - since < 12000,
      dis(i, fresh){
        hush();
        if (fresh && PAS[i].s === SCENES[PAS[i].scene].s && ctx?.state === 'running') [[523, 659], [587, 784], [659, 880], [523, 784]][PAS[i].scene % 4].forEach((f, j) => note(f, j * .12));
        if (!synth) return;
        const all = synth.getVoices(), fr = all.filter(v => /^fr([-_]|$)/i.test(v.lang)); if (all.length && !fr.length) return;
        const u = new SpeechSynthesisUtterance(speakable(PAS[i].texte)), v = fr.find(x => x.localService) || fr[0];
        u.lang = v?.lang || 'fr-FR'; if (v) u.voice = v; u.rate = .98;
        u.onend = u.onerror = () => { if (cur === u) cur = null; };
        cur = u; since = performance.now(); try { synth.speak(u); } catch (e) { cur = null; }
      }
    };
  }
  function demo(){
    V.stop();
    const voice = narrator(); let raf = 0, anims = [], playing = false, sound = true, told = -1;
    const away = () => { if (document.hidden) set(false); };
    const d = open('ac-demo', 'Découvrir Micro Math, visite guidée', `<div class="ac-lecteur"><div class="ac-ecran">${SCENES.map(({s, n, html}, i) =>
      `<div class="ac-s${i === SCENES.length - 1 ? ' ac-der' : ''}" style="--s:${s}s;--d:${n}s">${html()}</div>`).join('')}</div><p class="ac-leg" aria-live="polite"></p>
      <div class="ac-chap" role="group" aria-label="Choisir une partie de la visite">${CHAPITRES.map((c, i) => `<button type="button" data-chap="${i}">${c.titre}</button>`).join('')}</div>
      <div class="ac-cmd"><button type="button" data-c="play"></button><button type="button" data-c="again">Recommencer</button><button type="button" data-c="son" aria-pressed="true">${SPK} Son</button><input type="range" min="0" max="${END}" step="100" value="0" aria-label="Avancer dans la démonstration">${document.fullscreenEnabled ? '<button type="button" data-c="full">Plein écran</button>' : ''}${X}</div></div>`, () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', away); voice.close(); });
    document.addEventListener('visibilitychange', away);
    const q = s => d.querySelector(s), bar = q('input'), leg = q('.ac-leg'), btn = q('[data-c=play]');
    camera(d); anims = q('.ac-ecran').getAnimations({subtree: true});
    let now = 0, last = 0, chap = -1;
    const paint = () => {
      bar.value = now;
      const pas = PAS[pasA(now)]; if (leg.textContent !== pas.texte) leg.textContent = pas.texte;
      if (chap !== pas.chapitre){ chap = pas.chapitre; d.querySelectorAll('[data-chap]').forEach((b, i) => { b.setAttribute('aria-pressed', i === chap); if (i === chap) b.parentNode.scrollTo({left: b.offsetLeft - b.parentNode.clientWidth / 2 + b.offsetWidth / 2}); }); }
      btn.textContent = playing ? 'Pause' : 'Lecture';
    };
    const seek = t => { now = Math.max(0, Math.min(END, t)); anims.forEach(a => { a.currentTime = now; }); paint(); };
    const tell = fresh => { const i = pasA(now); if (i !== told){ told = i; if (sound) voice.dis(i, fresh); } };
    const set = on => { if (on && now >= END) seek(0); voice.hush(); told = -1; playing = on; if (on) tell(now === 0); last = performance.now(); paint(); cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(tick); };
    const tick = t => { const dt = Math.min(100, Math.max(0, t - last)); last = t;
      /* l'image attend la fin de la phrase */
      const {s, n} = PAS[Math.max(0, told)], hold = told === PAS.length - 1 ? END - 1 : (s + n * .88) * 1000;
      seek(voice.busy() ? Math.max(now, Math.min(now + dt, hold)) : now + dt); tell(true);
      if (now >= END) set(false); else if (playing) raf = requestAnimationFrame(tick); };
    anims.forEach(a => a.pause());
    bar.oninput = () => { voice.hush(); seek(+bar.value); told = -1; };
    d.addEventListener('click', e => { const c = e.target.closest('[data-c]')?.dataset.c, i = e.target.closest('[data-chap]')?.dataset.chap;
      if (i){ seek(CHAPITRES[i].s * 1000); set(true); }
      if (c === 'play') set(!playing);
      if (c === 'again'){ seek(0); set(true); }
      if (c === 'son'){ sound = !sound; e.target.closest('button').setAttribute('aria-pressed', sound); voice.hush(); told = -1; if (sound && playing) tell(false); }
      if (c === 'full') (document.fullscreenElement ? document.exitFullscreen() : q('.ac-lecteur').requestFullscreen()).catch(() => toast('Le plein écran n’est pas possible ici.')); });
    seek(0); btn.focus();
    /* les images d'abord, sans attendre plus de deux secondes */
    Promise.race([Promise.allSettled([...d.querySelectorAll('.ac-ecran img')].map(i => i.decode())), new Promise(r => setTimeout(r, 2000))]).then(() => { if (d.open && !now && !playing) set(true); });
  }

  let seen;
  function home(){
    const root = $('v-accueil');
    root.querySelectorAll('.ac-plein').forEach(e => e.remove());
    $('mm-app').insertAdjacentHTML('afterend', steps() + (features.android ? app() : ''));
    const scene = root.querySelector('.ac-scene');
    if (scene && matchMedia('(hover:hover)').matches && !still()) scene.closest('.ac-hero').onpointermove = e => {
      scene.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); scene.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3)); };
    seen?.disconnect();
    if (!still() && 'IntersectionObserver' in window){
      seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.remove('ac-attend'); seen.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
      root.querySelectorAll('.ac-r,.mm-cover').forEach(e => { if (e.getBoundingClientRect().top > innerHeight){ e.classList.add('ac-attend'); seen.observe(e); } });
    }
  }
  $('v-accueil').addEventListener('click', e => { if (e.target.closest('[data-ac=demo]')) demo(); });
  return {hero, home};
})();
