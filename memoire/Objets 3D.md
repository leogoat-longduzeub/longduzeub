# Objets 3D

Toutes les images 3D de l'app sont calculées avec Blender, sans rien payer. Les scripts sont dans `source/objets-3d/`.

```bash
uv venv -p 3.11 v && uv pip install -p v/bin/python bpy
export STYLE=laque                                # ou verre, ou matiere
v/bin/python styles.py photos 690 1495 48         # photo de menu de chaque jeu
v/bin/python styles.py objets 520 520 64          # le même objet, sans fond
v/bin/python styles.py loup-garou 400 520 64      # cartes des rôles
v/bin/python styles.py undercover 360 360 64
v/bin/python village.py nuit 690 1495 32 telephone   # nuit ou jour ; 1600 900 32 tv
v/bin/python petits.py fugitif 256 48             # course, rafale 300, themes 300, passe 420, contours 480, fonds 1200, jeux 520, tanks 180, autos 180
bash ranger.sh out/laque ../..                    # réduit et range tout
bash ranger.sh out/verre ../../styles/verre
```

- Un style complet demande environ 20 minutes de calcul (40 pour le verre), à lancer en plusieurs parties.
- `studio.py` : les formes de base et les objets des 15 premiers jeux. `personnages.py` : les rôles. `styles.py` : les matières et les lumières des trois styles. `petits.py` : tout le reste, dont La bombe et Le menteur.
- La tête de loup (loups, renard, chien, menu, passe) : forme « Low-Poly Wolf Head » de TlVl8, CC BY 4.0, sommets dans `loup.json`, crédit obligatoire dans `loup-garou/credits.html`. Les arêtes dorées (`aretes()`) ne suivent que les angles marqués.
- Les réactions des parties (`r-*.png`) : liste `reactions` de `petits.py`. Des masques de théâtre et des objets, pas des visages ronds : les émojis ne plaisent pas.
- Nouveau jeu : ajouter son objet dans `petits.py` (`JEUX` et `photos`), le calculer **dans les trois styles**.
- L'objet d'une photo est dans la moitié haute ; le sol vide en bas laisse la place au texte.
- Garder les noms et les fonds transparents : `commun/objets/` et `undercover/personnages/` servent aussi de photos de profil et de médailles.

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
python scene.py out/tank-tire out/tank-large ../../commun/photos/tanks.jpg ../../commun/scenes/tank
# les autres jeux : python scenes.py JEU 540 12, puis python scenes.py JEU 300 10 large (dossiers out/scene-JEU et out/large-JEU)
```

Si l'essai plaît, en faire une par jeu.

## Personnages, petits objets et village
`source/objets-3d/personnages.py` et `village.py` se servent de `studio.py`.

## Où vont les images
`commun/photos`, `commun/objets`, `undercover/personnages`, `loup-garou/cartes`, et `images/` dans `fugitif`, `course`, `rafale`, `plus-proche`, `tanks` et `classement`. Mêmes chemins dans `styles/verre/` et `styles/matiere/`.

Le choix du style est expliqué dans [[Style studio]].
