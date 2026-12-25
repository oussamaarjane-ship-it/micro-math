"""Page 40 du manuel CM1 en couleur pour la démonstration de l'accueil : python3 outils/page_couleur.py

La seule version disponible est en gris (image de la page élève dans le guide pédagogique, p. 56).
Le texte et les dessins restent ceux du livre ; seules les couleurs sont ajoutées, zone par zone.
Dès que le manuel couleur est fourni, remplacer accueil/page-manuel.jpg par la vraie page.
"""
import pathlib, subprocess, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RACINE, F = pathlib.Path(__file__).resolve().parent.parent, 2
with tempfile.TemporaryDirectory() as t:
    subprocess.run(['pdfimages', '-png', '-f', '56', '-l', '56', RACINE / 'guides/guide-micro-math-cm1.pdf', t + '/p'], check=True)
    gris, masque = (Image.open(f'{t}/p-00{n}.png').convert('L') for n in (0, 1))
gris = Image.composite(gris, Image.new('L', gris.size, 255), masque)
gris = gris.resize((gris.width * F, gris.height * F), Image.LANCZOS)
G = np.asarray(gris).astype(float)
rvb = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]

def teinte(*tons):
    """gris vers couleur ; tons = (niveau de gris, couleur), du plus sombre au plus clair"""
    x = [n for n, _ in tons]
    return np.stack([np.interp(G, x, [rvb(c)[k] for _, c in tons]) for k in range(3)], 2)

page = teinte((40, '#22264a'), (120, '#4a4f78'), (255, '#ffffff'))
def zone(forme, tons, flou=0):
    global page
    m = Image.new('L', gris.size); d = ImageDraw.Draw(m); p = [v * F for v in forme]
    d.rectangle(p, fill=255) if len(p) == 4 else d.polygon(p, fill=255)
    if flou: m = m.filter(ImageFilter.GaussianBlur(flou))
    a = np.asarray(m)[..., None] / 255
    page = page * (1 - a) + teinte(*tons) * a

NOIR, ROUGE, VERT, BLEU, ORANGE = '#22264a', '#e0243a', '#159447', '#1b6fd0', '#f07d00'
mot = lambda c: ((60, c), (170, c), (255, '#ffffff'))
fond = lambda encre, pale, n: ((40, encre), (110, encre), (n, pale), (255, '#ffffff'))
# en-tête
zone((42, 56, 160, 80), ((60, ROUGE), (140, ROUGE), (255, '#ffffff')))
zone((42, 80, 160, 116), ((40, NOIR), (120, ROUGE), (215, '#f3a6ae'), (255, '#ffffff')))
zone((165, 56, 630, 124), ((60, ROUGE), (150, ROUGE), (205, '#a9d98a'), (228, '#d9f2c4'), (255, '#ffffff')))
zone((300, 126, 432, 157), ((80, '#6a35b0'), (135, '#7b43c6'), (255, '#ffffff')))
zone((432, 126, 630, 154), ((60, '#5a2ca0'), (120, '#5a2ca0'), (222, '#e6d9fa'), (255, '#ffffff')))
# bandeaux
for y, x in ((126, 228), (636, 196)):
    zone((62, y, x, y + 28), fond(NOIR, '#ffd84a', 218))
    zone((20, y - 6, 62, y + 30), ((40, '#7a4300'), (120, '#e08a00'), (200, '#ffcf33'), (235, '#ffe680'), (255, '#ffffff')))
# exercices
for y in (159, 321, 504): zone((42, y, 74, y + 21), fond(NOIR, '#ffb15c', 215))
zone((42, 181, 628, 236), fond(NOIR, '#dff0ff', 243))
for y, xs in ((183, (103, 242, 362, 508)), (238, (105, 222, 364, 510))):
    for x in xs: zone((x, y, x + 25, y + 45), ((90, BLEU), (170, BLEU), (243, '#dff0ff' if y < 200 else '#ffffff'), (255, '#ffffff')))
for forme in ((78, 159, 158, 176), (195, 159, 257, 176), (52, 288, 110, 304), (52, 346, 85, 363), (74, 506, 122, 523)): zone(forme, mot('#d6187a'))
for forme in ((146, 506, 187, 523), (302, 506, 311, 523)): zone(forme, mot(ROUGE))
for forme in ((352, 506, 380, 523), (495, 506, 505, 523)): zone(forme, mot(VERT))
for y in (345, 482, 675): zone((42, y, 52 if y < 600 else 59, y + 17), ((90, ORANGE), (150, ORANGE), (240, '#eaf6ff' if y > 600 else '#ffffff'), (255, '#ffffff')))
zone((512, 374, 618, 490), ((30, '#6b3206'), (90, '#b8640f'), (150, '#e89a2c'), (215, '#ffd27a'), (255, '#ffffff')))
zone((160, 526, 628, 636), ((60, '#5a2ca0'), (150, '#8a5fd0'), (255, '#ffffff')))
zone((226, 636, 628, 655), ((60, '#5a2ca0'), (150, '#8a5fd0'), (255, '#ffffff')))
# la peintre
zone((66, 534, 160, 626), ((30, '#33204a'), (110, '#7a5a86'), (190, '#d9c6dc'), (255, '#ffffff')))
zone((74, 536, 110, 562, 92, 574, 72, 566), ((30, '#4a1f08'), (110, '#a34a12'), (190, '#e08a3c'), (255, '#ffffff')), 2)
zone((92, 550, 106, 550, 108, 566, 94, 568), ((30, '#6b3206'), (150, '#eaa77c'), (220, '#ffd9bd'), (255, '#fff1e6')), 2)
zone((82, 566, 112, 564, 116, 600, 84, 602), ((30, '#0d3b7a'), (120, '#2f7fd6'), (200, '#8fc4f7'), (255, '#ffffff')), 2)
zone((84, 600, 114, 600, 120, 626, 78, 626), ((30, '#5c1010'), (120, '#c8323c'), (200, '#f0868c'), (255, '#ffffff')), 2)
zone((118, 534, 158, 534, 154, 576, 116, 574), ((30, '#0b5a3a'), (100, '#1fa36a'), (170, '#ffb52e'), (220, '#ffe48a'), (255, '#ffffff')), 2)
zone((114, 576, 156, 576, 156, 624, 122, 624), ((30, '#5a2f0c'), (130, '#b06a2a'), (200, '#e0b07a'), (255, '#ffffff')), 2)
# je retiens
zone((42, 670, 627, 840), ((40, NOIR), (120, '#3c4a78'), (225, '#8cc4ee'), (244, '#eaf6ff'), (252, '#eaf6ff'), (255, '#ffffff')))
zone((60, 674, 600, 690), ((60, '#1b2fa6'), (130, '#1b2fa6'), (244, '#eaf6ff'), (255, '#eaf6ff')))
for x in (68, 128, 192, 260, 317, 377, 437): zone((x, 692, x + 10, 707), ((60, ROUGE), (185, ROUGE), (246, '#eaf6ff'), (255, '#eaf6ff')))
zone((78, 708, 475, 724), ((60, VERT), (185, VERT), (246, '#eaf6ff'), (255, '#eaf6ff')))

image = Image.fromarray(page.clip(0, 255).astype('uint8')).crop((20 * F, 58 * F, 650 * F, 838 * F))
feuille = Image.new('RGB', (680 * F, 850 * F), '#ffffff'); feuille.paste(image, (28 * F, 36 * F))
feuille.resize((960, 1200), Image.LANCZOS).save(RACINE / 'accueil/page-manuel.jpg', quality=88)
