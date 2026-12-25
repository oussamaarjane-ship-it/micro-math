"""Refait seulement les pages des QR codes imprimés, app/ et app/<année>/ : python3 outils/app_liens.py

Leurs adresses et leur contenu viennent de source/mobile_app.py ; source/build.py les refait aussi.
"""
import pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'source'))
import mobile_app

mobile_app.pages(ROOT, mobile_app.charge(ROOT))
for adresse, dossier, _ in mobile_app.LIENS:
    print(f'/app/{adresse} -> /{dossier}')
