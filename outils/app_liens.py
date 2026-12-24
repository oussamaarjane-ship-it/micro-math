"""Liens fixes imprimés dans les manuels (QR codes) : python3 outils/app_liens.py

Crée app/index.html (lien général), app/<année>/index.html (un par manuel)
et eleve/index.html (Espace élève, toujours sur le site).
Ces adresses ne doivent jamais changer : elles sont imprimées dans les livres.
Seule la destination change, ici :

- PLAY_STORE vide : tout le monde arrive sur le site, dans la bonne année.
- PLAY_STORE rempli (lien de l'application sur Google Play) : les téléphones Android
  sont envoyés vers l'application, les autres (iPhone, ordinateur) restent sur le site.

Après une modification, relancer le script et publier les dossiers app/ et eleve/.
"""
import pathlib, html

PLAY_STORE = ''   # ex. 'https://play.google.com/store/apps/details?id=ma.micromath.app'

ROOT = pathlib.Path(__file__).resolve().parent.parent
LIENS = [('', '', 'Micro Math'),
         ('cp', 'CP', 'Micro Math · 1re année'), ('ce1', 'CE1', 'Micro Math · 2e année'),
         ('ce2', 'CE2', 'Micro Math · 3e année'), ('cm1', 'CM1', 'Micro Math · 4e année'),
         ('cm2', 'CM2', 'Micro Math · 5e année'), ('ce6', '6E', 'Micro Math · 6e année (CE6)')]

PAGE = """<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>{titre}</title>
<link rel="icon" href="/logo-micro.svg" type="image/svg+xml">
<noscript><meta http-equiv="refresh" content="0; url={site}"></noscript>
<style>body{{font:18px/1.5 system-ui,sans-serif;color:#172f9e;text-align:center;margin:0;padding:22vh 20px}}a{{color:#172f9e;font-weight:700}}</style>
<script>
(function(){{
  var play = {play!r}, site = {site!r};
  var android = /Android/i.test(navigator.userAgent);
  location.replace(play && android ? play : site);
}})();
</script>
</head>
<body>
<p>Ouverture de {titre_html}…</p>
<p><a href="{site}">Continuer</a></p>
</body>
</html>
"""

for lid, tag, titre in LIENS:
    dossier = ROOT / 'app' / lid if lid else ROOT / 'app'
    dossier.mkdir(parents=True, exist_ok=True)
    site = f'/{tag}/' if tag else '/'
    (dossier / 'index.html').write_text(PAGE.format(titre=titre, titre_html=html.escape(titre), site=site, play=PLAY_STORE))
    print(f'/app/{lid + "/" if lid else ""} -> {site}' + (f' (Android : {PLAY_STORE})' if PLAY_STORE else ''))

(ROOT / 'eleve').mkdir(exist_ok=True)
(ROOT / 'eleve/index.html').write_text(PAGE.format(titre='Espace élève · Micro Math', titre_html='l’Espace élève', site='/#eleve', play=''))
print('/eleve/ -> /#eleve')
