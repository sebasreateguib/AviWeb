# Sitio web — Servicios Avícolas Santa Clara E.I.R.L.

Sitio estático (HTML + CSS + JS, sin dependencias ni build). Se publica subiendo la
carpeta tal cual a cualquier hosting.

```
site/
├─ index.html          página completa
├─ css/styles.css      estilos (paleta tomada del logo y del catálogo impreso)
├─ js/data.js          ← productos, clientes y distritos. Aquí se edita el contenido.
├─ js/logos.js         GENERADO por tools/ — formato de cada logo. No editar.
├─ js/main.js          filtros, muro de clientes, cotizador y formulario
├─ img/
│  ├─ logo.png         logo recortado del catálogo, con fondo transparente
│  ├─ productos/       18 fotos (17 extraídas de Productos.pdf + foto de pollo vivo)
│  ├─ clientes/        61 logos normalizados, listos para la web
│  └─ logo-clientes/   originales de los logos (NO se publica)
└─ tools/              script que normaliza los logos (NO se publica)
```

Lo que se sube al hosting pesa **3.2 MB**; `tools/` e `img/logo-clientes/` se quedan
fuera (ver `.deployignore`). Los logos y las fotos cargan en diferido, así que la primera
pantalla baja bastante menos que eso.

## Ver el sitio en local

```
npx http-server . -p 8123 -c-1
```
y abrir <http://127.0.0.1:8123>. También funciona abriendo `index.html` directo en el
navegador.

## Cómo editar lo que más se va a mover

**Productos** — `js/data.js`, arreglo `PRODUCTOS`. Cada producto necesita `id` (que debe
coincidir con el nombre del archivo en `img/productos/`), `nombre`, `cat` y `desc`.
`destacado: true` le pone la etiqueta roja "Más pedido".

**Clientes** — `js/data.js`, arreglo `CLIENTES`: **61 marcas, todas con logo**. Cada una se
muestra en un cuadro cuadrado idéntico con el nombre debajo, porque varios logos son
ilegibles a ese tamaño. Se publica **sólo el nombre comercial**: ningún RUC, dirección ni
teléfono de cliente aparece en el sitio.

El muro arranca recortado y se expande con el botón "Ver las N marcas", porque 61 logos
seguidos son demasiado scroll en celular.

**Logos de clientes** — para agregar uno nuevo, ver `tools/README.md`. Resumen: pones el
archivo original en `img/logo-clientes/`, lo registras en `tools/logo-map.json`, agregas el
cliente a `js/data.js` y corres el script, que recorta el fondo, uniformiza el tamaño, elige
el mejor formato y regenera `js/logos.js`.

**Zonas de reparto** — `js/data.js`, arreglo `DISTRITOS`.

**Número de WhatsApp** — está en `js/main.js` (constante `WA`, arriba del todo) y en los
enlaces `wa.me/51970378109` de `index.html`. Si cambia el número, hay que reemplazarlo en
ambos sitios.

## Cómo funciona el cotizador

El visitante marca productos en el catálogo, ajusta los kilos en la barra inferior y al
enviar se abre WhatsApp con el pedido ya redactado. No hay servidor ni base de datos:
todo llega como mensaje de WhatsApp al 970 378 109.

El formulario de contacto funciona igual (arma el mensaje y abre WhatsApp), así que el
sitio se puede alojar en hosting estático sin backend.

## Publicar

Cualquiera de estas opciones sirve, la carpeta pesa 1.5 MB:

- **Netlify / Vercel / Cloudflare Pages** — arrastrar la carpeta `site/`. Gratis, con HTTPS.
- **Hosting propio** — subir el contenido de `site/` a `public_html/` por FTP.

El dominio `sascperu.com` (el del correo de la empresa) es el que está declarado en las
metaetiquetas y en el JSON-LD. Si se publica en otro dominio, actualizar `<link rel="canonical">`
y `og:url` en `index.html`.

## Pendientes que dependen de la empresa

- Logos de los clientes que faltan. El muro muestra sólo los 61 que tienen logo; los demás
  clientes del registro quedaron fuera a propósito. Cuando consigas más logos, se agregan
  siguiendo `tools/README.md`.
- Confirmar horario de atención de pedidos y pedido mínimo por zona (hoy la web lo deja
  abierto a consulta en las preguntas frecuentes).
