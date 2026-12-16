import pathlib, json, re, hashlib
d = pathlib.Path(__file__).parent
root = d.parent
s = (d/'shell.html').read_text()
# Une nouvelle couverture doit être chargée même si le nom du fichier est conservé.
def cover_version(match):
    name = match.group(1)
    digest = hashlib.sha256((root / name).read_bytes()).hexdigest()[:12]
    return f'"{name}?v={digest}"'

s = re.sub(r'"(couvertures/[a-z0-9-]+\.(?:jpg|jpeg|png|webp))"', cover_version, s)
s = s.replace('/*FONTS*/', (root/'fonts'/'fonts.css').read_text())
for k, f in [('DATA','data.js'),('QR','qrcode.js'),('GEN','gen.js'),('APP','app.js'),('PLUS','plus.js')]:
    s = s.replace('/*%s*/' % k, (d/f).read_text())

SITE = 'https://micromath.ma'
DESC = ("Micro Math : exercices de mathématiques gratuits pour l'école primaire au Maroc, de la 1re à la 6e année "
        "(CP, CE1, CE2, CM1, CM2, CE6). Leçons, questions lues à voix haute, suivi parental. Collection Micro, Les Juniors.")
YEARS = [('CP','1re année','cp'),('CE1','2e année','ce1'),('CE2','3e année','ce2'),
         ('CM1','4e année','cm1'),('CM2','5e année','cm2'),('6E','6e année','6e')]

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
            f'<meta property="og:url" content="{url}">\n<meta property="og:image" content="{SITE}/logo-micro.png">\n'
            f'<meta name="twitter:card" content="summary">\n'
            f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>')

def noscript(h1, txt):
    return f'<noscript><h1>{h1}</h1><p>{txt}</p></noscript>\n'

def page(title, desc, url, h1, base=False):
    out = s.replace('<title>Micro Math</title>', seo(title, desc, url, '<base href="/">\n' if base else ''), 1)
    return out.replace('<body class="mm4">\n', '<body class="mm4">\n' + noscript(h1, desc), 1)

(root/'index.html').write_text(page('Micro Math : mathématiques du primaire au Maroc, de la 1re à la 6e année',
                                    DESC, SITE + '/', 'Micro Math, les mathématiques du primaire'))
(root/'404.html').write_text(page('Micro Math', DESC, SITE + '/', 'Micro Math', base=True))
urls = [SITE + '/']
for tag, name, lid in YEARS:
    dsc = (f"Micro Math {name} ({tag if tag!='6E' else 'CE6'}) : toutes les leçons et exercices de mathématiques de la {name} "
           f"du primaire, programme marocain. Gratuit, avec questions lues à voix haute.")
    p = root / tag; p.mkdir(exist_ok=True)
    (p/'index.html').write_text(page(f'Maths {name} primaire : leçons et exercices | Micro Math', dsc,
                                     f'{SITE}/{tag}/', f'Mathématiques {name}', base=True))
    urls.append(f'{SITE}/{tag}/')
(root/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{u}</loc></url>\n' for u in urls) + '</urlset>\n')
(root/'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n')
print('ok', len(urls))
