/* ---------- application mobile : Google Play et App Store ----------
   Partagé par le site (app.js) et par les pages /app/ des QR codes (application.html).
   Les liens se règlent dans un seul fichier, source/mobile-app.json, puis source/build.py. */
const MOBILE_APP = /*MOBILE_APP*/{};
const MOBILE = (() => {
  const OFFICIAL = {
    android: /^https:\/\/play\.google\.com\/store\/apps\/details\?id=[A-Za-z]\w*(?:\.[A-Za-z]\w*)+(?:&(?:hl|gl)=[\w-]+)*$/,
    ios: /^https:\/\/apps\.apple\.com\/(?:[a-z]{2}\/)?app\/(?:[\w%.-]+\/)?id\d{6,12}(?:\?l=[\w-]+)?$/
  };
  const STORES = {
    android: {on: 'sur Google Play', soon: 'Bientôt disponible sur Google Play', devices: 'Smartphone et tablette Android', mine: 'Android', alt: 'Disponible sur Google Play'},
    ios: {on: 'sur l’App Store', soon: 'Bientôt disponible sur l’App Store', devices: 'iPhone et iPad', mine: 'iPhone et iPad', alt: 'Télécharger dans l’App Store'}
  };
  /* À remplacer ensemble quand les captures officielles de l'application seront fournies. */
  const SHOTS = {tablet: ['accueil/compris-tablette.jpg', 'Un exercice corrigé sur tablette'], phone: ['accueil/lecon-telephone.jpg', 'Une leçon sur téléphone'], legend: 'Captures du site micromathma.com'};
  const ADDRESS = 'https://micromathma.com/app';

  /* lien officiel, ou rien : une adresse absente, désactivée ou étrangère laisse « Bientôt disponible » */
  const link = os => { const c = MOBILE_APP[os]; return c?.enabled === true && OFFICIAL[os].test(c.storeUrl) ? c.storeUrl : ''; };

  /* sure = on peut envoyer directement vers la boutique ; un iPad récent se présente comme un Mac, il choisit donc lui-même */
  function device(nav = navigator){
    const ua = nav.userAgent || '', touch = nav.maxTouchPoints > 1;
    if (/Windows Phone|Tizen|KAIOS|SMART-TV/i.test(ua)) return {os: '', sure: false};
    if (/iPhone|iPod|iPad/.test(ua)) return {os: 'ios', sure: true};
    if (/Android/i.test(ua)) return {os: 'android', sure: true};
    if (/Macintosh/.test(ua) && touch) return {os: 'ios', sure: false};
    if (/Windows|Macintosh|Linux|X11|CrOS/.test(ua)) return {os: 'desktop', sure: true};
    return {os: '', sure: false};
  }
  /* Apple demande que son badge soit le premier quand plusieurs badges sont côte à côte ; un iPad probable passe aussi en premier */
  const order = () => link('ios') || device().os === 'ios' ? ['ios', 'android'] : ['android', 'ios'];
  /* où envoyer celui qui scanne le QR code ; vide = la page de choix */
  const target = () => { const d = device(); return d.sure && STORES[d.os] && !/[?&]choix\b/.test(location.search) ? link(d.os) : ''; };

  function sentence(){
    const a = link('android'), i = link('ios');
    if (a && i) return 'Retrouve Micro Math sur Google Play et sur l’App Store.';
    if (a) return 'Micro Math est disponible sur Google Play et arrive bientôt sur l’App Store.';
    if (i) return 'Micro Math est disponible sur l’App Store et arrive bientôt sur Google Play.';
    return 'Bientôt, retrouve Micro Math sur Android, iPhone et iPad.';
  }
  const status = () => link('android') && link('ios') ? 'Application disponible' : link('android') ? 'Disponible sur Google Play' : link('ios') ? 'Disponible sur l’App Store' : 'Application bientôt disponible';

  const ICON = '<svg viewBox="0 0 44 36" width="44" height="36" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="27" height="30" rx="4"/><path d="M12 28h7"/><rect x="25" y="12" width="16" height="22" rx="3.5" fill="var(--ma-fond,#fff)"/><path d="M31 30h4"/></svg>';
  const spot = os => { const s = STORES[os], url = link(os);
    return `<li class="ma-lieu" data-os="${os}" data-etat="${url ? 'disponible' : 'bientot'}">${url
      ? `<a class="ma-badge" href="${url}" rel="noopener"><img src="${MOBILE_APP[os].badge}" alt="${s.alt}"></a>`
      : `<span class="ma-bientot">${ICON}<b>${s.soon}</b></span>`}<small>${s.devices}</small></li>`; };
  const stores = (list = order()) => `<ul class="ma-lieux">${list.map(spot).join('')}</ul>`;
  const legal = () => { const t = [link('ios') && 'App Store, Apple et le logo Apple sont des marques d’Apple Inc.', link('android') && 'Google Play et le logo Google Play sont des marques de Google LLC.'].filter(Boolean); return t.length ? `<p class="ma-legal">${t.join(' ')}</p>` : ''; };

  let codes = 0; // plusieurs QR peuvent être sur la même page : un identifiant pour chacun
  const qr = (url = ADDRESS) => { const q = qrcode(0, 'M'); q.addData(url); q.make(); return q.createSvgTag({cellSize: 4, margin: 16, scalable: true, alt: {text: 'QR code de ' + url.replace('https://', ''), id: 'ma-qr-' + ++codes}}); };
  const img = ([src, alt]) => `<img src="${src}" alt="${alt}" decoding="async">`;
  const visual = (extra = '') => `<figure class="ma-duo ${extra}"><div class="ac-tab">${img(SHOTS.tablet)}</div><div class="ac-tel">${img(SHOTS.phone)}</div><figcaption>${SHOTS.legend}</figcaption></figure>`;

  const GUIDE = {
    android: ['Sur Android', ['Demande l’aide d’un adulte.', 'Ouvre la page Micro Math sur Google Play et touche « Installer ».', 'Attends la fin de l’installation, puis touche « Ouvrir ».', 'Choisis ton année et commence ta leçon.']],
    ios: ['Sur iPhone et iPad', ['Demande l’aide d’un adulte.', 'Ouvre la page Micro Math sur l’App Store et touche « Obtenir ».', 'L’adulte confirme avec son compte Apple, puis tu touches « Ouvrir ».', 'Choisis ton année et commence ta leçon.']]
  };
  /* page « Télécharge Micro Math » ; next = adresse du site, level = année du manuel scanné */
  function render(box, {next, level = '', tag = 'h1'}, all = false){
    const d = device(), mine = !all && d.sure && STORES[d.os] ? d.os : '', other = mine === 'ios' ? 'android' : 'ios', list = mine ? [mine, other] : order();
    box.innerHTML = `<article class="ma-page"${mine ? ` data-appareil="${mine}"` : ''}>
      <div class="ma-haut"><div class="ma-texte"><a class="ma-logo" href="/#accueil"><img src="logo-micro.svg" alt="" width="46" height="46"><b>Micro <span>Math</span></b></a>
        ${level ? `<p class="ma-niveau">Ton manuel : ${level}</p>` : ''}<${tag} class="ma-titre">Télécharge Micro Math</${tag}>
        <p class="ma-intro">Une seule application pour prolonger l’apprentissage des mathématiques, du CP au CE6.</p>
        ${stores(mine ? [mine] : list)}
        ${mine ? `<p class="ma-autre">${link(other) ? `Aussi <a href="${link(other)}" rel="noopener">${STORES[other].on}</a>` : `${STORES[other].soon}`} pour ${STORES[other].mine}. <button type="button" class="ma-tout">Ce n’est pas ton appareil ?</button></p>` : ''}
        <a class="ma-suite${mine && link(mine) ? ' ma-seconde' : ''}" href="${next}">Continuer sur le site</a></div>${visual()}</div>
      <div class="ma-bas">${mine ? '' : `<section class="ma-qr">${qr()}<div><h2>Scanne ce code</h2><p>Un seul code pour Android, iPhone et iPad. Il ouvre micromathma.com/app sur ton téléphone ou ta tablette.</p></div></section>`}
        <section class="ma-guide"><h2>Comment installer l’application ?</h2><div>${list.map(os => `<details${os === mine || !mine ? ' open' : ''}><summary>${GUIDE[os][0]}</summary>${link(os) ? '' : `<p>${STORES[os].soon}. Quand elle sera prête :</p>`}<ol>${GUIDE[os][1].map(t => `<li>${t}</li>`).join('')}</ol></details>`).join('')}</div></section>${legal()}</div></article>`;
    const more = box.querySelector('.ma-tout'); if (more) more.onclick = () => { render(box, {next, level, tag}, true); const t = box.querySelector('.ma-titre'); t.tabIndex = -1; t.focus(); };
  }
  return {link, device, target, sentence, status, stores, legal, qr, visual, render};
})();
