// SND//WCH — _shared/carta
// LA CARTA, UNA SOLA VEZ (2026-09-24).
//
// Hasta hoy la carta estaba escrita tres veces: en el cliente (`src/app/01-*`: PROTS, SIGS…),
// en el servidor (`api/catalog.ts`: PROT_PRICE, SIG_DATA, las etiquetas, los VALID_*) y en el
// modelo de Python. Las tres se sincronizaban con expresiones regulares (`parity.mjs`,
// `check_costos.py`), y la carta v4 lo mostró: cambiar el menú rompió decenas de pruebas y
// chequeos sin que cambiara ninguna regla del negocio. Ahora cliente y servidor importan este
// objeto, igual que el dinero (`_shared/dinero.ts`), y el modelo lee su exportación a JSON
// (`modelo/carta.json`, que `npm run check:carta` mantiene al día).
//
// ⚠ ESTO ES LA SEMILLA, NO EL PRECIO REAL. En producción mandan `catalog_prices` (precios de
// proteínas y bebidas), `catalog_items` (los Signatures públicos, editables desde el panel) y
// `secret_signature` (el menú secreto). Este objeto es el primer render y el respaldo si la base
// no responde. Un cambio de precio acá no está terminado hasta que la base lo refleje.
//
// ⚠ LA LÓGICA PREGUNTA POR PROPIEDADES, NUNCA POR CÓDIGOS. «¿Es el menú secreto?» se contesta
// con `secreto`, no comparando con "SIG05"; el orden de la carta es `orden`, no una lista de
// códigos. Así la próxima carta cambia datos, no código.

/** Pan. */
/** Pan. `recargo`: lo que suma por tamaño, DENTRO del precio base del sándwich (así lo perdonan
 *  enteros el sándwich gratis y la subida a 30CM). Sin `recargo`, no suma nada. Es uno de los
 *  precios que NO viven en `catalog_prices`. */
export type Pan = { id: string; nombre: string; sabor: string; desc: string; recargo?: { p15: number; p30: number } };

/** Proteína. `dbl15`/`dbl30`: recargo de doble porción en cada tamaño (la porción escala). */
export type Proteina = {
  id: string;
  nombre: string;
  sabor: string;
  desc: string;
  p15: number;
  p30: number;
  dbl15: number;
  dbl30: number;
  /** Solo existe dentro del menú secreto. */
  soloSecreto?: boolean;
  /** Vive en un Signature pero no se puede elegir en ARMA EL TUYO. */
  soloEnSignature?: boolean;
  /** Fuera de la carta por ahora, pero vuelve: no se elige en ARMA EL TUYO. No se borra. */
  pausado?: boolean;
  sinDoble?: boolean;
  sinDoble30?: boolean;
  foto?: string;
};

/** Vegetal (topping). */
export type Vegetal = {
  id: string;
  nombre: string;
  sabor: string;
  desc: string;
  soloSecreto?: boolean;
  soloEnSignature?: boolean;
  picante?: boolean;
};

export type Queso = { id: string; nombre: string; desc: string; soloEnSignature?: boolean };

export type Salsa = {
  id: string;
  nombre: string;
  sabor: string;
  desc: string;
  picante?: boolean;
  soloSecreto?: boolean;
  soloEnSignature?: boolean;
};

export type Bebida = { id: string; nombre: string; sabor: string; precio: number; desc: string; icono: string; foto?: string };

export type Signature = {
  id: string;
  nombre: string;
  /** «Signature» o «Reserve»: el segundo nombre que se lee debajo. */
  tipo: "Signature" | "Reserve";
  pitch: string;
  pan: string;
  prot: string;
  vegetales: string[];
  salsas: string[];
  p15: number;
  p30: number;
  /** Queso que lleva siempre. */
  queso?: string;
  /** El cliente puede quitarle o elegirle el queso. */
  quesoOpcional?: boolean;
  foto?: string;
  /** La misma foto en vertical, para el Mundo SANDO (la genera scripts/tratar_fotos.py). */
  fotoVertical?: string;
  /** Posición en la carta (de menor a mayor). */
  orden: number;
  /** El que se recomienda primero: el que más deja por unidad. */
  estrella?: boolean;
  /** Menú secreto: se desbloquea con pedidos y su contenido real vive en `secret_signature`. */
  secreto?: { minPedidos: number };
  /** Fuera de la carta por ahora, pero vuelve. La base manda (`catalog_items.active`); esto es la semilla. */
  pausado?: boolean;
};

