# Assemble une scène d'accueil : python scene.py out/tank-tire ../../commun/photos/tanks.jpg ../../commun/scenes/tanks   (il faut pillow et ffmpeg)
# Les images ne couvrent que le haut ; le bas, caché par le panneau, vient d'un dégradé vers la photo.
import glob, os, subprocess, sys
from PIL import Image
dossier, photo, sortie = sys.argv[1:4]
images = sorted(glob.glob(dossier + "/*.png")); l = Image.open(images[0]).width; h = round(l * 1495 / 690 / 2) * 2
fond = Image.open(photo).convert("RGB").resize((l, h), Image.LANCZOS); haut = Image.open(images[0]).height
masque = Image.new("L", (l, haut), 255)
for y in range(40): masque.paste(round(255 * y / 40), (0, haut - 1 - y, l, haut - y))
os.makedirs(os.path.dirname(sortie), exist_ok=True)
coul = ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-an"]
codes = {"webm": ["-c:v", "libvpx-vp9", "-crf", "27", "-b:v", "0", "-cpu-used", "2", "-row-mt", "1"], "mp4": ["-c:v", "libx264", "-crf", "19", "-preset", "slow", "-movflags", "+faststart"]}
for ext, c in codes.items():
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{l}x{h}", "-framerate", "60", "-i", "-", *coul, *c, f"{sortie}.{ext}"], stdin=subprocess.PIPE)
    for f in images:
        i = fond.copy(); i.paste(Image.open(f).convert("RGB"), (0, 0), masque); p.stdin.write(i.tobytes())
    p.stdin.close()
    if p.wait(): sys.exit(1)
    print(ext, os.path.getsize(f"{sortie}.{ext}") // 1000, "Ko")
