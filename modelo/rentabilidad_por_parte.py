"""
SND//WCH — ¿ES RENTABLE CADA PARTE DEL NEGOCIO, UNA POR UNA?

El modelo v11 mide el negocio ENTERO y contesta "no se llega a la meta". Esta pregunta es
anterior y más útil: **¿qué partes ganan plata y cuáles la pierden?** Un promedio sano puede
estar tapando una parte que sangra, y ninguna cantidad de publicidad arregla eso — al revés,
la publicidad multiplica lo que ya está mal.

CÓMO SE LEE EL "COSTO %": es insumos + empaque como porcentaje del precio de venta. El TECHO
acordado con el dueño es 45%. Más alto es PEOR. No es margen: es lo que se va en costo.

TODOS LOS PRECIOS Y RECETAS SALEN DE LA BASE, no de los literales del código. `catalog_prices`
y `catalog_items` son la fuente de verdad en runtime, y este archivo se escribió después de
leerlas (2026-09-05). Los literales del código son semilla del primer arranque.

REGLA: [COTIZADO] precio real de proveedor · [ESTIMADO] investigado, sin proveedor ·
[SIN COTIZAR] no existe el dato y se dice
"""

TECHO = 0.45   # [DECISIÓN del dueño] insumos+empaque como % del precio
# Excepciones al techo, cada una con su propio techo para que un costo que siga subiendo vuelva a
# fallar. [DECISIÓN del dueño, 2026-10-16]: con el 30CM a S/30.90, tres quedaban sobre el 45%
# (Italian Hoagie y pavo 49.0%, atún del armador 45.7%). Se le dio a elegir entre subir el 30CM a
# S/33.90, volver al de antes o dejarlo; respondió «C»: dejar S/30.90 con la excepción anotada.
# Clave: (código, tamaño). Solo el sándwich, no el recargo de doble.
TECHO_EXCEPCIONES = {("SIG11", "30"): 0.50, ("P08", "30"): 0.50, ("P04", "30"): 0.47}

# ── COSTOS DE INSUMO ──────────────────────────────────────────────────────────────────
# ── EMPAQUE — dejó de ser un número suelto (2026-09-23) ───────────────────────────────
#
# Hasta hoy acá había un literal, S/1.30, descrito como "papel manteca + bolsa, punto medio
# S/1.10-1.50". Ese 1.10 venía de MENU_FINANCIAL_ANALYSIS.md §1, donde dice textualmente
# "Empaque/PEDIDO", y sumaba **caja de fibra de caña (S/0.48-0.605) + bolsa + servilleta +
# sticker**. Dos problemas que el número suelto tapaba:
#
#   1. INCLUÍA UNA CAJA QUE NO EXISTE. El empaque real que decidió el dueño es papel manteca
#      brandeado + bolsa. No hay caja, y la caja era casi la mitad del estimado.
#   2. ERA POR PEDIDO Y ACÁ SE COBRA POR SÁNDWICH. La bolsa es una por pedido; el papel es
#      uno por sándwich. Con más de un sándwich por pedido, cobrar la bolsa entera a cada
#      sándwich sobrecostea.
#
# Ahora va por partes, cada una con su estado. Mientras falten dos cotizaciones el TOTAL se
# mantiene en S/1.30 a propósito: equivocarse hacia arriba en un costo es seguro, hacia abajo
# no. Pero el número de abajo ya no esconde de qué está hecho.
# Los valores ya no viven acá: viven en modelo/insumos.py, cada uno con su unidad, su
# estado y su origen, y `npm run check:costos` falla si a alguno le falta algo. Lo que
# antes era un float con un comentario ahora es una ficha que un chequeo puede leer.
import os as _os, sys as _sys
_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import insumos as _I
PAPEL_MANTECA = _I.PAPEL_MANTECA.valor      # por SÁNDWICH
BOLSA_KRAFT   = _I.BOLSA_KRAFT.valor        # por PEDIDO
STICKER       = _I.STICKER.valor            # por PEDIDO
# La suma de abajo es por PEDIDO, no por sándwich. Para pasarla a sándwich hay que ir por
# _I.por_sandwich(ficha, sand_por_pedido=...), que se NIEGA a hacerlo sin ese dato — que es
# exactamente el error que tuvo el empaque dos meses.
EMPAQUE_REAL  = PAPEL_MANTECA + BOLSA_KRAFT + STICKER
EMPAQUE = _I.EMPAQUE_CONSERVADOR.valor      # [CONSERVADOR] hasta que cierren sticker y bolsa
SALSA   = (0.266, 0.532) # por porción, 15CM / 30CM
# Quesos al estilo Subway (dueño 2026-09-30): americano y cheddar, 2 tajadas por sándwich. El
# código de queso de la carta decide cuál: C02 es cheddar; los demás pasan a americano.
# C03 (provolone, solo PHILLY desde 2026-12-17) usa el precio del americano hasta tener su cotización.
QUESO_POR = {"C02": _I.queso_porcion(_I.QUESO_CHEDDAR_KG)}
QUESO_AMER = _I.queso_porcion(_I.QUESO_AMERICANO_KG)
QUESO   = tuple((a + c) / 2 for a, c in zip(QUESO_AMER, QUESO_POR["C02"]))   # promedio, para el armador
TOPS_KG = 4.00           # [ESTIMADO] promedio ponderado de los toppings de frasco y frescos

