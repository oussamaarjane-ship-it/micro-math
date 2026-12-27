/* Passage de micromath.ma à micromathma.com avec les profils : node tests/transfert.js
   Les deux adresses sont servies par ce dossier, sans réseau. */
const {chromium} = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.dirname(__dirname), MA = 'https://micromath.ma', COM = 'https://micromathma.com'; let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const TYPES = {html: 'text/html', js: 'text/javascript', svg: 'image/svg+xml', woff2: 'font/woff2', png: 'image/png', jpg: 'image/jpeg', json: 'application/json'};
(async () => {
  const b = await chromium.launch(), envoyes = [];
  const nouveau = async () => {
    const c = await b.newContext();
    await c.route('**/*', r => {
      const u = new URL(r.request().url()); envoyes.push(r.request().url());
      if (u.origin !== MA && u.origin !== COM) return r.abort();
      if (u.pathname === '/vide') return r.fulfill({contentType: 'text/html', body: 'vide'});
      let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
      const la = fs.existsSync(f); if (!la) f = path.join(ROOT, '404.html');
      return r.fulfill({status: la ? 200 : 404, contentType: TYPES[f.split('.').pop()], body: fs.readFileSync(f)});
    });
    return c;
  };
  const pose = async (p, site, o) => { await p.goto(site + '/vide'); await p.evaluate(o => { for (const k in o) localStorage.setItem(k, JSON.stringify(o[k])); }, o); };
  const lit = async (p) => { await p.goto(COM + '/vide'); return p.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, JSON.parse(localStorage.getItem(k))]))); };
  const ouvre = async (p, u, fin) => { await p.goto(u).catch(() => {}); await p.waitForURL(fin, {timeout: 15000}); };
  const photo = n => 'data:image/jpeg;base64,' + require('crypto').randomBytes(n).toString('base64');
  const sara = {id: 'ksara', name: 'Sara é ب', color: '#1b2fa6', level: 'ce2', photo: photo(9000), code: 'h:12'}, ali = {id: 'kali', name: 'Ali', color: '#e0343f', level: 'cp'};
  const prog = {xp: 120, stars: {'ce2:0:0': 3}, streak: {last: '2026-12-25', n: 4}, days: {}, hist: [1]};
  const ancien = {'mm-profiles': [sara, ali], 'mm-p-ksara': prog, 'mm-cur': 'ksara', 'mm-pin': 'h:99', 'mm-mine2': [{id: 'm1', level: 'cp', src: '# A'}]};

  let c = await nouveau(), p = await c.newPage(); await pose(p, MA, ancien);
  await ouvre(p, MA + '/CE2/?x=1#compris/ce2/5', COM + '/CE2/?x=1#compris/ce2/5'); ok(true, 'même page sur la nouvelle adresse');
  let s = await lit(p);
  ok(JSON.stringify(s['mm-profiles']) === JSON.stringify([sara, ali]), 'profils, photo et code repris');
  ok(JSON.stringify(s['mm-p-ksara']) === JSON.stringify(prog), 'points et étoiles repris');
  ok(s['mm-cur'] === 'ksara' && s['mm-pin'] === 'h:99' && s['mm-mine2'].length === 1, 'élève connecté, code parent et leçons ajoutées repris');
  ok(!envoyes.some(u => /ksara|#.{200}/.test(u.split('#')[0])), 'aucune donnée envoyée au serveur');
  /* deuxième visite, après des changements sur la nouvelle adresse */
  await p.evaluate(() => { localStorage.setItem('mm-profiles', JSON.stringify(JSON.parse(localStorage.getItem('mm-profiles')).filter(k => k.id !== 'kali'))); localStorage.setItem('mm-p-ksara', '{"xp":500}'); });
  await ouvre(p, MA + '/', COM + '/'); s = await lit(p);
  ok(s['mm-profiles'].length === 1 && s['mm-p-ksara'].xp === 500, 'deuxième visite : rien de remplacé, le profil supprimé ne revient pas');

  c = await nouveau(); p = await c.newPage(); await pose(p, MA, ancien); await pose(p, COM, {'mm-profiles': [{id: 'knew', name: 'Nour', color: '#0f8a5f', level: 'cm1'}], 'mm-cur': 'knew', 'mm-pin': 'h:1'});
  await ouvre(p, MA + '/', COM + '/'); s = await lit(p);
  ok(s['mm-profiles'].map(k => k.id).join() === 'knew,ksara,kali' && s['mm-cur'] === 'knew' && s['mm-pin'] === 'h:1', 'profils déjà créés sur la nouvelle adresse gardés');

  c = await nouveau(); p = await c.newPage(); await ouvre(p, MA + '/#mental', COM + '/#mental'); ok(true, 'appareil sans profil : simple passage');
  await p.goto(MA + '/leçon-inconnue/').catch(() => {}); await p.waitForURL(u => u.origin === COM && /inconnue/.test(u.pathname)); ok(true, 'page inconnue : même adresse');
  const faux = Buffer.from(JSON.stringify({profils: [{id: 'kfaux', name: 'Faux'}]})).toString('base64');
  await p.goto(COM + '/transfert/#' + 'a'.repeat(32) + '.0' + faux).catch(() => {}); await p.waitForURL(COM + '/'); s = await lit(p); ok(!s['mm-profiles'], 'lien fabriqué par un autre site refusé');
  await p.goto(COM + '/transfert/#demande=' + encodeURIComponent('//exemple.com/x')).catch(() => {}); await p.waitForURL(u => u.href === COM + '/'); ok(true, 'pas de sortie vers un autre site');

  c = await nouveau(); p = await c.newPage(); const classe = Array.from({length: 40}, (_, i) => ({id: 'k' + i, name: 'Élève ' + i, color: '#1b2fa6', level: 'cp', photo: photo(20000)}));
  await pose(p, MA, {'mm-profiles': classe, 'mm-p-k7': {xp: 7}}); await ouvre(p, MA + '/', COM + '/'); s = await lit(p);
  ok(s['mm-profiles'].length === 40 && s['mm-p-k7'].xp === 7, 'grande classe : 40 profils repris (photos : ' + s['mm-profiles'].filter(k => k.photo).length + ')');
  await b.close(); console.log(fails ? fails + ' échec(s)' : 'Tout est bon'); process.exit(fails ? 1 : 0);
})();
