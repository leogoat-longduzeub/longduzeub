# L'objet de chaque jeu fait un tour complet, dans le même décor que sa photo. Résultat : commun/tours/<jeu>.webm
# python tour.py [jeux]   (sans nom : tous). Sert au menu, quand la souris passe sur un jeu.
import bpy, os, sys, time
from math import pi
from mathutils import Vector, Matrix
import studio

LARGEUR, HAUTEUR, IMAGES, QUALITE = 336, 728, 64, 14      # même cadrage que les photos (690 × 1495)
BAS = .67                                                 # part de l'image gardée, depuis le haut
FIXES = {"loup-garou": 1}                                 # derniers objets qui ne tournent pas : la lune


def angle(k):  # départ et arrivée en douceur
    u = k / IMAGES
    return 2 * pi * (u * u * u * (u * (6 * u - 15) + 10) * .55 + u * u * (3 - 2 * u) * .45)


def tourner(nom, fn, fond, couleur, images=None):
    pivot = {}

    def avec_pivot(c):
        fn(c); bpy.context.view_layer.update()
        libres = [o for o in studio.O if o.parent is None]
        if nom in FIXES: libres = libres[:-FIXES[nom]]
        dedans = set(libres)
        for o in studio.O:
            p = o
            while p.parent: p = p.parent
            if p in libres: dedans.add(o)
        pts = [o.matrix_world @ Vector(b) for o in dedans if o.type != "EMPTY" for b in o.bound_box]
        mid = [(min(p[i] for p in pts) + max(p[i] for p in pts)) / 2 for i in (0, 1)]
        e = bpy.data.objects.new("pivot", None); bpy.context.collection.objects.link(e); e.location = (*mid, 0); bpy.context.view_layer.update()
        for o in libres: o.parent = e; o.matrix_parent_inverse = Matrix.Translation((-mid[0], -mid[1], 0))
        pivot["e"] = e

    studio.render(nom, avec_pivot, fond, couleur, 40, 87, 1)     # monte la scène
    s = bpy.context.scene; r = s.render
    r.resolution_x, r.resolution_y, s.cycles.samples = LARGEUR, HAUTEUR, QUALITE
    r.use_border = r.use_crop_to_border = r.use_persistent_data = True
    r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = 0, 1, 1 - BAS, 1
    dossier = studio.W + "out/" + nom; os.makedirs(dossier, exist_ok=True)
    for k in images if images is not None else range(IMAGES):
        t = time.time(); pivot["e"].rotation_euler.z = angle(k); r.filepath = f"{dossier}/{k:03d}.png"; bpy.ops.render.render(write_still=True)
        print("IMAGE", nom, k, round(time.time() - t, 1), "s", flush=True)


if __name__ == "__main__":
    for g in studio.G:
        if len(sys.argv) < 2 or g[0] in sys.argv[1].split(","):
            tourner(*g, images=[int(x) for x in sys.argv[2].split(",")] if len(sys.argv) > 2 else None)
