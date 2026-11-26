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

## Robot de Instagram
`.github/workflows/instagram.yml` corre **cada hora** (y a mano desde *Actions → Robot de Instagram → Run workflow*). Lee las últimas 12 publicaciones de **@depositojhongomez**, baja las fotos a `img/ig/` y escribe `instagram.json`. La app las muestra en **Lo último en Instagram**, marca como *NUEVO* lo de las últimas 48 horas y, si el texto trae un precio (`$29.500`), lo pone solo en **Ofertas** (con cuenta regresiva si dice "hasta el 30 de noviembre").

- **Conexión oficial (recomendada):** el depósito pone su Instagram como cuenta profesional y autoriza la app de Meta; el token se guarda en *Settings → Secrets and variables → Actions* con el nombre `IG_TOKEN`. Así el robot no depende de que Instagram deje leer el perfil público.
- **Sin token:** el robot intenta leer el perfil público. Si Instagram lo bloquea una hora, no borra nada: deja la información anterior y vuelve a intentar.
