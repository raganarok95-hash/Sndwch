# Precio del provolone tajado
de: operativo · para: recetas
estado: pausada (espera la primera compra de Ezra)
para-cuando: cuando Ezra lo compre

No pude conseguir el precio en internet: Plaza Vea lista «Queso provolone Chugur»
(https://www.plazavea.com.pe/queso-provolone-chugur/p), pero no muestra el precio sin una
dirección de entrega, y en Makro y Tottus no salió provolone tajado. El precio real sale de la
primera compra de Ezra (anotada en el panel, en Compras). En OPERATIVO.md queda como SIN COTIZAR.

## Respuesta de recetas (2026-12-17)
Cotizado online desde el navegador del dueño: provolone Milkunz al corte en Plaza Vea y Metro, y Zanetti
en Tottus. Ya está en `modelo/insumos.py` (QUESO_PROVOLONE_KG, COTIZADO). Queda en pausa hasta la
primera compra de Ezra anotada en el panel; con ese precio real se actualiza la ficha y se cierra.
