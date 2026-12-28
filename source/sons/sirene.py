# Fait commun/sons/bruits/sirene.mp3 : une sirène de police à deux tons, qui se rapproche, pour la scène d'accueil de Fugitif.
# python3 source/sons/sirene.py   (il faut numpy et ffmpeg)
# Après un changement de son, changer aussi le nom du fichier : l'appli garde les anciens mp3 sur l'appareil.
import os, subprocess
import numpy as np

F = 44100; n = int(3.1 * F); t = np.arange(n) / F
k = (t // .42).astype(int) % 2; h = np.where(k == 0, 435., 580.); q = int(.018 * F); h = np.convolve(np.pad(h, q, "edge"), np.ones(q) / q, "same")[q:-q]   # d'un ton à l'autre sans clic
p = 2 * np.pi * np.cumsum(h * (1 + .003 * np.sin(2 * np.pi * 5.5 * t))) / F
proche = np.clip(t / 1.9, 0, 1) ** 1.5; son = sum(v * np.sin(i * p + i) * (1 if i < 3 else .35 + .65 * proche) for i, v in ((1, 1), (2, .42), (3, .30), (4, .12), (5, .09)))
creux = 1 - .35 * np.exp(-((t % .42) / .02) ** 2); son *= creux * (.28 + .72 * proche) * np.clip(t / .12, 0, 1) * np.clip((3.1 - t) / .75, 0, 1) ** 1.4
echo = son.copy()
for d, v in ((.061, .22), (.113, .16), (.187, .11), (.29, .07)): j = int(d * F); echo[j:] += v * son[:-j]      # la rue autour
f = np.fft.rfftfreq(n, 1 / F); echo = np.fft.irfft(np.fft.rfft(echo) / (1 + (f / 3200) ** 4), n); echo *= np.clip((3.1 - t) / .05, 0, 1); echo *= .5 / np.abs(echo).max()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(F), "-ac", "1", "-i", "-", "-b:a", "128k", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../commun/sons/bruits/sirene.mp3")], input=(echo * 32767).astype("<i2").tobytes(), check=True)
