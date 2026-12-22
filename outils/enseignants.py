"""Espace enseignant (/enseignants/) : fabrique la page et gère les codes.
   python3 outils/enseignants.py <dossier-secret>                      refait la page
   python3 outils/enseignants.py <dossier-secret> --ajouter "École X"  crée un code et refait la page

Le dossier secret reste HORS de ce dépôt, qui est public. Il contient :
   cle.bin       la clé qui chiffre les leçons (enseignants/p/*.bin)
   annees.json   la liste des années et des leçons
   codes.csv     un code par ligne : code;nom
Chaque code ouvre la même clé. Pour retirer un code, effacer sa ligne puis refaire la page.
"""
import base64, hashlib, json, os, pathlib, re, secrets, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ROOT = pathlib.Path(__file__).resolve().parent.parent
TOURS = 1_000_000
LETTRES = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'  # sans 0/O ni 1/I/L
b64 = lambda b: base64.b64encode(b).decode()

if len(sys.argv) < 2:
    sys.exit(__doc__)
secret = pathlib.Path(sys.argv[1]).resolve()
if secret.is_relative_to(ROOT):
    sys.exit('Le dossier secret ne doit pas être dans le dépôt.')
cle, liste = (secret / 'cle.bin').read_bytes(), secret / 'codes.csv'
codes = [l.split(';', 1) for l in liste.read_text().splitlines() if l.strip()] if liste.exists() else []
for nom in sys.argv[3:] if sys.argv[2:3] == ['--ajouter'] else []:
    c = ''.join(secrets.choice(LETTRES) for _ in range(8))
    codes.append([f'{c[:4]}-{c[4:]}', nom.replace(';', ',')])
    print(codes[-1][0], nom)
if not codes:
    sys.exit('Aucun code. Utiliser --ajouter "nom".')

def chiffre(k, clair):
    iv = os.urandom(12)
    return {'iv': b64(iv), 'c': b64(AESGCM(k).encrypt(iv, clair, None))}

sel = os.urandom(16)
kek = lambda code: hashlib.pbkdf2_hmac('sha256', re.sub('[^A-Z0-9]', '', code.upper()).encode(), sel, TOURS)
coffre = {'sel': b64(sel), 'tours': TOURS, 'cles': [chiffre(kek(c), cle) for c, _ in codes],
          'd': chiffre(cle, (secret / 'annees.json').read_bytes())}
page = (ROOT / 'source/enseignants.html').read_text()
fontes = (ROOT / 'fonts/fonts.css').read_text().replace('url(fonts/', 'url(/fonts/')
page = page.replace('/*FONTS*/', fontes).replace('__COFFRE__', json.dumps(coffre))
liste.write_text(''.join(f'{c};{n}\n' for c, n in codes))
(ROOT / 'enseignants').mkdir(exist_ok=True)
(ROOT / 'enseignants/index.html').write_text(page)
print('Page refaite :', len(codes), 'code(s)')
