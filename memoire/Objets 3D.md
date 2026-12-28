# Objets 3D

Un objet par jeu, fait avec Blender : `source/objets-3d/studio.py`. Images dans `commun/photos/<dossier du jeu>.jpg` (690 × 1495).

```bash
uv venv -p 3.11 v && uv pip install -p v/bin/python bpy
v/bin/python studio.py 690 1495 32 undercover   # largeur, hauteur, qualité, jeux
convert out/undercover.png -quality 88 -interlace Plane undercover.jpg
```

- `outfit.ttf` (Outfit en gras), à côté du script, sert aux lettres en relief.
- L'objet est dans la moitié haute ; le sol vide en bas laisse la place au texte.
- Couleurs du menu : champ `teinte` de `jeux.js`. Voir [[Style studio]].

## Le tour de l'objet, à la souris
Un film d'une seconde par jeu, `commun/tours/<jeu>.webm`, même cadrage que la photo. `index.html` le pose sur la photo pendant le tour.

```bash
python tour.py undercover            # 64 images (60 par seconde), 160 s par jeu ; sans nom : les 15 jeux, 40 min
bash film.sh /chemin/commun/tours undercover
```

Nouvelle photo d'un jeu = refaire aussi son film, sinon l'image saute au début du tour.

## Les scènes d'accueil (essai : Tanks)
À l'ouverture d'un jeu, l'objet joue une petite scène de jouet, passe au ralenti et **se fige en pleine action**. `Accueil.creer({ film: { src, bruits } })` dans `commun/accueil.js`. La première image est la photo du jeu.

```bash
python tank_tire.py 540 12            # le centre net (téléphone)
python tank_tire.py 300 10 large      # tout l'écran d'un ordinateur, en petit
python scene.py out/tank-tire out/tank-large ../../commun/photos/tanks.jpg ../../commun/scenes/tanks
# les autres jeux : python scenes.py JEU 540 12, puis python scenes.py JEU 300 10 large (dossiers out/scene-JEU et out/large-JEU)
```

Si l'essai plaît, en faire une par jeu.

## Personnages, petits objets et village
`source/objets-3d/personnages.py` et `village.py` se servent de `studio.py`.

```bash
v/bin/python personnages.py loup-garou 400 520 40   # -> loup-garou/cartes/<rôle>.jpg
v/bin/python personnages.py undercover 360 360 40   # -> undercover/personnages/<rôle>.png, fond transparent
v/bin/python personnages.py objets 520 520 40       # -> commun/objets/<jeu>.png, réduit à 400 × 400
v/bin/python village.py nuit 690 1495 32 telephone  # nuit ou jour ; 1600 900 32 tv pour la TV
```

Images du village : `loup-garou/cartes/village-nuit.jpg`, `village-jour.jpg`, et les mêmes avec `-tv`.
