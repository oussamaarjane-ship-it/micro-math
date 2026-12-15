const {chromium}=require('playwright');const fs=require('fs');
const B='http://localhost:8765/';const log=(...a)=>console.log(...a);let fails=0;const ok=(c,m)=>{log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900},acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(B+'#profils');await p.waitForTimeout(700);
// create profile
await p.click('#add-kid');await p.fill('#kid-name','Sara Benali');await p.selectOption('#kid-level','ce2');await p.click('#newkid button[type=submit]');await p.waitForTimeout(500);
ok(p.url().endsWith('#ce2'),'création profil -> chemin CE2');
ok(await p.textContent('#chip-name')==='Sara Benali','chip montre le prénom');
ok(await p.$eval('#chip',a=>a.getAttribute('href'))==='#moi','chip mène à Mon espace');
ok((await p.$$('#lv-legend span')).length>=3,'légende du chemin affichée');
// home strip + continue
await p.goto(B+'#accueil');await p.waitForTimeout(500);
ok(await p.isVisible('#mystrip'),'bandeau élève visible sur accueil');
await p.click('#strip-go');await p.waitForTimeout(400);
ok(await p.isVisible('#v-lesson'),'Continuer ouvre une leçon');
ok((await p.$$('#diff [data-d]')).length===3,'sélecteur de difficulté');
await p.click('#start');
for(let i=0;i<10;i++){const opt=await p.$('#lesson-box button.opt');if(opt){await opt.click();}else{await p.fill('#lesson-box input.ans','0');await p.click('#lesson-box .go');}
  if(i===0){const fb=await p.textContent('#lesson-box .fb');ok(fb.length>5,'correction immédiate: '+fb.slice(0,80));}
  await p.click('#next');}
ok(await p.isVisible('#cont'),'écran de fin de leçon');
const st=await p.evaluate(()=>{const M=__mm;const p=M.P();return {q:p.tot.q,days:p.days[M.dayKey()].q,hist:p.hist.length}});
ok(st.q===10&&st.days===10&&st.hist===1,'progression sauvegardée '+JSON.stringify(st));
// daily challenge
await p.click('#nav-accueil');await p.waitForTimeout(400);
{const opt=await p.$('#daily button.opt');if(opt)await opt.click();else{await p.fill('#daily input.ans','0');await p.click('#daily .go');}}
await p.waitForTimeout(200);ok(await p.evaluate(()=>__mm.P().daily===__mm.dayKey()),'défi du jour enregistré');
// simulate full level with real stars via saved results
await p.evaluate(()=>{const M=__mm;const p=M.P();for(const u of M.units(M.LV('ce2')))for(const it of u.items)p.stars[it.key]=it.gen==='evalA'?2:3;M.saveP(p);});
const nb=await p.evaluate(()=>__mm.checkBadges(true).map(b=>b.id));ok(nb.includes('premiere')&&nb.includes('parfait')&&nb.includes('unite')&&nb.includes('eval'),'badges attribués: '+nb.join(','));
await p.goto(B+'#moi');await p.waitForTimeout(500);
ok(await p.isVisible('#moi-cert'),'bouton Obtenir mon certificat');
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#moi-cert')]);const pth='/tmp/e2e/cert.pdf';await dl.saveAs(pth);
ok(fs.statSync(pth).size>50000,'PDF téléchargé '+dl.suggestedFilename()+' '+fs.statSync(pth).size+' octets');
const certs=await p.evaluate(()=>__mm.P().certs);ok(certs.length===1,'un certificat enregistré');
// no duplicate
await p.evaluate(()=>__mm.issueCert(__mm.kid(),'ce2'));ok((await p.evaluate(()=>__mm.P().certs.length))===1,'pas de doublon');
ok(await p.evaluate(()=>__mm.issueCert(__mm.kid(),'cm1'))===null,'pas de certificat sans validation (CM1)');
ok(await p.evaluate(()=>!!__mm.P().badges.certif),'badge Diplômé');
const url=await p.evaluate(()=>__mm.certUrl(__mm.P().certs[0]));log('URL QR',url);
const local=url.replace('https://micromath.ma/',B);await p.goto(local);await p.waitForTimeout(400);
ok((await p.textContent('#vf-out')).includes('Certificat reconnu'),'vérification QR: reconnu');
await p.goto(local.replace(/c=\w+/,'c=AAAAA'));await p.waitForTimeout(300);
ok((await p.textContent('#vf-out')).includes('non reconnu'),'vérification: code falsifié rejeté');
await p.fill('#vf-n',certs[0].num);await p.fill('#vf-i',certs[0].ini);await p.fill('#vf-c',certs[0].chk);await p.click('#vf-form button');await p.waitForTimeout(300);
ok((await p.textContent('#vf-out')).includes('Certificat reconnu'),'vérification par saisie manuelle');
// adult space
await p.goto(B+'#adulte');await p.waitForTimeout(300);
await p.fill('#pin','4321');await p.fill('#pin2','4321');await p.click('#gate-btn');await p.waitForTimeout(400);
ok(await p.evaluate(()=>String(__mm.store.get('mm-pin','')).startsWith('h:')),'code parent stocké haché');
ok(await p.isVisible('#adult'),'espace adulte ouvert');
ok((await p.textContent('#tab-suivi')).includes('Rapport de la semaine'),'rapport hebdomadaire');
ok((await p.textContent('#tab-suivi')).includes('Certificats'),'certificats côté parent');
await p.click('[data-tab=regles]');await p.waitForTimeout(200);await p.check('#r-order');await p.waitForTimeout(300);
await p.click('[data-tab=reglages]');await p.waitForTimeout(200);await p.selectOption('#cr-pct','80');await p.click('#cr-save');await p.waitForTimeout(200);
ok(await p.evaluate(()=>__mm.certRules().pct===80),'conditions du certificat configurables');
// second kid for class
await p.evaluate(()=>{const a=JSON.parse(localStorage.getItem('mm-profiles'));a.push({id:'k2',name:'Adam',color:'#0077b6',level:'cp'});localStorage.setItem('mm-profiles',JSON.stringify(a));});await p.reload();await p.waitForTimeout(400);await p.fill('#pin','4321');await p.click('#gate-btn');await p.waitForTimeout(400);
await p.click('[data-tab=classe]');await p.waitForTimeout(300);
ok((await p.$$('#tab-classe tbody tr')).length===2,'suivi de classe: 2 élèves');
const [csv]=await Promise.all([p.waitForEvent('download'),p.click('#cl-csv')]);const cp='/tmp/e2e/classe.csv';await csv.saveAs(cp);
const ct=fs.readFileSync(cp,'utf8');ok(ct.includes('Sara Benali')&&ct.includes('Adam'),'export CSV');
await p.click('#lock');
// order lock on CM1 path for Sara
await p.goto(B+'#cm1');await p.reload();await p.waitForTimeout(400);
const lk=await p.$$eval('#lv-units .node.lockd',a=>a.length);ok(lk>10,'ordre des leçons: '+lk+' verrouillées');
// difficulty adapt test over all generators
const ad=await p.evaluate(()=>{const {LEVELS,generate,adapt,check}=__mm;let bad=[],n=0;const keys=[...new Set(LEVELS.flatMap(l=>l.units.flatMap(u=>u.items.map(it=>it[2]))).filter(g=>g&&!g.startsWith('eval')))];for(const k of keys){for(let i=0;i<40;i++){const q=generate(k);for(const d of ['facile','defi']){const a=adapt(q,d);n++;if(a.opts){if(a.opts.filter(o=>o.ok).length!==1||new Set(a.opts.map(o=>o.t)).size!==a.opts.length)bad.push(k+':'+d);}else if(typeof a.a!=='string'||!a.a)bad.push(k+':'+d+':noans');
 if(d==='facile'&&!q.opts&&a.opts&&typeof q.a==='string'){const g=a.opts.find(o=>o.ok).t.replace(/[\s  ]/g,'');if(!g.startsWith(q.a.replace(/[\s  ]/g,'')))bad.push(k+':mismatch');}
 if(d==='defi'&&q.opts&&!a.opts){if(!check(a.a,a.a))bad.push(k+':selfcheck');}}}}return {n,keys:keys.length,bad:[...new Set(bad)].slice(0,10)}});
