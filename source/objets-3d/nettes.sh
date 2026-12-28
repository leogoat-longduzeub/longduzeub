#!/bin/sh
# Première et dernière image de chaque scène pour l'ordinateur, à la netteté de la photo du jeu : 3290 × 1495, et l'objet au centre en 690 de large, plus soigné.
# sh nettes.sh PYTHON jeu…   puis python nettes.py jeu…   (il faut bpy) ; les images déjà faites sont gardées
cd "$(dirname "$0")"; py=$1; shift
for j in "$@"; do
  if [ "$j" = tanks ]; then "$py" tank_tire.py 1495 12 0,162 large; "$py" tank_tire.py 690 32 0,162
  else "$py" scenes.py "$j" 1495 12 0,-1 large; "$py" scenes.py "$j" 690 32 0,-1; fi
done
