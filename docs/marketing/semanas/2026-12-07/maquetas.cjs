// Semana del 7 de diciembre de 2026: todo a PedidosYa (Ezra, 2026-11-26: «potencia todo para pedidos ya»). Sin precio en la imagen: PedidosYa tiene otros precios. Maquetas con un
// recuadro donde va la imagen nueva: las imágenes se generan en Figma solo con el sí del dueño.
// Formato: el del anuncio directo aprobado (dueño, 2026-11-09), con el bloque de papel arriba y la imagen abajo.
//   FUENTES_CSS=$(bash scripts/piezas/fuentes-locales.sh) node docs/marketing/semanas/2026-12-07/maquetas.cjs
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const D = __dirname, REPO = path.resolve(D, '../../../..');
const FUENTES = fs.readFileSync(process.env.FUENTES_CSS, 'utf8');
const P = { papel: '#EFE6D4', tinta: '#1E2B22', verde: '#183024', oro: '#CBA258', celeste: '#8CC8EC', tan: '#C9A87C' };
// El precio sale de la carta generada desde la base, nunca escrito a mano.
const PRECIO = (fs.readFileSync(`${REPO}/docs/hechos/CARTA.md`, 'utf8').match(/15CM S\/([0-9.]+)/) || [])[1];
if (!PRECIO) throw new Error('no encontré el precio del 15CM en docs/hechos/CARTA.md');
const CARTA = fs.readFileSync(`${REPO}/docs/hechos/CARTA.md`, 'utf8');
// El 30CM más barato de los Signatures; y las cifras de grupo y referidos, de REGLAS.md (nunca a mano).
const P30 = Math.min(...[...CARTA.matchAll(/30CM S\/([0-9]+\.[0-9]+)/g)].map((m) => +m[1])).toFixed(2);
const REGLAS = fs.readFileSync(`${REPO}/docs/hechos/REGLAS.md`, 'utf8');
const GRUPO = (REGLAS.match(/desde \*\*(\d+) s/) || [])[1];
const COMBO = (REGLAS.match(/Combo: −S\/(\d+)/) || [])[1];
if (!GRUPO || !COMBO || !isFinite(P30)) throw new Error('faltan cifras de CARTA.md o REGLAS.md');
const BASE = `*{box-sizing:border-box;margin:0;padding:0}body{font-family:Archivo,sans-serif;-webkit-font-smoothing:antialiased}
.disp{font-family:Anton,sans-serif;text-transform:uppercase;line-height:.92}.voz{font-family:'Instrument Serif',serif;font-style:italic}
.mono{font-family:'IBM Plex Mono',monospace;font-weight:600;letter-spacing:.06em}.abs{position:absolute}
.marca{font:800 40px Archivo;display:flex;align-items:center}.marca .b{display:inline-flex;gap:.16em;margin:0 .1em}
.marca i{display:block;width:.10em;height:.88em;transform:skewX(-16deg);border-radius:1px}.g{background:${P.oro}}.c{background:${P.celeste}}
.hueco{position:absolute;left:0;right:0;bottom:0;background:repeating-linear-gradient(45deg,#c9c3b6 0 18px,#d6d0c3 18px 36px);display:flex;align-items:center;justify-content:center;padding:60px}
.hueco div{background:rgba(239,230,212,.94);border:3px dashed ${P.tinta};padding:28px 32px;font:600 24px/1.4 'IBM Plex Mono',monospace;color:${P.tinta};max-width:820px}`;
const marca = (c) => `<div class="marca" style="color:${c}">SND<span class="b"><i class="g"></i><i class="c"></i></span>WCH</div>`;
// Con FINAL=1 el recuadro se reemplaza por la imagen nueva aprobada (cuando Ezra dé el sí), en el orden de PIEZAS.
const FINAL = !!process.env.FINAL, FOTOS = ['s07-sarten.png', 's07-para-dos.png', 's07-con-bebida.png'];
let iFoto = 0;
const hueco = (alto, texto) => FINAL ? `<div class="abs" style="left:0;right:0;bottom:0;height:${alto}px;background:url('file://${D}/fotos/${FOTOS[iFoto++]}') center/cover"></div>` : huecoMaqueta(alto, texto);
const huecoMaqueta = (alto, texto) => `<div class="hueco" style="height:${alto}px"><div>IMAGEN NUEVA (Figma, espera tu sí)<br><br>${texto}</div></div>`;
const sello = (fondo, c, arriba = 'DESDE', cifra = `S/${PRECIO}`, top = 250) => `<div class="abs" style="right:70px;top:${top}px;width:200px;height:200px;border-radius:999px;background:${fondo};color:${c};display:flex;flex-direction:column;align-items:center;justify-content:center"><span class="mono" style="font-size:22px">${arriba}</span><span class="disp" style="font-size:56px;margin-top:6px">${cifra}</span></div>`;
const caja = (fondo, dentro) => `<div style="position:relative;width:1080px;height:1350px;overflow:hidden;background:${fondo}">${dentro}</div>`;

