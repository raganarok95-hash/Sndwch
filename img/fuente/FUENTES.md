# De dónde salió cada foto

Los archivos de esta carpeta son los ORIGINALES sin tratar. `scripts/tratar_fotos.py` lee de
acá y escribe en `img/` — nunca al revés, porque aplicar viñeta y grano sobre una foto que ya
los tiene la degrada un poco más en cada corrida sin dar ningún error.

Este archivo existe porque hasta el 2026-09-17 **no había forma de saber de dónde venía
ninguna foto**: si una resultaba mal licenciada, o el dueño quería el original en otro
recorte, no quedaba rastro. Toda foto nueva se anota acá el mismo día que entra.

## Proteínas de ARMA EL TUYO (2026-09-17)

Las seis anteriores eran stock suelto que nunca pasó por `tratar_fotos.py`, y tres mostraban
cosas que no están en ninguna receta (mantel a cuadros azul, tomates cherry, aceitunas).
Estas se licenciaron en la **categoría gratuita de Adobe Stock** (`pricing:"free"`, sin costo
para el dueño) y se recortaron al sujeto antes de guardarse, que es lo que saca la
escenografía ajena del cuadro.

| archivo | receta que representa | Adobe Stock | recorte aplicado al original |
|---|---|---|---|
| `prot_p01.jpg` | **P01 Res // Asado** — punta de pecho a fuego lento | `334898925` (5760×3840) | cuadrado 2600 px desde (1868, 313) — deja fuera el pan de molde y el mantel a cuadros del plano original |
| `prot_p02.jpg` | **P02 Pollo // Teriyaki** — muslo marinado y glaseado | `683939451` (5393×3600) | cuadrado 2100 px desde (2455, 930) — solo el plato |
| `prot_p04.jpg` | **P04 Atún // House** — en lascas gruesas, nunca pasta | `321236277` (3251×4354) | cuadrado 1900 px desde (675, 922) — **por dentro de la lata**, que es lo que elimina el fondo turquesa de estudio |
| `prot_p05.jpg` | **P05 Embutido // Italiano** — jamón y dos salames en pliegues (2026-11-11, Ezra eligió «A»: la anterior parecía prosciutto) | `1569828060` (5472×3648) | cuadrado 2285 px desde (2204, 1362) — deja fuera la tabla con prosciutto y queso |
| `prot_p06.jpg` | **P06 Albóndiga // Marinara** — chicas, en su propia marinara | `412433609` (7872×4432) | cuadrado 3000 px desde (2200, 938) — por dentro del sartén, fuera la servilleta rosa |
| `prot_p08.jpg` | **P08 Pavo // Laminado** (antes Horneado) — lonjas finas, en pliegues (2026-11-12: sigue fiel con el jamón de pavo ya tajado, desc «Lonjas finas puestas en pliegues, nunca planas») | `469607542` (5184×3456) | cutout + fondo nuevo, ver abajo |
| `prot_p09.jpg` | **P09 Res // Laminada** — salteada al momento con cebolla y pimiento (2026-09-25) | `511898883` (3712×5568) | cuadrado 2400 px desde (500, 2450) — solo la carne, fuera el pan, las papas y el cheddar de encima. Es la foto que se había descartado para el Philly por ser un macro: como foto de la proteína sola, eso es justo lo que sirve |

Las cinco primeras se guardan reescaladas a 1600 px: la pantalla pide 1050, así que 1600 deja
holgura real para re-encuadrar sin volver a licenciar, y evita meter 11 MB de binarios al
historial por una foto que se sirve a 150 KB.

### El pavo lleva un paso más

La única foto honesta de lonjas de pavo horneado (no ahumado, no a la parrilla) venía sobre
**fondo blanco de estudio**. Puesta junto a las otras cinco rompía el set entero — que es
exactamente el defecto que `tratar_fotos.py` existe para evitar: el tratamiento uniforma
color y grano, pero ningún filtro convierte un blanco de catálogo en la misma escena que un
sartén de hierro.