PAN = {  # [COTIZADO por el dueño] sub S/2 la unidad (15CM usa medio); focaccia S/13 = 10x15CM
    "B01": (1.00, 2.00), "B02": (1.00, 2.00), "B03": (1.30, 2.60),
}
RECARGO_PAN = {"B03": (0.50, 1.00)}   # lo que SE COBRA por la focaccia

# Costo por porción YA CON MERMA DE COCCIÓN (res 0.54, pollo 0.64-0.69)
PROT = {
    "P03": (2.49, 4.97, "[COTIZADO] pollo cajún, mismo rendimiento"),
    "P04": (3.25, 6.50, "[COTIZADO 2026-09-04] atún S/4 la lata de 140 g neto = S/43.96/kg"),
    # Desde el 2026-11-03: jamón ahumado + salame + pepperoni (insumos.py), antes S/48/kg.
    "P05": (*_I.porcion_derivada("P05"), "[ESTIMADO] trío jamón ahumado/salame/pepperoni ~S/32.38/kg, Makro online"),
    # Desde su receta (insumos.albondiga_porcion, 2026-09-30): carne molida S/23.50/kg y la marinara.
    "P06": (*_I.albondiga_porcion(), "[DERIVADO] receta de la tanda: carne molida S/23.50/kg + marinara"),
    # P08 es la ÚNICA con rendimiento 1.00: es fiambre, no se cocina. Por eso su costo por
    # porción es literalmente el precio del kilo por el gramaje, sin el ~1.85x de merma que
    # llevan las que sí pasan por la olla.
    "P08": (3.59, 7.19, "[COTIZADO] jamón de pavo Braedt 480 g S/42.29/kg (Tottus, 2026-11-11) — sin merma, rendimiento 1.00"),
    # P09 entra con la carta v4 (2026-09-24): la res del Philly, laminada en frío y salteada.
    # Rendimiento 0.70 SUPUESTO — hay que medirlo en la primera tanda (ver insumos.py).
    "P09": (*_I.porcion_derivada("P09"), "[COTIZADO] aguja S/25/kg laminada en frío, rendimiento 0.70 SUPUESTO"),
}
# Las que salieron con la carta v4 (2026-09-24): ya no se preparan. Se guardan SOLO para poder
# costear la carta de apertura en comparaciones históricas (SIG_APERTURA, abajo).
PROT_RETIRADA = {
    "P01": (3.15, 6.30, "[COTIZADO] res ~S/20/kg, rendimiento 0.54"),
    "P02": (2.47, 4.95, "[COTIZADO] pollo ~S/17/kg, rendimiento 0.64-0.69"),
}
# ── LA CARTA SALE DE modelo/carta.json (2026-09-24) ───────────────────────────────────
# Que a su vez sale de supabase/functions/_shared/carta.ts, la misma que usan el cliente y el
# servidor (`npm run exportar:carta` la regenera y `check:carta` falla si quedó vieja). Hasta hoy
# este archivo tenía su propia copia —BYO, SIG, BEBIDA, los nombres y quién queda fuera del
# armador— que check_costos.py comparaba con el servidor por regex.
# ⚠ Es la SEMILLA de la carta: en producción mandan `catalog_prices` y `catalog_items`, y un
# cambio de precio no está terminado hasta que la base lo refleje (ver CLAUDE.md).
import json as _json
_CARTA = _json.load(open(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "carta.json"), encoding="utf-8"))
PROT_NOM = {p["id"]: f'{p["nombre"]} // {p["sabor"]}' for p in _CARTA["proteinas"]}
# Quién NO se puede armar en ARMA EL TUYO: lo que la carta marca como exclusivo de un Signature
# o del menú secreto. Se siguen imprimiendo sus filas —el número es real y sirve para decidir si
# vuelven— pero NO cuentan contra el techo.
FUERA_DEL_ARMADOR = {p["id"] for p in _CARTA["proteinas"] if p.get("soloEnSignature") or p.get("soloSecreto")}