ok(ad.bad.length===0,'difficulté: '+ad.n+' questions adaptées, erreurs='+JSON.stringify(ad.bad));
// kid code hashed login
await p.evaluate(async()=>{const a=JSON.parse(localStorage.getItem('mm-profiles'));a.find(x=>x.id==='k2').code=await __mm.hashCode('1234');localStorage.setItem('mm-profiles',JSON.stringify(a));localStorage.setItem('mm-cur','null');});
await p.goto(B+'#profils');await p.reload();await p.waitForTimeout(400);await p.click('[data-k=k2]');await p.fill('#kl-code','1111');await p.click('#kidlogin button[type=submit]');await p.waitForTimeout(200);
ok((await p.textContent('#kl-msg')).includes('pas le bon'),'code enfant faux refusé');
await p.fill('#kl-code','1234');await p.click('#kidlogin button[type=submit]');await p.waitForTimeout(300);ok(p.url().endsWith('#cp'),'code enfant juste accepté');
// pages existantes
for(const h of ['collections','guides','accueil','moi']){await p.goto(B+'#'+h);await p.waitForTimeout(250);ok(await p.isVisible('#v-'+(h==='guides'?'reference':h)),'page '+h);}
// responsive screenshots
await p.goto(B+'#moi');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/e2e/moi.png',fullPage:true});
const m=await b.newPage({viewport:{width:390,height:844}});await m.goto(B+'#accueil');await m.evaluate(()=>{});await m.waitForTimeout(400);
const ov=await m.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(ov<=1,'mobile: pas de débordement horizontal ('+ov+')');
await m.screenshot({path:'/tmp/e2e/mobile-home.png'});await m.goto(B+'#moi');await m.waitForTimeout(300);
const ov2=await m.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(ov2<=1,'mobile Mon espace sans débordement ('+ov2+')');await m.screenshot({path:'/tmp/e2e/mobile-moi.png',fullPage:true});
ok(errs.length===0,'aucune erreur JS '+JSON.stringify(errs.slice(0,5)));
log('ECHECS',fails);await b.close();})();
