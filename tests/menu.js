/* Menu du site : node tests/menu.js, avec le site construit servi sur localhost:8765 */
const {chromium} = require('playwright');
const B = 'http://localhost:8765/', SHOTS = process.env.SHOTS; let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  await Promise.all([[1280, 720], [768, 1024], [690, 900], [390, 844], [320, 568]].map(async ([w, h]) => { for (const scheme of ['light', 'dark']){
    const c = await b.newContext({viewport: {width: w, height: h}, colorScheme: scheme}), p = await c.newPage(), errs = []; p.setDefaultTimeout(5000); p.on('pageerror', e => errs.push(e.message));
    const n = `${w} ${scheme} : `, open = () => p.isVisible('#menu');
    await p.goto(B + '#profils'); await p.waitForTimeout(400);
    await p.click('#add-kid'); await p.fill('#kid-name', 'Mohammed Amine B.'); await p.selectOption('#kid-level', 'ce2'); await p.click('#newkid button[type=submit]'); await p.waitForTimeout(300);
    ok(!await open(), n + 'menu fermé au départ');
    const links = ['manuel', 'compris', 'mental', 'adulte', 'collections', 'guides'];
    for (const l of links){ await p.click('#menu-btn'); await p.click(`#menu a[href="#${l}"]`); await p.waitForTimeout(200); if (!p.url().endsWith('#' + l) || await open()) ok(false, n + 'lien ' + l); }
    ok((await p.locator('#menu h2').allTextContents()).join() === 'Espace élève,Espace parents,Espace enseignant', n + 'trois espaces');
    ok(await p.getAttribute('#nav-prof', 'href') === '/enseignants/', n + 'tous les liens ouvrent leur page');
    await p.goto(B + '#mental'); await p.waitForTimeout(300); await p.click('#menu-btn');
    ok(await p.locator('#menu [aria-current=page]').count() === 1 && await p.getAttribute('#nav-mental', 'aria-current') === 'page', n + 'page en cours marquée');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + 'pas de défilement horizontal');
    ok(await p.evaluate(() => { const r = document.getElementById('menu').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }), n + 'menu entier dans l’écran');
    ok(await p.evaluate(() => { const y = e => { const r = document.querySelector(e).getBoundingClientRect(); return r.top + r.height / 2; }; return Math.abs(y('#menu-btn') - y('.brand')) < 12; }), n + 'en-tête sur une ligne');
    ok(await p.evaluate(() => document.getElementById('menu-btn').getBoundingClientRect().right <= document.getElementById('chip').getBoundingClientRect().left), n + 'bouton Menu avant le profil');
    ok(await p.evaluate(() => document.getElementById('nav-accueil').getBoundingClientRect().right <= document.getElementById('menu-btn').getBoundingClientRect().left), n + 'Accueil avant le bouton Menu');
    ok(await p.evaluate(() => { const r = document.getElementById('chip').getBoundingClientRect(), l = document.querySelector('.logo').getBoundingClientRect(); return r.width >= 44 && l.right <= document.getElementById('nav-accueil').getBoundingClientRect().left; }), n + 'rien ne se chevauche');
    if (SHOTS){ await p.screenshot({path: `${SHOTS}/${w}-${scheme}.png`}); }
    await p.keyboard.press('Escape'); ok(!await open() && await p.evaluate(() => document.activeElement.id) === 'menu-btn', n + 'Échap ferme le menu');
    await p.click('#menu-btn'); await p.mouse.click(5, h - 5); ok(!await open(), n + 'toucher à côté ferme le menu');
    await p.click('#menu-btn'); await p.click('#logout'); await p.waitForTimeout(200);
    ok(!await open() && await p.textContent('#chip-name') === 'Mes profils', n + 'déconnexion depuis le menu');
    if (scheme === 'light'){ await p.click('#nav-accueil'); await p.waitForTimeout(3200); ok(p.url().endsWith('#accueil') && await p.getAttribute('#nav-accueil', 'aria-current') === 'page', n + 'Accueil ouvre la page d’accueil'); if (SHOTS){ await p.screenshot({path: `${SHOTS}/${w}-ferme.png`}); await p.click('#menu-btn'); await p.screenshot({path: `${SHOTS}/${w}-ouvert.png`}); } }
    ok(!errs.length, n + 'aucune erreur ' + errs.join()); await c.close();
  } }));
  await b.close(); console.log(fails ? fails + ' échec(s)' : 'Tout est bon'); process.exit(fails ? 1 : 0);
})();