/**
 * Qué perdona una recompensa. El dinero decide por esto, nunca por el código:
 * · `salsa`    — el cargo de la salsa extra de una línea que ya la pidió.
 * · `subir30`  — la diferencia de subir un 15CM a 30CM (con `tope`).
 * · `doble`    — el recargo de doble proteína de una línea que ya lo pidió (con `tope`).
 * · `bebida`   — una bebida (con `tope`).
 * · `sandwich` — un 15CM entero, salvo el menú secreto.
 */
export type TipoRecompensa = "salsa" | "subir30" | "doble" | "bebida" | "sandwich";

export type Recompensa = {
  id: string;
  tipo: TipoRecompensa;
  /** Puntos que cuesta. SEMILLA: el valor real vive en `catalog_prices` (categoría reward). */
  pts: number;
  nombre: string;
  sabor: string;
  desc: string;
  /** Máximo que perdona, en soles. Sin tope, perdona el monto entero. */
  tope?: number;
};

export type Carta = {
  panes: Pan[];
  proteinas: Proteina[];
  vegetales: Vegetal[];
  quesos: Queso[];
  salsas: Salsa[];
  bebidas: Bebida[];
  signatures: Signature[];
  recompensas: Recompensa[];
};

export const CARTA: Carta = {
  // Todas devuelven ~1.3-1.5% de lo que se gasta para conseguirlas: una tasa pareja, anclada en
  // el 15CM gratis (ver docs/NEGOCIO.md). Los topes existen porque sin ellos elegir la proteína o
  // la bebida más cara maximizaba el valor de los mismos puntos.
  recompensas: [
    { id: "R02", tipo: "salsa", pts: 20, nombre: "Salsa", sabor: "Extra", desc: "Perdona el cargo de la salsa extra" },
    { id: "R04", tipo: "doble", pts: 160, nombre: "Doble", sabor: "Proteína", desc: "Doble proteína gratis", tope: 6 },
    { id: "R05", tipo: "bebida", pts: 160, nombre: "Bebida", sabor: "Gratis", desc: "Bebida a elección", tope: 6 },
    { id: "R03", tipo: "subir30", pts: 320, nombre: "Tamaño", sabor: "30CM", desc: "Tu sándwich 15CM sube a 30CM gratis", tope: 8 },
    { id: "R06", tipo: "sandwich", pts: 400, nombre: "Sándwich", sabor: "Gratis", desc: "Sándwich 15CM gratis — no aplica al menú secreto" },
  ],
  panes: [
    { id: "B01", nombre: "Classic", sabor: "White", desc: "De masa madre, hecho para nosotros. Miga suave y corteza fina: no pelea con el relleno, lo sostiene." },
    { id: "B03", nombre: "Focaccia", sabor: "Artesanal", desc: "De masa madre, hecha para nosotros. Aceite de oliva en la masa y sal gruesa arriba: más aromática y más densa.", recargo: { p15: 0.5, p30: 1 } },
  ],
  // El doble escala con el tamaño (85 g en 15CM, 170 g en 30CM): por eso son dos recargos.
  // Precios y doble de la v4 (docs/MENU_CLASICOS_USA.md, modelo/rentabilidad_por_parte.py).
  proteinas: [
    { id: "P03", nombre: "Pollo", sabor: "Cajun", desc: "Pechuga deshilachada con la mezcla cajún de la casa. Calor seco, no picante de salsa.", p15: 13.9, p30: 23.9, dbl15: 6, dbl30: 11, soloSecreto: true },
    { id: "P04", nombre: "Atún", sabor: "House", desc: "En lascas gruesas, nunca hecho pasta. La mayonesa justa y pimienta blanca.", p15: 19.9, p30: 30.9, dbl15: 10.9, dbl30: 21.9, foto: "img/prot_p04.webp" },
    { id: "P05", nombre: "Embutido", sabor: "Italiano", desc: "Jamón ahumado, salame y pepperoni, laminados finos y puestos en pliegues, nunca planos.", p15: 16.9, p30: 32.9, dbl15: 9.9, dbl30: 19.9, soloEnSignature: true, foto: "img/prot_p05.webp" },
    { id: "P06", nombre: "Albóndiga", sabor: "Marinara", desc: "Albóndigas chicas hechas acá, cocidas dentro de su propia marinara.", p15: 19.9, p30: 30.9, dbl15: 6.9, dbl30: 13.9, foto: "img/prot_p06.webp",
      // Pausada (dueño, 2026-11-17: «Por las primeras semanas quitemos de disponibilidad las albóndigas»).
      pausado: true },
    { id: "P08", nombre: "Pavo", sabor: "Laminado", desc: "Lonjas finas puestas en pliegues, nunca planas.", p15: 19.9, p30: 30.9, dbl15: 9, dbl30: 17, foto: "img/prot_p08.webp" },
    { id: "P09", nombre: "Res", sabor: "Laminada", desc: "Laminada fina y salteada al momento.", p15: 19.9, p30: 30.9, dbl15: 7, dbl30: 13.9, foto: "img/prot_p09.webp" },
  ],
  vegetales: [
    { id: "T01", nombre: "Tomate", sabor: "Fresco", desc: "En rodajas gruesas, cortado el mismo día." },
    { id: "T03", nombre: "Cebolla", sabor: "Morada juliana", desc: "En pluma fina y cruda. Dulce al entrar, con filo al final." },
    { id: "T04", nombre: "Jalapeño", sabor: "Encurtido", desc: "Picor limpio y corto, del que no tapa lo demás.", picante: true },
    { id: "T02", nombre: "Pickles", sabor: "Encurtidos", desc: "Pepinillo encurtido en rodajas: ácido y crocante." },
    { id: "T11", nombre: "Pepinillo", sabor: "Fresco", desc: "En rodajas finas, frío. Agua y crujido." },
    { id: "T06", nombre: "Pimiento", sabor: "Verde", desc: "Fresco, en tiras finas. Crujiente, con su punto amargo." },
    { id: "T09", nombre: "Lechuga", sabor: "Fresca", desc: "En tiras y fría. Es lo que hace crujir los bordes." },
    { id: "T10", nombre: "Cebolla", sabor: "Salteada", desc: "Blanca, salteada junto con la res.", soloEnSignature: true },
  ],
  quesos: [
    { id: "C01", nombre: "Americano", desc: "Se funde parejo y cubre todo, de borde a borde." },
    { id: "C02", nombre: "Cheddar", desc: "Curado y salado. No se pierde debajo de la carne." },
    // 2026-12-17 (dueño): «Chau cheddar, entrará queso provolone hay que hacer todo como la receta original». Solo PHILLY.
    { id: "C03", nombre: "Provolone", desc: "Suave y cremoso: se funde entre la carne y la amarra.", soloEnSignature: true },
  ],
  salsas: [
    { id: "S02", nombre: "Spicy", sabor: "Mayo", desc: "Cremosa al entrar. El calor llega después, y se queda.", picante: true, soloSecreto: true },
    // 2026-10-01 (dueño): «alioli se va, entra mayonesa americana y mayonesa light, ketchup
    // americano». Las públicas quedan en seis, más las dos del menú secreto.
    { id: "S13", nombre: "Mayonesa", sabor: "Americana", desc: "La clásica: cremosa y suave. Va con todo." },
    { id: "S14", nombre: "Mayonesa", sabor: "Light", desc: "La misma mayonesa, en su versión ligera." },
    { id: "S15", nombre: "Ketchup", sabor: "Americano", desc: "Tomate, dulce y ácido a la vez." },
    { id: "S04", nombre: "Honey", sabor: "Mustard", desc: "Miel y mostaza suave. Dulce que corta, no que empalaga." },
    { id: "S06", nombre: "Oil & Vinegar", sabor: "Classic", desc: "Aceite de oliva y vinagre. Lo que vuelve italiano a un sándwich." },
    { id: "S09", nombre: "Chimichurri", sabor: "Piña y Ají", desc: "Piña asada y ají. Dulce y ahumada de entrada, con picor al final.", picante: true },
    { id: "S12", nombre: "Picante", sabor: "Miel", desc: "Primero la miel. Después el golpe.", picante: true, soloSecreto: true },
  ],
  // D07 se llamaba «The Midnight»: el nombre venía del concepto de las horas, que el dueño
  // descartó. 2026-10-24: «Cold Brew // Tea», a prueba 4 semanas (docs/BEBIDAS_PRODUCTO.md §19).
  bebidas: [
    { id: "D06", nombre: "The Bloom", sabor: "Hibiscus", precio: 6, desc: "Flor de jamaica en infusión con un toque de canela, bien helada. Ácida y floral: limpia el paladar entre bocado y bocado, así el último sabe como el primero. La pareja de los sándwiches calientes.", icono: "flor", foto: "img/drink_d06.webp" },
    { id: "D07", nombre: "Cold Brew", sabor: "Tea", precio: 5, desc: "Té negro de hoja entera, reposado doce horas en frío. Sale suave y redondo, bien helado y con el punto justo de cafeína para seguir con el día.", icono: "hielo", foto: "img/drink_d07.webp" },
    { id: "D08", nombre: "The Cool", sabor: "Mint", precio: 6, desc: "Hierba luisa y menta fresca en infusión helada. Ligera y aromática: refresca sin empalagar y deja la boca lista para el siguiente bocado. La que más pide un día de calor.", icono: "hoja", foto: "img/drink_d08.webp" },
  ],
  // Orden de la carta v4: la estrella primero (Philly, la mayor contribución por unidad), y
  // después alternando lo caliente y lo frío para que la carta no se lea como dos bloques.
  signatures: [
    { id: "SIG09", nombre: "Philly Cheesesteak", tipo: "Signature", orden: 1, estrella: true, pan: "B01", prot: "P09", vegetales: ["T10"], salsas: [], p15: 19.9, p30: 30.9, queso: "C03", foto: "img/sig09.jpg", fotoVertical: "img/sig09_v.webp",
      pitch: "El clásico de Filadelfia: res en láminas finas, bien dorada, con cebolla dorada y provolone fundido que lo amarra todo. Tan jugoso que no lleva salsa. Es el que pides cuando el hambre va en serio." },
    { id: "SIG02", nombre: "Meatball Marinara", tipo: "Signature", orden: 2, pan: "B01", prot: "P06", vegetales: [], salsas: [], p15: 19.9, p30: 30.9, queso: "C01", foto: "img/sig02.jpg", fotoVertical: "img/sig02_v.webp",
      // Pausado con su albóndiga (dueño, 2026-11-17). Vuelve: no se borra.
      pausado: true,
      pitch: "Albóndigas cocidas en su propia marinara, queso americano derretido hasta el borde y un pan que aguanta todo el jugo. Caliente, contundente, de los que se comen con las dos manos. Para la noche en que ya decidiste no cocinar." },
    { id: "SIG10", nombre: "Turkey", tipo: "Signature", orden: 3, pan: "B01", prot: "P08", vegetales: ["T09", "T01", "T03"], salsas: ["S06"], p15: 19.9, p30: 30.9, foto: "img/sig10.jpg", fotoVertical: "img/sig10_v.webp",
      pitch: "Pavo en lonjas finas, puestas en pliegues, con lechuga, tomate y cebolla bien frescos, y un toque de aceite y vinagre que lo despierta. Llena sin pesar: el almuerzo que no te tumba la tarde." },
    { id: "SIG12", nombre: "Tuna Melt", tipo: "Signature", orden: 4, pan: "B01", prot: "P04", vegetales: [], salsas: [], p15: 19.9, p30: 30.9, queso: "C02", foto: "img/sig12.jpg", fotoVertical: "img/sig12_v.webp",
      pitch: "Atún en lascas gruesas con mayonesa y pimienta blanca, bajo una capa de cheddar fundido que se estira al primer mordisco. Cremoso, caliente y con todo el sabor del clásico americano." },
    { id: "SIG11", nombre: "Italian Hoagie", tipo: "Signature", orden: 5, pan: "B01", prot: "P05", vegetales: ["T09", "T01", "T03", "T06"], salsas: ["S06"], p15: 19.9, p30: 30.9, queso: "C01", foto: "img/sig11.jpg", fotoVertical: "img/sig11_v.webp",
      pitch: "Jamón ahumado, salame y pepperoni en pliegues, queso americano, verduras frescas y oil & vinegar. El sándwich de deli de toda la vida: cada capa suma sabor y ninguna sobra. Para cuando quieres de todo en un solo pan." },
    { id: "SIG04", nombre: "Classic Tuna", tipo: "Signature", orden: 6, pan: "B01", prot: "P04", vegetales: [], salsas: [], p15: 19.9, p30: 30.9, foto: "img/sig04.jpg", fotoVertical: "img/sig04_v.webp",
      pitch: "Atún en lascas gruesas, nunca hecho pasta, con la mayonesa justa y pimienta blanca. Cremoso, simple y bien hecho." },
    { id: "SIG05", nombre: "Menú secreto", tipo: "Reserve", orden: 99, secreto: { minPedidos: 3 }, pan: "B03", prot: "P03", vegetales: ["T04", "T06", "T03"], salsas: ["S02", "S12"], p15: 24.9, p30: 35.9, foto: "img/sig05.jpg", fotoVertical: "img/sig05_v.webp",
      pitch: "Solo para clientes iniciados. Una combinación que no está en ningún menú — te la ganaste a pedidos. No preguntes qué lleva. Pruébalo." },
  ],
};

