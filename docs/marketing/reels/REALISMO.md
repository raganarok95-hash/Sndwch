# Videos realistas: por qué se veían irreales y cómo se hacen ahora (2026-12-16)

Ezra, 2026-12-16: «Los videos realistas necesitan pulirse mucho más, igual como se ven se cogen irreal, mejóralos.
Haz más videos distintos. Revisa virales».

## 1 · El diagnóstico: qué los delataba

Revisadas las 5 tomas de Flow del 1-dic (`estudio/hecho/2026-12-01-volumen/`), el reel del Philly
(`reels/philly-cocina/`) y el de bebidas (`reels/bebidas-glitter/`), cuadro por cuadro.

| qué delata la IA | dónde se vio | arreglo |
|---|---|---|
| **Física imposible:** el queso se estira 20 cm hacia arriba, el cheddar corre como lava | Philly (toma 1) y Tuna Melt (toma 5) | no se pule: **se corta** o la toma **se rehace** |
| **Humo y vapor de efecto**, en volutas | Philly y Tuna Melt | el prompt lo prohíbe |
| **El pan no es de 15 cm:** sale un bollo gordo y alto | Philly | se parte de una foto aprobada (primer cuadro), así la forma no se inventa |
| **Brillo de plástico:** puntos blancos sobre el tomate y la cebolla, color de postal | todas | pulido: menos saturación y altas luces comprimidas |
| **Piel lisa,** sin grano de cámara | todas | pulido: grano de sensor en la luz |
| **Al revés, en espejo y en cámara lenta** (las variantes de volumen) | `scripts/videos/volumen-tomas.sh` | corregido: velocidad real, nunca al revés |
| **Cámara de estudio:** fondo negro, foco perfecto, sin mano | Philly y Tuna Melt | cámara en la mano y luz de ventana, como en las fotos de «Lo que llega» |
| **Personas generadas como protagonistas** | reel de bebidas (cara, labios y mandíbula de gente que no existe) | regla vigente (`COMO_SE_HACEN.md`): personas fotorrealistas generadas, poco y nunca de protagonista. **Ese reel no se publica así**; se rehace solo con manos |
| **Plancha** | reel del Philly «en la plancha» | no hay plancha: se saltea en sartén (DECISIONES, 2026-09-24). No se publica |

**Veredicto de cada toma del 1-dic:**

| toma | sándwich | veredicto | tramo creíble |
|---|---|---|---|
| 1 | Philly | **se rehace** (bollo, queso y humo imposibles) | 0–2.2 s, muy corto |
| 2 | Turkey | se pule | 2.0–7.9 s |
| 3 | Italian Hoagie | se pule | 0–5.0 s (después el sándwich crece) |
| 4 | Classic Tuna | se pule | 2.4–7.9 s |
| 5 | Tuna Melt | **se rehace** (lava de cheddar y humo) | — |

## 2 · El pulido (lo que se le hace a una toma que sirve)

Se hace con `bash scripts/videos/pulir-realismo.sh <toma> <desde> <hasta> <salida>`. Si quedan menos de 3 s, el
script no la pule y avisa que se rehace.

1. **Se corta al tramo creíble.** La física rota no se arregla con filtros.
2. **Nunca al revés, en espejo raro ni en cámara lenta.**
3. **Mano de celular:** un vaivén chico y lento, nunca un temblor.
4. **Menos brillo de IA:** menos saturación, altas luces comprimidas y las sombras apenas levantadas.
5. **Grano de sensor** en la luz, no en el color.
6. **Se escala a 1080 × 1920 con un enfoque suave**, y se deja el sonido de la toma.

**Lo que el pulido NO arregla:** la forma del pan, la física y las personas. Eso se arregla antes, en el prompt.

## 3 · El prompt de Flow para que salga real (desde el 2026-12-16)

**Siempre desde una foto aprobada.** Se usa Flow en modo «Fotogramas» y el primer cuadro es una foto de
`anuncios/fotos/`, recortada a 9:16 en `estudio/referencias/inicio-*.jpg`. Así:
- el pan, el queso y la porción no se inventan: ya están aprobados y son fieles a la carta;
- la luz es la de la ventana, la del estilo «Lo que llega».

