// Capas de texto (PNG transparentes 1080x1920) para los videos de antojo. Uso: FUENTES_CSS=... node capas.cjs
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const D = __dirname, CSS = process.env.FUENTES_CSS ? fs.readFileSync(process.env.FUENTES_CSS, 'utf8') : '';
const caja = (html) => `<html><head><style>${CSS} body{margin:0;width:1080px;height:1920px;background:transparent;font-family:Anton}
.t{position:absolute;left:70px;right:70px;color:#fff;text-transform:uppercase;line-height:1.02;text-shadow:0 4px 18px rgba(0,0,0,.65),0 0 2px #000}
.m{font-family:'IBM Plex Mono';font-weight:600;letter-spacing:.04em}</style></head><body>${html}</body></html>`;
// Texto nativo de TikTok: cajas blancas con letra negra, sin bloque de color, sin logo, sin cierre de marca
// (Ezra, 2026-12-01: «se ve irreal… insiste en ponerle el verde y logo»).
const caja2 = (lineas, top) => `<div style="position:absolute;top:${top}px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:6px">${
  lineas.map(l => `<span style="background:#fff;color:#111;font-family:Archivo;font-weight:800;font-size:58px;line-height:1.15;padding:6px 22px;border-radius:14px">${l}</span>`).join('')}</div>`;
const CAPAS = {
  'nativo-datazo': caja2(['tiro un datazo 🤫', '20% en todos los Signatures', 'de SND//WCH en PedidosYa'], 330),
  'nativo-debe': caja2(['mándaselo al que', 'te debe un almuerzo 😮‍💨'], 330),
};
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    for (const [n, h] of Object.entries(CAPAS)) {
    const tmp = path.join(D, '.tmp.html'); fs.writeFileSync(tmp, caja(h));
    await pg.goto('file://' + tmp, { waitUntil: 'networkidle' }); await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(D, `capa-${n}.png`), omitBackground: true });
  }
  fs.rmSync(path.join(D, '.tmp.html'), { force: true }); await b.close(); console.log('listo');
})();
