// Reel 9:16 «arma tu Turkey» en stop motion con las mismas capas del carrusel (no necesita Flow).
//   python3 docs/marketing/carrusel-turkey/armar.py
//   FUENTES_CSS=$(bash scripts/piezas/fuentes-locales.sh) node docs/marketing/carrusel-turkey/reel.cjs
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const D = __dirname;
const FUENTES = fs.readFileSync(process.env.FUENTES_CSS, 'utf8');
const P = { papel: '#EFE6D4', tinta: '#1E2B22', oro: '#CBA258', celeste: '#8CC8EC' };
const b2 = `<span style="display:inline-flex;gap:.16em;margin:0 .1em"><i style="display:block;width:.10em;height:.88em;transform:skewX(-16deg);border-radius:1px;background:${P.oro}"></i><i style="display:block;width:.10em;height:.88em;transform:skewX(-16deg);border-radius:1px;background:${P.celeste}"></i></span>`;
const F = [ // imagen, texto de arriba, segundos
  ['l0', 'Arma tu<br>Turkey', 1.4], ['l1', 'Pavo en pliegues', 1.1], ['l2', 'Lechuga', 1.0], ['l3', 'Tomate', 1.0],
  ['l4', 'Cebolla morada<br>y oil &amp; vinegar', 1.3], ['capas/9-cerrado', 'final', 2.8],
];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const tmp = path.join(D, '.tmp.html'); const out = path.join(D, '.frames'); fs.mkdirSync(out, { recursive: true });
  const lista = [];
  for (let i = 0; i < F.length; i++) {
    const [img, txt, s] = F[i];
    const top = txt === 'final' ? `<div class="h">Listo para pedir</div>` : `<div class="h">${txt}</div>`;
    const bot = txt === 'final' ? `<div class="p">PÍDELO EN PEDIDOSYA</div><div class="k">Búscanos como SND//WCH</div>` : '';
    fs.writeFileSync(tmp, `<!doctype html><html><head><meta charset="utf-8"><style>${FUENTES}*{margin:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#2f3132}
img{position:absolute;left:0;top:285px;width:1080px;height:1350px;-webkit-mask-image:linear-gradient(transparent,#000 7%,#000 93%,transparent)}
.t{position:absolute;left:60px;right:60px;top:150px;text-align:center;color:${P.papel}}.h{font:400 96px/.95 Anton;text-transform:uppercase}
.b{position:absolute;left:0;right:0;bottom:150px;text-align:center;color:${P.papel}}
.p{display:inline-block;background:${P.oro};color:${P.tinta};font:600 40px 'IBM Plex Mono';letter-spacing:.08em;padding:20px 30px;border-radius:10px}
.k{font:italic 400 50px 'Instrument Serif';margin-top:18px}.m{position:absolute;left:0;right:0;bottom:70px;display:flex;justify-content:center;font:800 34px Archivo;color:${P.papel}}</style></head>
<body><img src="file://${path.join(D, img + '.png')}"><div class="t">${top}</div><div class="b">${bot}</div>${txt === 'final' ? '' : `<div class="m">SND${b2}WCH</div>`}</body></html>`);
    await pg.goto('file://' + tmp, { waitUntil: 'load' });
    await pg.evaluate(async () => { await Promise.all(['400 40px "Anton"', '800 40px "Archivo"', '600 40px "IBM Plex Mono"', 'italic 400 40px "Instrument Serif"'].map((f) => document.fonts.load(f))); });
    const png = path.join(out, `f${i}.png`); await pg.screenshot({ path: png });
    lista.push(`file '${png}'\nduration ${s}`);
  }
  lista.push(`file '${path.join(out, `f${F.length - 1}.png`)}'`);
  fs.writeFileSync(path.join(out, 'l.txt'), lista.join('\n'));
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(out, 'l.txt'), '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-movflags', '+faststart', path.join(D, 'reel-arma-tu-turkey.mp4')]);
  fs.rmSync(tmp, { force: true }); fs.rmSync(out, { recursive: true, force: true }); await b.close(); console.log('listo');
})();
