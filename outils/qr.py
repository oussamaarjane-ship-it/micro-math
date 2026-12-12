"""QR codes simples par année : python3 outils/qr.py micromath.ma"""
import qrcode, sys
from PIL import Image, ImageDraw, ImageFont
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
DOM = sys.argv[1].replace('https://', '').rstrip('/')
out = sys.argv[2] if len(sys.argv) > 2 else 'qr/'
L = [('site','',''),('cp','CP','1re année'),('ce1','CE1','2e année'),('ce2','CE2','3e année'),('cm1','CM1','4e année'),('cm2','CM2','5e année'),('6e','6E','6e année')]
font = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
imgs = []
for lid, tag, name in L:
    data = f'HTTPS://{DOM.upper()}' + (f'/{tag}' if tag else '')          # majuscules = QR plus léger (mode alphanumérique)
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=30, border=4); q.add_data(data); q.make(fit=True)
    qi = q.make_image(fill_color='black', back_color='white').convert('RGB')
    W = qi.size[0]; card = Image.new('RGB', (W, W + 120), 'white'); card.paste(qi, (0, 0))
    d = ImageDraw.Draw(card); d.text((W / 2, W + 40), (f'Micro Math · {name}' if name else 'Micro Math'), fill='black', font=font(48), anchor='mm')
    p = out + f'qr-micromath-{lid}.png'; card.save(p, dpi=(300, 300)); imgs.append(p); print(lid, data, 'version', q.version)
c = canvas.Canvas(out + 'qr-micromath-planche.pdf', pagesize=A4); w, h = A4
cw, ch = w / 2, (h - 60) / 3
for i, p in enumerate(imgs):
    x = (i % 2) * cw; y = h - 30 - (i // 2 + 1) * ch
    ir = ImageReader(p); iw, ih = ir.getSize(); s = min((cw - 60) / iw, (ch - 40) / ih)
    c.drawImage(ir, x + (cw - iw * s) / 2, y + (ch - ih * s) / 2, iw * s, ih * s)
c.save()
