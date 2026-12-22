/* « Calcul mental » : node tests/mental.js, avec le site construit servi sur localhost:8765 */
const {chromium} = require('playwright');
const B = 'http://localhost:8765/'; let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 375, height: 812}});
  await c.addInitScript(() => { window.said = []; speechSynthesis.speak = u => said.push(u.text); });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  const go = async h => { await p.goto(B + '#' + h); await p.waitForTimeout(400); };
  const answer = async good => { const d = await p.evaluate(async () => { const m = location.hash.match(/mental\/(\w+)\/(\d+)(?:\/(\d))?/); const D = await (await fetch(`mental/${m[1]}.json`)).json(); const n = +document.querySelector('.cm-top span').textContent.match(/\d+/)[0]; return D[m[2] - 1].series[(m[3] || 1) - 1].q[n - 1]; });
    if (d.m) await p.click('[data-hide]');
    await p.locator('.cm-a', {hasText: new RegExp('^' + (good ? d.ok : d.no[0]).replace(/[+.*?]/g, '\\$&') + '$')}).click(); };
  await go('profils');
  await p.click('#add-kid'); await p.fill('#kid-name', 'Test'); await p.selectOption('#kid-level', 'ce1'); await p.click('#newkid button[type=submit]'); await p.waitForTimeout(400);
  await p.click('#lv-mental'); await p.waitForSelector('.cm-row');
  ok(p.url().endsWith('#mental/ce1'), 'le bouton du niveau ouvre #mental/ce1');
  ok(await p.locator('.cm-row').count() === 8, 'unité I : 8 séries');
  await p.locator('.cm-row').nth(2).click(); await p.waitForSelector('.cm-a');
  ok((await p.evaluate(() => said.at(-1))) === '14 plus 2 égale combien ?', 'CE1 : la question est lue toute seule');
  await p.locator('.cm-o .cm-sp').first().click();
  ok(/^\d+$/.test(await p.evaluate(() => said.at(-1))), 'le haut-parleur lit une réponse');
  for (let i = 0; i < 6; i++){ await answer(i !== 1); if (i === 1) ok((await p.textContent('.cm-fb')).includes('La bonne réponse est 31'), 'correction après une erreur'); await p.click('[data-next]'); }
  ok(await p.textContent('.cm-end b') === '5 / 6', 'score 5 / 6');
  ok(await p.evaluate(() => __mm.P().mental['ce1/2/1']) === 5, 'score gardé dans le profil');
  await p.click('.cm-go a'); await p.waitForTimeout(300); ok(p.url().endsWith('#mental/ce1/2/2'), 'série suivante');
  await go('mental/ce1'); ok((await p.locator('.cm-row').nth(2).textContent()).includes('5 / 6'), 'score affiché dans la liste');
  await go('mental/ce1/1/2'); const m = await p.textContent('.cm-q span'); await p.click('[data-hide]');
  ok(!(await p.textContent('.cm-q')).includes(m), 'la série à retenir est cachée');
  await go('mental/6e/1'); ok(p.url().endsWith('#mental/ce6/1') && (await p.textContent('#mental-box .sub')).startsWith('CE6'), 'la dernière année s’appelle CE6');
  await go('mental/ce1/31'); ok(await p.locator('.cm-row').count() > 0, 'leçon sans série : la liste s’affiche');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'pas de débordement à 375 px');
  await go('compris/ce2/5'); ok(await p.isVisible('#compris-box .cp-card'), '« J’ai compris ! » marche toujours');
  ok(!errs.length, 'aucune erreur JavaScript ' + errs.join(' | '));
  await b.close(); console.log(fails ? fails + ' échec(s)' : 'tout est bon'); process.exit(fails ? 1 : 0);
})();
