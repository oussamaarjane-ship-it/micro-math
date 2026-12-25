/* Vraies captures de l'interface pour la page d'accueil : node outils/captures_accueil.js
   (site construit et servi sur localhost:8765 ; écrit dans accueil/ ; Playwright et pdftoppm nécessaires) */
const {chromium} = require('playwright'), {execFileSync} = require('child_process'), path = require('path');
const OUT = path.join(__dirname, '..', 'accueil'), B = 'http://localhost:8765/#';
(async () => {
  const b = await chromium.launch(), opt = {type: 'jpeg', quality: 86};
  const page = async (w, h, scale) => (await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: scale, colorScheme: 'light', reducedMotion: 'reduce'})).newPage();
  const go = async (p, h) => { await p.goto(B + h); await p.waitForTimeout(700); };
  const save = (p, name) => p.screenshot({...opt, path: `${OUT}/${name}.jpg`});
  const t = await page(900, 640, 1.5), m = await page(360, 720, 1.6);
  for (const [p, n] of [[t, 'tablette'], [m, 'telephone']]){ await go(p, 'manuel/cm1/40'); await save(p, 'lecon-' + n); }
  await go(t, 'compris/cm1/8'); await t.click('#compris-box summary'); await t.locator('#compris-box .cp-card').evaluate(e => e.scrollIntoView()); await save(t, 'compris-tablette');
  await go(m, 'mental/cm1/8'); await m.locator('.cm-bd').evaluate(e => e.scrollIntoView()); await save(m, 'mental-telephone');
  await m.evaluate(() => { const [a, c] = document.querySelector('.cm-q span').textContent.match(/\d+/g); [...document.querySelectorAll('.cm-a')].find(x => x.textContent === String(a * c)).click(); }); await save(m, 'mental-corrige-telephone');
  await t.setViewportSize({width: 470, height: 1100}); await go(t, 'accueil');
  const form = t.locator('.mm-print'); await t.selectOption('#quick-book select', ''); await form.screenshot({...opt, path: `${OUT}/formulaire-vide.jpg`});
  await t.selectOption('#quick-book select', 'cm1'); await t.fill('#quick-book input', '40'); await t.evaluate(() => document.activeElement.blur()); await form.screenshot({...opt, path: `${OUT}/formulaire-rempli.jpg`});
  await b.close();
  /* page « Leçon 7 » du manuel CM1, reproduite dans le guide pédagogique (p. 56) */
  execFileSync('pdftoppm', ['-r', '110', '-f', '56', '-l', '56', '-x', '76', '-y', '110', '-W', '760', '-H', '965', '-jpeg', '-singlefile', path.join(__dirname, '..', 'guides', 'guide-micro-math-cm1.pdf'), `${OUT}/page-manuel`]);
})();
