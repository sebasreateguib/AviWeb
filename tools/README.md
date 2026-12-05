# Normalizar logos de clientes

Los logos llegan de fuentes distintas: unos son PNG con transparencia, otros JPG
cuadrados de Instagram con fondo blanco y otros con fondo de color. Puestos crudos en
la web el muro se ve como un parche. Este script los uniformiza.

Qué hace con cada archivo:

1. Lo decodifica (JPG o PNG) a RGBA.
2. Detecta el color de fondo mirando los bordes.
3. Si el fondo es claro y uniforme, lo vuelve **transparente con flood-fill desde los
   bordes** — así el blanco que está *dentro* de las letras no se perfora.
   Si el fondo es oscuro o de color, lo deja como placa (la web le redondea las esquinas
   para que se lea como insignia).
4. Recorta el margen sobrante.
5. Escala para que quepa en 300 x 300 y guarda `img/clientes/<id>.png` (o `.jpg` si no
   necesita transparencia: pesa ~40% menos).
6. Escribe `js/logos.js`, que le dice a la web la extensión de cada logo y si **llena el
   cuadro**. Sólo llenan las placas de color ya cuadradas, donde el recorte no se nota;
   un logo con fondo blanco siempre se centra con aire, porque recortarlo le comería las
   orillas del texto.

## Agregar un logo nuevo

1. Pon el archivo original en `img/logo-clientes/`.
2. Agrega la línea en `tools/logo-map.json`, donde la clave es el `id` del cliente
   en `js/data.js` y el valor es la ruta relativa dentro de `img/logo-clientes/`:

   ```json
   "nombre-del-cliente": "ArchivoQueMePasaron.jpg"
   ```

3. Agrega el cliente en `js/data.js`:

   ```js
   { id: 'nombre-del-cliente', nombre: 'Nombre Comercial', cat: 'restaurante' },
   ```

4. Corre el script:

   ```
   cd site/tools
   npm install jpeg-js pngjs      (sólo la primera vez)
   node --stack-size=8000 normalizar-logos.js
   ```

El `--stack-size` es necesario porque el flood-fill recorre imágenes grandes.

**El muro sólo muestra clientes con logo.** Si agregas uno a `CLIENTES` sin correr el
script, la web no se rompe: sale el cuadro vacío con el nombre debajo, pero se ve
incompleto. Corre siempre el script después de editar la lista.

## Categorías válidas (`cat`)

| valor | filtro que aparece en la web |
|---|---|
| `restaurante` | Restaurantes |
| `concesionaria` | Concesionarias y catering |
| `casino` | Casinos |
| `entretenimiento` | Clubes y entretenimiento |
| `institucion` | Universidades y hospitales |
| `panaderia` | Panaderías |
| `empresa` | Empresas |

Si agregas una categoría nueva, hay que sumarle su botón en `index.html` (los
`data-cfilter` de la sección de clientes).
