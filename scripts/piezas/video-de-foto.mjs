// SND//WCH — piezas/video-de-foto: de UNA imagen nueva (vertical) a un video de 8 s para Reels/TikTok/historias.
// Acercamiento lento sobre la foto, caja blanca del 20% arriba, la frase abajo y el cierre en PedidosYa.
// Ezra, 1-dic: «Necesitamos producir videos en enorme volumen si no tenemos dinero lo haremos con puro volumen».
//
// Uso: FUENTES_CSS=$(bash scripts/piezas/fuentes-locales.sh) PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium \
//      node scripts/piezas/video-de-foto.mjs <foto> "<frase>" <salida.mp4> [entra|sale|sube]
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [foto, frase, salida, mov = 'entra'] = process.argv.slice(2);
if (!foto || !frase || !salida) throw new Error('Uso: video-de-foto.mjs <foto> "<frase>" <salida.mp4> [entra|sale|sube]');
const css = process.env.FUENTES_CSS ? readFileSync(process.env.FUENTES_CSS, 'utf8') : '';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}
html,body{margin:0;width:1080px;height:1920px;background:transparent}
.c{position:absolute;left:0;right:0;text-align:center}
.l{display:inline-block;background:#fff;color:#111;font:800 64px/1.15 Archivo;padding:10px 26px;border-radius:14px;margin:6px 0}
.f{display:inline-block;background:#fff;color:#111;font:800 52px/1.2 Archivo;padding:16px 30px;border-radius:14px;max-width:900px}
.p{display:inline-block;background:#111;color:#fff;font:800 50px/1 Archivo;padding:18px 30px;border-radius:999px}
</style></head><body>
<div class="c" style="top:210px"><span class="l">20% en todos los Signatures</span><br><span class="l">en PedidosYa</span></div>
<div class="c" style="bottom:470px"><span class="f">${esc(frase)}</span></div>
<div class="c" style="bottom:330px"><span class="p">Pídelo en PedidosYa</span></div>
</body></html>`;

const tmp = mkdtempSync(join(tmpdir(), 'vdf-'));
const capa = join(tmp, 'capa.png');
const b = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
// Desde un archivo: con setContent Chromium no deja cargar las fuentes file:// (sale la serif de respaldo).
writeFileSync(join(tmp, 'capa.html'), html);
await p.goto('file://' + join(tmp, 'capa.html'));
await p.evaluate(() => document.fonts.load('800 64px Archivo').then(() => document.fonts.ready));
await p.screenshot({ path: capa, omitBackground: true });
await b.close();

// Una toma de video (Flow): se escala a 1080×1920, se le pone la capa y se deja su sonido.
if (/\.(mp4|mov|webm)$/i.test(foto)) {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', foto, '-i', capa, '-filter_complex',
    '[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920[f];[f][1:v]overlay=0:0,format=yuv420p[v]',
    '-map', '[v]', '-map', '0:a?', '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-c:a', 'aac', '-movflags', '+faststart', salida]);
  console.log(salida);
  process.exit(0);
}

// 8 s a 30 fps. La foto se escala a 2160 de ancho (margen para el movimiento) y se recorta a 1080×1920.
const N = 240;
const z = { entra: `1+0.12*on/${N}`, sale: `1.12-0.12*on/${N}`, sube: '1.08' }[mov];
const y = mov === 'sube' ? `(ih-ih/zoom)*(1-on/${N})` : 'ih/2-(ih/zoom/2)';
// Foto cuadrada (las de PedidosYa): va entera al centro sobre una copia desenfocada, así no se corta el sándwich.
const [an, al] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', foto]).toString().trim().split(',').map(Number);
const base = an / al > 0.7
  ? `[0:v]split[a][b];[a]scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,boxblur=40:2,eq=brightness=-0.12[fo];[b]scale=2160:-2[fr];[fo][fr]overlay=0:(H-h)/2-120,`
  : `[0:v]scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,`;
const filtro = `${base}zoompan=z='${z}':x='iw/2-(iw/zoom/2)':y='${y}':d=${N}:s=1080x1920:fps=30[f];[f][1:v]overlay=0:0,format=yuv420p[v]`;
execFileSync('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-i', foto, '-i', capa,
  '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-filter_complex', filtro, '-map', '[v]', '-map', '2:a',
  '-t', '8', '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-c:a', 'aac', '-shortest', '-movflags', '+faststart', salida]);
console.log(salida);
