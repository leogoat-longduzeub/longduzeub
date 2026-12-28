# Range les images de nettes.sh pour l'ordinateur : commun/scenes/NOM-large-debut.jpg et NOM-large-fin.jpg (le téléphone n'en a pas besoin).
# python nettes.py jeu…   (il faut pillow)
import glob, os, sys
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__))
for j in sys.argv[1:]:
    nom = "tank" if j == "tanks" else j; centre, large = ("tank-tire", "tank-large") if j == "tanks" else ("scene-" + j, "large-" + j)
    C, G = (sorted(glob.glob(f"{ICI}/out/{d}/*.png")) for d in (centre, large)); assert len(C) == len(G) == 2, (C, G)
    for quoi, c, g in zip(("debut", "fin"), C, G):
        c, i = Image.open(c).convert("RGB"), Image.open(g).convert("RGB"); assert c.width == 690 and i.height == 1495, (c.size, i.size)
        m = Image.new("L", c.size, 0)      # l'objet, au centre : même taille et même qualité que la photo du jeu ; bords fondus
        for k in range(46): m.paste(round(255 * (k + 1) / 46), (k, 0, c.width - k, c.height - k))
        i.paste(c, ((i.width - c.width) // 2, 0), m); s = f"{ICI}/../../commun/scenes/{nom}-large-{quoi}.jpg"; i.save(s, quality=90, optimize=True, progressive=True); print(os.path.basename(s), i.size, os.path.getsize(s) // 1000, "Ko")
