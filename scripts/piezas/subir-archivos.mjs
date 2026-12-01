// SND//WCH — piezas/subir-archivos: sube archivos del repo al bucket público (marketing-images/<destino>/)
// para que Instagram los descargue (un reel necesita video_url con su tipo de video, cosa que
// raw.githubusercontent no da). No toca el calendario: las filas se cargan aparte, con el sí del dueño.
// Uso (GitHub, .github/workflows/subir-archivos.yml): node scripts/piezas/subir-archivos.mjs <destino> <archivo>...
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { SB, BUCKET, conectar } from '../video-auto/produccion.mjs';

const [destino, ...archivos] = process.argv.slice(2);
if (!destino || !archivos.length) throw new Error('Uso: subir-archivos.mjs <destino> <archivo>...');
const TIPOS = { mp4: 'video/mp4', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' };
const { pedir } = await conectar();
for (const f of archivos) {
  const tipo = TIPOS[f.split('.').pop().toLowerCase()];
  if (!tipo) throw new Error(`Tipo no soportado: ${f}`);
  await pedir(`${SB}/storage/v1/object/${BUCKET}/${destino}/${basename(f)}`, { method: 'POST', headers: { 'Content-Type': tipo, 'x-upsert': 'true' }, body: readFileSync(f) });
  console.log(`✓ ${SB}/storage/v1/object/public/${BUCKET}/${destino}/${basename(f)}`);
}
