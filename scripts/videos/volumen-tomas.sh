#!/usr/bin/env bash
# 5 variantes por toma nueva de Flow (encuadre, velocidad, espejo, bucle ida y vuelta) × ganchos que calzan con el sándwich.
# Uso: bash scripts/videos/volumen-tomas.sh <carpeta-tomas> <carpeta-salida> "sandwich:toma:g g g g g" ...
# Las capas van en <salida>/capas (de capas.cjs). Ezra, 2026-12-01: volumen, sin verde ni logo, todo a PedidosYa.
# 2026-12-16 (Ezra: «se ven irreal»): nunca al revés ni en cámara lenta; eso delata la IA (la comida se derrite hacia
# atrás, la lentitud estira las deformaciones). Las variantes cambian solo encuadre y espejo, a velocidad real, con el
# mismo pulido de scripts/videos/pulir-realismo.sh. La toma ya tiene que venir cortada al tramo creíble.
set -euo pipefail
T=$1; OUT=$2; shift 2; C=$OUT/capas
LOOK="curves=all='0/0.03 0.25/0.245 0.75/0.72 0.9/0.85 1/0.91',eq=saturation=0.86:contrast=0.98,colorbalance=rh=-0.02:bh=0.012,noise=c0s=8:c0f=t+u"
V=(-c:v libx264 -pix_fmt yuv420p -crf 21 -movflags +faststart -an)
for spec in "$@"; do
  IFS=: read -r s toma gs <<< "$spec"; k=0
  for g in $gs; do k=$((k+1)); i=$T/$toma.mp4; o=$OUT/$s-flow-$k.mp4; cap=$C/g$g.png
    case $k in
      1) f="[0:v]scale=1134:2016,crop=1080:1920:'27+8*sin(2*PI*t*0.47)':'48+10*sin(2*PI*t*0.39+1.3)',$LOOK[v]" ;;
      2) f="[0:v]hflip,scale=1134:2016,crop=1080:1920:'27-8*sin(2*PI*t*0.43)':'48+9*sin(2*PI*t*0.37)',$LOOK[v]" ;;
      3) f="[0:v]scale=1242:2208,crop=1080:1920:'81+8*sin(2*PI*t*0.5)':'144+10*sin(2*PI*t*0.35)',$LOOK[v]" ;;
      4) f="[0:v]scale=1296:2304,crop=1080:1920:'108+6*sin(2*PI*t*0.41)':'192+8*sin(2*PI*t*0.33+0.5)',$LOOK[v]" ;;
      5) f="[0:v]hflip,scale=1242:2208,crop=1080:1920:'81-8*sin(2*PI*t*0.45)':'144-10*sin(2*PI*t*0.38)',$LOOK[v]" ;;
    esac
    ffmpeg -nostdin -v error -y -i $i -i $cap -filter_complex "$f;[v][1:v]overlay[o]" -map "[o]" "${V[@]}" $o; echo $o
  done
done
