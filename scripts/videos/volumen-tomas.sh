#!/usr/bin/env bash
# 5 variantes por toma nueva de Flow (encuadre, velocidad, espejo, bucle ida y vuelta) × ganchos que calzan con el sándwich.
# Uso: bash scripts/videos/volumen-tomas.sh <carpeta-tomas> <carpeta-salida> "sandwich:toma:g g g g g" ...
# Las capas van en <salida>/capas (de capas.cjs). Ezra, 2026-12-01: volumen, sin verde ni logo, todo a PedidosYa.
set -euo pipefail
T=$1; OUT=$2; shift 2; C=$OUT/capas
LOOK="eq=saturation=0.94:contrast=0.97:gamma=1.03,noise=alls=7:allf=t"
V=(-c:v libx264 -pix_fmt yuv420p -crf 21 -movflags +faststart -an)
for spec in "$@"; do
  IFS=: read -r s toma gs <<< "$spec"; k=0
  for g in $gs; do k=$((k+1)); i=$T/$toma.mp4; o=$OUT/$s-flow-$k.mp4; cap=$C/g$g.png
    case $k in
      1) f="[0:v]setpts=1.2*PTS,scale=1166:2074,crop=1080:1920:'43+20*sin(t*1.7)':'77+26*sin(t*1.3+1)',$LOOK,fps=30[v]" ;;
      2) f="[0:v]hflip,setpts=1.1*PTS,scale=1242:2208,crop=1080:1920:81:'144-12*t',$LOOK,fps=30[v]" ;;
      3) f="[0:v]split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1,scale=1080:1920,$LOOK,fps=30[v]" ;;
      4) f="[0:v]setpts=1.35*PTS,scale=1296:2304,crop=1080:1920:108:'192+10*sin(t)',$LOOK,fps=30[v]" ;;
      5) f="[0:v]hflip,scale=1166:2074,crop=1080:1920:'43-20*sin(t*1.5)':77,$LOOK,fps=30[v]" ;;
    esac
    ffmpeg -nostdin -v error -y -i $i -i $cap -filter_complex "$f;[v][1:v]overlay[o]" -map "[o]" "${V[@]}" $o; echo $o
  done
done
