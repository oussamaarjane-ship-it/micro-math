"""Pages statiques des leçons : une page par leçon (/CE2/<titre>/) pour que Google
trouve chaque leçon. Chaque page montre « Je retiens », quelques exemples corrigés
et renvoie vers la leçon dans le site (#manuel/<année>/<page>)."""
import html, json, re, unicodedata

esc = lambda t: html.escape(str(t), quote=True)


def slugify(t):
    t = unicodedata.normalize('NFD', t).encode('ascii', 'ignore').decode().lower()
    t = re.sub(r'[^a-z0-9]+', '-', t).strip('-')
    return t[:80].rstrip('-')


CSS = """*{box-sizing:border-box}body{margin:0;font:400 16px/1.55 Lexend,Arial,sans-serif;color:#15234c;background:#f1f5ff}
header{background:#172f9e}header a{max-width:760px;margin:auto;padding:12px 16px;display:flex;align-items:center;gap:10px;font:700 30px/1 Caveat,cursive;color:#fff;text-decoration:none}header img{height:34px}header b{color:#ffe346}
main{max-width:760px;margin:auto;padding:16px}
.bc{font-size:13px;color:#5b6a99}.bc a{color:#1942a4}
h1{font-size:clamp(23px,4vw,30px);line-height:1.25;margin:10px 0 8px}
.meta{display:flex;gap:8px;flex-wrap:wrap;font-size:13px;margin:0;padding:0;list-style:none}.meta li{background:#fff;color:var(--c);border:1.5px solid var(--c);border-radius:99px;padding:2px 11px;font-weight:600}
.card{background:#fff;border-radius:18px;padding:16px 18px;margin:16px 0;box-shadow:0 6px 20px #14267712}
.ret{border-left:5px solid var(--c)}.ret h2{font:700 28px/1.2 Caveat,cursive;color:var(--c);margin:0 0 4px}
.ex{background:#fffbe8;border-radius:10px;padding:8px 12px;font-weight:600;margin-top:8px}
h2{font-size:19px;margin:0 0 8px}ol{padding-left:22px;margin:0}li{margin:8px 0}
details{font-size:15px;color:#0f6b4a}summary{cursor:pointer;color:#1942a4;font-weight:600;font-size:14px}
.cta{display:block;text-align:center;background:#172f9e;color:#fff;text-decoration:none;font-weight:700;font-size:18px;padding:15px;border-radius:14px;box-shadow:0 4px 0 #0d1f6e}
.cta:hover{background:#1d3bc0}.small{font-size:13px;color:#5b6a99;text-align:center;margin-top:8px}
.list a{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid #e8edf8;color:#15234c;text-decoration:none;font-size:15px}.list a span{color:#5b6a99;font-size:13px;white-space:nowrap}.list a[aria-current]{font-weight:700;color:var(--c)}
.nav{display:flex;justify-content:space-between;gap:10px;font-size:14px}.nav a{color:#1942a4}
footer{text-align:center;font-size:12px;color:#5b6a99;padding:20px}"""


def idea(txt):
    lines = [l.strip() for l in str(txt or '').split('\n') if l.strip()]
    out = []
    for l in lines:
        if re.match(r'(?i)^exemple', l):
            out.append(f'<div class="ex">{esc(l)}</div>')
        else:
            out.append(f'<p style="margin:0 0 4px">{esc(l)}</p>')
    return ''.join(out)