const PY = (c, top) => `<div class="abs mono" style="left:70px;top:${top}px;font-size:24px;color:${c}">PÍDELO EN PEDIDOSYA · BUSCA SND//WCH</div>`;
const PIEZAS = {
  // Mar 8 dic, 12:00 · El PHILLY en la sartén: el proceso, no el producto terminado (los posts diarios ya lo muestran
  // terminado). La carta dice «res laminada que se saltea en el momento»; no hay plancha, es sartén.
  '1-se-saltea': caja(P.verde, `
    <div class="abs" style="left:70px;top:60px;right:70px;display:flex;justify-content:space-between;align-items:flex-start">
      <div class="mono" style="font-size:26px;color:${P.tan}">PHILLY CHEESESTEAK</div>${marca(P.papel)}</div>
    <div class="abs disp" style="left:70px;top:120px;font-size:150px;color:${P.papel}">Se saltea<br><span style="color:${P.oro}">cuando pides.</span></div>
    <div class="abs voz" style="left:70px;top:450px;width:900px;font-size:38px;line-height:1.12;color:${P.papel}">La res laminada entra a la sartén con tu pedido, con la cebolla y el pimiento.</div>
    ${PY(P.tan, 545)}
    ${hueco(740, 'Sartén negra grande vista de cerca y un poco desde arriba: res en láminas finas salteándose con cebolla y tiras de pimiento verde, vapor, una espátula de madera moviéndola. Luz cálida de cocina de día. Sin plancha, sin manos con cara, sin texto.')}`),
  // Jue 10 dic, 12:30 · Para dos: una bolsa kraft abierta, vista desde arriba, con dos sándwiches distintos envueltos.
  // Da una razón para pedir dos en el mismo envío.
  '2-para-dos': caja(P.papel, `
    <div class="abs" style="left:70px;top:60px;right:70px;display:flex;justify-content:space-between">
      <div class="mono" style="font-size:26px;color:${P.tinta}">UN SOLO ENVÍO</div>${marca(P.tinta)}</div>
    <div class="abs disp" style="left:70px;top:120px;font-size:140px;color:${P.tinta}">Uno para ti.<br><span style="color:#6C7860">Otro para<br>el de al lado.</span></div>
    <div class="abs voz" style="left:70px;top:560px;width:900px;font-size:38px;line-height:1.12;color:${P.tinta}">Pide dos distintos y llegan juntos, en la misma bolsa.</div>
    ${PY(P.tinta, 640)}
    ${hueco(650, 'Bolsa kraft lisa abierta vista desde arriba sobre una mesa clara: adentro, dos sándwiches de 15 cm distintos y fieles a la carta, medio envueltos en kraft (un TURKEY: pavo en pliegues, lechuga, tomate y cebolla morada, sin pimiento ni queso; y un TUNA MELT: atún bajo cheddar fundido). Dos manos, una de cada lado, toman uno cada una. Sin caras, sin texto. El sticker oficial se monta después.')}`),
  // Sáb 12 dic, 11:00 · Con su bebida: el combo de PedidosYa (sándwich de 15CM + bebida de 500 ml). Las bebidas que están
  // en PedidosYa son THE BLOOM, COLD BREW y THE COOL (LEMON TEA y THE CHAI solo por la web).
  '3-con-bebida': caja('#6C7860', `
    <div class="abs" style="left:70px;top:60px;right:70px;display:flex;justify-content:space-between">
      <div class="mono" style="font-size:26px;color:${P.tan}">COMBO EN PEDIDOSYA</div>${marca(P.papel)}</div>
    <div class="abs disp" style="left:70px;top:120px;font-size:150px;color:${P.papel}">Llega con<br>su bebida.</div>
    <div class="abs voz" style="left:70px;top:450px;width:900px;font-size:38px;line-height:1.12;color:${P.papel}">Cualquier sándwich de 15CM con una bebida helada de 500 ml: hibisco, té en frío o menta.</div>
    ${PY(P.tan, 545)}
    ${hueco(740, 'Un ITALIAN HOAGIE de 15 cm medio envuelto en kraft (jamón ahumado, salame, pepperoni, queso americano, lechuga, tomate, cebolla morada y pimiento) junto a una botella lisa de 500 ml de THE BLOOM, rojo rubí y con gotas de frío, sobre una mesa de madera clara con luz de día. Sin marcas ni texto.')}`),
};

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const pg = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  const tmp = path.join(D, '.tmp.html');
  for (const [n, html] of Object.entries(PIEZAS)) {
    fs.writeFileSync(tmp, `<!doctype html><html><head><meta charset="utf-8"><style>${FUENTES}html,body{width:1080px;height:1350px;overflow:hidden}${BASE}</style></head><body>${html}</body></html>`);
    await pg.goto('file://' + tmp, { waitUntil: 'load' });
    await pg.evaluate(async () => { await Promise.all(['400 40px "Anton"', '800 40px "Archivo"', '600 40px "IBM Plex Mono"', 'italic 400 40px "Instrument Serif"'].map((f) => document.fonts.load(f))); });
    const png = path.join(D, FINAL ? `final-${n}.png` : `maqueta-${n}.png`);
    await pg.screenshot({ path: png });
    execFileSync('python3', ['-c', "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=92)", png, png.replace(/\.png$/, '.jpg')]);
    fs.rmSync(png);
  }
  fs.rmSync(tmp, { force: true }); await b.close(); console.log('listo');
})();
