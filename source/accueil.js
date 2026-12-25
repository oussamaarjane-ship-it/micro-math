/* ---------- page d'accueil : présentation de la collection ----------
   Hero, démonstration animée, essai sans profil, étapes, application.
   Les images de l'interface (accueil/*.jpg) sont de vraies captures du site : node outils/captures_accueil.js */
const AC = (() => {
  const TRY = {level: 'cm1', page: 40};
  const shot = (name, alt = '') => `<img src="accueil/${name}.jpg" alt="${alt}" decoding="async">`;
  const book = (id, extra = '') => { const l = LEVELS.find(x => x.id === id), src = l && (l.image || BOOKS[id]); return src ? `<span class="ac-livre ${extra}"><img src="${src}" alt="" decoding="async"></span>` : ''; };
  const tablet = img => `<div class="ac-tab">${img}</div>`, phone = img => `<div class="ac-tel">${img}</div>`;
  const PLAY = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>';
  const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const appUrl = 'https://micromath.ma/app';
  const qr = () => { const q = qrcode(0, 'M'); q.addData(appUrl); q.make(); return q.createSvgTag(4, 8); };

  /* « J'ai mon manuel » (form) garde son fonctionnement ; il est seulement placé dans le hero */
  const hero = (signature, form) => `<section class="ac-hero"><div class="ac-in">
    <div class="ac-txt"><h1>${signature}</h1>
      <p>Du manuel papier à l’expérience numérique, Micro Math accompagne chaque élève du CP au CE6 dans l’apprentissage des mathématiques.</p>
      <div class="ac-cta"><button type="button" class="ac-jaune" data-ac="demo">${PLAY} Découvrir Micro Math</button><button type="button" class="ac-clair" data-ac="essai">Essayer gratuitement</button></div></div>
    ${form}
    <div class="ac-scene" aria-hidden="true"><i class="ac-rond"></i>
      <div class="ac-p" style="--z:.5">${tablet(shot('lecon-tablette'))}</div>
      <div class="ac-p" style="--z:1"><div class="ac-pile">${book('6e')}${book('ce1')}${book('cm1')}</div></div>
      <div class="ac-p" style="--z:1.7">${phone(shot('mental-telephone'))}</div></div>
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
  const store = () => { const u = mmRelease.googlePlay; return /^https:\/\/play\.google\.com\/store\/apps\/details\?id=[\w.]+$/.test(u) ? `<a class="btnlink" href="${u}">Télécharger sur Google Play</a>` : '<b class="ac-bientot">Bientôt disponible</b>'; };
  const app = () => `<section class="ac-plein ac-app" aria-labelledby="ac-h-app"><div class="ac-in">
    <div class="ac-r"><h2 id="ac-h-app">Micro Math partout avec toi !</h2><p>Retrouve tes mathématiques sur smartphone et tablette et continue à apprendre à ton rythme.</p>
      <div class="ac-qr">${qr()}<div><b>Scanne ce code</b><span>Il ouvre micromath.ma/app sur ton téléphone.</span></div></div>
      <div class="ac-apk" id="ac-apk"><span>Application mobile :</span> ${store()} <a href="#android">En savoir plus</a></div></div>
    <figure class="ac-duo ac-r">${tablet(shot('compris-tablette', 'Un exercice corrigé sur tablette'))}${phone(shot('lecon-telephone', 'Une leçon sur téléphone'))}<figcaption>Captures du site micromath.ma</figcaption></figure></div></section>`;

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

  /* démonstration : toutes les animations CSS partagent la même horloge, d'où pause, retour et curseur */
  const SCENES = [
    [0, 4, 'La collection Micro Math, du CP au CE6', () => `<div class="ac-d-logo ac-m"><img src="logo-micro.svg" alt=""><b>Micro <span>Math</span></b></div><div class="ac-d-six">${LEVELS.map((l, i) => `<div class="ac-m" style="--o:${.5 + i * .15}s">${book(l.id)}</div>`).join('')}</div>`],
    [4, 4, 'Ouvre ton manuel', () => `<div class="ac-d-livre ac-m"><div class="ac-d-page">${shot('page-manuel')}</div><div class="ac-d-couv"><img src="${BOOKS[TRY.level]}" alt=""></div></div>`],
    [8, 4.5, 'Choisis ton niveau et ta page', () => `<div class="ac-d-form ac-m">${shot('formulaire-vide')}<div class="ac-d-puis">${shot('formulaire-rempli')}</div><svg class="ac-d-main" viewBox="0 0 32 40" aria-hidden="true"><path d="M3 2v29l8-7 5 13 6-3-5-12h11z" fill="#fff" stroke="#141a3a" stroke-width="2.6" stroke-linejoin="round"/></svg></div>`],
    [12.5, 3.5, 'La leçon continue à l’écran', () => `<div class="ac-m">${tablet(shot('lecon-tablette'))}</div>`],
    [16, 4, 'Un exercice corrigé, étape par étape', () => `<div class="ac-m">${tablet(shot('compris-tablette'))}</div>`],
    [20, 4.5, 'Le calcul mental, lu à voix haute', () => `<div class="ac-d-duo ac-m">${phone(shot('mental-telephone'))}<div class="ac-m" style="--o:1.5s">${phone(shot('mental-corrige-telephone'))}</div></div>`],
    [24.5, 3.5, 'Micro Math sur ton téléphone', () => `<div class="ac-d-duo ac-m">${phone(shot('lecon-telephone'))}<div class="ac-m ac-d-qr" style="--o:.7s">${qr()}<b>micromath.ma/app</b><span>Application bientôt disponible</span></div></div>`],
    [28, 3.5, '', () => `<div class="ac-d-fin ac-m"><b>Une page, un clic,</b><b class="ac-m" style="--o:.8s"><span>la leçon continue.</span></b></div>`]
  ];
  const END = 31500;
  /* texte dit pendant chaque scène */
  const VOICE = ['Bienvenue dans la collection Micro Math, du CP au CE6.', 'Ouvre ton manuel à la page de ta leçon.', 'Sur le site, choisis ton année et écris le numéro de la page.',
    'La leçon continue à l’écran. Tu lis, tu écoutes, tu comprends.', 'Chaque exercice est corrigé, étape par étape.', 'Entraîne-toi au calcul mental : les questions sont lues à voix haute.',
    'Bientôt, l’application Micro Math sur ton téléphone.', 'Une page, un clic, la leçon continue.'];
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
      busy: () => !!cur && performance.now() - since < 9000,
      scene(i, fresh){
        hush();
        if (fresh && ctx?.state === 'running') [[523, 659], [587, 784], [659, 880], [523, 784]][i % 4].forEach((f, j) => note(f, j * .12));
        if (!synth) return;
        const all = synth.getVoices(), fr = all.filter(v => /^fr([-_]|$)/i.test(v.lang)); if (all.length && !fr.length) return;
        const u = new SpeechSynthesisUtterance(speakable(VOICE[i])), v = fr.find(x => x.localService) || fr[0];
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
    const d = open('ac-demo', 'Découvrir Micro Math, démonstration animée', `<div class="ac-lecteur"><div class="ac-ecran">${SCENES.map(([s, n, , html], i) =>
      `<div class="ac-s${i === SCENES.length - 1 ? ' ac-der' : ''}" style="--s:${s}s;--d:${n}s">${html()}</div>`).join('')}</div><p class="ac-leg" aria-live="polite"></p>
      <div class="ac-cmd"><button type="button" data-c="play"></button><button type="button" data-c="again">Recommencer</button><button type="button" data-c="son" aria-pressed="true">${SPK} Son</button><input type="range" min="0" max="${END}" step="100" value="0" aria-label="Avancer dans la démonstration">${document.fullscreenEnabled ? '<button type="button" data-c="full">Plein écran</button>' : ''}${X}</div></div>`, () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', away); voice.close(); });
    document.addEventListener('visibilitychange', away);
    const q = s => d.querySelector(s), bar = q('input'), leg = q('.ac-leg'), btn = q('[data-c=play]');
    anims = q('.ac-ecran').getAnimations({subtree: true});
    let now = 0, last = 0;
    const paint = () => {
      bar.value = now;
      const sc = SCENES.findLast(x => now >= x[0] * 1000); if (leg.textContent !== sc[2]) leg.textContent = sc[2];
      btn.textContent = playing ? 'Pause' : 'Lecture';
    };
    const seek = t => { now = Math.max(0, Math.min(END, t)); anims.forEach(a => { a.currentTime = now; }); paint(); };
    const tell = fresh => { const i = SCENES.findLastIndex(x => now >= x[0] * 1000); if (i !== told){ told = i; if (sound) voice.scene(i, fresh); } };
    const set = on => { if (on && now >= END) seek(0); voice.hush(); told = -1; playing = on; if (on) tell(now === 0); last = performance.now(); paint(); cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(tick); };
    const tick = t => { const dt = Math.min(100, Math.max(0, t - last)); last = t;
      /* la scène attend la fin de la phrase */
      const [s, n] = SCENES[Math.max(0, told)], hold = told === SCENES.length - 1 ? END - 1 : (s + n * .88) * 1000;
      seek(voice.busy() ? Math.max(now, Math.min(now + dt, hold)) : now + dt); tell(true);
      if (now >= END) set(false); else if (playing) raf = requestAnimationFrame(tick); };
    anims.forEach(a => a.pause());
    bar.oninput = () => { voice.hush(); seek(+bar.value); told = -1; };
    d.addEventListener('click', e => { const c = e.target.closest('[data-c]')?.dataset.c;
      if (c === 'play') set(!playing);
      if (c === 'again'){ seek(0); set(true); }
      if (c === 'son'){ sound = !sound; e.target.closest('button').setAttribute('aria-pressed', sound); voice.hush(); told = -1; if (sound && playing) tell(false); }
      if (c === 'full') (document.fullscreenElement ? document.exitFullscreen() : q('.ac-lecteur').requestFullscreen()).catch(() => toast('Le plein écran n’est pas possible ici.')); });
    seek(0); btn.focus();
    /* les images d'abord, sans attendre plus de deux secondes */
    Promise.race([Promise.allSettled([...d.querySelectorAll('.ac-ecran img')].map(i => i.decode())), new Promise(r => setTimeout(r, 2000))]).then(() => { if (d.open && !now && !playing) set(true); });
  }

  /* essai : la vraie leçon et le vrai moteur, sans rien écrire dans un profil */
  function essai(){
    const lv = LEVELS.find(l => l.id === TRY.level), k = kid();
    if (k && blockReason(k)){ showPause(); return; }
    const x = lv && !hiddenBook(lv.id) && C.lessons(lv).find(y => y.it.page === TRY.page);
    if (!x){ V.missing(); return; }
    if (k && ctrl(k).lock && k.level !== lv.id){ toast('Cette année est verrouillée par un adulte.'); return; }
    if (C.shut(x.it, lv)){ toast('Cette leçon est verrouillée.'); return; }
    const {it, u} = x, pos = C.posOf(it, lv), TABS = [['retiens', 'Je retiens'], ['entraine', 'Je m’entraîne'], ['compris', 'J’ai compris !'], ['mental', 'Calcul mental']];
    const quiet = () => { V.stop(); CM.hush(); };
    const d = open('ac-essai', 'Essayer Micro Math gratuitement', `<div class="ac-tete"><div><p>${esc(lv.short)} · Manuel p. ${it.page}</p><h2>${esc(it.title)}</h2></div>${X}</div>
      <div class="ac-onglets" role="group" aria-label="Choisir une activité">${TABS.map(([id, t]) => `<button type="button" data-t="${id}">${t}</button>`).join('')}</div>
      <div class="ac-corps" style="--lv:${lv.color}"></div><p class="ac-note">C’est un essai : aucun résultat n’est enregistré.</p>`, quiet);
    const host = d.querySelector('.ac-corps'); let turn = 0;
    const VIEWS = {
      retiens(box){
        box.innerHTML = `<span class="retiens">Je retiens</span> <button type="button" class="say small" aria-label="Écouter « Je retiens »">${SPK}</button><div class="idea">${ideaHtml(it.retiens)}</div><button type="button" data-t="entraine">Je m’entraîne</button>`;
        box.querySelector('.say').onclick = () => say(it.title + '. ' + String(it.retiens).replace(/\n/g, '. '));
      },
      entraine(box){
        const qs = makeQs(it, u, lv).slice(0, 5); let good = 0;
        const step = i => {
          V.stop();
          if (i === qs.length){
            box.innerHTML = `<p class="qbig">${good} / ${qs.length} · ${good === qs.length ? 'Parfait !' : good * 2 >= qs.length ? 'Bien joué !' : 'On réessaie ?'}</p><div class="row"><button type="button" data-t="compris">Voir un exercice corrigé</button><button type="button" class="ghost" data-t="entraine">Recommencer</button></div>`;
            return;
          }
          box.innerHTML = `<p class="kicker">Question ${i + 1} sur ${qs.length}</p>${qHtml(qs[i])}<button type="button" class="hide" data-suite>${i + 1 < qs.length ? 'Question suivante' : 'Voir mon score'}</button>`;
          const next = box.querySelector('[data-suite]'); next.onclick = () => step(i + 1);
          qWidget(qs[i], box, ok => { if (ok) good++; next.classList.remove('hide'); next.focus(); });
          V.help(box, qs[i], it, lv); box.removeAttribute('data-done');
        };
        step(0);
      },
      async compris(box){ box.innerHTML = await C.sheet(lv, pos); },
      async mental(box){ await CM.trial(box, lv, pos); }
    };
    async function tab(id){
      const mine = ++turn; quiet();
      d.querySelectorAll('.ac-onglets button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === id));
      const box = document.createElement('div'); box.innerHTML = '<p role="status">Chargement…</p>';
      host.replaceChildren(box); host.scrollTop = 0;
      try { await VIEWS[id](box); }
      catch (e) { if (mine === turn) box.innerHTML = `<p role="alert">Impossible de charger cette partie. Vérifie ta connexion.</p><button type="button" data-t="${id}">Réessayer</button>`; }
    }
    d.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) tab(b.dataset.t); });
    tab('retiens');
  }

  let seen;
  function home(){
    const root = $('v-accueil');
    root.querySelectorAll('.ac-plein').forEach(e => e.remove());
    $('mm-app').insertAdjacentHTML('afterend', steps() + (features.android ? app() : ''));
    if ($('ac-apk')) V.mobile($('ac-apk'));
    const scene = root.querySelector('.ac-scene');
    if (scene && matchMedia('(hover:hover)').matches && !still()) scene.closest('.ac-hero').onpointermove = e => {
      scene.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); scene.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3)); };
    seen?.disconnect();
    if (!still() && 'IntersectionObserver' in window){
      seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.remove('ac-attend'); seen.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
      root.querySelectorAll('.ac-r,.mm-cover').forEach(e => { if (e.getBoundingClientRect().top > innerHeight){ e.classList.add('ac-attend'); seen.observe(e); } });
    }
  }
  $('v-accueil').addEventListener('click', e => { const a = e.target.closest('[data-ac]')?.dataset.ac; if (a === 'demo') demo(); if (a === 'essai') essai(); });
  return {hero, home};
})();
