#!/usr/bin/env bash
# Videos de 8 s desde fotos fieles a la carta (acercamiento lento + paneo), con ganchos que no nombran otro sándwich.
# Uso: bash scripts/videos/volumen-fotos.sh <carpeta-salida>  (las capas en <salida>/capas, de capas.cjs)
set -euo pipefail
OUT=$1; C=$OUT/capas; F=docs/marketing/semanas/2026-11-27-diario/fotos
LOOK="eq=saturation=0.95:contrast=0.98,noise=alls=6:allf=t"
# sándwich:foto:ganchos (sin «philly»; sin «cheddar»/«queso» en los que no llevan queso)
LISTA="tunamelt:2-tunamelt:01 02 07 13 16
turkey:3-turkey:01 05 12 14 15
hoagie:4-hoagie:01 04 06 09 11
classictuna:5-classictuna:01 02 08 14 15"
while IFS=: read -r s f gs; do
  k=0; for g in $gs; do k=$((k+1))
    dir=$([ $((k % 2)) -eq 0 ] && echo "-" || echo "+")
    ffmpeg -nostdin -v error -y -loop 1 -t 8 -i $F/$f.png -i $C/g$g.png -filter_complex \
      "[0:v]scale=1536:1920,crop=1080:1920,scale=1620:2880,zoompan=z='1.0+0.0018*on':x='(iw-iw/zoom)/2${dir}on*0.6':y='(ih-ih/zoom)/2':d=240:s=1080x1920:fps=30,$LOOK[v];[v][1:v]overlay[o]" \
      -map "[o]" -t 8 -c:v libx264 -pix_fmt yuv420p -crf 21 -movflags +faststart -an $OUT/$s-$k.mp4
    echo $OUT/$s-$k.mp4
  done
done <<< "$LISTA"
