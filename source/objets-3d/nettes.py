# Range les images de nettes.sh : commun/scenes/NOM-debut.jpg, NOM-fin.jpg (téléphone) et NOM-large-debut.jpg, NOM-large-fin.jpg (ordinateur).
# python nettes.py jeu…   (il faut pillow)
import glob, os, sys
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = ICI + "/../../commun/"
for j in sys.argv[1:]:
    nom = "tank" if j == "tanks" else j; dos = ("tank-tire", "tank-large") if j == "tanks" else ("scene-" + j, "large-" + j)
    for d, suite, larg in zip(dos, ("", "-large"), (690, 3288)):
        f = sorted(glob.glob(f"{ICI}/out/{d}/*.png")); assert len(f) == 2, (d, f)
        for quoi, x in zip(("debut", "fin"), f):
            i = Image.open(x).convert("RGB"); assert i.width >= larg, i.size
            if not suite:      # le bas, caché par le panneau, vient de la photo du jeu
                h = round(i.width * 1495 / 690); fond = Image.open(RAC + f"photos/{j}.jpg").convert("RGB").resize((i.width, h), Image.LANCZOS)
                m = Image.new("L", i.size, 255); [m.paste(round(255 * k / 51), (0, i.height - 1 - k, i.width, i.height - k)) for k in range(51)]; fond.paste(i, (0, 0), m); i = fond
            else:              # l'objet, au centre, vient du calcul du téléphone : même taille et même qualité que la photo ; bords fondus
                c = Image.open(sorted(glob.glob(f"{ICI}/out/{dos[0]}/*.png"))[quoi == "fin"]).convert("RGB")
                m = Image.new("L", c.size, 0)
                for k in range(46): m.paste(round(255 * (k + 1) / 46), (k, 0, c.width - k, c.height - k))
                i.paste(c, ((i.width - c.width) // 2, 0), m)
            s = RAC + f"scenes/{nom}{suite}-{quoi}.jpg"; i.save(s, quality=90, optimize=True, progressive=True); print(os.path.basename(s), i.size, os.path.getsize(s) // 1000, "Ko")