Así que el fondo se reemplazó antes de guardarla: máscara del blanco **conectado al borde**
(un flood fill desde las cuatro esquinas, para que los brillos claros DENTRO de la lonja no
se vuelvan transparentes), suelo con el degradado oscuro de la marca y una sombra de contacto
suave para que las lonjas no floten. Se hizo con Pillow y no con `image_remove_background` de
Adobe porque el host que devuelve ese recorte (`photoshop-api.adobe.io`) está bloqueado por
el proxy de este entorno — la llamada funciona, el archivo no se puede traer. Ver
`docs/ENTORNO.md`.

## Signatures

Los ocho `sig0N.jpg` son anteriores a este archivo y **no tienen procedencia anotada**: se
consiguieron antes de que existiera esta libreta y no se inventa acá un dato que nadie
verificó. Si alguna vez hay que volver a licenciar una, hay que buscarla de nuevo.

## SANDO v2 y las manos de los dos (2026-09-18)

**El dueño rediseñó a SANDO.** Su dibujo nuevo es de línea negra limpia y sombreado plano —
ya no el trazo pintado del anterior. Llegaron por Flow, generados por él, no licenciados:
no hay stock detrás de ninguno de estos archivos.

| archivo | qué es | de dónde salió | tratamiento aplicado |
|---|---|---|---|
| `sando2_frente.png` | busto de frente, neutro | Flow · `persona_studio_batch_2.zip`, shot 1 | fondo plano recortado por relleno desde los bordes, recorte al sujeto |
| `sando2_sonrie.png` | tres cuartos a la derecha, media sonrisa | ídem, shot 2 | ídem |
| `sando2_mira.png` | tres cuartos, mirando de lado | ídem, shot 3 | ídem |
| `sando2_perfil.png` | perfil izquierdo | ídem, shot 4 | ídem |
| `sando2_ladea.png` | tres cuartos a la izquierda | ídem, shot 5 | ídem |
| `sando2_asoma.png` | busto vertical, para asomar por el costado | Flow, imagen suelta | ídem |
| `sando2_pulgar.png` | brazo y mano, pulgar arriba | Flow, imagen suelta | ver la nota de abajo |
| `wicho_pulgar.png` | brazo y mano de WICHO, pulgar arriba | Flow, imagen suelta | ver la nota de abajo |
| `wicho_asoma.png` | busto de WICHO mirando a la izquierda | Flow, imagen suelta | fondo blanco recortado |

⚠ **Las manos llegaron en `.jpg`, así que su transparencia ya no existía**: el damero gris de
fondo venía **dibujado dentro de la imagen**, no como canal alfa. El alfa se reconstruyó
detectando el fondo neutro claro por relleno desde los bordes. Funciona, pero los bordes
quedan más duros que en un PNG original. **Están pedidos los PNG con alfa de verdad** —
cuando lleguen, estos dos archivos se reemplazan.

⚠ **EL SANDO ACTUAL SON LOS SIETE DE ESTA TABLA MÁS LOS DOS CUERPOS** (`sando2_cuerpo` y
`sando2_cuerpo_forro`, este con las manos en los bolsillos). El 2026-09-24 se **borraron**
del repo, a pedido del dueño, los doce archivos del SANDO viejo: los siete `sando_*.png`
(cuerpo, grita, mira, piensa, saluda, serio, sonrie) y cinco que llevaban «2» en el nombre
sin ser el actual (`sando2_cuerpo_b`, `_come`, `_come_b`, `_grita`, `_piensa`, con el mechón
verde oscuro del dibujo anterior). Se usaron creyéndolos nuevos y el dueño lo corrigió: «este
es el sando viejo en todas». Donde una pantalla aprobada lo dibujaba comiendo va
`sando2_cuerpo_forro` sin sándwich, y el dueño lo aprobó así («con las manos en los bolsillos
es correcto»). `npm run check:maquetas` falla si cualquiera de los doce vuelve.

