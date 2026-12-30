import pathlib, json, re, hashlib, subprocess, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import lecons, mobile_app
d = pathlib.Path(__file__).parent
root = d.parent
s = (d/'shell.html').read_text()
# Une nouvelle couverture doit être chargée même si le nom du fichier est conservé.
def cover_version(match):
    name = match.group(1)
    digest = hashlib.sha256((root / name).read_bytes()).hexdigest()[:12]
    return f'"{name}?v={digest}"'

s = re.sub(r'"(couvertures/[a-z0-9-]+\.(?:jpg|jpeg|png|webp))"', cover_version, s)
FONTS = (root/'fonts'/'fonts.css').read_text()
s = s.replace('/*FONTS*/', FONTS)
for k, f in [('DATA','data.js'),('QR','qrcode.js'),('GEN','gen.js'),('APP','app.js'),('PLUS','plus.js'),('COMPRIS','compris.js'),('MENTAL','mental.js'),('ACCUEIL','accueil.js'),('ACCUEIL_CSS','accueil.css')]:
    s = s.replace('/*%s*/' % k, (d/f).read_text())

MOBILE_CONFIG = mobile_app.charge(root)
s = s.replace('/*MOBILE*/', mobile_app.script(MOBILE_CONFIG)).replace('/*MOBILE_CSS*/', (d/'mobile.css').read_text())
mobile_app.pages(root, MOBILE_CONFIG)
mobile_app.guide_emploi(root)
# Politique de confidentialité, donnée à Google Play : ne jamais changer son adresse (/confidentialite).
(root/'confidentialite.html').write_text((d/'confidentialite.html').read_text().replace('/*FONTS*/', FONTS.replace('url(fonts/', 'url(/fonts/')))
s = s.replace('/*VISITE*/{}', json.dumps(json.loads((d/'visite.json').read_text()), separators=(',', ':')))
s = s.replace('/*COMPRIS_CSS*/', lecons.COMPRIS_CSS)

SITE = 'https://micromathma.com'
# Image de partage (WhatsApp, Facebook…) : 1200 × 630, versionnée pour forcer la mise à jour des aperçus.
OG_VER = hashlib.sha256((root / 'og-image.jpg').read_bytes()).hexdigest()[:12]
OG_IMAGE = (f'<meta property="og:image" content="{SITE}/og-image.jpg?v={OG_VER}">\n'
            '<meta property="og:image:type" content="image/jpeg">\n'
            '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
            '<meta property="og:image:alt" content="Micro Math : les maths du primaire, de la 1re à la 6e année">\n')
DESC = ("Micro Math : exercices de mathématiques gratuits pour l'école primaire au Maroc, de la 1re à la 6e année "
        "(CP, CE1, CE2, CM1, CM2, CE6). Leçons, questions lues à voix haute, suivi parental. Collection Micro, Les Juniors.")
YEARS = [('CP','1re année','cp'),('CE1','2e année','ce1'),('CE2','3e année','ce2'),
         ('CM1','4e année','cm1'),('CM2','5e année','cm2'),('CE6','6e année','6e')]

