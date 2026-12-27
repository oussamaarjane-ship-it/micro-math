"""QR codes des manuels : python3 outils/qr.py [domaine] [dossier]

Un QR général + un QR par manuel, vers les liens fixes de app_liens.py
(https://micromathma.com/app/ce2, ...), et un QR vers l'Espace élève (/eleve). Pour chaque QR :
- .svg : vectoriel, QR seul (pour la mise en page du livre, taille libre) ;
- .png : 300 dpi, QR + titre et adresse en dessous ;
plus une planche A4 (PDF) avec tous les QR.
Conseil d'impression : au moins 2 cm de côté, noir sur fond blanc, marge blanche autour.
Dépendances : pip install qrcode pillow reportlab
"""
import sys, pathlib
import qrcode, qrcode.image.svg
from PIL import Image, ImageDraw, ImageFont
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader

DOM = (sys.argv[1] if len(sys.argv) > 1 else 'micromathma.com').replace('https://', '').rstrip('/')
OUT = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else 'qr')
OUT.mkdir(parents=True, exist_ok=True)
L = [('app', 'app', 'Micro Math'), ('cp', 'app/cp', 'Micro Math · 1re année (CP)'),
     ('ce1', 'app/ce1', 'Micro Math · 2e année (CE1)'), ('ce2', 'app/ce2', 'Micro Math · 3e année (CE2)'),
     ('cm1', 'app/cm1', 'Micro Math · 4e année (CM1)'), ('cm2', 'app/cm2', 'Micro Math · 5e année (CM2)'),
     ('ce6', 'app/ce6', 'Micro Math · 6e année (CE6)'),
     ('eleve', 'eleve', 'Micro Math · Espace élève')]
font = lambda s, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)

def qr(data, **kw):
    # Niveau Q : le QR reste lisible même abîmé ou mal imprimé (jusqu'à 25 %).
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_Q, border=4, **kw)
    q.add_data(data); q.make(fit=True)
    return q

pngs = []
for name, path, title in L:
    url = f'https://{DOM}/{path}'
    q = qr(url, box_size=60)
    qr(url, image_factory=qrcode.image.svg.SvgPathImage).make_image().save(OUT / f'qr-micromathma-{name}.svg')
    qi = q.make_image(fill_color='black', back_color='white').convert('RGB')
    W = qi.size[0]
    card = Image.new('RGB', (W, W + 260), 'white'); card.paste(qi, (0, 0))
    d = ImageDraw.Draw(card)
    d.text((W / 2, W + 50), title, fill='black', font=font(92), anchor='mm')
    d.text((W / 2, W + 170), url.replace('https://', ''), fill='#333333', font=font(80, False), anchor='mm')
    p = OUT / f'qr-micromathma-{name}.png'; card.save(p, dpi=(300, 300)); pngs.append(p)
    print(name, url, 'version', q.version)

c = canvas.Canvas(str(OUT / 'qr-micromathma-planche.pdf'), pagesize=A4); w, h = A4
cw, ch = w / 2, (h - 60) / 4
for i, p in enumerate(pngs):
    x = (i % 2) * cw; y = h - 30 - (i // 2 + 1) * ch
    ir = ImageReader(str(p)); iw, ih = ir.getSize(); s = min((cw - 60) / iw, (ch - 30) / ih)
    c.drawImage(ir, x + (cw - iw * s) / 2, y + (ch - ih * s) / 2, iw * s, ih * s)
c.save()
