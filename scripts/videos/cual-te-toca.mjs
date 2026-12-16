// SND//WCH — videos/cual-te-toca: el formato «¿Cuál te toca hoy?» (reto de comentario) con tomas ya pulidas.
// Ezra, 2026-12-16: «Haz más videos distintos». Por qué este formato: los retos rinden más que el producto solo
// (Revid, 176.367 TikToks: reto 182 mil de mediana contra producto 70,8 mil) y pedir que comenten una palabra es lo
// que mueve los comentarios (docs/marketing/reels/REALISMO.md).
//
// Cortes de ~2.6 s, uno por sándwich, con su nombre; arriba la pregunta; al final «Comenta el tuyo» sobre el
// último cuadro. Sin audio: en Instagram se le pone un sonido en tendencia.
//
// Uso: FUENTES_CSS=$(bash scripts/piezas/fuentes-locales.sh) node scripts/videos/cual-te-toca.mjs <salida.mp4> \
//        <toma.mp4> "<NOMBRE>" <desde_s> <hasta_s> [<toma> "<NOMBRE>" <desde> <hasta> …]
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [salida, ...resto] = process.argv.slice(2);
if (!salida || resto.length < 4 || resto.length % 4) throw new Error('Uso: cual-te-toca.mjs <salida.mp4> <toma> "<NOMBRE>" <desde> <hasta> …');
const cortes = [];
for (let i = 0; i < resto.length; i += 4) cortes.push({ toma: resto[i], nombre: resto[i + 1], desde: +resto[i + 2], hasta: +resto[i + 3] });
const FINAL = 1.6; // segundos del cierre sobre el último cuadro
const css = process.env.FUENTES_CSS ? readFileSync(process.env.FUENTES_CSS, 'utf8') : '';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const tmp = mkdtempSync(join(tmpdir(), 'cual-'));

// Las capas de texto, transparentes, a 1080×1920. Arriba la pregunta; abajo el nombre; el cierre al centro.
const capa = (cuerpo) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}
html,body{margin:0;width:1080px;height:1920px;background:transparent}
.c{position:absolute;left:0;right:0;text-align:center}
.p{display:inline-block;background:#fff;color:#111;font:800 88px/1.1 Archivo;padding:16px 34px;border-radius:16px}
.n{display:inline-block;background:#111;color:#fff;font:400 96px/1 Anton;letter-spacing:.02em;padding:18px 34px;border-radius:12px}
.f{display:inline-block;background:#fff;color:#111;font:800 84px/1.15 Archivo;padding:22px 36px;border-radius:16px}
.s{display:inline-block;background:#111;color:#fff;font:800 50px/1 Archivo;padding:18px 30px;border-radius:999px;margin-top:26px}
</style></head><body>${cuerpo}</body></html>`;
const pregunta = '<div class="c" style="top:230px"><span class="p">¿Cuál te toca hoy?</span></div>';
const capas = cortes.map((c) => capa(`${pregunta}<div class="c" style="bottom:420px"><span class="n">${esc(c.nombre)}</span></div>`));
capas.push(capa('<div class="c" style="top:760px"><span class="f">Comenta el tuyo</span><br><span class="s">Pídelo en PedidosYa</span></div>'));

const b = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
const pngs = [];
for (const [i, html] of capas.entries()) {
  writeFileSync(join(tmp, `c${i}.html`), html);
  await p.goto('file://' + join(tmp, `c${i}.html`));
  await p.evaluate(() => Promise.all(['800 64px Archivo', '400 64px Anton'].map((f) => document.fonts.load(f))).then(() => document.fonts.ready));
  const png = join(tmp, `c${i}.png`);
  await p.screenshot({ path: png, omitBackground: true });
  pngs.push(png);
}
await b.close();

// Cada corte con su capa; después el cierre.
const entradas = [];
const filtros = [];
cortes.forEach((c, i) => {
  entradas.push('-i', c.toma);
  filtros.push(`[${i}:v]trim=start=${c.desde}:end=${c.hasta},setpts=PTS-STARTPTS,scale=1080:1920,fps=24,format=yuv420p[v${i}]`);
});
const n = cortes.length;
pngs.forEach((png) => entradas.push('-i', png));
// El último corte se parte antes de su capa: el cierre congela su último cuadro limpio, sin la pregunta ni el nombre.
filtros.push(`[v${n - 1}]split[vu][vub]`);
cortes.forEach((_, i) => filtros.push(`[${i === n - 1 ? 'vu' : `v${i}`}][${n + i}:v]overlay=0:0[o${i}]`));
filtros.push(`[vub]reverse,trim=end_frame=1,loop=loop=${Math.round(FINAL * 24)}:size=1,setpts=N/24/TB[congelado]`);
filtros.push(`[congelado][${2 * n}:v]overlay=0:0[cierre]`);
const piezas = cortes.map((_, i) => `[o${i}]`).join('') + '[cierre]';
filtros.push(`${piezas}concat=n=${n + 1}:v=1:a=0,format=yuv420p[v]`);
execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', ...entradas, '-filter_complex', filtros.join(';'),
  '-map', '[v]', '-an', '-c:v', 'libx264', '-crf', '23', '-preset', 'slow', '-movflags', '+faststart', salida]);
console.log(salida);
