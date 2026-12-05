/* Catálogo, cartera de clientes y zonas de reparto.
   Los datos salen del catálogo de productos y del registro de clientes de la empresa.

   LOGOS: los originales están en img/logo-clientes/ y los normalizados (recortados,
   con fondo transparente y a tamaño uniforme) en img/clientes/<id>.png.
   Para agregar uno nuevo, ver site/tools/README.md */

/* El orden de este arreglo es el orden en que salen las tarjetas con el filtro
   "Todo": primero el pollo entero, después el trozado y el resto. */
const PRODUCTOS = [
  /* ---------- POLLO ENTERO ---------- */
  {
    id: 'pollo-abierto', nombre: 'Pollo abierto', cat: 'entero',
    desc: 'Pollo fresco beneficiado de 2.2 kg a 2.75 kg. Incluye cabeza, patas, hígado, molleja y corazón.'
  },
  {
    id: 'pollo-abierto-especial', nombre: 'Pollo abierto especial', cat: 'entero',
    desc: 'Pollo fresco beneficiado de 2.1 kg a 2.65 kg. No incluye patas ni cabeza. Incluye hígado, molleja y corazón.'
  },
  {
    id: 'pollo-carcaza', nombre: 'Pollo carcaza', cat: 'entero', img: 'pollo-abierto-especial',
    desc: 'Pollo fresco beneficiado de 2 kg a 2.5 kg. No incluye patas, cabeza, hígado, molleja ni corazón.'
  },

  /* ---------- TROZADO ---------- */
  {
    id: 'pechuga-completa', nombre: 'Pechuga completa', cat: 'trozado', destacado: true,
    desc: 'Pechuga de pollo fresco que incluye alas y espinazo.'
  },
  {
    id: 'pechuga-especial', nombre: 'Pechuga especial', cat: 'trozado', destacado: true,
    desc: 'Pechuga de pollo fresco. No incluye alas ni espinazo.'
  },
  {
    id: 'pechuga-sin-alas-simple', nombre: 'Pechuga sin alas simple', cat: 'trozado',
    desc: 'Pechuga de pollo fresco que no incluye alas. Incluye espinazo.'
  },
  {
    id: 'pechuga-deshuesada', nombre: 'Pechuga deshuesada', cat: 'trozado', destacado: true,
    desc: 'Pechuga de pollo fresco deshuesada y sin piel. No incluye alas ni espinazo.'
  },
  {
    id: 'pierna-con-encuentro-simple', nombre: 'Pierna con encuentro simple', cat: 'trozado',
    desc: 'Entrepierna y pierna de pollo fresca que incluye espinazo.'
  },
  {
    id: 'pierna-con-encuentro', nombre: 'Pierna con encuentro', cat: 'trozado', destacado: true,
    desc: 'Entrepierna y pierna de pollo fresca que no incluye espinazo.'
  },
  {
    id: 'encuentro-simple', nombre: 'Encuentro simple', cat: 'trozado',
    desc: 'Entrepierna de pollo fresca que incluye espinazo.'
  },
  {
    id: 'encuentro', nombre: 'Encuentro', cat: 'trozado',
    desc: 'Entrepierna de pollo fresca sin espinazo.'
  },
  {
    id: 'encuentro-deshuesado', nombre: 'Encuentro deshuesado', cat: 'trozado',
    desc: 'Entrepierna de pollo fresca sin hueso.'
  },
  {
    id: 'pierna', nombre: 'Pierna', cat: 'trozado',
    desc: 'Pierna de pollo fresca.'
  },
  {
    id: 'pierna-deshuesada', nombre: 'Pierna deshuesada', cat: 'trozado',
    desc: 'Pierna de pollo fresca sin hueso.'
  },
  {
    id: 'ala', nombre: 'Ala', cat: 'trozado', destacado: true,
    desc: 'Ala de pollo fresca. También la preparamos sin punta.'
  },

  /* ---------- MENUDENCIA ---------- */
  {
    id: 'menudencia', nombre: 'Menudencia', cat: 'menudencia',
    desc: 'El juego de menudencia incluye hígado, molleja, corazón, cuello y patas.'
  },

  /* ---------- GALLINA ---------- */
  {
    id: 'gallina-doble-abierta', nombre: 'Gallina doble abierta', cat: 'gallina',
    desc: 'Gallina doble fresca entera. Incluye cabeza, patas, hígado, molleja y corazón.'
  },
  {
    id: 'gallina-marron-abierta', nombre: 'Gallina marrón abierta', cat: 'gallina',
    desc: 'Gallina marrón fresca entera. Incluye cabeza, patas, hígado, molleja y corazón.'
  },

  /* ---------- VIVO ---------- */
  {
    id: 'pollo-vivo', nombre: 'Pollo vivo', cat: 'vivo',
    desc: 'Pollo Redondos vivo traído de granja el mismo día. Para avícolas, distribuidores y puestos de mercado. Cantidad y frecuencia según tu operación.'
  }
];

