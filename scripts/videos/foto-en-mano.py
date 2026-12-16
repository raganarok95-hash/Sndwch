"""SND//WCH — videos/foto-en-mano: una foto aprobada se vuelve un video de celular, sin que la IA invente nada.

Ezra, 2026-12-16: «Mejora un poco más y verifica más qué videos funcionan más». En la cuenta, la foto del Philly con
acercamiento lento (2-dic) llegó a tantas cuentas como las tomas de Flow (128 contra 130), y una foto no tiene queso que
se estira de más ni pan que crece. Lo que la hacía ver «foto con zoom» era el acercamiento lineal y perfecto: acá se
acerca como una mano (empieza y frena suave), con un vaivén chico y lento y una inclinación mínima, a 30 cuadros, con el
mismo pulido de color y grano que las tomas (docs/marketing/reels/REALISMO.md).

Uso: python3 scripts/videos/foto-en-mano.py <foto> <salida.mp4> [--x 0.5] [--seg 8] [--zoom 1.12] [--capa capa.png]
  --x     dónde centrar el recorte vertical en la foto (0 izquierda, 1 derecha)
  --seg   duración
  --zoom  cuánto se acerca al final (1.12 = 12%)
  --capa  PNG transparente de 1080×1920 con el texto, encima de todo
"""
import argparse, math, subprocess, sys
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('foto'); ap.add_argument('salida')
ap.add_argument('--x', type=float, default=0.5); ap.add_argument('--seg', type=float, default=8.0)
ap.add_argument('--zoom', type=float, default=1.12); ap.add_argument('--capa')
a = ap.parse_args()

W, H, FPS = 1080, 1920, 30
im = Image.open(a.foto).convert('RGB')
# El recorte 9:16 de la foto, centrado donde se pidió, a su resolución original (se remuestrea una sola vez).
cw = round(im.height * 9 / 16)
if cw > im.width:  # foto más angosta que 9:16: se recorta el alto
    ch = round(im.width * 16 / 9); y0 = (im.height - ch) // 2; im = im.crop((0, y0, im.width, y0 + ch)); cw = im.width
x0 = int(min(max(a.x * im.width - cw / 2, 0), im.width - cw))
base = im.crop((x0, 0, x0 + cw, im.height))
BW, BH = base.size
R = BW / W          # píxeles de la foto por píxel de salida
MARGEN = 1.08       # al empezar se ve el 92% del recorte: deja margen para el vaivén sin bordes negros

def suave(t):  # empieza y frena como una mano, no como una máquina
    return 0.5 - 0.5 * math.cos(math.pi * min(max(t, 0), 1))

n = round(a.seg * FPS)
cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-']
filtro = "curves=all='0/0.03 0.25/0.245 0.75/0.72 0.9/0.85 1/0.91',eq=saturation=0.9:contrast=0.98,noise=c0s=8:c0f=t+u"
if a.capa:
    cmd += ['-i', a.capa, '-filter_complex', f'[0:v]{filtro}[f];[f][1:v]overlay=0:0,format=yuv420p[v]', '-map', '[v]']
else:
    cmd += ['-vf', f'{filtro},format=yuv420p']
cmd += ['-c:v', 'libx264', '-crf', '21', '-preset', 'slow', '-movflags', '+faststart', a.salida]
p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for i in range(n):
    t = i / FPS
    z = 1 + (a.zoom - 1) * suave(t / (a.seg * 0.85))      # el acercamiento termina antes del final y se queda
    # vaivén de mano: dos senos lentos por eje y una inclinación mínima
    dx = 7 * math.sin(2 * math.pi * 0.43 * t) + 3 * math.sin(2 * math.pi * 1.31 * t + 0.6)
    dy = 9 * math.sin(2 * math.pi * 0.37 * t + 1.1) + 3 * math.sin(2 * math.pi * 1.17 * t)
    ang = math.radians(0.35 * math.sin(2 * math.pi * 0.29 * t + 0.4))
    # transformación afín inversa: de cada píxel de salida al punto de la base (subpíxel, sin saltos)
    k = R / (MARGEN * z)
    c, sn = math.cos(ang) * k, math.sin(ang) * k
    cx, cy = BW / 2 + dx * R, BH / 2 + dy * R
    m = (c, -sn, cx - c * W / 2 + sn * H / 2,
         sn, c, cy - sn * W / 2 - c * H / 2)
    cuadro = base.transform((W, H), Image.AFFINE, m, resample=Image.BICUBIC)
    p.stdin.write(cuadro.tobytes())
p.stdin.close()
sys.exit(p.wait())