`img/sando.png` y `img/sando.webp` NO se tocan: son la mitad del logo, que se queda con el
SANDO anterior por decisión del dueño (CLAUDE.md).

## WICHO sin la sombra de piso (2026-09-23)

`wicho_cuerpo.png` trae **un óvalo gris azulado bajo los pies pintado dentro del archivo**,
no un efecto de la pantalla — así que no se puede apagar por CSS. En la pantalla de entrada,
donde SANDO y WICHO se paran juntos, uno traía su sombra y el otro no, y el desnivel se veía.

`wicho_cuerpo_sinsombra.png` es el mismo dibujo con esa sombra quitada (8 250 píxeles). El
original **no se tocó**.

**Cómo se detectó, para poder repetirlo:** una sombra de piso es un componente conectado de
color **neutro** (los tres canales a menos de 26 de diferencia), **claro** (luminancia ≥ 135),
**ancho** (más del 45% del cuadro) y **bajo** (menos del 12% de alto), en la franja inferior de
la imagen. Esos cuatro criterios juntos la separan de las zapatillas, que son beige —no
neutras— y estrechas. Descartar por "no toca el contorno del dibujo" NO funciona: los pies se
apoyan sobre la sombra y la tocan.

Se corrió el mismo análisis sobre `wicho_rie` y `sando2_cuerpo` y **ninguno tiene sombra
horneada**: esto no abre una limpieza general, era solo este archivo.

⚠ Los prompts de `docs/POSES_QUE_TE_TOCAN.md` ya piden «fondo transparente, sin sombra de
piso» justamente por esto. Si una pose nueva llega con sombra, se le aplica este mismo
procedimiento antes de usarla.

## Signatures del menú de clásicos de USA (2026-09-23)

Licenciadas en la **categoría gratuita de Adobe Stock** (`pricing:"free"`, sin costo para el
dueño), igual que las seis de proteínas.

| archivo | producto | Adobe Stock | recorte aplicado al original |
|---|---|---|---|
| `sig09.jpg` | **Philly Cheesesteak** (SIG09) | `1877200591` (6720×4480) | (60, 430)-(3700, 4180) — **deja fuera las papas fritas de la derecha** · **2026-12-20: ya NO es fiel.** Desde el 2026-12-17 el Philly lleva provolone y no pimiento; el queso blanco calza, pero la foto muestra pimiento verde. Se queda solo hasta que haya foto propia (ver docs/entregas/app/2026-12-17-carta-sig09.md) |
| `sig11.jpg` | **Italian Hoagie** (SIG11) — jamón y salame doblados, queso, lechuga y tomate (2026-11-11, Ezra eligió «A»: la anterior solo mostraba jamón) | `280513785` (5760×3840) | (2389, 1126)-(5760, 3412) — fuera el bowl de ensalada y los tomates |

Las dos se guardan reescaladas a 1600 px, como las de proteína, y salen a 1050×708 tratadas
— **sin el aviso de "le faltan píxeles"** que sí arrastran `sig04`…`sig08`, que son de 640 px
y se estiran 1.64x en la tarjeta.

### Por qué el Philly costó cuatro intentos

Las cuatro fotos se licenciaron y se miraron; **tres se descartaron por prometer algo que la
receta no tiene**, que es el mismo criterio que sacó las papas de `prot_p01`:

| descartada | por qué |
|---|---|
| `511898883` | ingredientes exactos, pero es un macro: se lee como carne salteada, no como un sándwich. Al lado del Hoagie rompía el set |
| `469736248` | encuadre perfecto y fondo oscuro, pero **lleva champiñones** y la receta no |
| `242365153` | el sándwich entero, pero con lechuga y tomate (que el Philly no lleva) y papas al lado |

**La regla que sale de esto: una foto de producto no se elige por lo bonita, se elige por lo
que promete.** Un ingrediente de más en la foto es la misma clase de defecto que un badge que
afirma algo que el producto no cumple — ver `docs/PROMESAS_SIN_RESPALDO.md`.

