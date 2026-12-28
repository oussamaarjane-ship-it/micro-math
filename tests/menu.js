/* Menu du site : node tests/menu.js, avec le site construit servi sur localhost:8765 */
const {chromium} = require('playwright');
const B = 'http://localhost:8765/', SHOTS = process.env.SHOTS; let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const EL = '[aria-controls=esp-eleve]', PR = '[aria-controls=esp-prof]';
(async () => {
  const b = await chromium.launch();
  await Promise.all([[1280, 720], [1093, 700], [768, 1024], [390, 844], [320, 568]].map(async ([w, h]) => { for (const scheme of ['light', 'dark']){
    const c = await b.newContext({viewport: {width: w, height: h}, colorScheme: scheme}), p = await c.newPage(), errs = []; p.setDefaultTimeout(5000); p.on('pageerror', e => errs.push(e.message));
    const n = `${w} ${scheme} : `, open = () => p.locator('#menu .panel:visible').count(), shot = async x => { if (SHOTS) await p.screenshot({path: `${SHOTS}/${w}-${scheme}-${x}.png`}); };
    await p.goto(B + '#profils'); await p.waitForTimeout(400);
    await p.click('#add-kid'); await p.fill('#kid-name', 'Mohammed Amine B.'); await p.selectOption('#kid-level', 'ce2'); await p.click('#newkid button[type=submit]'); await p.waitForTimeout(300);
    ok(!await open(), n + 'listes fermées au départ');
    for (const [t, l] of [[EL, 'manuel'], [EL, 'compris'], [EL, 'mental'], [PR, 'guides'], [PR, 'collections'], [null, 'adulte'], [null, 'accueil']]){
      if (t) await p.click(t); await p.click(`#menu a[href="#${l}"]`); await p.waitForTimeout(200);
      ok(p.url().endsWith('#' + l) && !await open() && await p.locator('#menu [aria-current=page]').count() === 1, n + 'lien ' + l);
    }
    for (const [s, d] of [['.mlink', '#ce2'], ['.mlink', '#mental'], ['.logo', '#guides'], ['.ma-logo', '#application']]){
      await p.evaluate(x => { location.hash = x; }, d); await p.waitForTimeout(200); await p.click(s); await p.waitForTimeout(200);
      ok(p.url().endsWith('#accueil') && await p.locator('#v-accueil').isVisible(), n + `logo ${s} vers l’accueil depuis ${d}`);
    }
    ok(await p.getAttribute('#nav-prof', 'href') === '/enseignants/', n + 'lien des solutions');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + 'pas de défilement horizontal');
    ok(await p.evaluate(() => { const r = [...document.querySelectorAll('.logo,#menu .tab,#menu .grp>button,#chip')].map(e => e.getBoundingClientRect()); return r.every((a, i) => a.left >= 0 && a.right <= innerWidth && a.height < 60 && r.every((b, j) => i === j || a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1)); }), n + 'rien ne se chevauche');
    ok(await p.evaluate(() => [...document.querySelectorAll('#menu .tab,#menu .grp>button')].every(e => e.scrollWidth <= e.clientWidth)), n + 'libellés entiers');
    for (const t of [EL, PR]){ await p.click(t); ok(await open() === 1 && await p.evaluate(() => { const r = document.querySelector('#menu .panel:not([hidden])').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }), n + 'une seule liste, entière dans l’écran'); await shot(t === EL ? 'eleve' : 'prof'); }
    await p.keyboard.press('Escape'); ok(!await open() && await p.evaluate(() => document.activeElement.getAttribute('aria-controls')) === 'esp-prof', n + 'Échap ferme la liste');
    await p.click(EL); await p.mouse.click(5, h - 5); ok(!await open(), n + 'toucher à côté ferme la liste');
    await p.click(EL); await p.click('#logout'); await p.waitForTimeout(200);
    ok(!await open() && await p.textContent('#chip-name') === 'Mes profils', n + 'déconnexion');
    ok(!errs.length, n + 'aucune erreur ' + errs.join()); await c.close();
  } }));
  await b.close(); console.log(fails ? fails + ' échec(s)' : 'Tout est bon'); process.exit(fails ? 1 : 0);
})();
