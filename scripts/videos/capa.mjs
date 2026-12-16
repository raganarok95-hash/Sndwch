// SND//WCH — videos/capa: la capa de texto de un video (PNG transparente 1080×1920): una frase arriba y una píldora abajo.
// Uso: FUENTES_CSS=… node scripts/videos/capa.mjs <salida.png> "<frase de arriba>" ["<píldora de abajo>"]
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [salida, arriba, abajo] = process.argv.slice(2);
if (!salida || !arriba) throw new Error('Uso: capa.mjs <salida.png> "<frase de arriba>" ["<píldora de abajo>"]');
const css = process.env.FUENTES_CSS ? readFileSync(process.env.FUENTES_CSS, 'utf8') : '';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}
html,body{margin:0;width:1080px;height:1920px;background:transparent}
.c{position:absolute;left:0;right:0;text-align:center}
.f{display:inline-block;background:#fff;color:#111;font:800 76px/1.12 Archivo;padding:16px 32px;border-radius:16px;max-width:900px}
.p{display:inline-block;background:#111;color:#fff;font:800 50px/1 Archivo;padding:18px 30px;border-radius:999px}
</style></head><body>
<div class="c" style="top:230px"><span class="f">${esc(arriba)}</span></div>
${abajo ? `<div class="c" style="bottom:360px"><span class="p">${esc(abajo)}</span></div>` : ''}
</body></html>`;
const tmp = mkdtempSync(join(tmpdir(), 'capa-'));
writeFileSync(join(tmp, 'c.html'), html);
const b = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.goto('file://' + join(tmp, 'c.html'));
await p.evaluate(() => document.fonts.load('800 64px Archivo').then(() => document.fonts.ready));
await p.screenshot({ path: salida, omitBackground: true });
await b.close();
console.log(salida);
