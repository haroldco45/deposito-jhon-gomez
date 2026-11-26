# Depósito Jhon Gómez · App de pedidos

PWA para **Depósito Jhon Gómez** (víveres y abarrotes, por mayor y al detal), Calle 16 # 8-60, Sahagún, Córdoba.

- Sección **Hoy** con fecha y hora de Colombia y ofertas vigentes
- **Ofertas** con cuenta regresiva (se cambian editando `ofertas.json`)
- **Catálogo** con buscador, categorías y modo *Al detal / Por mayor*
- Pedido que se envía armado al WhatsApp **320 565 5447**
- Español / English, funciona sin señal (instalable)

## Cambiar las ofertas
Edite `ofertas.json` en GitHub: título, detalle, precio, foto (`img/...`) y fecha de vencimiento (`vence`, hora Colombia `-05:00`; vacío = hasta agotar existencias). La app las trae sola al abrir o con el botón *Actualizar*.

Si cambia fotos o archivos del diseño, suba la versión en `sw.js` (`djg-v1` → `djg-v2`).

---
Desarrollada por **Vibras Positivas HM** — Derechos de Autor Reservados.