# Gramaje de toppings — estándar Subway desde 2026-09-04
# T10 (cebolla blanca salteada, solo Philly): 70 g crudos que quedan en ~40 g. Se costea al
# promedio de vegetales (S/4/kg) y no a su S/3/kg: sobreestima unos centavos, del lado seguro.
TOPS_G = {"T01": 35, "T02": 12, "T03": 7, "T04": 7, "T05": 3, "T06": 7, "T08": 7, "T09": 21, "T10": 70, "T11": 10}

# ── PRECIOS: los de la carta (proteínas del armador y Signatures públicos) ─────────────
BYO = {p["id"]: (p["p15"], p["p30"], p["dbl15"], p["dbl30"]) for p in _CARTA["proteinas"]}
# (nombre, pan, proteína, vegetales, cuántas salsas, queso, precio 15CM, precio 30CM), en el
# orden de la carta y sin el menú secreto, que cambia cada mes desde la base.
SIG = {s["id"]: (s["nombre"], s["pan"], s["prot"], list(s["vegetales"]), len(s["salsas"]), s.get("queso"), s["p15"], s["p30"])
       for s in sorted(_CARTA["signatures"], key=lambda x: x["orden"]) if not s.get("secreto")}
# La carta de APERTURA, retirada el 2026-09-24. No se cobra: queda para comparar (la usa
# menu_clasicos_usa.py como «el menú de hoy» de su análisis).
SIG_APERTURA = {  # catalog_items, fila vigente por item_id
    "SIG01": ("The Original", "B01", "P01", ["T01", "T02", "T03"], 2, None, 20.90, 26.90),
    "SIG02": ("The Marinara", "B01", "P06", ["T01", "T03", "T05"], 1, "C01", 21.90, 28.90),
    "SIG03": ("The Smoke",    "B03", "P05", ["T03", "T02", "T01"], 1, "C02", 23.90, 34.90),
    # Receta rehecha 2026-09-05: original de USA — atún escurrido, mayonesa y pimienta.
    "SIG04": ("The Fresh",    "B01", "P04", [],                     0, None, 20.90, 34.90),
    "SIG06": ("The Teriyaki", "B01", "P02", ["T01", "T06"],        2, None, 19.90, 25.90),
}
BEBIDA = {b["id"]: (f'{b["nombre"]} // {b["sabor"]}', float(b["precio"])) for b in _CARTA["bebidas"]}
# D09 (The Spice // Chai) retirado el 2026-09-06: a medio litro quedaba en 42.5% de costo
# contra 19-32% de las tres infusiones, porque media botella de chai es media botella de
# LECHE (un insumo que se compra) mientras que en las otras el volumen es agua.
# ── COSTO DE LAS BEBIDAS ──────────────────────────────────────────────────────────────
#
# ENVASE: [COTIZADO por el dueño 2026-09-05] S/138 por 200 unidades = **S/0.69 la botella**.
# Era el número que faltaba, y estaba estimado en ~S/1 — o sea 31% más caro de lo real.
#
# INSUMO: ya NO es un número por vaso escrito a mano. El tamaño quedó decidido en MEDIO LITRO
# (el envase real, no el vaso de 350 ml que suponía el recetario) y el insumo se deriva de las
# tandas del RECETARIO.md en `modelo/costo_bebidas.py`, que es donde vive el detalle con el
# origen de cada precio por kilo. Acá se traen los resultados.
#
# Se costea POR BEBIDA y no con un porcentaje plano: The Bloom cuesta 2.5x lo que The Cool y se
# vende al mismo precio, así que un promedio esconde justo la que peor rinde.
# 2026-11-02, dueño: al abrir se vende la botella de 500 ml; la lata espera a la selladora.
ENVASE_BEBIDA = 0.69     # [COTIZADO] S/138 / 200 unidades
BEBIDA_INSUMO = {        # por botella de 500 ml, sin el envase — ver modelo/costo_bebidas.py
    "D06": 1.20, "D07": 0.72, "D08": 0.48,
}
def costo_bebida(code):
    return BEBIDA_INSUMO[code] + ENVASE_BEBIDA
