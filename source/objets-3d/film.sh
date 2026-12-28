#!/bin/bash
# Assemble les images de tour.py : bash film.sh DOSSIER_DE_SORTIE [jeux]. La première image est remise à la fin : le film finit comme il commence.
cd "$(dirname "$0")/out" || exit 1; sortie=$1; shift; mkdir -p "$sortie"
for j in ${@:-*/}; do j=${j%/}; n=$(ls "$j"/*.png | wc -l); cp "$j/000.png" "$j/$(printf %03d "$n").png"
  ffmpeg -v error -y -framerate 30 -i "$j/%03d.png" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:v libvpx-vp9 -crf 30 -b:v 0 -deadline good -cpu-used 1 -row-mt 1 "$sortie/$j.webm"
  rm "$j/$(printf %03d "$n").png"; done