/** «Res // Laminada»: el nombre de dos partes con el que se muestra y se imprime un ítem. */
/** Gramos de proteína de la receta en cada tamaño (2026-10-16). Se promete en la vitrina de las
 *  apps («15 cm · 85 g de res»): si la receta cambia, cambia acá y se regenera `npm run hechos`. */
export const PORCION_PROTEINA_G = { p15: 85, p30: 170 } as const;

export function etiqueta(x: { nombre: string; sabor?: string; tipo?: string }): string {
  const segunda = x.sabor ?? x.tipo ?? "";
  return segunda ? `${x.nombre} // ${segunda}` : x.nombre;
}

/** Signatures públicos que se venden hoy (sin el secreto ni los pausados), en el orden de la carta. */
export function signaturesDeLaCarta(c: Carta = CARTA): Signature[] {
  return c.signatures.filter((s) => !s.secreto && !s.pausado).sort((a, b) => a.orden - b.orden);
}

/** El Signature del menú secreto, si la carta tiene uno. */
export function signatureSecreto(c: Carta = CARTA): Signature | undefined {
  return c.signatures.find((s) => s.secreto);
}

/**
 * La ranura del menú secreto: el id bajo el que el servidor guarda lo que carga de
 * `secret_signature`. Sale de la carta (la Signature con `secreto`), no de un literal.
 */
export const ID_SECRETO: string = (() => {
  const s = signatureSecreto();
  if (!s) throw new Error("La carta no tiene menú secreto: ninguna Signature lleva `secreto`.");
  return s.id;
})();

/** ¿Es el menú secreto? Por propiedad, nunca comparando con un código. */
export function esSecreto(id: string, c: Carta = CARTA): boolean {
  return !!c.signatures.find((s) => s.id === id)?.secreto;
}

/** La recompensa de ese tipo en la carta (la primera, si hubiera más de una). */
export function recompensaDeTipo(tipo: TipoRecompensa, c: Carta = CARTA): Recompensa | undefined {
  return c.recompensas.find((r) => r.tipo === tipo);
}

const porId = <T extends { id: string }>(xs: T[]): Record<string, T> => Object.fromEntries(xs.map((x) => [x.id, x]));
export const idsDe = <T extends { id: string }>(xs: T[], cond: (x: T) => boolean = () => true): string[] => xs.filter(cond).map((x) => x.id);
export { porId };