const CATEGORIAS = {
  trozado: 'Trozado',
  entero: 'Pollo entero',
  gallina: 'Gallina',
  menudencia: 'Menudencia',
  vivo: 'Pollo vivo'
};

/* Cartera de clientes. Sólo los que tienen logo: el muro es una pared de marcas,
   no un listado. Cada uno lleva su nombre debajo porque varios logos son
   ilegibles al tamaño del cuadro.
   Se publica sólo el nombre comercial: ningún RUC, dirección ni contacto de cliente.
   La extensión del archivo y si llena el cuadro los resuelve js/logos.js (generado). */
const CLIENTES = [
  /* ===== RESTAURANTES, CADENAS Y CAFÉS ===== */
  { id: 'rustica', nombre: 'Rústica', cat: 'restaurante' },
  { id: 'la-22-sangucheria', nombre: 'La 22 Sanguchería', cat: 'restaurante' },
  { id: 'wok-hey', nombre: 'Wok Hey', cat: 'restaurante' },
  { id: 'pancho-fierro', nombre: 'Pancho Fierro', cat: 'restaurante' },
  { id: 'casa-tambo', nombre: 'Casa Tambo', cat: 'restaurante' },
  { id: 'izakaya', nombre: 'Izakaya', cat: 'restaurante' },
  { id: 'chifa-lung-fung', nombre: 'Chifa Lung Fung', cat: 'restaurante' },
  { id: 'el-piombino', nombre: 'El Piombino', cat: 'restaurante' },
  { id: 'gran-parrillada-timbo', nombre: 'Parrillada Timbó', cat: 'restaurante' },
  { id: 'kazan-fire-ramen', nombre: 'Kazan Ramen', cat: 'restaurante' },
  { id: 'sam-sam-kfc', nombre: 'Sam Sam', cat: 'restaurante' },
  { id: 'nuevo-mundo', nombre: 'Nuevo Mundo', cat: 'restaurante' },
  { id: 'la-mora', nombre: 'La Mora Pastelería', cat: 'restaurante' },
  { id: 'carnal', nombre: 'Carnal Prime Steakhouse', cat: 'restaurante' },
  { id: 'shimaya', nombre: 'Shimaya Ramen', cat: 'restaurante' },
  { id: 'hikari', nombre: 'Hikari', cat: 'restaurante' },
  { id: 'anime-cuore', nombre: 'Anima e Cuore', cat: 'restaurante' },
  { id: 'fauna', nombre: 'Fauna', cat: 'restaurante' },
  { id: 'shi-nua', nombre: 'Shi Nua', cat: 'restaurante' },
  { id: 'zensushi', nombre: 'Zen Sushi', cat: 'restaurante' },
  { id: 'los-caporales-chicken', nombre: 'Los Caporales', cat: 'restaurante' },
  { id: 'la-tradicional-88', nombre: 'La Tradicional Sanguchería', cat: 'restaurante' },
  { id: 'lai-lai', nombre: 'Lai Lai Chifa', cat: 'restaurante' },
  { id: 'sumaq-berlin', nombre: 'Sumaq Berlín', cat: 'restaurante' },
  { id: 'el-rancho-peruano', nombre: 'El Rancho Peruano', cat: 'restaurante' },
  { id: 'casamama', nombre: 'Kasa Mama', cat: 'restaurante' },
  { id: 'master-kong', nombre: 'Master Kong', cat: 'restaurante' },
  { id: 'chifa-imperio', nombre: 'Chifa Imperio', cat: 'restaurante' },
  { id: 'chifa-felicidad', nombre: 'Chifa Felicidad', cat: 'restaurante' },
  { id: 'song-chifa', nombre: 'Song Chifa', cat: 'restaurante' },
  { id: 'komakai', nombre: 'Komakai Sushi Bar', cat: 'restaurante' },
  { id: 'massala', nombre: 'Massala', cat: 'restaurante' },
  { id: 'sopa-king', nombre: 'Sopa King', cat: 'restaurante' },

  /* ===== CONCESIONARIAS, CATERING Y COMEDORES ===== */
  { id: 'marcelos-catering', nombre: "Marcelo's Catering", cat: 'concesionaria' },
  { id: 'alesar', nombre: 'Alesar', cat: 'concesionaria' },
  { id: 'la-delicia', nombre: 'La Delicia', cat: 'concesionaria' },
  { id: 'nutripasion', nombre: 'Nutripasión', cat: 'concesionaria' },
  { id: 'alpa-food', nombre: 'Allpa Food', cat: 'concesionaria' },

  /* ===== CASINOS ===== */
  { id: 'casino-hollywood', nombre: 'Casino Hollywood', cat: 'casino' },
  { id: 'casino-golden-palace', nombre: 'Casino Golden Palace', cat: 'casino' },
  { id: 'casino-copacabana', nombre: 'Casino Copacabana', cat: 'casino' },
  { id: 'casino-silver-moon', nombre: 'Casino Silver Moon', cat: 'casino' },
  { id: 'casino-magic-city', nombre: 'Casino Magic City', cat: 'casino' },
  { id: 'casino-palace', nombre: 'Casino Palace', cat: 'casino' },
  { id: 'newport-capital', nombre: 'Newport Capital', cat: 'casino' },

  /* ===== CLUBES Y ENTRETENIMIENTO ===== */
  { id: 'lucky-seven', nombre: 'Lucky Seven Karaoke', cat: 'entretenimiento' },
  { id: 'paraiso-huachipa', nombre: 'El Paraíso de Huachipa', cat: 'entretenimiento' },
  { id: 'club-san-juan', nombre: 'Club San Juan', cat: 'entretenimiento' },
  { id: 'country-club-el-bosque', nombre: 'Country Club El Bosque', cat: 'entretenimiento' },

  /* ===== COLEGIOS, UNIVERSIDADES Y HOSPITALES ===== */
  { id: 'juan-xxiii', nombre: 'I.E.P. Peruano Chino Juan XXIII', cat: 'institucion' },
  { id: 'universidad-de-lima', nombre: 'Universidad de Lima', cat: 'institucion' },
  { id: 'cayetano-heredia', nombre: 'Universidad Cayetano Heredia', cat: 'institucion' },
  { id: 'universidad-del-pacifico', nombre: 'Universidad del Pacífico', cat: 'institucion' },
  { id: 'unmsm', nombre: 'Universidad Nacional Mayor de San Marcos', cat: 'institucion' },
  { id: 'upc', nombre: 'Universidad Peruana de Ciencias Aplicadas', cat: 'institucion' },
  { id: 'hospital-rebagliati', nombre: 'Hospital Rebagliati', cat: 'institucion' },
  { id: 'hospital-almenara', nombre: 'Red Prestacional Almenara', cat: 'institucion' },

  /* ===== PANADERÍAS Y PASTELERÍAS ===== */
  { id: 'sha-panaderia', nombre: 'SHA Panadería Pastelería', cat: 'panaderia' },
  { id: 'panaderia-vinantino', nombre: 'Vinantino', cat: 'panaderia' },
  { id: 'la-cajita-del-pan', nombre: 'La Cajita del Pan', cat: 'panaderia' },

  /* ===== EMPRESAS ===== */
  { id: 'euroshop', nombre: 'Euroshop', cat: 'empresa' }
];

const DISTRITOS = [
  'San Miguel', 'Pueblo Libre', 'Magdalena del Mar', 'Jesús María', 'Lince',
  'Cercado de Lima', 'Breña', 'La Victoria', 'El Agustino', 'San Borja',
  'San Isidro', 'Miraflores', 'Surquillo', 'Santiago de Surco', 'La Molina',
  'Chorrillos', 'Ate', 'Vitarte', 'Santa Clara', 'Santa Anita',
  'Huaycán', 'Chaclacayo', 'Chosica', 'Huachipa', 'Campoy',
  'San Juan de Lurigancho', 'Comas', 'Callao', 'Bellavista'
];
