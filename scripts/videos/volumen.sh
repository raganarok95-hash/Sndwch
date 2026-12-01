#!/usr/bin/env bash
# Videos en volumen desde tomas existentes del PHILLY: cada gancho de ganchos.json × un montaje distinto.
# Uso: bash scripts/videos/volumen.sh <carpeta-salida>   (necesita las capas: node scripts/videos/capas.cjs <salida>/capas)
# Ezra, 2026-12-01: «Necesitamos producir videos en enorme volumen… con puro volumen». Solo PHILLY; todo a PedidosYa.
set -euo pipefail
OUT=$1; C=$OUT/capas; H=docs/marketing/estudio/hecho
CORTE=$H/philly-reel-1-corte/v1.mp4; QUESO=$H/philly-reel-4-cheddar/v1.mp4; PAN=$H/philly-reel-5-al-pan/v1.mp4
LOOK="eq=saturation=0.93:contrast=0.97:gamma=1.03,noise=alls=7:allf=t"
V=(-c:v libx264 -pix_fmt yuv420p -crf 21 -movflags +faststart -an)
n=$(ls $C/g*.png | wc -l)
for i in $(seq 1 $n); do
  g=$C/g$(printf %02d $i).png; o=$OUT/philly-$(printf %02d $i).mp4; m=$(( (i-1) % 4 ))
  flip=$([ $((i % 2)) -eq 0 ] && echo "hflip," || echo "")
  case $m in
    0) ffmpeg -v error -y -i $CORTE -i $g -filter_complex "[0:v]${flip}setpts=1.2*PTS,scale=1166:2074,crop=1080:1920:'43+20*sin(t*1.7)':'77+26*sin(t*1.3+1)',$LOOK,fps=30[v];[v][1:v]overlay[o]" -map "[o]" "${V[@]}" $o ;;
    1) ffmpeg -v error -y -ss 2.5 -t 5 -i $QUESO -t 4.5 -i $CORTE -i $g -filter_complex "[0:v]${flip}scale=1296:2304,crop=1080:1920:108:300,setsar=1,fps=30[a];[1:v]${flip}setpts=1.15*PTS,scale=1080:1920,setsar=1,fps=30[b];[a][b]concat=n=2:v=1[c];[c]$LOOK[v];[v][2:v]overlay[o]" -map "[o]" "${V[@]}" $o ;;
    2) ffmpeg -v error -y -ss 5.4 -i $PAN -i $CORTE -i $g -filter_complex "[0:v]${flip}scale=1080:1920,setsar=1,fps=30[a];[1:v]${flip}setpts=1.2*PTS,scale=1080:1920,setsar=1,fps=30[b];[a][b]concat=n=2:v=1[c];[c]$LOOK[v];[v][2:v]overlay[o]" -map "[o]" "${V[@]}" $o ;;
    3) ffmpeg -v error -y -i $CORTE -i $g -filter_complex "[0:v]${flip}setpts=1.25*PTS,scale=1080:1920,zoompan=z='1.04+0.04*sin(on/22)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,$LOOK[v];[v][1:v]overlay[o]" -map "[o]" "${V[@]}" $o ;;
  esac
  echo "$o"
done
