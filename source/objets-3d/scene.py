# Assemble une scène d'accueil : python scene.py out/tank-tire out/tank-large ../../commun/photos/tanks.jpg ../../commun/scenes/tanks   (il faut pillow et ffmpeg)
#   tanks.mp4/.webm         téléphone : le haut vient du calcul, le bas (caché par le panneau) d'un dégradé vers la photo
#   tanks-large.mp4/.webm   ordinateur : tout l'écran ; décor calculé en petit, puis le centre net posé dessus avec des bords fondus
#   tanks-large.jpg         la première image large, affichée avant le film
import glob, os, subprocess, sys
from PIL import Image, ImageChops
net, grand, photo, sortie = sys.argv[1:5]
A, B = sorted(glob.glob(net + "/*.png")), sorted(glob.glob(grand + "/*.png")); assert len(A) == len(B), (len(A), len(B))
os.makedirs(os.path.dirname(sortie), exist_ok=True)
def rampe(l, h, bord, cotes):    # masque fondu sur les bords demandés
    m = Image.new("L", (l, h), 255)
    for k in range(bord):
        v = round(255 * k / bord)
        if "b" in cotes: m.paste(v, (0, h - 1 - k, l, h - k))
    if "g" in cotes:
        c = Image.new("L", (l, h), 255)
        for k in range(bord): v = round(255 * k / bord); c.paste(v, (k, 0, k + 1, h)); c.paste(v, (l - 1 - k, 0, l - k, h))
        m = ImageChops.multiply(m, c)
    return m
def film(nom, l, h, images, crf):
    coul = ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-an"]
    entree = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{l}x{h}", "-framerate", "60", "-i", "-"]
    webm = ["-c:v", "libvpx-vp9", "-crf", str(crf + 8), "-b:v", "0", "-cpu-used", "2", "-row-mt", "1", "-tile-columns", "2"]; mp4 = ["-c:v", "libx264", "-crf", str(crf), "-preset", "slow", "-movflags", "+faststart"]
    p = subprocess.Popen(entree + coul + webm + [nom + ".webm"] + coul + mp4 + [nom + ".mp4"], stdin=subprocess.PIPE)
    for i in images: p.stdin.write(i.tobytes())
    p.stdin.close()
    if p.wait(): sys.exit(1)
    print(os.path.basename(nom), *(f"{e} {os.path.getsize(nom + '.' + e) // 1000} Ko" for e in ("webm", "mp4")))
def etroites():
    l, ha = Image.open(A[0]).size; h = round(l * 1495 / 690 / 2) * 2; fond = Image.open(photo).convert("RGB").resize((l, h), Image.LANCZOS); m = rampe(l, ha, 40, "b")
    for f in A: i = fond.copy(); i.paste(Image.open(f).convert("RGB"), (0, 0), m); yield i
H, L = 960, 2112
def larges():
    l, ha = Image.open(A[0]).size; lc = round(H * 690 / 1495); hc = round(ha * lc / l); m = rampe(lc, hc, 30, "bg")
    for n, (a, b) in enumerate(zip(A, B)):
        i = Image.open(b).convert("RGB").resize((L, H), Image.BICUBIC); i.paste(Image.open(a).convert("RGB").resize((lc, hc), Image.LANCZOS), ((L - lc) // 2, 0), m)
        if not n: i.save(sortie + "-large.jpg", quality=88, optimize=True, progressive=True)
        yield i
l = Image.open(A[0]).width
film(sortie, l, round(l * 1495 / 690 / 2) * 2, etroites(), 19); film(sortie + "-large", L, H, larges(), 19)
