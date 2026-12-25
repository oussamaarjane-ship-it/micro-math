"""Application mobile : lit source/mobile-app.json, le contrôle et fabrique les pages /app/ des QR codes.

Pour activer une boutique : mettre son lien officiel dans storeUrl et enabled à true, puis lancer source/build.py.
Une adresse qui n'est pas celle de la boutique officielle arrête la fabrication du site.
"""
import json, pathlib, re

ICI = pathlib.Path(__file__).resolve().parent
OFFICIEL = {
    'android': (r'https://play\.google\.com/store/apps/details\?id=[A-Za-z]\w*(?:\.[A-Za-z]\w*)+(?:&(?:hl|gl)=[\w-]+)*', 'https://play.google.com/store/apps/details?id=…'),
    'ios': (r'https://apps\.apple\.com/(?:[a-z]{2}/)?app/(?:[\w%.-]+/)?id\d{6,12}(?:\?l=[\w-]+)?', 'https://apps.apple.com/…/id…'),
}
# Adresses imprimées dans les manuels : ne jamais les changer. (adresse, page du site, année)
LIENS = [('', '', ''), ('cp', 'CP', 'CP, 1re année'), ('ce1', 'CE1', 'CE1, 2e année'), ('ce2', 'CE2', 'CE2, 3e année'),
         ('cm1', 'CM1', 'CM1, 4e année'), ('cm2', 'CM2', 'CM2, 5e année'), ('ce6', 'CE6', 'CE6, 6e année')]

def controle(config, racine):
    """Renvoie la configuration, ou lève ValueError avec la raison en français."""
    if not isinstance(config, dict) or set(config) != set(OFFICIEL):
        raise ValueError('mobile-app.json doit contenir « android » et « ios », rien d’autre.')
    for os, (motif, exemple) in OFFICIEL.items():
        c = config[os]
        if not isinstance(c, dict) or set(c) != {'enabled', 'storeUrl', 'badge'}:
            raise ValueError(f'{os} : il faut exactement enabled, storeUrl et badge.')
        if type(c['enabled']) is not bool:
            raise ValueError(f'{os} : enabled doit être true ou false, sans guillemets.')
        if c['storeUrl'] != '' and not (isinstance(c['storeUrl'], str) and re.fullmatch(motif, c['storeUrl'], re.ASCII)):
            raise ValueError(f'{os} : storeUrl n’est pas un lien officiel. Forme attendue : {exemple}')
        if not (isinstance(c['badge'], str) and re.fullmatch(r'badges/[a-z0-9-]+\.(?:svg|png)', c['badge'])):
            raise ValueError(f'{os} : badge doit être un fichier SVG ou PNG du dossier badges/.')
        if c['enabled'] and not c['storeUrl']:
            raise ValueError(f'{os} : enabled est à true mais storeUrl est vide.')
        if c['enabled'] and not (racine / c['badge']).is_file():
            raise ValueError(f'{os} : le badge officiel {c["badge"]} manque. Voir badges/LISEZMOI.md')
    return config

def charge(racine):
    try:
        return controle(json.loads((ICI / 'mobile-app.json').read_text()), racine)
    except ValueError as e:   # comprend les erreurs de lecture du JSON
        raise SystemExit(f'Application mobile : {e}')

def script(config):
    return (ICI / 'mobile.js').read_text().replace('/*MOBILE_APP*/{}', json.dumps(config, ensure_ascii=False))

def pages(racine, config):
    statuts = ' '.join(f'<a href="{c["storeUrl"].replace("&", "&amp;")}">{nom}</a>.' if c['enabled'] else f'Bientôt disponible sur {nom}.'
                       for c, nom in ((config['android'], 'Google Play'), (config['ios'], 'l’App Store')))
    fontes = (racine / 'fonts/fonts.css').read_text()
    for adresse, dossier, annee in LIENS:
        page = (ICI / 'application.html').read_text()
        for cle, valeur in {'__TITRE__': 'Télécharge Micro Math' + (f' · {dossier}' if dossier else ''), '__NIVEAU__': adresse, '__ANNEE__': annee,
                            '__SITE__': f'/{dossier}/' if dossier else '/', '__STATUTS__': statuts, '/*FONTS*/': fontes, '/*MOBILE_CSS*/': (ICI / 'mobile.css').read_text(),
                            '/*QR*/': (ICI / 'qrcode.js').read_text(), '/*MOBILE*/': script(config)}.items():
            page = page.replace(cle, valeur)
        sortie = racine / 'app' / adresse
        sortie.mkdir(parents=True, exist_ok=True)
        (sortie / 'index.html').write_text(page)

def guide_emploi(racine):
    """Page publique /guide-emploi/, ouverte par le QR code de l'accueil. Ne jamais changer son adresse."""
    sortie = racine / 'guide-emploi'
    sortie.mkdir(exist_ok=True)
    (sortie / 'index.html').write_text((ICI / 'guide-emploi.html').read_text().replace('/*FONTS*/', (racine / 'fonts/fonts.css').read_text()))
