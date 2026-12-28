# Fait commun/sons/bruits/pneus.mp3 (crissement de pneus) et choc.mp3 (accident), pour la scène d'accueil de Course.
# python3 source/sons/accident.py   (il faut numpy et ffmpeg)
# Après un changement de son, changer aussi le nom du fichier : l'appli garde les anciens mp3 sur l'appareil.
import os, subprocess
import numpy as np

F = 44100; al = np.random.default_rng(7); ICI = os.path.dirname(os.path.abspath(__file__))
def bande(n, bas, haut):     # souffle limité à une bande de fréquences, bords doux
    s = np.fft.rfft(al.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / F) + 1e-9
    s *= 1 / (1 + (bas / f) ** 6) / (1 + (f / haut) ** 6); x = np.fft.irfft(s, n); return x / np.abs(x).max()
def lent(n, hz): x = bande(n + F, .5, hz)[:n]; return x / np.abs(x).max()   # hasard lent
def ecrire(nom, son, force):
    son = np.tanh(1.3 * son / np.abs(son).max()); son *= force / np.abs(son).max(); q = int(.004 * F); son[:q] *= np.linspace(0, 1, q); q = int(.03 * F); son[-q:] *= np.linspace(1, 0, q)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(F), "-ac", "1", "-i", "-", "-b:a", "128k", os.path.join(ICI, "../../commun/sons/bruits", nom + ".mp3")], input=(son * 32767).astype("<i2").tobytes(), check=True)

# Le caoutchouc colle et glisse très vite : une note aiguë et instable, avec du grain et du souffle.
n = int(.46 * F); t = np.arange(n) / F; u = t / t[-1]
env = np.clip(u / .10, 0, 1) ** .7 * np.clip((1 - u) / .38, 0, 1) ** 1.2
son = np.zeros(n)
for base, vol in ((930, 1), (1240, .55), (1710, .28)):
    h = base * (1.10 - .20 * u) * (1 + .030 * lent(n, 28) + .012 * lent(n, 160)); p = 2 * np.pi * np.cumsum(h) / F
    son += vol * (np.sin(p) + .45 * np.sin(2 * p + .4) + .22 * np.sin(3 * p + 1)) * (.72 + .28 * lent(n, 70))
son = (son / np.abs(son).max() + .30 * bande(n, 1500, 5200) + .16 * bande(n, 200, 700)) * env
ecrire("pneus", son, .42)

# Le choc : un coup sourd, de la tôle froissée, puis quelques débris.
n = int(1.15 * F); t = np.arange(n) / F
son = 1.25 * np.sin(2 * np.pi * np.cumsum(48 + 95 * np.exp(-t / .045)) / F) * np.exp(-t / .17)
son += 1.0 * bande(n, 90, 1400) * np.exp(-t / .085) + .75 * bande(n, 900, 6500) * np.exp(-t / .055)
for hz, d, v in ((311, .20, .20), (487, .16, .18), (742, .13, .15), (1183, .10, .12), (1961, .07, .08)): son += v * np.sin(2 * np.pi * hz * t + hz) * np.exp(-t / d)
for d, v in ((.055, .55), (.12, .38), (.19, .22)): k = int(d * F); son[k:] += v * bande(n - k, 250, 3800) * np.exp(-t[:n - k] / .05)
for _ in range(16):
    k = int(al.uniform(.16, .80) * F); hz = al.uniform(2300, 6200); x = t[:n - k]; son[k:] += al.uniform(.03, .10) * (1 - k / n) * np.sin(2 * np.pi * hz * x) * np.exp(-x / al.uniform(.012, .04))
ecrire("choc", son, .80)
