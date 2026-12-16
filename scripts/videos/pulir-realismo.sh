#!/usr/bin/env bash
# SND//WCH — videos/pulir-realismo: le quita a una toma de Flow (Veo) lo que la delata como IA, sin inventar nada.
# Ezra, 2026-12-16: «Los videos realistas necesitan pulirse mucho más… se ven irreal, mejóralos».
#
# Qué hace (docs/marketing/reels/REALISMO.md, el porqué de cada paso):
#   1. Corta al tramo creíble. La física rota (queso que se estira 20 cm, humo de efecto, comida que crece)
#      no se pule: se corta. Si no queda un tramo creíble de al menos 3 s, la toma se rehace, no se usa.
#   2. Nunca al revés, en espejo ni en cámara lenta: esas tres cosas son las que más delatan la IA
#      (la comida «se derrite hacia atrás»; la cámara lenta estira las deformaciones).
#   3. Mano de celular: un vaivén chico y lento (no un temblor), como quien filma con el teléfono en la mano.
#   4. Menos brillo de IA: baja la saturación, apaga los brillos de «plástico» y levanta apenas las sombras.
#   5. Suavizado entre cuadros (solo en el tiempo) para quitar el «hervor» de las texturas generadas, y después grano
#      de sensor en la luz (no en el color): rompe la piel lisa que tienen las tomas generadas.
#   6. Escala a 1080×1920 con un enfoque suave. Deja el sonido de la toma.
#
# Uso: bash scripts/videos/pulir-realismo.sh <toma.mp4> <desde_s> <hasta_s> <salida.mp4>
set -euo pipefail
[ $# -eq 4 ] || { echo "Uso: pulir-realismo.sh <toma.mp4> <desde_s> <hasta_s> <salida.mp4>" >&2; exit 1; }
IN=$1; DESDE=$2; HASTA=$3; OUT=$4
DUR=$(python3 -c "print(round($HASTA-$DESDE,3))")
python3 -c "import sys; sys.exit(0 if $DUR >= 3 else 1)" || { echo "pulir-realismo: quedan ${DUR}s (<3 s): esta toma se rehace, no se pule" >&2; exit 2; }
FADE=$(python3 -c "print(round($DUR-0.25,3))")

# El vaivén: dos senos lentos por eje, de pocos píxeles, sobre un encuadre 5% más grande.
MANO="crop=1080:1920:x='27+8*sin(2*PI*t*0.47)+3*sin(2*PI*t*1.63+0.7)':y='48+10*sin(2*PI*t*0.39+1.3)+3*sin(2*PI*t*1.29)'"
# Menos brillo de IA: curva que comprime las altas luces y levanta un poco el negro, y menos saturación.
COLOR="curves=all='0/0.03 0.25/0.245 0.75/0.72 0.9/0.85 1/0.91',eq=saturation=0.86:contrast=0.98,colorbalance=rh=-0.02:bh=0.012"
GRANO="hqdn3d=0:0:5:5,noise=c0s=8:c0f=t+u"

TIENE_AUDIO=$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$IN" | head -1)
if [ -n "$TIENE_AUDIO" ]; then
  AUDIO=(-af "atrim=start=$DESDE:end=$HASTA,asetpts=PTS-STARTPTS,afade=t=out:st=$FADE:d=0.25" -c:a aac -b:a 160k)
else
  AUDIO=(-an)
fi
ffmpeg -nostdin -v error -y -i "$IN" \
  -vf "trim=start=$DESDE:end=$HASTA,setpts=PTS-STARTPTS,scale=1134:2016:flags=lanczos,$MANO,$COLOR,unsharp=3:3:0.25:3:3:0,$GRANO,format=yuv420p" \
  "${AUDIO[@]}" -c:v libx264 -crf 23 -preset slow -movflags +faststart "$OUT"
echo "$OUT"