def lesson_page(site, tag, lv, unit, it, slug, siblings, prev, nxt, og_image, fonts):
    url = f'{site}/{tag}/{slug}/'
    short = lv['short'] if lv['id'] != '6e' else 'CE6'
    title = f"{it['title']} – {short} ({lv['name']}) | Micro Math"
    first = next((l.strip() for l in str(it['retiens'] or '').split('\n') if l.strip()), '')
    desc = (f"{first} Leçon et exercices corrigés de mathématiques, {lv['name']} du primaire "
            f"(programme marocain), manuel Micro Math p. {it['page']}.").strip()
    if len(desc) > 300:
        desc = desc[:297] + '…'
    app = f"/#manuel/{lv['id']}/{it['page']}" if it.get('page') else f"/#{lv['id']}"
    ld = [{
        "@context": "https://schema.org", "@type": "LearningResource", "name": it['title'],
        "description": desc, "url": url, "inLanguage": "fr-MA", "isAccessibleForFree": True,
        "educationalLevel": f"{lv['name']} du primaire ({short})", "learningResourceType": "Leçon et exercices",
        "about": "Mathématiques", "audience": {"@type": "EducationalAudience", "educationalRole": "student"},
        "publisher": {"@type": "Organization", "name": "Les Juniors, Édition et Diffusion"}},
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Micro Math", "item": site + '/'},
            {"@type": "ListItem", "position": 2, "name": f"{short} · {lv['name']}", "item": f'{site}/{tag}/'},
            {"@type": "ListItem", "position": 3, "name": it['title'], "item": url}]}]
    ex = ''
    if it['samples']:
        ex = ('<section class="card"><h2>Exemples d’exercices</h2><ol>' + ''.join(
            f'<li>{esc(q["q"])}<details><summary>Voir la correction</summary>{esc(q["a"])}</details></li>'
            for q in it['samples']) + '</ol></section>')
    sib = ''.join(
        f'<a href="/{tag}/{s}/"' + (' aria-current="page"' if s == slug else '') +
        f'>{esc(t)}<span>p. {esc(p)}</span></a>' for s, t, p in siblings)
    pn = ''
    if prev or nxt:
        pn = ('<nav class="nav" aria-label="Leçons">' +
              (f'<a href="/{tag}/{prev[0]}/">← {esc(prev[1])}</a>' if prev else '<span></span>') +
              (f'<a href="/{tag}/{nxt[0]}/" style="text-align:right">{esc(nxt[1])} →</a>' if nxt else '') + '</nav>')
    sem = f" · {unit['s']}{'er' if unit['s'] == 1 else 'e'} semestre" if unit.get('s') else ''
    return f"""<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<meta name="robots" content="index,follow">
<meta name="theme-color" content="#172f9e">
<link rel="icon" href="/logo-micro.svg" type="image/svg+xml">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Micro Math">
<meta property="og:locale" content="fr_MA">
<meta property="og:title" content="{esc(it['title'])} – {esc(short)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
{og_image}<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<style>{fonts.replace('url(fonts/', 'url(/fonts/')}
{CSS}</style>
</head>
<body style="--c:{esc(lv['color'])}">
<header><a href="/"><img src="/logo-micro-blanc.svg" alt="" width="34" height="34"><span>Micro <b>Math</b></span></a></header>
<main>
<nav class="bc" aria-label="Fil d’Ariane"><a href="/">Accueil</a> › <a href="/{tag}/">{esc(short)} · {esc(lv['name'])}</a> › Unité {esc(unit['u'])}</nav>
<h1>{esc(it['title'])}</h1>
<ul class="meta"><li>{esc(short)} · {esc(lv['name'])}</li><li>Unité {esc(unit['u'])}{sem}</li><li>Manuel Micro Math p. {esc(it['page'])}</li></ul>
<section class="card ret"><h2>Je retiens</h2>{idea(it['retiens'])}</section>
{ex}
<a class="cta" href="{app}">Je m’entraîne : 10 questions corrigées →</a>
<p class="small">Gratuit · questions lues à voix haute · étoiles et suivi parental</p>
<section class="card list"><h2>Les leçons de l’unité {esc(unit['u'])}</h2>{sib}<a href="/{tag}/">Toutes les leçons {esc(short)} →<span></span></a></section>
{pn}
</main>
<footer>Micro Math · Mathématiques du primaire de la 1re à la 6e année, adapté au programme marocain.<br>© 2025 Dar Ouma. Tous droits réservés.</footer>
</body>
</html>
"""


def write_level(root, site, tag, lv, og_image, fonts):
    """Écrit les pages des leçons d'une année ; renvoie [(slug, titre)] dans l'ordre."""
    seen, rows = set(), []
    for unit in lv['units']:
        for it in unit['items']:
            if it['eval']:
                continue
            slug = base = slugify(it['title']) or 'lecon'
            k = 2
            while slug in seen:
                slug = f'{base}-{k}'; k += 1
            seen.add(slug)
            rows.append((unit, it, slug))
    for i, (unit, it, slug) in enumerate(rows):
        sib = [(s, x['title'], x['page']) for u, x, s in rows if u is unit]
        prev = (rows[i - 1][2], rows[i - 1][1]['title']) if i else None
        nxt = (rows[i + 1][2], rows[i + 1][1]['title']) if i + 1 < len(rows) else None
        p = root / tag / slug
        p.mkdir(parents=True, exist_ok=True)
        (p / 'index.html').write_text(lesson_page(site, tag, lv, unit, it, slug, sib, prev, nxt, og_image, fonts))
    return [(slug, it['title']) for _, it, slug in rows]
