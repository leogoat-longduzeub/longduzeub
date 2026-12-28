# Refait commun/sons/bruits/survol.mp3, le son du passage de la souris sur un jeu. Rien n'est enregistré : tout est calculé.
# python3 source/sons/survol.py   (il faut numpy et ffmpeg)
import os, subprocess
import numpy as np

F = 44100
t = np.arange(int(F * .5)) / F


def note(freq, force, chute, retard=0.):
    u = np.clip(t - retard, 0, None)
    return force * np.sin(2 * np.pi * freq * u) * np.exp(-u / chute) * (1 - np.exp(-u / .004)) * (t >= retard)


son = note(440, 1, .13) + note(441.5, .45, .16)                         # la note, un peu dédoublée : plus chaude
son += note(880, .28, .07) + note(1760, .10, .035)                      # le bois
son += note(1320, .16, .15, .035)                                       # une quinte brillante, juste après
son += .5 * np.sin(2 * np.pi * (70 * t + 3 * (1 - np.exp(-t / .02)))) * np.exp(-t / .045) * (1 - np.exp(-t / .003))  # un appui grave
bruit = np.random.default_rng(3).normal(size=t.size)
spectre = np.fft.rfft(bruit); f = np.fft.rfftfreq(t.size, 1 / F)
souffle = np.fft.irfft(spectre * np.exp(-((f - 4200) / 1600) ** 2), t.size)
son += .05 * souffle / souffle.std() * np.exp(-t / .03) * (1 - np.exp(-t / .008))
son *= np.minimum(1, (t[-1] - t) / .06)
son *= .5 / np.abs(son).max()

sortie = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../commun/sons/bruits/survol.mp3")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(F), "-ac", "1", "-i", "-", "-b:a", "96k", sortie],
               input=(son * 32767).astype("<i2").tobytes(), check=True)
