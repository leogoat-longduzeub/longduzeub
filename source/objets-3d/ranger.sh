#!/bin/bash
# Réduit les images calculées par Blender et les range dans l'app.
#   bash ranger.sh out/laque ../..                 -> style de départ, aux chemins habituels
#   bash ranger.sh out/verre ../../styles/verre    -> mêmes chemins, dans le dossier du style (servi par sw.js)
# Demande ImageMagick.
set -u; shopt -s nullglob; S=$1; D=$2
mkdir -p $D/{commun/photos,commun/objets,undercover/personnages,loup-garou/cartes,fugitif/images,course/images,rafale/images,plus-proche/images,classement/images,tanks/images}
photo() { convert "$1" -alpha off -strip -depth 8 -quality $3 -interlace Plane "$2"; }
# objet SOURCE DESTINATION TAILLE MARGE : au plus près de l'objet, centré dans un carré transparent
objet() { convert "$1" -depth 8 -trim +repage -resize $(($3 - $4))x$(($3 - $4)) -background none -gravity center -extent $3x$3 -strip -colors 255 -define png:compression-level=9 "$2"; }
fixe() { convert "$1" -depth 8 -resize $3x$3 -strip -colors 255 -define png:compression-level=9 "$2"; }   # sans recadrer
nom() { case $1 in bombe) echo la-bombe ;; *) echo $1 ;; esac; }
export -f photo objet fixe
for f in $S/photos/*.png; do n=$(nom $(basename $f .png)); photo $f $D/commun/photos/$n.jpg 86; done &
for f in $S/objets/*.png $S/petits/jeux/*.png; do n=$(nom $(basename $f .png)); objet $f $D/commun/objets/$n.png 400 20; done &
for f in $S/petits/reactions/*.png; do objet $f $D/commun/objets/$(basename $f) 256 8; done &
( for f in $S/undercover/*.png; do objet $f $D/undercover/personnages/$(basename $f) 360 20; done
  for f in $S/loup-garou/*.png; do photo $f $D/loup-garou/cartes/$(basename $f .png).jpg 84; done
  for f in $S/petits/potions/*.png; do objet $f $D/loup-garou/cartes/$(basename $f) 224 4; done
  for m in nuit jour; do photo $S/village/$m-telephone.png $D/loup-garou/cartes/village-$m.jpg 84; photo $S/village/$m-tv.png $D/loup-garou/cartes/village-$m-tv.jpg 84; done ) &
( for f in $S/petits/fugitif/*.png; do objet $f $D/fugitif/images/$(basename $f) 224 8; done; rm -f $D/fugitif/images/drapeau-c.png
  for f in $S/petits/course/*.png; do objet $f $D/course/images/$(basename $f) 176 4; done
  for f in $S/petits/autos/*.png; do fixe $f $D/course/images/$(basename $f) 160; done
  for f in $S/petits/tanks/*.png; do fixe $f $D/tanks/images/$(basename $f) 160; done ) &
( for f in $S/petits/rafale/*.png; do n=$(basename $f .png); case $n in *-[mcg] | carre-o | rond-o | triangle-o) continue ;; esac; objet $f $D/rafale/images/$n.png 240 4; done
  [ -f $S/petits/rafale/carre-t.png ] || objet $S/petits/rafale/carre-c.png $D/rafale/images/carre-t.png 240 4
  objet $S/petits/fugitif/coeur.png $D/rafale/images/coeur.png 160 4
  for f in $S/petits/themes/*.png; do objet $f $D/plus-proche/images/$(basename $f) 300 4; done ) &
# Les récompenses du passe
P=$S/petits/passe; C=$D/classement/images
for n in fantome renard fusee ovni; do objet $P/$n.png $C/$n.png 256 12; done
for f in $S/petits/contours/*.png; do n=$(basename $f .png); c=448x448; [ $n = couronne ] && c=480x480; convert $f -depth 8 -gravity center -crop $c+0+0 +repage -resize 340x340 -strip -colors 255 -define png:compression-level=9 $C/$n.png; done
carte() {   # NOM IMAGE CLAIR SOMBRE LARGEUR : dos de carte, filet d'or
  convert -size 360x504 radial-gradient:"$3"-"$4" \( "$2" -depth 8 -trim +repage -resize $5x400 \) -gravity center -composite -fill none -stroke '#d9a55a' -strokewidth 4 -draw 'roundrectangle 16,16 344,488 22,22' -strip -quality 86 $C/$1.jpg; }
carte dossier $P/dossier.png '#7d1c3a' '#2a0813' 230; carte empreinte $P/empreinte.png '#7d1c3a' '#2a0813' 220; carte espion $P/espion.png '#7d1c3a' '#2a0813' 270; carte oeil $P/oeil.png '#5a2a7d' '#1a0a28' 270
carte griffes $P/griffes.png '#7a1a24' '#25070b' 230; carte yeux $P/loup.png '#1d4a3f' '#071512' 250; carte lune $P/lune.png '#24407a' '#080f22' 200
convert $S/village/nuit-tv.png -depth 8 -gravity south -crop 640x896+260+0 +repage -resize 360x504\! -fill none -stroke '#d9a55a' -strokewidth 4 -draw 'roundrectangle 16,16 344,488 22,22' -strip -quality 86 $C/village.jpg
fond() { convert -size 1200x400 gradient:"$2"-"$3" $S/petits/fonds/$1.png -composite -resize 960x320 -strip -quality 84 $C/$1.jpg; }
fond etoiles '#1a2352' '#0b1130'; fond foret '#1d4a4a' '#081c1c'; fond vagues '#3a2408' '#1c1003'; fond confettis '#4a2f6e' '#1c1030'
wait
