// Genera capas de texto nativo (cajas blancas estilo TikTok) desde ganchos.json.
// Uso: FUENTES_CSS=$(bash scripts/piezas/fuentes-locales.sh) node scripts/videos/capas.cjs <carpeta-salida>
// Regla (Ezra, 2026-12-01): sin bloque de color, sin logo, sin cierre de marca; todo a PedidosYa.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const CSS = fs.readFileSync(process.env.FUENTES_CSS, 'utf8');
const { ganchos, abajo } = JSON.parse(fs.readFileSync(path.join(__dirname, 'ganchos.json'), 'utf8'));
const cajas = (l, pos, tam) => `<div style="position:absolute;${pos};left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:6px">${
  l.map(t => `<span style="background:#fff;color:#111;font-family:Archivo;font-weight:800;font-size:${tam}px;line-height:1.15;padding:6px 22px;border-radius:14px">${t}</span>`).join('')}</div>`;
const html = (cuerpo) => `<html><head><style>${CSS} body{margin:0;width:1080px;height:1920px;background:transparent}</style></head><body>${cuerpo}</body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const tmp = path.join(OUT, '.tmp.html');
  for (const [i, g] of ganchos.entries()) {
    const esDatazo = g.join(' ').includes('20%');
    fs.writeFileSync(tmp, html(cajas(g, 'top:330px', 58) + (esDatazo ? '' : cajas(abajo, 'bottom:330px', 44))));
    await pg.goto('file://' + tmp, { waitUntil: 'networkidle' }); await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(OUT, `g${String(i + 1).padStart(2, '0')}.png`), omitBackground: true });
  }
  fs.rmSync(tmp); await b.close(); console.log(ganchos.length, 'capas');
})();
