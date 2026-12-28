# Refait commun/sons/bruits/effleure.mp3, le son du passage de la souris sur un jeu : un « ouh » en fondu qui monte vers l'aigu.
# python3 source/sons/effleure.py   (il faut numpy et ffmpeg)
# Après un changement de son, changer aussi le nom du fichier : l'appli garde les anciens mp3 sur l'appareil.
import os, subprocess
import numpy as np

F, DUREE, BAS, HAUT, FORCE = 44100, .36, 270, 540, .26
t = np.arange(int(F * DUREE)) / F
u = t / DUREE
monte = .32  # part du temps où le volume arrive ; ensuite il s'efface
fondu = np.where(u < monte, np.sin(np.pi * np.clip(u / monte, 0, 1) / 2) ** 2, np.cos(np.pi * np.clip((u - monte) / (1 - monte), 0, 1) / 2) ** 2) ** 1.5
hauteur = BAS * (HAUT / BAS) ** (u * u * (3 - 2 * u))
cotes = []
for ecart in (-.0015, .0015):  # gauche et droite à peine différentes : plus large
    p = 2 * np.pi * np.cumsum(hauteur * (1 + ecart)) / F
    cotes.append((np.sin(p) + .12 * np.sin(2 * p) * (1 - .6 * u) + .03 * np.sin(3 * p)) * fondu)
son = np.array(cotes).T
son *= FORCE / np.abs(son).max()

sortie = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../commun/sons/bruits/effleure.mp3")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(F), "-ac", "2", "-i", "-", "-b:a", "192k", sortie],
               input=(son * 32767).astype("<i2").tobytes(), check=True)