def seo(title, desc, url, extra=''):
    ld = {"@context":"https://schema.org","@type":"WebSite","name":"Micro Math","url":SITE+'/',
          "inLanguage":"fr-MA","description":DESC,
          "publisher":{"@type":"Organization","name":"Les Juniors, Édition et Diffusion","logo":SITE+'/logo-micro.png'}}
    return (f'<title>{title}</title>\n{extra}'
            f'<meta name="description" content="{desc}">\n'
            f'<link rel="canonical" href="{url}">\n'
            f'<meta name="robots" content="index,follow">\n'
            f'<meta property="og:type" content="website">\n<meta property="og:site_name" content="Micro Math">\n'
            f'<meta property="og:locale" content="fr_MA">\n'
            f'<meta property="og:title" content="{title}">\n<meta property="og:description" content="{desc}">\n'
            f'<meta property="og:url" content="{url}">\n' + OG_IMAGE +
            f'<meta name="twitter:card" content="summary_large_image">\n'
            f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>')

# Pages statiques des leçons (une par leçon, pour Google) : données lues par Node.js.
LECONS = json.loads(subprocess.run(['node', str(d/'lecons.js')], check=True, capture_output=True, text=True).stdout)

# « J'ai compris ! » : une question corrigée de chaque partie de la leçon, un fichier par année.
COMPRIS = {}
(root/'compris').mkdir(exist_ok=True)
for lv in LECONS:
    txt = (d/'compris'/f"{lv['id']}.json").read_text()
    COMPRIS[lv['id']] = json.loads(txt)
    want = [(it['title'], it['page']) for u in lv['units'] for it in u['items'] if not it['eval']]
    assert [(x['titre'], x['page']) for x in COMPRIS[lv['id']]] == want, f"compris/{lv['id']}.json ne suit pas les leçons de data.js"
    (root/'compris'/f"{lv['id']}.json").write_text(txt)
s = s.replace('/*COMPRIS_V*/{}', json.dumps({k: hashlib.sha256((root/'compris'/f'{k}.json').read_bytes()).hexdigest()[:12] for k in COMPRIS}))

# « Calcul mental » : une ou deux séries de 6 questions par leçon, un fichier par année.
MENTAL = {}
(root/'mental').mkdir(exist_ok=True)
for lv in LECONS:
    txt = (d/'mental'/f"{lv['id']}.json").read_text()
    MENTAL[lv['id']] = json.loads(txt)
    assert [x['titre'] for x in MENTAL[lv['id']]] == [x['titre'] for x in COMPRIS[lv['id']]], f"mental/{lv['id']}.json ne suit pas les leçons de data.js"
    for q in (q for x in MENTAL[lv['id']] for se in x['series'] for q in se['q']):
        assert q['no'] and len({q['ok'], *q['no']}) == 1 + len(q['no']), f"mental/{lv['id']}.json : choix en double, {q}"
    (root/'mental'/f"{lv['id']}.json").write_text(txt)
s = s.replace('/*MENTAL_V*/{}', json.dumps({k: hashlib.sha256((root/'mental'/f'{k}.json').read_bytes()).hexdigest()[:12] for k in MENTAL}))
s = s.replace('/*MENTAL_N*/{}', json.dumps({k: [len(x['series']) for x in v] for k, v in MENTAL.items()}, separators=(',', ':')))

def noscript(h1, txt):
    return f'<noscript><h1>{h1}</h1><p>{txt}</p></noscript>\n'

def page(title, desc, url, h1, base=False, more=''):
    out = s.replace('<title>Micro Math</title>', seo(title, desc, url, '<base href="/">\n' if base else ''), 1)
    return out.replace('<body class="mm4">\n', '<body class="mm4">\n' + noscript(h1, desc).replace('</noscript>', more + '</noscript>'), 1)

(root/'index.html').write_text(page('Micro Math : mathématiques du primaire au Maroc, de la 1re à la 6e année',
                                    DESC, SITE + '/', 'Micro Math, les mathématiques du primaire'))
(root/'404.html').write_text(page('Micro Math', DESC, SITE + '/', 'Micro Math', base=True))
urls = [SITE + '/']
for tag, name, lid in YEARS:
    dsc = (f"Micro Math {name} ({tag}) : toutes les leçons et exercices de mathématiques de la {name} "
           f"du primaire, programme marocain. Gratuit, avec questions lues à voix haute.")
    p = root / tag; p.mkdir(exist_ok=True)
    lv = next(l for l in LECONS if l['id'] == lid)
    links = lecons.write_level(root, SITE, tag, lv, OG_IMAGE, FONTS, COMPRIS[lid])
    more = '<ul>' + ''.join(f'<li><a href="/{tag}/{slug}/">{lecons.esc(t)}</a></li>' for slug, t in links) + '</ul>'
    (p/'index.html').write_text(page(f'Maths {name} primaire : leçons et exercices | Micro Math', dsc,
                                     f'{SITE}/{tag}/', f'Mathématiques {name}', base=True, more=more))
    urls.append(f'{SITE}/{tag}/')
    urls += [f'{SITE}/{tag}/{slug}/' for slug, _ in links]
# Ancienne adresse de la 6e année : /6E/ renvoie vers /CE6/.
(root/'6E').mkdir(exist_ok=True)
(root/'6E'/'index.html').write_text(f'''<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><title>Micro Math CE6</title>
<link rel="canonical" href="{SITE}/CE6/"><meta http-equiv="refresh" content="0; url=/CE6/">
<script>location.replace('/CE6/' + location.hash)</script></head>
<body><p><a href="/CE6/">Micro Math CE6</a></p></body></html>
''')
urls.append(SITE + '/confidentialite')
(root/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{u}</loc></url>\n' for u in urls) + '</urlset>\n')
(root/'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n')
print('ok', len(urls))
