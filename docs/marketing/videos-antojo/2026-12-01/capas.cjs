// Capas de texto (PNG transparentes 1080x1920) para los videos de antojo. Uso: FUENTES_CSS=... node capas.cjs
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const D = __dirname, CSS = process.env.FUENTES_CSS ? fs.readFileSync(process.env.FUENTES_CSS, 'utf8') : '';
const caja = (html) => `<html><head><style>${CSS} body{margin:0;width:1080px;height:1920px;background:transparent;font-family:Anton}
.t{position:absolute;left:70px;right:70px;color:#fff;text-transform:uppercase;line-height:1.02;text-shadow:0 4px 18px rgba(0,0,0,.65),0 0 2px #000}
.m{font-family:'IBM Plex Mono';font-weight:600;letter-spacing:.04em}</style></head><body>${html}</body></html>`;
const CAPAS = {
  'gancho-debe': `<div class="t" style="top:170px;font-size:96px">Mándaselo al que<br>te debe un almuerzo</div>`,
  'gancho-datazo': `<div class="t" style="top:170px;font-size:110px">Datazo:<br><span style="color:#CBA258">__OFERTA__</span></div>`,
  'cierre': `<div style="position:absolute;left:0;right:0;bottom:0;height:520px;background:linear-gradient(transparent,rgba(24,48,36,.92) 40%)"></div>
    <div class="t" style="bottom:250px;font-size:84px">Búscalo en PedidosYa</div>
    <div class="t m" style="bottom:170px;font-size:46px;color:#EFE6D4">SND<span style="color:#CBA258">/</span><span style="color:#8CC8EC">/</span>WCH · TRUJILLO</div>`,
};
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const oferta = process.env.OFERTA || '20% en PedidosYa';
  for (const [n, h] of Object.entries(CAPAS)) {
    const tmp = path.join(D, '.tmp.html'); fs.writeFileSync(tmp, caja(h.replace('__OFERTA__', oferta)));
    await pg.goto('file://' + tmp, { waitUntil: 'networkidle' }); await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(D, `capa-${n}.png`), omitBackground: true });
  }
  fs.rmSync(path.join(D, '.tmp.html'), { force: true }); await b.close(); console.log('listo');
})();