### Turkey y Tuna Melt: las dos que faltaban (2026-09-24)

El 2026-09-23 quedaron sin foto porque ninguna candidata gratuita calzaba con la receta. El
2026-09-24 el dueño pidió ponerles foto igual («se ve mal sin foto ahora»), así que entran
**las más fieles que existen en la categoría gratuita, con sus diferencias anotadas acá**, para
cambiarlas en cuanto haya foto propia.

| archivo | producto | Adobe Stock | recorte aplicado al original | en qué NO calza con la receta |
|---|---|---|---|---|
| `sig10.jpg` | **Turkey** (SIG10) | `150082453` (4314×2871) | recortado a (1150, 500)-(4314, 2800) para dejar fuera las papas fritas; la vertical sale de este mismo archivo | **2026-11-14, elegida por Ezra en la tarjeta («La de pan de molde, ya»)**: pavo en lonjas finas en pliegues, tomate, cebolla morada y lechuga, como dice la carta. Diferencias que Ezra aceptó: es pan de molde integral (el Turkey va en pan Classic) y no se ve el pimiento. Reemplaza a `214459869` (una lonja gruesa y solo lechuga, ya no fiel a la carta desde el 2026-11-12). **2026-11-23: revisada tras quitar el pimiento verde (Ezra: «Quitemosle a turkey»)**: la receta queda en lechuga, tomate y cebolla morada, que es justo lo que se ve; ya no falta nada y se queda. |
| `sig12.jpg` | **Tuna Melt** (SIG12) | `325349325` (7360×4912) | (600, 1900)-(4600, 4597) — deja fuera la rúcula, el limón y la salsa | es un tuna melt **abierto sobre pan tostado**, no en pan sub; el queso fundido se ve más blanco que un cheddar |

Se descartó otra vez `591239613` (tuna melt con cheddar bien amarillo, pero con **tomate**, que
la receta no lleva: prometer un ingrediente de más es peor que mostrar otro pan) y
`415274082` (sub de pavo con jamón rosado, espinaca y pepino en pan con maíz). La búsqueda
cubrió «tuna melt» (11 resultados gratuitos en total), «turkey hoagie» (5) y otras seis
consultas; esta cuenta no ve la categoría de pago, y Unsplash, Pexels y Wikimedia están
bloqueados por el proxy.

⚠ **Siguen siendo aproximaciones.** La regla de arriba («una foto se elige por lo que promete»)
se relajó solo en esto, a pedido del dueño: foto propia de los dos productos en cuanto estén
en cocina.

## La foto vertical del Mundo SANDO (2026-09-30)

El dueño: «no se ve bien la foto de los sándwich… busca más fotos completas». Causa medida en
el navegador: en la M15 la foto ocupa el 60% del ALTO de la pantalla (390×506 en un celular de
390×844), y las de Signature son apaisadas para la tarjeta de 350×236 — `object-fit:cover`
dejaba ver solo el centro del pan. Cada Signature de la carta tiene ahora `sigNN_v.webp`
(`scripts/tratar_fotos.py`, «LA FOTO VERTICAL»); la ficha y el carrito siguen con `sigNN.jpg`.

Licenciadas en la **categoría gratuita de Adobe Stock** (`pricing:"free"`, sin costo), bajadas
a 2400 px:

| archivo | producto | Adobe Stock | recorte aplicado al original | cómo se compone |
|---|---|---|---|---|
| `sig09_v.jpg` | **Philly Cheesesteak** (SIG09) | `394767354` (1571×2356 a 2400) | ancho completo, desde y=300, alto 2014 (ratio 0.78) | a sangre · **2026-12-20: mismo problema que `sig09.jpg`, se ve pimiento verde que el Philly ya no lleva** |
| `sig02_v.jpg` | **Meatball Marinara** (SIG02) | `434960991` (1571×2356 a 2400) | ancho completo, desde y=300, alto 2014 | a sangre |
| ~~`sig10_v.jpg`~~ | **Turkey** (SIG10) | ~~`284405872`~~ | **retirada el 2026-10-16**: era una baguette enharinada con pepino y queso (la receta no lleva ninguno de los dos). Desde ese día la vertical del Turkey se compone con `sig10.jpg` entera, como la del Hoagie | — |

