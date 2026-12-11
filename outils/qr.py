import qrcode, sys
from qrcode.image.pil import PilImage
from PIL import Image, ImageDraw, ImageFont
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
BASE=sys.argv[1].rstrip('/')
out='qr/'
L=[('cp','CP','1re année','#e0343f'),('ce1','CE1','2e année','#d9480f'),('ce2','CE2','3e année','#0f8a5f'),('cm1','CM1','4e année','#0077b6'),('cm2','CM2','5e année','#7b2cbf'),('6e','6e','6e année','#1b2fa6')]
font=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
imgs=[]
for lid,short,name,col in L:
    url=f'{BASE}/#{lid}'
    q=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_H,box_size=20,border=2); q.add_data(url); q.make(fit=True)
    qi=q.make_image(fill_color=col,back_color='white').convert('RGB')
    W=qi.size[0]; card=Image.new('RGB',(W+80,W+330),'white'); d=ImageDraw.Draw(card)
    d.rounded_rectangle([10,10,W+70,W+320],radius=40,outline=col,width=12)
    d.text(((W+80)/2,70),'Micro Math',fill=col,font=font(64),anchor='mm')
    card.paste(qi,(40,120))
    d.text(((W+80)/2,W+170),f'{name} ({short})',fill='#141a3a',font=font(52),anchor='mm')
    d.text(((W+80)/2,W+240),'Scanne-moi pour t’entraîner',fill='#5a628a',font=font(38),anchor='mm')
    d.text(((W+80)/2,W+290),url.replace('https://',''),fill='#5a628a',font=font(26),anchor='mm')
    p=out+f'qr-micromath-{lid}.png'; card.save(p,dpi=(300,300)); imgs.append((p,name,short))
c=canvas.Canvas(out+'qr-micromath-planche.pdf',pagesize=A4); w,h=A4
c.setFont('Helvetica-Bold',18); c.drawCentredString(w/2,h-40,'Micro Math – QR codes par année (Dar Ouma)')
cw,ch=w/2,(h-80)/3
for i,(p,name,short) in enumerate(imgs):
    x=(i%2)*cw; y=h-60-(i//2+1)*ch
    ir=ImageReader(p); iw,ih=ir.getSize(); s=min((cw-30)/iw,(ch-20)/ih)
    c.drawImage(ir,x+(cw-iw*s)/2,y+(ch-ih*s)/2,iw*s,ih*s)
c.save()
print('ok',BASE)