**Una sola acción física, simple y lenta.** Ejemplos: un cuchillo corta, una mano levanta la mitad, dos manos
separan las mitades. Las guías de Veo coinciden en que pedir demasiado espectáculo es lo que más delata la IA
([Renderforest](https://www.renderforest.com/blog/make-ai-videos-look-realistic),
[Memons](https://memons.ai/how-to-prompt-veo-for-realistic-video)).

**El bloque fijo que va en cada encargo**, en inglés porque así lo lee Flow (copiado en los encargos `real-*`):

```
Vertical video shot handheld on a phone by someone standing at the table: a small, slow, natural sway of the camera,
never a gimbal glide. Natural daylight from a nearby window, the same light as the first frame. Real-time speed,
never slow motion.
The sandwich keeps exactly the size, shape, bread and ingredients of the first frame from start to end: nothing
grows, melts away, morphs or appears. Crumbs and small imperfections are fine.
No smoke, no steam clouds, no long cheese strings (a soft stretch of a few centimetres at most, then it breaks), no
dripping or pouring cheese, no glossy wet shine, no sparkles, no floating food.
Only hands; no faces, no extra hands. No text, no letters, no logos, no watermark.
Sound: only what the scene makes, quiet: paper rustling, the bread, a quiet room. No music, no voice.
```

Debajo va siempre la receta real de `docs/hechos/CARTA.md`, como en los encargos anteriores.

## 4 · Lo que funciona en virales (revisado el 2026-12-16)

| formato | el dato | fuente | nuestro video |
|---|---|---|---|
| **El corte: el sándwich abierto por la mitad** | una creadora de wraps llegó a 16.3 millones de vistas con un video cortando el wrap; sus clips duran menos de 30 s y se centran en el corte | [Spoon University](https://spoonuniversity.com/news/this-creator-is-going-viral-for-her-huge-wraps/) | `real-philly-corte`, `real-philly-mitad` |
| **El sonido** (el pan que cruje, la sartén, el cuchillo), con el armado en los primeros segundos | Owen Han, «el rey de los sándwiches»: 4.3 millones de seguidores en TikTok y 2.2 millones en Instagram | [AOL / Owen Han](https://www.aol.com/king-sandwiches-tiktok-star-owen-200000747.html) | el sonido de cada toma, sin música encima |
| **Reto o pregunta para comentar** | los retos tienen mediana de 182 mil vistas y el producto solo, 70,8 mil; un reel que pedía comentar una palabra («cheesecake») juntó casi 1.200 comentarios | [Revid, 176.367 TikToks](https://www.revid.ai/blog/what-makes-a-tiktok-video-go-viral), [SocialPilot](https://www.socialpilot.co/blog/instagram-reels-trends) | `¿Cuál te toca hoy?` |
| **En primera persona (POV)** | POV, mediana de 107,3 mil; selfie, 48,4 mil | Revid | `real-hoagie-oficina` |
| **Comedia sin cara** | mediana de 326,7 mil; el 26,4% pasa el millón | Revid | la serie de SANDO y WICHO (`virales/PLAN_2026-11-22.md`, encargos `viral-ep1` a `ep3`, todavía sin hacer) |
| **El proceso real, en un plano** | All'Antico Vinaio, la masa: 652 mil vistas y 602 envíos | `referentes/2026-11-20-banco-de-inspiracion.md` | pendiente: necesita la grabación real del pan |
| **Corto** | menos de 15 s se comparte más (1,41 envíos por cada 100 vistas, contra 0,88) | Revid | todos duran de 5 a 10 s |

**Lo que no encontré:** un video de una sandwichería de 2026 con millones de vistas y su dato verificado. Los números
de arriba son de creadores y de TikTok en general, no de Instagram en el Perú.

## 5 · Lo hecho el 2026-12-16

- **Se pulieron 3 tomas:** Turkey, Italian Hoagie y Classic Tuna. Están en
  `videos-volumen/2026-12-16-realismo/`, sin texto, para ponerles la frase de la semana.
- **Un formato nuevo, «¿Cuál te toca hoy?»** (`scripts/videos/cual-te-toca.mjs`):
  - tres cortes, cada uno con el nombre del sándwich;
  - un cierre con «Comenta el tuyo» y «Pídelo en PedidosYa»;
  - sin audio, porque en Instagram se le pone un sonido en tendencia;
  - **sin el 20%**, porque no está claro si la promo sigue esta semana.
- **4 encargos nuevos para Flow,** cada uno desde una foto aprobada: `real-philly-corte`, `real-philly-mitad`,
  `real-tunamelt-separa` y `real-hoagie-oficina`. Usan 40 de los 50 créditos gratis del día.
- **El generador de volumen** ya no saca tomas al revés ni en cámara lenta.
- **Philly y Tuna Melt** se rehacen con los encargos de arriba. Sus versiones del 1-dic no deberían volver a salir.

## 6 · Lo que espera el sí de Ezra

- **Probar ya en vidIQ, con los créditos incluidos en su plan:**
  - quedan 150, que se renuevan el 11 de enero;
  - MiniMax H3 hace una toma de 8 s desde una foto por 48 créditos.

  Con eso salen 2 pruebas (96 créditos) de `real-philly-corte` y `real-tunamelt-separa`, sin esperar a la laptop. No se
  compra nada.
- **Publicar:** nada sale sin su sí.