- El Philly trae res, pimiento verde, cebolla y queso fundido: calza con la receta. Se ve el
  borde de un segundo sándwich igual a la derecha.
- El Meatball trae queso blanco fundido y perejil encima; la receta lleva queso americano. Se
  ve la punta de un segundo sándwich igual arriba a la derecha.
- El Turkey ya no trae pepino (2026-10-16): su vertical sale de `sig10.jpg`. Sigue siendo una
  aproximación (no se ven tomate, cebolla ni pimiento) hasta la foto propia.
- Hoagie, Tuna Melt, Classic Tuna y el secreto no tienen encuadre vertical propio: su vertical
  se compone con la misma `sigNN.jpg` puesta **entera** arriba, sobre la misma foto ampliada,
  desenfocada y oscurecida. No se encontró en la categoría gratuita un Hoagie ni un atún en
  vertical que cupiera entero (el Hoagie mide casi 3 veces su alto).

Se miraron y se descartaron, todas del Stock gratuito: `79762529`, `394768133`, `364171309`,
`172270694`, `884610098`, `1877200330`, `1877200393`, `310339043` (Philly: primer plano,
vaso de cerveza, papas fritas o horizontal); `530885978`, `534327986`, `407408705` (Meatball:
fondo claro, se pierde sobre el verde); `71261112` (Hoagie con pepperoncini, que la receta no
lleva), `776050809` (papas), `150082453` (pan de molde y papas), `128065892` (seis sándwiches).

- **`img/logo-avatar-96.png`** (2026-10-01): el avatar de los hermanos a 96 px, sacado de
  `img/marca/avatar-1024-transparente.png` (logo propio, aprobado). Existe porque la app pedía la
  versión de 1024 px (570 KB) para mostrarla a 26 px, y porque `img/marca/` quedaba fuera de la
  publicación por una regla de `.vercelignore`: el logo de la cuenta salía roto en producción.
- **`img/logo-avatar-640.webp`** (2026-10-01): el mismo avatar a 640 px en WebP (38 KB) para el logo
  grande del plato «Pedido en grupo», que con la versión de 96 px se veía pixelado.
- **SANDO aligerado** (2026-11-02, revisión «escanea y verifica cada parte»): `sando2_{asoma,cuerpo,
  cuerpo_forro,frente,ladea,mira,pulgar}.png` se reducen a 1000 px de lado mayor (de 5,98 MB a
  3,10 MB juntos; la app nunca los muestra a más de ~400 px). Los originales a tamaño completo
  quedan en `img/fuente/personajes/` y **son las referencias para Flow** (el regenerar contra
  `img/sando2_frente.png` pasa a ser contra `img/fuente/personajes/sando2_frente.png`).

## Bebidas en lata (2026-11-02)

Dueño: «Ya tienes acá las nuevas fotos en lata de las bebidas». Son las latas con la etiqueta de la
casa que se hicieron para Instagram (`docs/marketing/instagram-perfil/final/latas/lata-{bloom,cold-brew,cool}.png`,
1042 × 2785, fondo transparente; ver su LEEME). No pasan por `tratar_fotos.py` (ese script es para
las fotos de los Signature): se escalan a 900 px de alto, se les agrega un halo suave del color de
cada lata y una sombra, y se guardan en WebP con transparencia como `img/drink_d06|d07|d08.webp`.
Se ven enteras (`object-fit:contain`), nunca recortadas. Los `.jpg` anteriores (vasos de stock) se
quedan solo porque las maquetas viejas de `docs/maquetas/fuentes/` los citan.