BEBIDA_COSTO_PCT = (sum(costo_bebida(c) for c in BEBIDA_INSUMO)
                    / sum(BEBIDA[c][1] for c in BEBIDA_INSUMO))

RECOMPENSA = {  # catalog_prices, category='reward' — recalibradas el 2026-09-05
    "R02": (20,  "4ta salsa gratis"),
    "R03": (320, "sube a 30CM gratis (tope S/8)"),
    "R04": (160, "doble proteína gratis"),
    "R05": (160, "bebida gratis (tope S/6)"),
    "R06": (400, "sándwich 15CM gratis"),
}

NS_BYO, FQ_BYO = 2, 0.60   # [MÉTODO] el cliente medio pone 2 salsas y 60% pone queso
# 73 g y no 92: salieron el apio (7 g, sin consumidor) y el pepinillo (12 g, cambiado por
# lechuga). El cliente puede llevárselos TODOS, así que esto es el peor caso de costo.
TOPS_BYO_G = 73
MIX15 = 0.80               # [HIPÓTESIS del dueño] 80% de los pedidos en 15CM
CULQI = 0.055
COMBO = 1.00               # descuento sándwich+bebida
OFFPEAK_CAP = 6.00         # tope de la bebida gratis de hora valle
R05_CAP, R03_CAP = 6.00, 8.00
GIFT_PTS_POR_SOL = 40
PLAN_PAGA, PLAN_RECIBE = 95.0, 100.0
COSTO_REFERIDO = 7.65
# El del invitado son 160 desde el 2026-09-13: es el precio de R05 (una bebida), y R05 subió
# de 120 a 160 en la recalibración del 2026-09-05 sin que este número la siguiera.
# COSTO_REFERIDO no cambia — el premio siempre fue la misma bebida, lo que cambió fue su
# etiqueta en puntos.
REF_INVITA, REF_INVITADO = 400, 160


def veg(gramos, i):
    return (gramos if i == 0 else gramos * 2) / 1000 * TOPS_KG

# Precio por kilo DE CADA vegetal (2026-09-30): el promedio de S/4/kg escondía que los encurtidos
# cuestan diez veces lo fresco. La aceituna (T05) salió de la carta ese día.
TOPS_PRECIO = {"T01": _I.TOMATE_KG.valor, "T02": _I.PICKLES_KG.valor, "T03": _I.CEBOLLA_KG.valor,
               "T04": _I.JALAPENO_KG.valor, "T06": _I.PIMIENTO_KG.valor, "T09": _I.LECHUGA_KG.valor,
               "T10": _I.CEBOLLA_KG.valor, "T11": _I.PEPINILLO_KG.valor}
def veg_de(tops, i):
    f = 1 if i == 0 else 2
    return sum(TOPS_G.get(t, 10) * f / 1000 * TOPS_PRECIO.get(t, TOPS_KG) for t in tops if t != "T05")
# El armador al estilo Subway: el peor caso es que el cliente pida TODOS.
# Sin extras (dueño 2026-09-30): pickles (T02) y jalapeño (T04) van INCLUIDOS en el armador y su costo
# lo absorbe el precio de la proteína: el peor caso es que el cliente pida todo.
TOPS_BYO_SUBWAY = ["T09", "T01", "T11", "T06", "T03", "T04", "T02"]


def costo_sig(sid, i, carta=None):
    _n, base, p, tops, ns, queso, _p15, _p30 = (carta or SIG)[sid]
    c = {**PROT_RETIRADA, **PROT}[p][i] + PAN[base][i] + EMPAQUE + SALSA[i] * ns + veg_de(tops, i)
    if queso:
        c += QUESO_POR.get(queso, QUESO_AMER)[i]
    return c


# El pan con el que se tasa el armador: el que no suma recargo (sale de la carta, no se escribe).
PAN_BASE = next(x["id"] for x in _CARTA["panes"] if not x.get("recargo"))


