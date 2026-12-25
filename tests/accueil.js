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
    const flat = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), data = () => p.evaluate(() => JSON.stringify(localStorage));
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
    ok(await p.evaluate(async () => { const x = document.querySelector('.ac-cmd input'), d = document.querySelector('#ac-demo'); for (const [t, i] of [[2500, 0], [6900, 1], [11000, 2], [14000, 3], [18000, 4], [22800, 5], [26500, 6], [31500, 7]]){ x.value = t; x.oninput(); if ([...d.querySelectorAll('.ac-s')].some((s, j) => (getComputedStyle(s).opacity > .5) !== (j === i))) return false; } return true; }), n + 'démonstration : une scène à la fois, slogan à la fin');
    ok(await p.evaluate(() => { const d = document.querySelector('#ac-demo').getBoundingClientRect(); return d.left >= 0 && d.right <= innerWidth && d.bottom <= innerHeight; }), n + 'démonstration entière dans l’écran');
    await p.evaluate(() => { const x = document.querySelector('.ac-cmd input'); x.value = 14000; x.oninput(); }); await shot('decouvrir');
    ok(await p.evaluate(async () => { const x = document.querySelector('.ac-cmd input'), go = document.querySelector('[data-c=play]'); dits.length = 0; for (const t of [500, 4500, 8500, 13000, 16500, 20500, 25000, 28500]){ x.value = t; x.oninput(); go.click(); await new Promise(r => setTimeout(r, 60)); go.click(); } return new Set(dits).size === 8; }), n + 'démonstration : une phrase dite par scène');
    ok(await p.evaluate(async () => { const x = document.querySelector('.ac-cmd input'), go = document.querySelector('[data-c=play]'); x.value = 7300; x.oninput(); go.click(); await new Promise(r => setTimeout(r, 450)); const held = +x.value; await new Promise(r => setTimeout(r, 1400)); go.click(); return held <= 7600 && +x.value > 8000; }), n + 'démonstration : la scène attend la fin de la phrase');
    ok(await p.evaluate(async () => { const go = document.querySelector('[data-c=play]'), son = document.querySelector('[data-c=son]'); son.click(); dits.length = 0; go.click(); await new Promise(r => setTimeout(r, 100)); go.click(); const muet = !dits.length; son.click(); return muet && son.getAttribute('aria-pressed') === 'true'; }), n + 'démonstration : couper le son');
    await p.click('[data-c=again]'); await p.waitForTimeout(250); ok(await at() < 2000, n + 'démonstration : recommencer');
    await p.click('#ac-demo [data-fermer]'); await p.waitForTimeout(150); ok(!await p.locator('#ac-demo').count(), n + 'démonstration : fermer');

    const before = await data();
    await p.click('[data-ac=essai]'); ok(/multiple/.test(await p.textContent('.ac-corps')), n + 'essai : Je retiens');
    await p.click('.ac-onglets [data-t=entraine]'); ok(await p.locator('.ac-corps .help, .ac-corps button:has-text("Yanis")').count() > 0, n + 'essai : aide de Yanis');
    await shot('essai');
    for (let i = 0; i < 5; i++){
      const f = p.locator('.ac-corps input'); if (await f.count()){ await f.first().fill('1'); await p.click('.ac-corps button:has-text("Vérifier")'); } else await p.locator('.ac-corps .opt').first().click();
      await p.click('[data-suite]');
    }
    ok(/\d \/ 5/.test(await p.textContent('.ac-corps')), n + 'essai : cinq questions puis le score');
    await p.click('.ac-onglets [data-t=compris]'); await p.locator('.ac-corps summary').first().click(); ok(await p.locator('.ac-corps details[open]').count() === 1, n + 'essai : exercice corrigé');
    await p.click('.ac-onglets [data-t=mental]');
    for (let i = 0; i < 6; i++){ await p.locator('.ac-corps .cm-a').nth(i % 3).click(); await p.locator('.ac-corps .cm-bd button:not(.cm-a):not([aria-label])').last().click(); }
    ok(/\d \/ 6/.test(await p.textContent('.ac-corps')), n + 'essai : calcul mental jusqu’au score');
    await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok(!await p.locator('#ac-essai').count() && await data() === before, n + 'essai : rien n’est enregistré');

    await p.selectOption('#quick-book select', 'cm1'); await p.fill('#quick-book input', '40'); await p.click('#quick-book [type=submit]'); await p.waitForTimeout(300);
    ok(/Les multiples et les diviseurs/.test(await p.locator('main').innerText()), n + 'J’ai mon manuel ouvre la leçon ' + p.url().split('#')[1]);
    for (const [lv, page, title] of [['cm1', 41, 'Les multiples et les diviseurs'], ['cp', 16, 'Correspondance terme à terme'], ['6e', 137, 'Évaluation'], ['ce1', 8, 'première leçon'], ['ce2', 300, 'de la page 10 à la page 125']]){
      await p.goto(B + '#accueil'); await p.waitForTimeout(150); await p.selectOption('#quick-book select', lv); await p.fill('#quick-book input', String(page)); await p.click('#quick-book [type=submit]'); await p.waitForTimeout(250);
      ok((await p.locator('main').innerText()).includes(title), n + 'manuel ' + lv + ' page ' + page);
    }
    for (const lv of ['cp', 'ce1', 'ce2', 'cm1', 'cm2', '6e']){ await p.goto(B + '#accueil'); await p.waitForTimeout(150); await p.locator(`#covers [data-lv="${lv}"]`).click(); await p.waitForTimeout(200); const a = p.url(); ok(a !== B + '#accueil' && await p.locator('section.view:visible, main > section:visible').count() === 1, n + 'manuel ' + lv + ' → ' + a.split('#')[1]); }

    await p.goto(B + '#profils'); await p.click('#add-kid'); await p.fill('#kid-name', 'Lina'); await p.selectOption('#kid-level', 'ce2'); await p.click('#newkid button[type=submit]'); await p.waitForTimeout(300);
    await p.goto(B + '#accueil'); await p.waitForTimeout(400); const mine = await data();
    await p.click('[data-ac=essai]'); await p.click('.ac-onglets [data-t=mental]'); await p.locator('.ac-corps .cm-a').first().click(); await p.click('#ac-essai [data-fermer]');
    ok(await data() === mine, n + 'essai avec un profil : rien ne change'); ok(await flat(), n + 'accueil avec un profil'); await scroll(); await shot('profil');
    ok(!errs.length, n + 'aucune erreur ' + errs.join()); await c.close();
  }));
  const c = await b.newContext({reducedMotion: 'reduce'}), p = await c.newPage(); await p.goto(B); await p.waitForTimeout(400);
  ok(!await p.locator('.ac-attend').count() && await p.evaluate(() => getComputedStyle(document.querySelector('.ac-p>*')).animationName === 'none'), 'mouvement réduit : rien ne bouge, tout est visible');
  await b.close(); console.log(fails ? fails + ' échec(s)' : 'Tout est bon'); process.exit(fails ? 1 : 0);
})();
