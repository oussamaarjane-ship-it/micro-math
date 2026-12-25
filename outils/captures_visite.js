/* Vraies captures du site pour la visite guidée « Découvrir Micro Math » : MICROMATH_CODE=… node outils/captures_visite.js
   Site construit et servi sur localhost:8765, Playwright nécessaire. Écrit accueil/visite/*.jpg et source/visite.json,
   la place de chaque bouton montré (en % de l'image). Le code ouvre l'espace enseignant ; il n'est jamais écrit. Élèves fictifs. */
const {chromium} = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'accueil/visite'), B = 'http://localhost:8765/', lieux = {};
let W = 800, H = 600;
const cm1 = new Function(fs.readFileSync(path.join(ROOT, 'source/data.js'), 'utf8') + ';return LEVELS')().find(l => l.id === 'cm1');
const LECONS = cm1.units.flatMap((u, i) => u.items.map((it, j) => [it[5] || `cm1:${i}:${j}`, it[1]]));
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 1.6, colorScheme: 'light', reducedMotion: 'reduce'}), p = await c.newPage();
  p.setDefaultTimeout(2500);
  await p.addInitScript(() => { let n = 7 + (+location.search.slice(1) || 0); Math.random = () => (n = n * 16807 % 2147483647) / 2147483647; });
  const go = async h => { await p.goto(B + h); await p.waitForTimeout(500); };
  const shot = async (nom, cibles) => {
    await p.evaluate(() => document.activeElement?.blur()); await p.waitForTimeout(150);
    lieux[nom] = {};
    for (const [k, s] of Object.entries(cibles)){
      const r = [];
      for (const x of [s].flat()) r.push(await p.locator(x).first().boundingBox());
      const x0 = Math.max(0, Math.min(...r.map(v => v.x)) - 5), y0 = Math.max(0, Math.min(...r.map(v => v.y)) - 5), x1 = Math.min(W, Math.max(...r.map(v => v.x + v.width)) + 5), y1 = Math.min(H, Math.max(...r.map(v => v.y + v.height)) + 5);
      if (y1 - y0 < 20 || x1 - x0 < 20) throw Error(`${nom} : ${k} hors de l'image`);
      lieux[nom][k] = [x0 / W, y0 / H, (x1 - x0) / W, (y1 - y0) / H].map(v => +(v * 100).toFixed(1));
    }
    await p.screenshot({type: 'jpeg', quality: 82, path: `${OUT}/${nom}.jpg`});
  };
  try {
    await go('#profils'); await shot('profils', {menu: '#chip', ajouter: '#add-kid'});
    await p.click('#add-kid'); await p.fill('#kid-name', 'Lina'); await p.selectOption('#kid-level', 'cm1');
    await p.locator('#newkid').evaluate(e => scrollTo(0, e.getBoundingClientRect().top + scrollY - 10));
    await shot('nouveau-profil', {prenom: '#kid-name', annee: '#kid-level', creer: '#newkid button[type=submit]'});
    await p.click('#newkid button[type=submit]'); await p.waitForTimeout(400);
    /* progrès fictifs, comme après quelques semaines */
    await p.evaluate(lecons => {
      const k0 = JSON.parse(localStorage.getItem('mm-profiles'))[0], jour = n => { const d = new Date(Date.now() - n * 864e5); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); };
      const kids = [k0, ...['Yassine', 'Salma'].map((name, i) => ({...k0, id: k0.id + 'x' + i, name}))];
      localStorage.setItem('mm-profiles', JSON.stringify(kids));
      kids.forEach((k, i) => { const p = {xp: 1080 - 240 * i, stars: {}, streak: {last: jour(0), n: 7 - i}, daily: '', days: {}, hist: []}, l = lecons.slice(0, 12 - 3 * i);
        l.forEach(([key, title], j) => { const st = j % 3 === 2 ? 2 : 3; p.stars[key] = st; p.hist.unshift({key, lv: 'cm1', title, sc: st === 3 ? 10 : 8, n: 10, stars: st, at: Date.now() - (l.length - j) * 864e5}); });
        for (let d = 0; d < 7; d++) p.days[jour(d)] = {sec: d ? 600 + 97 * (d * 3 + i) % 700 : 240, q: 10 + d % 3 * 5, ok: 9 + d % 3 * 4};
        localStorage.setItem('mm-p-' + k.id, JSON.stringify(p)); });
    }, LECONS);
    await go('?1#accueil'); await p.click('#menu .grp button'); await shot('menu-eleve', {manuel: '#nav-manuel', compris: '#nav-compris', mental: '#nav-mental', panneau: '#esp-eleve'});
    await go('?1#manuel/cm1/40'); await shot('lecon', {retiens: '.idea', son: '#say-ret', difficulte: '#diff', entraine: 'button:has-text("(10 questions)")'});
    /* une question « … est-il un multiple de … ? » */
    for (let i = 1; i < 30; i++){ await go(`?${i}#manuel/cm1/40`); await p.click('button:has-text("(10 questions)")'); await p.waitForTimeout(150); if (/est-il un multiple/.test(await p.textContent('.qbig'))) break; }
    await p.click('.mm-yanis .mm-link'); await shot('question', {question: '.qline', reponses: ['.opt >> nth=0', '.opt >> nth=1'], yanis: '.mm-yanis'});
    const bon = await p.evaluate(() => { const [a, d] = document.querySelector('.qbig').textContent.match(/\d+/g).map(Number); return a % d ? 'Non' : 'Oui'; });
    await p.click(`.opt:text-is("${bon}")`); await p.waitForTimeout(300); await shot('question-corrigee', {correction: '.mm-yanis'});
    await go('#moi'); await shot('progres', {continuer: '#moi-go', nom: '#chip'}); await p.locator('.tiles.six').evaluate(e => scrollTo(0, e.getBoundingClientRect().top + scrollY - 60)); await shot('progres-chiffres', {chiffres: '.tiles.six'});
    await go('#compris/cm1/8'); await p.locator('#compris-box .cp-card').evaluate(e => e.scrollIntoView()); await shot('compris', {exercice: '#compris-box .cp-card details >> xpath=..', voir: '#compris-box summary'});
    await p.click('#compris-box summary'); await shot('compris-corrige', {correction: '#compris-box details[open]'});
    await go('#mental/cm1/8'); await p.locator('.cm-bd').evaluate(e => e.scrollIntoView()); await shot('mental', {son: '.cm-q .cm-sp', calcul: '.cm-q', reponses: '.cm-ch'});
    await go('#adulte'); await shot('parents-code', {code: '#gate-form'});
    await p.fill('#pin', '1234'); await p.fill('#pin2', '1234'); await p.click('#gate-btn'); await p.waitForTimeout(400);
    if (await p.locator('[data-do=settings]').count()) await p.click('[data-do=settings]');
    for (const t of ['suivi', 'classe']){ await p.click(`[data-tab=${t}]`); await p.waitForTimeout(250); await p.locator('#adult .tabs').evaluate(e => scrollTo(0, e.getBoundingClientRect().top + scrollY - 10)); await shot('parents-' + t, {onglet: `[data-tab=${t}]`, page: `#tab-${t}`}); }
    await p.click('[data-tab=regles]'); await p.locator('#r-limit').evaluate(e => scrollTo(0, e.getBoundingClientRect().top + scrollY - 90)); await shot('parents-regles', {temps: '.field:has(> .seg#r-limit)', heures: '.field:has(#r-from)'});
    [W, H] = [1000, 750]; await p.setViewportSize({width: W, height: H}); await go('enseignants/'); await shot('enseignant-code', {code: 'form'});
    await p.fill('input', process.env.MICROMATH_CODE); await p.keyboard.press('Enter'); await p.waitForTimeout(2500);
    /* CM1 et réponses cachées : cette image est publique, les pages en couleur du CP ne le sont pas */
    await p.click('#nav [data-id=cm1]'); await p.waitForTimeout(2000);
    await p.click('button:has-text("Cacher les réponses")'); await shot('enseignant', {annees: '#nav', lecons: '#li', cacher: 'button:has-text("les réponses")'});
    await go('#guides'); await shot('guides', {ouvrir: 'a:has-text("Ouvrir le guide")'});
  } catch (e) { await p.screenshot({path: '/tmp/visite-echec.png'}); console.error(p.url()); throw e; } finally { await b.close(); fs.writeFileSync(ROOT + '/source/visite.json', JSON.stringify(lieux, null, 1) + '\n'); }
})().catch(e => { console.error(e.message.slice(0, 700)); process.exit(1); });
