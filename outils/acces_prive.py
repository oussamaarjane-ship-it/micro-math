"""Met à jour le site derrière la page « Accès privé », sans l'ouvrir au public :
   MICROMATH_CODE=xxxxxxxx python3 outils/acces_prive.py [--nouveau-code]

Construit le site dans un dossier temporaire, chiffre la page d'accueil avec le code
(PBKDF2 + AES-GCM) et la place dans les pages « Accès privé » existantes.
Sans --nouveau-code, le code doit ouvrir la version actuelle, sinon rien n'est modifié.
Ne jamais écrire le code dans ce dépôt : il est public.
Pour ouvrir le site à tous, lancer plutôt source/build.py.
"""
import base64, json, os, pathlib, re, shutil, subprocess, sys, tempfile
from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.hashes import SHA256
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = ['index.html', '404.html'] + [f'{a}/index.html' for a in ('CP', 'CE1', 'CE2', 'CM1', 'CM2', 'CE6', '6E')]
PACKET = re.compile(r'const packet=(\{.*?\});')
b64 = lambda b: base64.b64encode(b).decode()

def cle(code, sel, tours):
    return AESGCM(PBKDF2HMAC(SHA256(), 32, sel, tours).derive(code.encode()))

code = os.environ.get('MICROMATH_CODE', '').strip()
if not re.fullmatch(r'[0-9]{8}', code):
    sys.exit('MICROMATH_CODE doit contenir 8 chiffres.')
modele = (ROOT / 'index.html').read_text()
trouve = PACKET.search(modele)
if not trouve:
    sys.exit("index.html n'est pas une page « Accès privé ».")
ancien = json.loads(trouve[1])
if '--nouveau-code' not in sys.argv:
    try:
        cle(code, base64.b64decode(ancien['s']), ancien['k']).decrypt(base64.b64decode(ancien['i']), base64.b64decode(ancien['c']), None)
    except InvalidTag:
        sys.exit("Ce code n'ouvre pas la version actuelle. Rien n'a été modifié.")

with tempfile.TemporaryDirectory() as t:
    site = pathlib.Path(t) / 'site'
    shutil.copytree(ROOT, site, ignore=shutil.ignore_patterns('.git', 'guides'))
    subprocess.run([sys.executable, str(site / 'source/build.py')], check=True)
    contenu = (site / 'index.html').read_bytes()
    for dossier in ('compris', 'mental', 'app', 'guide-emploi'):
        shutil.copytree(site / dossier, ROOT / dossier, dirs_exist_ok=True)

sel, iv = os.urandom(24), os.urandom(12)
paquet = {'s': b64(sel), 'i': b64(iv), 'k': ancien['k'], 'c': b64(cle(code, sel, ancien['k']).encrypt(iv, contenu, None))}
page = PACKET.sub(lambda m: 'const packet=' + json.dumps(paquet, separators=(',', ':')) + ';', modele, count=1)
for p in PAGES:
    (ROOT / p).parent.mkdir(exist_ok=True)
    (ROOT / p).write_text(page)
print('Accès privé mis à jour :', len(PAGES), 'pages')