def costo_byo(p, i, pan=None):
    return (PROT[p][i] + PAN[pan or PAN_BASE][i] + EMPAQUE + SALSA[i] * NS_BYO
            + veg_de(TOPS_BYO_SUBWAY, i) + QUESO[i] * FQ_BYO)


def fila(nombre, precio, costo, nota=""):
    pct = costo / precio if precio else float('inf')
    marca = "  <-- PASA EL TECHO" if pct > TECHO else ""
    return (f"  {nombre:<34} {precio:>7.2f} {costo:>7.2f} {precio-costo:>8.2f} "
            f"{pct*100:>7.1f}%{marca}{nota}"), pct


def cab(t):
    print(f"\n  {t}")
    print(f"  {'':<34} {'precio':>7} {'costo':>7} {'deja':>8} {'costo %':>8}")
    print("  " + "-" * 76)


def sep(t=''):
    print('\n' + '=' * 92)
    if t:
        print(t.center(92)); print('=' * 92)


if __name__ == "__main__":
    sep('SND//WCH — RENTABILIDAD DE CADA PARTE DEL NEGOCIO')
    print(f"""
  Precios y recetas leidos de `catalog_prices` y `catalog_items` (la base) el 2026-09-05,
  no de los literales del codigo. Techo acordado con el dueno: costo de insumos+empaque
  <= {TECHO*100:.0f}% del precio. Mas alto es PEOR.
""")

    malos = []

    # ── 1. SIGNATURES ─────────────────────────────────────────────────────────────────
    sep('1 · LOS 5 SIGNATURES')
    cab("15CM")
    for sid in SIG:
        n, _b, _p, _t, _ns, _q, p15, _p30 = SIG[sid]
        ln, pct = fila(f"{sid} {n}", p15, costo_sig(sid, 0))
        print(ln)
        if pct > TECHO:
            malos.append((f"{sid} {n} 15CM", pct))
    cab("30CM")
    for sid in SIG:
        n, _b, _p, _t, _ns, _q, _p15, p30 = SIG[sid]
        ln, pct = fila(f"{sid} {n}", p30, costo_sig(sid, 1))
        print(ln)
        if pct > TECHO:
            malos.append((f"{sid} {n} 30CM", pct))

    # ── 2. ARMA EL TUYO ───────────────────────────────────────────────────────────────
    armables = [p for p in BYO if p not in FUERA_DEL_ARMADOR]
    sep(f'2 · ARMA EL TUYO — {len(armables)} proteinas armables')
    def nom(p):
        # Las que no se pueden armar se imprimen igual, marcadas: el numero sirve para
        # decidir si vuelven, pero no puede leerse como si estuviera a la venta.
        return PROT_NOM[p] + (" (fuera del armador)" if p in FUERA_DEL_ARMADOR else "")
    cab("15CM")
    for p in BYO:
        ln, pct = fila(nom(p), BYO[p][0], costo_byo(p, 0))
        print(ln)
        if pct > TECHO and p not in FUERA_DEL_ARMADOR:
            malos.append((f"BYO {PROT_NOM[p]} 15CM", pct))
    cab("30CM")
    for p in BYO:
        ln, pct = fila(nom(p), BYO[p][1], costo_byo(p, 1))
        print(ln)
        if pct > TECHO and p not in FUERA_DEL_ARMADOR:
            malos.append((f"BYO {PROT_NOM[p]} 30CM", pct))

    cab("DOBLE PROTEINA (el recargo contra lo que cuesta la porcion extra)")
    for p in BYO:
        for i, et in ((0, "15CM"), (1, "30CM")):
            precio = BYO[p][2 + i]
            ln, pct = fila(f"{nom(p)} {et}", precio, PROT[p][i])
            print(ln)
            if pct > TECHO and p not in FUERA_DEL_ARMADOR:
                malos.append((f"doble {PROT_NOM[p]} {et}", pct))

    # ── 3. BEBIDAS ────────────────────────────────────────────────────────────────────
    sep(f'3 · LAS {len(BEBIDA)} BEBIDAS')
    print(f"""
  EL ENVASE YA ESTA COTIZADO Y COMPRADO (dueno 2026-09-05): S/138 por 200 unidades = S/0.69
  la botella, y el tamano ya esta decidido: MEDIO LITRO. Con los dos datos, el insumo se
  deriva de las tandas del RECETARIO.md en modelo/costo_bebidas.py, que trae el origen de
  cada precio por kilo. Lo que sigue [ESTIMADO] es el precio de las hierbas, que pesa mucho
  menos que el envase. Promedio ponderado: {BEBIDA_COSTO_PCT*100:.1f}% de costo.

  El envase es la MITAD del costo de una infusion y NO escala con el volumen: por eso pasar
  de 350 ml a 500 ml sube el costo mucho menos de lo que parece (The Cool: +2.4 puntos por
  43% mas de bebida). Es la palanca mas barata de valor percibido que tiene el negocio.
""")
    cab("a precio de carta")
    for d, (n, pr) in BEBIDA.items():
        ln, _ = fila(n, pr, costo_bebida(d))
        print(ln)
    # ⚠ EL COMBO NO SALE DE LA BEBIDA, Y ESTA TABLA HACIA CREER QUE SI (corregido 2026-09-12).
    # `cartComboDiscount()` se resta del TOTAL del carrito (cartFinalTotal = cartBaseTotal -
    # cartStackedDiscount), no del precio de la bebida. Restarselo aca a la bebida es UNA
    # ATRIBUCION, no un hecho: la contribucion del pedido es identica se le cargue a la bebida
    # o al sandwich.
    #
    # No es un detalle de presentacion. Esta tabla llevo a proponer "mover el combo al
    # sandwich" como una mejora de margen de 4-8 puntos por bebida — y esa mejora NO EXISTE:
    # mover un descuento de una linea a otra en una cuenta que se suma entera no cambia nada.
    # Un modelo que atribuye un descuento a un producto tiene que decir que lo esta
    # atribuyendo, o alguien va a tomar una decision sobre su propia contabilidad.
    cab(f"si el combo (-S/{COMBO:.0f}) se le carga ENTERO a la bebida")
    print("  (atribucion, no hecho: el descuento sale del TOTAL del pedido. Ver nota abajo.)")
    for d, (n, pr) in BEBIDA.items():
        ln, pct = fila(n, pr - COMBO, costo_bebida(d))
        print(ln)
    print("""
  Por que se muestra igual: es el PEOR caso contable de la bebida, y sirve para saber si el
  combo puede llegar a comerse lo que deja. A S/2 si pasaba — THE MIDNIGHT en combo dejaba
  -S/0.31, o sea que el par sandwich+bebida rendia MENOS que el sandwich solo, y por eso el
  combo bajo a S/1 el 2026-08-22. Hoy ninguna bebida pasa el techo ni con el combo entero
  encima, asi que el mecanismo esta sano.
  Lo que NO se puede concluir de esta tabla es que haya margen que recuperar moviendo el
  descuento: el sandwich y la bebida van en la misma cuenta.""")

    # ── 4. LOS MECANISMOS QUE REGALAN ─────────────────────────────────────────────────
    sep('4 · LOS MECANISMOS QUE REGALAN — cuanto cuesta cada uno de verdad')
    print(f"""
  Un punto se gana 1:1 por sol gastado. Asi que "cuantos soles hay que gastar para ganarse
  esto" es el descuento efectivo que el programa entrega. Se compara contra lo que a nosotros
  nos CUESTA honrarlo, que es lo unico que sale del bolsillo.
""")
    print(f"  {'recompensa':<34} {'puntos':>7} {'nos cuesta':>11} {'= descuento':>12} {'pts/sol':>9}")
    print("  " + "-" * 78)

    costo_r = {
        "R02": SALSA[0],
        # Peor caso sobre las proteínas del armador de HOY, no sobre una escrita a mano: la que
        # más cuesta honrar es la que decide si la recompensa sale cara.
        "R03": max(costo_byo(p, 1) - costo_byo(p, 0) for p in BYO if p not in FUERA_DEL_ARMADOR),
        "R04": max(PROT[p][0] for p in BYO if p not in FUERA_DEL_ARMADOR),
        "R05": max(costo_bebida(c) for c in BEBIDA_INSUMO),   # la bebida más cara de costear
        "R06": max(costo_byo(p, 0) for p in BYO if p not in FUERA_DEL_ARMADOR),
    }
    for r, (pts, desc) in RECOMPENSA.items():
        c = costo_r[r]
        print(f"  {desc:<34} {pts:>7} {c:>11.2f} {c/pts*100:>11.2f}% {pts/max(c,0.01):>9.1f}")
    print(f"""
  La ultima columna es la "tasa de cambio" del programa: cuantos puntos cuesta cada sol de
  costo real. Si dos recompensas tienen tasas muy distintas, el cliente racional canjea
  siempre la mas barata y las otras son decorado.
""")

    # ── 5. LOS MECANISMOS QUE MUEVEN DINERO ──────────────────────────────────────────
    sep('5 · CREDITO, PLAN SEMANAL Y TARJETA DE REGALO')
    culqi_plan = PLAN_PAGA * CULQI
    print(f"""
  PLAN SEMANAL — paga S/{PLAN_PAGA:.0f} hoy, recibe S/{PLAN_RECIBE:.0f} de saldo.
     Entra ............ S/{PLAN_PAGA:>7.2f}
     Comision Culqi ... S/{culqi_plan:>7.2f}   (se cobra SIEMPRE con tarjeta)
     Entra limpio ..... S/{PLAN_PAGA-culqi_plan:>7.2f}
     Compromiso ....... S/{PLAN_RECIBE:>7.2f} de consumo futuro
     Descuento real ... {(1-(PLAN_PAGA-culqi_plan)/PLAN_RECIBE)*100:>7.1f}%  sobre todo lo que compre con ese saldo

     Es un descuento del {(1-(PLAN_PAGA-culqi_plan)/PLAN_RECIBE)*100:.1f}% a cambio de cobrar por adelantado. Con el costo de
     insumos al {TECHO*100:.0f}%, el pedido pagado con ese saldo sigue dejando margen — pero el descuento
     sale ENTERO de la contribucion, igual que cualquier promo.

  TARJETA DE REGALO — {GIFT_PTS_POR_SOL} puntos = S/1 de saldo para otro cliente.
     No entra plata: se convierten puntos ya ganados en credito. Cuesta {100/GIFT_PTS_POR_SOL:.1f}% de lo
     que el cliente gasto para ganar esos puntos. Es la misma tasa que R05 y R06, o sea
     coherente — y es la unica recompensa que ademas TRAE un cliente nuevo.

  CREDITO REGALADO — mueve saldo entre clientes, sin costo extra. Neutro.

  REFERIDO — {REF_INVITA} pts a quien invita + {REF_INVITADO} al invitado = S/{COSTO_REFERIDO:.2f} de costo real.
     Contra un CAC pagado de ~S/17.87, el referido cuesta 43% de lo que cuesta comprar el
     mismo cliente en Meta. Es el canal mas barato que tiene el negocio.
""")

    # ── 6. DELIVERY ──────────────────────────────────────────────────────────────────
    sep('6 · DELIVERY — pass-through, verificado')
    print("""
  El cliente paga el envio y el dueno se lo paga al motorizado. El negocio no gana ni
  subsidia. Dos detalles que lo mantienen en cero y que NO hay que romper:
     · En pago con tarjeta la tarifa se "engorda" por la comision de Culqi, para que el 5.5%
       no se coma el pass-through. Sin eso, cada envio con tarjeta perderia ~5.5% del flete.
     · El redondeo va hacia ARRIBA y `billableKm` devuelve null (nunca 0) cuando no puede
       medir: un 0 le cobraria el minimo a alguien a 10 km y esa diferencia la paga el dueno.

  CONCLUSION: el delivery esta bien construido y no es donde se pierde plata. Lo que SI hay
  que vigilar es que `orders.delivery_km` se compare de verdad contra lo que el motorizado
  cobro ese dia — la columna existe justo para eso y nadie la ha mirado todavia.
""")

    # ── 7. LO QUE SANGRA ─────────────────────────────────────────────────────────────
    sep('7 · LO QUE PASA EL TECHO, EN ORDEN')
    if not malos:
        print("\n  Nada pasa el techo.\n")
    else:
        print(f"\n  {'parte':<40} {'costo %':>9}  {'cuanto se pasa':>15}")
        print("  " + "-" * 70)
        for n, p in sorted(malos, key=lambda x: -x[1]):
            print(f"  {n:<40} {p*100:>8.1f}% {(p-TECHO)*100:>14.1f} pts")
    print(f"""
  ⚠ NADA DE ESTO SE ARREGLA CON PUBLICIDAD. Al contrario: la publicidad multiplica el
  volumen de lo que ya esta mal. Por eso hacer rentable cada parte va ANTES de gastar en
  captar, y no despues.
""")
