# Le tank de l'accueil prend vie : une cible surgit, la tourelle vise, tire, la trappe dorée saute avec de la vapeur, puis ralenti et arrêt net.
# python tank_tire.py LARGEUR QUALITE [images]   -> out/tank-tire/000.png…  La première image est la photo du jeu, la dernière reste affichée.
import bpy, math, os, random, sys
from math import pi, sin, cos, exp, radians as R
from mathutils import Vector, Matrix, Euler
import studio, styles
from studio import cyl, sph, tor, BR, ST, IV

def mat(h, rough=.38, metal=0, coat=0, emit=0, trans=0):   # les effets (fumée, éclairs, ombres) gardent une matière simple, les objets prennent le style
    return (styles.base_mat if rough >= .5 and not metal else styles.mat)(h, rough, metal, coat, emit, trans)

FPS, DUREE, BAS = 60, 2.7, .63
TIR = 1.0                                   # moment du tir
def temps(t):                               # temps vécu par la scène : normal, puis ralenti, puis arrêt net
    s, pas, u = 0, 1 / 600, 0
    while u < t - 1e-9:
        v = 1 if u < TIR + .07 else .13 + .87 * max(0, 1 - (u - TIR - .07) / .32) ** 2
        if u > DUREE - .12: v *= max(0, (DUREE - .04 - u) / .08)
        s += v * pas; u += pas
    return s
def doux(x, a, b): x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x)
def rebond(x, a, d, amorti=5, tours=1.6): return 0 if x < a else 1 - exp(-amorti * (x - a) / d) * cos(2 * pi * tours * (x - a) / d)

def vide(nom, loc, parent=None):
    e = bpy.data.objects.new(nom, None); bpy.context.collection.objects.link(e); e.location = loc
    if parent: e.parent = parent
    return e
def sous(o, e):                              # range o sous e sans le bouger
    o.parent = e; o.matrix_parent_inverse = Matrix.Translation(-e.location)

