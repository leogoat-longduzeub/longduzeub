#!/bin/sh
# Première et dernière image de chaque scène à la même résolution que la photo du jeu : 690 de large pour le téléphone, 3290 × 1495 pour l'ordinateur (l'objet y a la même taille).
# sh nettes.sh PYTHON jeu…   puis python nettes.py jeu…   (il faut bpy) ; les images déjà faites sont gardées
cd "$(dirname "$0")"; py=$1; shift
for j in "$@"; do
  if [ "$j" = tanks ]; then "$py" tank_tire.py 1495 12 0,162 large; "$py" tank_tire.py 690 32 0,162
  else "$py" scenes.py "$j" 1495 12 0,-1 large; "$py" scenes.py "$j" 690 32 0,-1; fi
done
