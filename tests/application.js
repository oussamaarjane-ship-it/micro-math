/* Application mobile et QR codes : node tests/application.js
   Fabrique le site dans des dossiers temporaires, avec de faux liens de forme officielle et de faux badges, pour les quatre cas. */
const {chromium} = require('playwright'), {execFileSync} = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const ROOT = path.dirname(__dirname), SHOTS = process.env.SHOTS, TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'application-')); let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const PLAY = 'https://play.google.com/store/apps/details?id=exemple.test.faux', APPLE = 'https://apps.apple.com/fr/app/exemple-test/id0000000000';
const CAS = {aucune: [0, 0], android: [1, 0], ios: [0, 1], deux: [1, 1]};
const PHRASE = {aucune: 'Bientôt, retrouve Micro Math sur Android, iPhone et iPad.', android: 'Micro Math est disponible sur Google Play et arrive bientôt sur l’App Store.', ios: 'Micro Math est disponible sur l’App Store et arrive bientôt sur Google Play.', deux: 'Retrouve Micro Math sur Google Play et sur l’App Store.'};
const UA = {
  'téléphone Android': ['Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36', 5, 'Linux armv8l', 'android', 412, 900],
  'tablette Android': ['Mozilla/5.0 (Linux; Android 15; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36', 5, 'Linux armv8l', 'android', 820, 1180],
  iPhone: ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1', 5, 'iPhone', 'ios', 390, 844],
  'iPad ancien': ['Mozilla/5.0 (iPad; CPU OS 12_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/12.1 Mobile/15E148 Safari/604.1', 5, 'iPad', 'ios', 768, 1024],
  'iPad récent': ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Safari/605.1.15', 5, 'MacIntel', '', 820, 1180],
  Windows: ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36', 0, 'Win32', '', 1440, 900],
  'Windows tactile': ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36', 10, 'Win32', '', 1280, 800],
  Mac: ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Safari/605.1.15', 0, 'MacIntel', '', 1440, 900],
  Linux: ['Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36', 0, 'Linux x86_64', '', 1280, 800],
  inconnu: ['Machin/1.0', 0, '', '', 390, 844]
};
const NIVEAUX = {'': '', cp: 'cp', ce1: 'ce1', ce2: 'ce2', cm1: 'cm1', cm2: 'cm2', ce6: 'ce6'};
const TYPES = {html: 'text/html', js: 'text/javascript', svg: 'image/svg+xml', json: 'application/json', css: 'text/css', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2'};

const config = (a, i) => ({android: {enabled: !!a, storeUrl: a ? PLAY : '', badge: 'badges/google-play-fr.svg'}, ios: {enabled: !!i, storeUrl: i ? APPLE : '', badge: 'badges/app-store-fr.svg'}});
function site(cas){
  const d = path.join(TMP, cas); fs.mkdirSync(d);
  for (const f of fs.readdirSync(ROOT)) if (!['.git', 'guides', 'node_modules', 'enseignants'].includes(f)) fs.cpSync(path.join(ROOT, f), path.join(d, f), {recursive: true});
  for (const f of ['google-play-fr', 'app-store-fr']) fs.writeFileSync(`${d}/badges/${f}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="190" height="56"><rect width="190" height="56" rx="8" fill="#555"/><text x="95" y="25" fill="#fff" font-family="sans-serif" font-size="13" text-anchor="middle">SIMULATION</text><text x="95" y="43" fill="#fff" font-family="sans-serif" font-size="11" text-anchor="middle">badge ${f}</text></svg>`);
  return d;
}
const construit = (d, c) => { fs.writeFileSync(`${d}/source/mobile-app.json`, typeof c === 'string' ? c : JSON.stringify(c)); try { execFileSync('python3', ['source/build.py'], {cwd: d, stdio: 'pipe'}); return ''; } catch (e) { return String(e.stderr) || 'échec'; } };
const sert = d => new Promise(r => { const s = http.createServer((q, a) => { let f = path.join(d, decodeURIComponent(q.url.split('?')[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()){ if (!f.endsWith('/')){ a.writeHead(301, {location: q.url + '/'}); a.end(); return; } f += 'index.html'; } if (!fs.existsSync(f)){ a.writeHead(404); a.end(); return; } a.writeHead(200, {'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream'}); fs.createReadStream(f).pipe(a); }).listen(0, () => r([`http://localhost:${s.address().port}/`, s])); });

(async () => {
  /* configurations refusées */
  const d0 = site('refus'), base = config(1, 1), avec = (os, x) => ({...base, [os]: {...base[os], ...x}});
  for (const [nom, c, attendu] of [
    ['Google sans lien', avec('android', {storeUrl: ''}), /storeUrl est vide/], ['Apple sans lien', avec('ios', {storeUrl: ''}), /storeUrl est vide/],
    ['fichier APK', avec('android', {storeUrl: 'https://micromathma.com/micro-math.apk'}), /pas un lien officiel/], ['http', avec('android', {storeUrl: PLAY.replace('https', 'http')}), /pas un lien officiel/],
    ['faux domaine', avec('android', {storeUrl: 'https://play.google.com.exemple.ma/store/apps/details?id=a.b'}), /pas un lien officiel/], ['liens inversés', avec('ios', {storeUrl: PLAY}), /pas un lien officiel/],
    ['script dans le lien', avec('ios', {storeUrl: APPLE + '"><script>'}), /pas un lien officiel/], ['enabled en texte', avec('ios', {enabled: 'true'}), /true ou false/],
    ['boutique absente', {android: base.android}, /android.*ios/], ['clé en trop', avec('ios', {apk: 'x'}), /exactement/], ['JSON cassé', '{', /Application mobile/], ['badge absent', avec('ios', {badge: 'badges/rien.svg'}), /badge officiel/]
  ]) { const e = construit(d0, c); ok(attendu.test(e) && !/Traceback/.test(e), 'configuration refusée : ' + nom); }

  const b = await chromium.launch();
  await Promise.all(Object.entries(CAS).map(async ([cas, [a, i]]) => {
    const d = site(cas), err = construit(d, config(a, i)); ok(!err, `${cas} : fabrication ${err}`);
    const [B, serveur] = await sert(d), lien = {android: a ? PLAY : '', ios: i ? APPLE : ''};
    for (const [nom, [userAgent, touches, platform, systeme, width, height]] of Object.entries(UA)){
      const n = `${cas}, ${nom} : `, c = await b.newContext({userAgent, viewport: {width, height}, hasTouch: touches > 1, deviceScaleFactor: SHOTS ? 2 : 1}), sorties = [], errs = [];
      await c.addInitScript(([t, p]) => { Object.defineProperty(navigator, 'maxTouchPoints', {get: () => t}); Object.defineProperty(navigator, 'platform', {get: () => p}); }, [touches, platform]);
      await c.route(/^https:/, r => { sorties.push(r.request().url()); return r.fulfill({contentType: 'text/html', body: '<title>boutique</title>'}); });
      const p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => errs.push(e.message));
      for (const [adresse, niveau] of Object.entries(NIVEAUX)){
        sorties.length = 0; await p.goto(B + 'app' + (adresse && '/' + adresse)); await p.waitForTimeout(80);
        const but = systeme && lien[systeme], q = n + '/app' + (adresse && '/' + adresse);
        if (but){ ok(p.url() === but && sorties.length === 1, q + ' → sa boutique, une seule fois'); continue; }
        const etats = await p.locator('.ma-lieu').evaluateAll(l => l.map(e => e.dataset.os + ':' + e.dataset.etat + ':' + e.querySelectorAll('a').length)), veut = os => `${os}:${lien[os] ? 'disponible:1' : 'bientot:0'}`;
        const bon = systeme ? [veut(systeme)] : i || nom === 'iPad récent' ? [veut('ios'), veut('android')] : [veut('android'), veut('ios')];
        ok(!sorties.length && String(etats) === String(bon) && await p.locator('.ma-qr').count() === (systeme ? 0 : 1), q + ' : page de choix, bons états');
        if (adresse === 'ce2' || (adresse === 'ce6' && nom === 'iPhone') || nom === 'Windows'){
          await p.click('.ma-suite'); await p.waitForFunction(() => document.querySelector('main > section:not(.hide), section.view:not(.hide)'));
          ok(await p.evaluate(l => l ? location.hash.includes(l) || location.pathname === `/${l.toUpperCase()}/` : /^\/$/.test(location.pathname), niveau), q + ' : Continuer sur le site ' + new URL(p.url()).pathname + new URL(p.url()).hash);
        }
      }
      /* sans envoi automatique, la page reste complète et tient dans l'écran */
      sorties.length = 0; await p.goto(B + 'app/?choix'); await p.waitForTimeout(80);
      ok(!sorties.length && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.images].every(x => x.complete && x.naturalWidth)), n + '?choix montre la page, images et largeur');
      if (SHOTS && ['iPhone', 'téléphone Android', 'iPad récent', 'Windows'].includes(nom)) await p.screenshot({path: `${SHOTS}/page-${cas}-${nom.replace(/[ é]/g, '-')}.png`, fullPage: true});
      if (systeme){ await p.click('.ma-tout'); ok(await p.locator('.ma-lieu').count() === 2 && await p.locator('.ma-qr').count() === 1, n + '« Ce n’est pas ton appareil ? » montre tout'); }

      if (['iPhone', 'téléphone Android', 'Windows'].includes(nom)){
        await p.goto(B); await p.waitForTimeout(500);
        const t = await p.textContent('.ac-app');
        ok(/Micro Math partout avec\stoi\s!/.test(t) && !!t.match(/Bientôt disponible sur Google\sPlay/) === !a && !!t.match(/Bientôt disponible sur l’App\sStore/) === !i && await p.locator('.ac-app .ma-badge').count() === a + i && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + 'section jaune');
        ok(!/Application Android|Essayer gratuitement/.test(await p.evaluate(() => document.body.innerHTML)), n + 'plus de « Application Android » ni d’« Essayer gratuitement »');
        if (a) ok(await p.evaluate(() => { const r = document.querySelector('.ma-badge img').getBoundingClientRect(), x = document.querySelector('.ma-badge img'); return Math.abs(r.width / r.height - x.naturalWidth / x.naturalHeight) < .02 && r.height >= 40; }), n + 'badge ni déformé ni trop petit');
        if (SHOTS){ await p.locator('.ac-app').scrollIntoViewIfNeeded(); await p.waitForTimeout(900); await p.locator('.ac-app').screenshot({path: `${SHOTS}/accueil-${cas}-${nom.replace(/[ é]/g, '-')}.png`}); }
        await p.evaluate(() => { window.dits = []; window.SpeechSynthesisUtterance = function(x){ this.text = x; }; Object.defineProperty(window, 'speechSynthesis', {configurable: true, value: {getVoices: () => [{lang: 'fr-FR', localService: true}], cancel(){}, speak(u){ if (u.text.trim()) dits.push(u.text); }}}); });
        await p.click('[data-ac=demo]'); await p.waitForTimeout(300); await p.click('[data-c=play]');
        const dit = await p.evaluate(async () => { const x = document.querySelector('.ac-cmd input'), go = document.querySelector('[data-c=play]'); dits.length = 0; [...document.querySelectorAll('[data-chap]')].at(-1).click(); await new Promise(r => setTimeout(r, 60)); go.click(); dits.length = 0; go.click(); await new Promise(r => setTimeout(r, 80)); go.click(); return dits.join('|') + '#' + document.querySelector('.ac-leg').textContent; });
        ok(dit.split('#').every(x => x.replace(/[’']/g, '').replace(/\u00a0/g, ' ') === PHRASE[cas].replace(/[’']/g, '')), n + 'démonstration, voix : ' + dit);
        if (SHOTS) await p.screenshot({path: `${SHOTS}/demo-${cas}-${nom.replace(/[ é]/g, '-')}.png`});
        await p.click('#ac-demo [data-fermer]');
        for (const h of ['application', 'android']){ await p.goto(B + '#accueil'); await p.goto(B + '#' + h); await p.waitForTimeout(150); ok(await p.locator('#v-application .ma-titre').isVisible() && p.url().endsWith('#application'), n + '#' + h + ' ouvre la page'); }
        if (SHOTS && nom === 'Windows' && cas === 'aucune') await p.screenshot({path: `${SHOTS}/site-application.png`, fullPage: true});
        ok(await p.evaluate(() => { const c = getComputedStyle(document.querySelector('.ma-suite')); return c.color !== c.backgroundColor && /255, 255, 255|27, 47, 166/.test(c.color); }), n + 'bouton « Continuer sur le site » lisible');
        await p.click('.ma-suite'); await p.waitForTimeout(100); ok(await p.locator('#v-accueil').isVisible(), n + 'retour au site');
      }
      ok(!errs.length, n + 'aucune erreur ' + errs.join()); await c.close();
    }
    serveur.close();
  }));
  await b.close(); fs.rmSync(TMP, {recursive: true, force: true});
  console.log(fails ? fails + ' échec(s)' : 'Tout est bon'); process.exit(fails ? 1 : 0);
})();