P = {}
def scene(c):
    studio.tanks(c); O = list(studio.O); E = O[-1]
    T = vide("tourelle", (-.1, 0, 1.1), E); B = vide("canon", (.35, 0, .1), T); C = vide("trappe", (-.15, 0, .46), T)
    for o in O[11:13]: sous(o, T)
    for o in O[13:15]: o.parent = B; o.matrix_parent_inverse = Matrix.Translation(-(T.location + B.location))
    O[15].parent = C; O[15].matrix_parent_inverse = Matrix.Translation(-(T.location + C.location))
    trou = cyl(.165, .05, (-.25, 0, 1.522), mat("#0b0b0c", .9), bev=0); sous(trou, T)
    P.update(E=E, T=T, B=B, C=C, repos=(E.location.copy(), E.rotation_euler.copy()))
    bpy.context.view_layer.update()
    # la cible : trois disques sur un ressort
    K = vide("cible", (0, 0, 0)); H = vide("tete", (0, 0, .34), K); P.update(K=K, H=H)
    rouge = mat("#c4304b", .3, 0, .5); creme = IV(); n = len(studio.O)
    cyl(.42, .12, (0, 0, .06), mat("#22251c", .5), bev=.04); cyl(.3, .08, (0, 0, .15), BR(), bev=.03)
    for o in studio.O[n:]: o.parent = K
    n = len(studio.O); axe = (0, pi / 2, 0)
    for r, x, m in ((.62, 0, rouge), (.45, -.05, creme), (.28, -.1, rouge), (.12, -.15, BR())): cyl(r, .13, (x, 0, 1.02), m, axe, .035)
    for o in studio.O[n:]: o.parent = H
    pts = 90; cu = bpy.data.curves.new("ressort", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .032; cu.bevel_resolution = 5
    sp = cu.splines.new("POLY"); sp.points.add(pts); ro = bpy.data.objects.new("ressort", cu); bpy.context.collection.objects.link(ro); cu.materials.append(ST()); ro.parent = K; P.update(sp=sp, pts=pts)
    # l'obus
    S = vide("obus", (0, 0, 0)); n = len(studio.O)
    cyl(.1, .24, (0, 0, 0), BR(), axe, .015); cyl(.1, .2, (.22, 0, 0), mat('#ff7a2b', .3, 0, .5), axe, .01, .012); cyl(.112, .05, (-.1, 0, 0), ST(), axe, .012)
    for o in studio.O[n:]: o.parent = S
    P["S"] = S
    # fumée et vapeur : des boules de pâte claire
    al = random.Random(4); fu = mat("#efe9dd", .95); fu.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = studio.lin("#efe9dd"); fu.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = .10
    va = mat("#f7f5ef", .95); va.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = studio.lin("#ffffff"); va.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = .16
    def boules(k, m): 
        l = []
        for _ in range(k): bpy.ops.mesh.primitive_ico_sphere_add(radius=1, subdivisions=4); o = bpy.context.object; o.data.materials.append(m); [setattr(p, "use_smooth", True) for p in o.data.polygons]; l.append(o)
        return l
    P["bouche"] = [(o, al.uniform(0, 2 * pi), al.uniform(.15, 1), al.uniform(.2, 1), al.uniform(.75, 1.25)) for o in boules(30, fu)]
    P["trainee"] = [(o, k / 26, al.uniform(-1, 1), al.uniform(-1, 1), al.uniform(.7, 1.3)) for k, o in enumerate(boules(26, fu))]
    P["vapeur"] = [(o, k * .0145, al.uniform(0, 2 * pi), al.uniform(.2, 1), al.uniform(.7, 1.3)) for k, o in enumerate(boules(26, va))]
    # l'éclair du tir
    et = mat("#ffb13a", .5, 0, 0, 14); coeur = mat("#fff1c0", .5, 0, 0, 30); n = len(studio.O)
    F = vide("eclair", (0, 0, 0))
    for a in range(7): cyl(.09, .75, (.3 * cos(.5) , .3 * sin(2 * pi * a / 7) * .6, .3 * cos(2 * pi * a / 7) * .6), et, (0, 0, 0), 0, .002, 12); o = studio.O[-1]; o.rotation_euler = Vector((.8, sin(2 * pi * a / 7), cos(2 * pi * a / 7))).to_track_quat("Z", "Y").to_euler()
    sph(.2, (.1, 0, 0), coeur)
    for o in studio.O[n:]: o.parent = F
    li = bpy.data.lights.new("l", "POINT"); li.color = (1, .62, .25); li.shadow_soft_size = .25; lo = bpy.data.objects.new("l", li); bpy.context.collection.objects.link(lo); P.update(F=F, li=li, lo=lo)

VISE, PENTE = R(35), R(13)
GAUCHE = .26                                                    # le tank se décale un peu pour laisser voir la cible
def chemin(f): return 1.1 * (1 - exp(-f / .07))+ .32 * f      # distance de l'obus : il jaillit, puis plane
def depart(d):                                                  # l'instant où il passe à la distance d
    a, b = 0, 3
    for _ in range(30): m = (a + b) / 2; a, b = (m, b) if chemin(m) < d else (a, m)
    return a
def montrer(o, oui): o.hide_render = not oui
def famille(e): return [e] + [x for c in e.children for x in famille(c)]
def pose(t):
    s = temps(t); f = s - TIR; tir = f >= 0; loc, rot = P["repos"]
    vise = VISE * rebond(s, .42, .42, 5, .9) if s > .42 else 0
    secousse = exp(-5 * f) if tir else 0; tasse = doux(s, .84, TIR) * (0 if tir else 1)
    dirh = rot.z + VISE; recul = (.20 * (1 - exp(-f / .025)) * exp(-3.2 * f)) if tir else -.03 * tasse
    trem = secousse * .035
    P["E"].location = loc + Vector((-GAUCHE * doux(s, .1, .7), 0, 0)) + Vector((-cos(dirh) * recul + trem * sin(f * 95), -sin(dirh) * recul + trem * .6 * sin(f * 120 + 1), .03 * abs(sin(f * 38)) * secousse * tir - .02 * tasse))
    P["E"].rotation_euler = Euler((rot.x + R(2.2) * secousse * sin(f * 60), rot.y - R(7.5) * (1 - exp(-f / .03)) * exp(-4 * f) * cos(f * 17) * tir + R(1.2) * tasse, rot.z + R(1.2) * secousse * sin(f * 75)))
    P["T"].rotation_euler.z = vise; P["B"].rotation_euler.y = -PENTE * doux(s, .5, .8)
    P["B"].location = Vector((.35 - (.30 * (1 - exp(-f / .015)) * exp(-5 * f) if tir else 0), 0, .1))
    # trappe dorée : elle saute et bascule
    h = .92 * (1 - exp(-f / .12)) if tir else (.012 * abs(sin(s * 70)) * doux(s, .8, TIR))
    P["C"].location = Vector((-.15 - .16 * (h / .92) ** 1.5, .05 * h, .46 + h)); P["C"].rotation_euler = Euler((R(14) * h / .92, -R(30) * h / .92, 0)) if tir else Euler((0, 0, 0))
    bpy.context.view_layer.update()
    m0, d0 = P["tir0"]
    # cible
    g = rebond(s, .08, .38, 5, 1.5) if s > .08 else 0; K, H = P["K"], P["H"]
    cote = Vector((-d0.y, d0.x, 0)).normalized(); glisse = .30 * sin((s - TIR) * 4.2) * doux(s, .25, .6)
    centre = m0 + d0 * 2.75; K.location = Vector((centre.x, centre.y, 0)) + cote * glisse; K.scale = (max(g, .001),) * 3; K.rotation_euler.z = math.atan2(d0.y, d0.x)
    for o in famille(K): montrer(o, s > .08)
    q = R(11) * sin(s * 13) * exp(-.9 * max(0, s - .3)); H.location = Vector((0, 0, centre.z - 1.02 + .03 * sin(s * 19))); H.rotation_euler = Euler((q, q * .4, 0))
    bout = H.location + H.rotation_euler.to_matrix() @ Vector((.02, 0, .42))
    for i in range(P["pts"] + 1):
        u = i / P["pts"]; a = u * 2 * pi * 5.5; base = Vector((0, 0, .18)).lerp(bout, u); P["sp"].points[i].co = (base.x + .13 * cos(a), base.y + .13 * sin(a), base.z, 1)
    # obus et sa traînée
    x = chemin(max(0, f)); O = P["S"]; O.location = m0 + d0 * (x + .05); O.rotation_euler = d0.to_track_quat("X", "Z").to_euler(); O.rotation_euler.x += f * 9; O.scale = (1.55,) * 3
    for o in famille(O): montrer(o, tir and x > .04)
    lat = cote; haut = Vector((0, 0, 1))
    for o, k, a, b, z in P["trainee"]:
        dep = k * 1.6; age = f - depart(dep); ok = tir and age > .012 and dep < x - .30; montrer(o, ok)
        if ok: r = (.04 + .11 * (1 - exp(-age / .16))) * z * (1 - .30 * min(1, dep / 1.6)); o.scale = (r,) * 3; o.location = m0 + d0 * dep + lat * a * .11 * (.3 + age * 4) + haut * (b * .09 * (.3 + age * 4) + .22 * age)
    for o, an, ray, av, z in P["bouche"]:
        ok = f > .004; montrer(o, ok)
        if ok: e = 1 - exp(-f / .07); r = (.045 + .145 * (1 - exp(-f / .10))) * z * (1.1 - .45 * ray); o.scale = (r,) * 3; o.location = m0 + d0 * (.40 * av * e - .05) + (lat * cos(an) + haut * sin(an)) * .32 * ray * e + haut * .25 * f
    # vapeur : un jet qui monte de la trappe
    trou = P["T"].matrix_world @ Vector((-.15, 0, .44))
    for o, ret, an, ray, z in P["vapeur"]:
        age = f - ret; ok = tir and age > 0; montrer(o, ok)
        if ok: m = 1 - exp(-age / .16); r = (.045 + .12 * (1 - exp(-age / .15))) * z * (1 - .25 * ray); o.scale = (r,) * 3; o.location = trou + haut * (.04 + .60 * m) + Vector((cos(an), sin(an), 0)) * ray * (.06 + .30 * m)
    ec = tir and f < .05; F = P["F"]; F.location = m0; F.rotation_euler = d0.to_track_quat("X", "Z").to_euler(); F.scale = (.7 + 9 * max(0, f),) * 3
    for o in famille(F): montrer(o, ec)
    P["lo"].location = m0 + d0 * .25; P["li"].energy = 260 * exp(-f / .045) if tir else 0
    return s, f

if __name__ == "__main__":
    large = "large" in sys.argv; larg, qual = int(sys.argv[1]), int(sys.argv[2]); g = next(x for x in studio.G if x[0] == "tanks")
    # monter la scène de studio.py, puis l'animer
    def monte(c): scene(c); [montrer(o, False) for k in ("bouche", "trainee", "vapeur") for o, *_ in P[k]]
    styles.rendre("photos", "tanks", 40, 87, 1, lambda: monte(g[3]))
    T, B = P["T"], P["B"]; P["E"].location.x -= GAUCHE; T.rotation_euler.z = VISE; B.rotation_euler.y = -PENTE; bpy.context.view_layer.update()
    m0 = B.matrix_world @ Vector((1.40, 0, .075)); a0 = B.matrix_world @ Vector((.2, 0, -.05)); P["tir0"] = (m0, (m0 - a0).normalized())
    s = bpy.context.scene; r = s.render; r.resolution_x, r.resolution_y, s.cycles.samples = larg, round(larg * 1495 / 690), qual
    r.use_border = r.use_crop_to_border = True; r.use_persistent_data = False
    r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = 0, 1, 1 - BAS, 1
    if large: r.resolution_x, r.resolution_y, r.use_border = round(larg * 2.2), larg, False; ob = s.camera.data; q = 2.2 * 1495 / 690; ob.sensor_width *= q; ob.shift_x /= q; ob.shift_y /= q; next(o for o in bpy.data.objects if o.type == "MESH" and o.data.name.startswith("f") and o.name.startswith("f")).scale.x = 1.6   # toute la largeur d'un écran d'ordinateur, en petit
    n = round(FPS * DUREE) + 1; d = studio.W + ("out/tank-large/" if large else "out/tank-tire/"); os.makedirs(d, exist_ok=True)
    for k in ([int(x) for x in sys.argv[3].split(",")] if len(sys.argv) > 3 and sys.argv[3] != "large" else range(n)):
        if os.path.exists(f"{d}{k:03d}.png"): continue
        a = pose(k / FPS); r.filepath = f"{d}{k:03d}.png"; bpy.ops.render.render(write_still=True); print("IMAGE", k, "/", n, "scene %.3f tir %.3f" % a, flush=True)
