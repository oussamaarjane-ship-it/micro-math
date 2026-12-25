/* Page d'accueil : node tests/accueil.js, avec le site construit servi sur localhost:8765 */
const {chromium} = require('playwright');
const B = 'http://localhost:8765/', SHOTS = process.env.SHOTS; let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  await Promise.all([[1440, 900, 'light'], [820, 1180, 'light'], [390, 844, 'light'], [320, 568, 'dark'], [1280, 720, 'dark']].map(async ([w, h, scheme]) => {
    const c = await b.newContext({viewport: {width: w, height: h}, colorScheme: scheme, hasTouch: w < 900, deviceScaleFactor: SHOTS ? 2 : 1}), p = await c.newPage(), errs = [], n = `${w} ${scheme} : `;
    p.setDefaultTimeout(5000); p.on('pageerror', e => errs.push(e.message)); p.on('response', r => r.status() >= 400 && errs.push(r.url()));
    const shot = async (x, l) => { if (SHOTS) await (l ? p.locator(l) : p).screenshot({path: `${SHOTS}/${w}-${scheme}-${x}.png`, ...(x === 'accueil' || x === 'profil' ? {fullPage: true} : {})}); };
    const flat = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    const scroll = () => p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 300){ scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } await new Promise(r => setTimeout(r, 900)); scrollTo(0, 0); });
    await p.goto(B); await p.waitForTimeout(600); await scroll();
    ok(await flat(), n + 'pas de défilement horizontal');
    ok(!await p.locator('.ac-attend').count(), n + 'toutes les sections apparaissent');
    ok(await p.locator('#covers .mm-cover').count() === 6 && await p.evaluate(() => [...document.querySelectorAll('#v-accueil img')].every(i => i.complete && i.naturalWidth)), n + 'six manuels, toutes les images');
    ok(/Bientôt disponible/.test(await p.textContent('.ac-app')) && !await p.locator('a[href*="play.google"],a[href*="apple.com"]').count(), n + 'application : bientôt disponible, aucun faux lien');
    await shot('accueil'); await shot('manuels', '#covers'); await shot('application', '.ac-app');

    await p.evaluate(() => { window.dits = []; const F = function(t){ this.text = t; }; window.SpeechSynthesisUtterance = F; Object.defineProperty(window, 'speechSynthesis', {configurable: true, value: {getVoices: () => [{lang: 'fr-FR', localService: true}], cancel(){ clearTimeout(this.t); }, speak(u){ if (u.text.trim()) dits.push(u.text); this.t = setTimeout(() => u.onend?.(), 700); }}}); });
    await p.click('[data-ac=demo]'); await p.waitForFunction(() => +document.querySelector('.ac-cmd input').value > 200);
    const at = () => p.evaluate(() => +document.querySelector('.ac-cmd input').value), t1 = await at();
    await p.click('[data-c=play]'); const t2 = await at(); await p.waitForTimeout(300);
    ok(t1 > 200 && await at() === t2, n + 'démonstration : lecture puis pause');
    /* toute la visite, une demi-seconde à la fois : une seule scène visible, le bouton montré reste dans le cadre */
    const visite = await p.evaluate(() => {
      const x = document.querySelector('.ac-cmd input'), d = document.querySelector('#ac-demo'), S = [...d.querySelectorAll('.ac-s')], textes = new Set(), pb = []; let i = -1;
      for (let t = 0; t <= +x.max; t += 500){ x.value = t; x.oninput(); textes.add(d.querySelector('.ac-leg').textContent);
        const vus = S.filter(s => getComputedStyle(s).opacity > .5); if (vus.length > 1) pb.push('scènes ' + t); if (vus[0]){ const k = S.indexOf(vus[0]); if (k < i) pb.push('ordre ' + t); i = k; }
        const r = vus[0] && [...vus[0].querySelectorAll('.ac-v i')].filter(e => getComputedStyle(e).opacity > .99); if (r?.length > 1) pb.push('repères ' + t); }
      for (const v of d.querySelectorAll('.ac-v')) if (!v.querySelector('i') || !v.querySelector('img').naturalWidth) pb.push('image ' + v.dataset.vue);
      return {pb, n: textes.size, fin: d.querySelector('.ac-leg').textContent, scenes: S.length, i}; });
    ok(!visite.pb.length && visite.n > 30 && visite.i === visite.scenes - 1 && /la leçon continue/.test(visite.fin), n + `visite : ${visite.n} étapes, ${visite.scenes} images ${visite.pb.join()}`);
    ok(await p.evaluate(async () => { const x = document.querySelector('.ac-cmd input'), go = document.querySelector('[data-c=play]'), B = [...document.querySelectorAll('[data-chap]')]; let bon = B.length === 10, avant = -1;
      for (const b of B){ b.click(); await new Promise(r => setTimeout(r, 40)); if (+x.value < avant || b.getAttribute('aria-pressed') !== 'true' || B.filter(y => y.getAttribute('aria-pressed') === 'true').length !== 1) bon = false; avant = +x.value; go.click(); } return bon; }), n + 'visite : les dix parties s’ouvrent directement');
    ok(await p.evaluate(() => { const d = document.querySelector('#ac-demo').getBoundingClientRect(); return d.left >= 0 && d.right <= innerWidth && d.bottom <= innerHeight; }), n + 'démonstration entière dans l’écran');
    await p.evaluate(() => { const x = document.querySelector('.ac-cmd input'); x.value = 45000; x.oninput(); }); await shot('decouvrir');
    ok(await p.evaluate(async () => { const go = document.querySelector('[data-c=play]'), B = [...document.querySelectorAll('[data-chap]')]; dits.length = 0; for (const b of B){ b.click(); await new Promise(r => setTimeout(r, 60)); go.click(); } return new Set(dits).size === B.length && dits[0].includes('du cé pé au cé eu 6'); }), n + 'visite : chaque partie est dite');
    ok(await p.evaluate(async () => { const x = document.querySelector('.ac-cmd input'), go = document.querySelector('[data-c=play]'), b = document.querySelectorAll('[data-chap]')[1]; b.click(); go.click(); x.value = +x.value - 700; x.oninput(); const fin = +x.value + 700; go.click(); await new Promise(r => setTimeout(r, 450)); const tenu = +x.value; await new Promise(r => setTimeout(r, 1400)); go.click(); return tenu <= fin && +x.value > fin; }), n + 'visite : l’image attend la fin de la phrase');
    ok(await p.evaluate(async () => { const go = document.querySelector('[data-c=play]'), son = document.querySelector('[data-c=son]'); son.click(); dits.length = 0; go.click(); await new Promise(r => setTimeout(r, 100)); go.click(); const muet = !dits.length; son.click(); return muet && son.getAttribute('aria-pressed') === 'true'; }), n + 'démonstration : couper le son');
    await p.click('[data-c=again]'); await p.waitForTimeout(250); ok(await at() < 2000, n + 'démonstration : recommencer');
    await p.click('#ac-demo [data-fermer]'); await p.waitForTimeout(150); ok(!await p.locator('#ac-demo').count(), n + 'démonstration : fermer');

    ok(await p.locator('.ac-mode[href="guide-emploi/"] svg').isVisible(), n + 'QR code du guide d’emploi');
    await p.selectOption('#quick-book select', 'cm1'); await p.fill('#quick-book input', '40'); await p.click('#quick-book [type=submit]'); await p.waitForTimeout(300);
    ok(/Les multiples et les diviseurs/.test(await p.locator('main').innerText()), n + 'J’ai mon manuel ouvre la leçon ' + p.url().split('#')[1]);
    for (const [lv, page, title] of [['cm1', 41, 'Les multiples et les diviseurs'], ['cp', 16, 'Correspondance terme à terme'], ['6e', 137, 'Évaluation'], ['ce1', 8, 'première leçon'], ['ce2', 300, 'de la page 10 à la page 125']]){
      await p.goto(B + '#accueil'); await p.waitForTimeout(150); await p.selectOption('#quick-book select', lv); await p.fill('#quick-book input', String(page)); await p.click('#quick-book [type=submit]'); await p.waitForTimeout(250);
      ok((await p.locator('main').innerText()).includes(title), n + 'manuel ' + lv + ' page ' + page);
    }
    for (const lv of ['cp', 'ce1', 'ce2', 'cm1', 'cm2', '6e']){ await p.goto(B + '#accueil'); await p.waitForTimeout(150); await p.locator(`#covers [data-lv="${lv}"]`).click(); await p.waitForTimeout(200); const a = p.url(); ok(a !== B + '#accueil' && await p.locator('section.view:visible, main > section:visible').count() === 1, n + 'manuel ' + lv + ' → ' + a.split('#')[1]); }

    await p.goto(B + '#profils'); await p.click('#add-kid'); await p.fill('#kid-name', 'Lina'); await p.selectOption('#kid-level', 'ce2'); await p.click('#newkid button[type=submit]'); await p.waitForTimeout(300);
    await p.goto(B + '#accueil'); await p.waitForTimeout(400);
    ok(await flat(), n + 'accueil avec un profil'); await scroll(); await shot('profil');
    ok(!errs.length, n + 'aucune erreur ' + errs.join()); await c.close();
  }));
  const c = await b.newContext({reducedMotion: 'reduce'}), p = await c.newPage(); await p.goto(B); await p.waitForTimeout(400);
  ok(!await p.locator('.ac-attend').count() && await p.evaluate(() => getComputedStyle(document.querySelector('.ac-p>*')).animationName === 'none'), 'mouvement réduit : rien ne bouge, tout est visible');
  await b.close(); console.log(fails ? fails + ' échec(s)' : 'Tout est bon'); process.exit(fails ? 1 : 0);
})();
