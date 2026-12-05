/* Normaliza los logos de clientes:
   1. decodifica jpg/png a RGBA
   2. detecta el color de fondo por los bordes
   3. si el fondo es claro y uniforme -> lo vuelve transparente con flood-fill
      desde los bordes (así el blanco DENTRO de las letras no se perfora)
   4. recorta el margen sobrante
   5. escala para encajar en 480x240 y guarda PNG
*/
const fs = require('fs');
const path = require('path');
const jpeg = require('jpeg-js');
const { PNG } = require('pngjs');

const SITE = path.resolve(__dirname, '..');
const SRC = path.join(SITE, 'img/logo-clientes');   // originales tal como llegaron
const OUT = path.join(SITE, 'img/clientes');        // normalizados que usa la web
fs.mkdirSync(OUT, { recursive: true });

const MAP = require(path.join(__dirname, 'logo-map.json'));

// tolerancia por canal al comparar contra el color de fondo detectado
const BG_TOL = 26;

function decode(file) {
  const buf = fs.readFileSync(file);
  const ext = path.extname(file).toLowerCase();
  if (ext === '.png') {
    const p = PNG.sync.read(buf);
    return { w: p.width, h: p.height, data: Buffer.from(p.data) };
  }
  const j = jpeg.decode(buf, { useTArray: true, formatAsRGBA: true, tolerantDecoding: true });
  return { w: j.width, h: j.height, data: Buffer.from(j.data) };
}

/* Muchos originales traen la fila/columna del borde contaminada por el ringing del
   JPEG (p.ej. una placa 28,28,28 cuyo primer renglón llega en 84,84,84). Ese anillo
   engaña tanto a borderColor como a las semillas del flood-fill, así que se recorta
   antes de analizar: 2px sobre logos de 150px o más no se notan. */
function inset(img, n) {
  const { w, h, data } = img;
  if (w <= n * 4 || h <= n * 4) return img;
  const nw = w - n * 2, nh = h - n * 2;
  const out = Buffer.alloc(nw * nh * 4);
  for (let y = 0; y < nh; y++) {
    data.copy(out, y * nw * 4, ((y + n) * w + n) * 4, ((y + n) * w + n + nw) * 4);
  }
  return { w: nw, h: nh, data: out };
}

function borderColor(img) {
  const { w, h, data } = img;
  const samples = [];   // sólo los píxeles opacos del borde
  let total = 0, trans = 0;
  const push = (x, y) => {
    const i = (y * w + x) * 4;
    total++;
    if (data[i + 3] > 8) samples.push([data[i], data[i + 1], data[i + 2]]);
    else trans++;
  };
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
  if (!samples.length) return null;
  // color más frecuente redondeado a pasos de 8
  const counts = new Map();
  for (const [r, g, b] of samples) {
    const k = [r >> 3, g >> 3, b >> 3].join(',');
    const e = counts.get(k) || { n: 0, r: 0, g: 0, b: 0 };
    e.n++; e.r += r; e.g += g; e.b += b;
    counts.set(k, e);
  }
  let best = null;
  for (const e of counts.values()) if (!best || e.n > best.n) best = e;
  const rgb = [best.r / best.n, best.g / best.n, best.b / best.n];
  /* El bucketing de arriba sólo sirve para elegir un candidato. El ruido del JPEG
     reparte un mismo fondo plano entre varios buckets vecinos, así que la cuota se
     mide por tolerancia contra el color candidato, no por bucket exacto. */
  let n = 0;
  for (const [r, g, b] of samples) {
    if (Math.abs(r - rgb[0]) <= BG_TOL && Math.abs(g - rgb[1]) <= BG_TOL && Math.abs(b - rgb[2]) <= BG_TOL) n++;
  }
  /* share se mide contra TODO el borde, no sólo su parte opaca: un logo que ya llega
     con las esquinas transparentes tiene poquísimos píxeles opacos y juzgar la cuota
     entre ellos daba resultados azarosos. transShare dice cuánto del borde ya es
     transparente, que también es fondo. */
  return { rgb: rgb, share: n / total, transShare: trans / total };
}

function near(data, i, c, tol) {
  return Math.abs(data[i] - c[0]) <= tol && Math.abs(data[i + 1] - c[1]) <= tol && Math.abs(data[i + 2] - c[2]) <= tol;
}

// vuelve transparente el fondo conectado a los bordes
function keyBackground(img, c, tol) {
  const { w, h, data } = img;
  const seen = new Uint8Array(w * h);
  const stack = [];
  const tryPush = (x, y) => {
    const p = y * w + x;
    if (seen[p]) return;
    if (!near(data, p * 4, c, tol)) return;
    seen[p] = 1; stack.push(p);
  };
  for (let x = 0; x < w; x++) { tryPush(x, 0); tryPush(x, h - 1); }
  for (let y = 0; y < h; y++) { tryPush(0, y); tryPush(w - 1, y); }
  while (stack.length) {
    const p = stack.pop();
    const x = p % w, y = (p / w) | 0;
    if (x > 0) tryPush(x - 1, y);
    if (x < w - 1) tryPush(x + 1, y);
    if (y > 0) tryPush(x, y - 1);
    if (y < h - 1) tryPush(x, y + 1);
  }
  for (let p = 0; p < w * h; p++) if (seen[p]) data[p * 4 + 3] = 0;
}

function trim(img) {
  const { w, h, data } = img;
  let minX = w, maxX = -1, minY = h, maxY = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (data[(y * w + x) * 4 + 3] > 12) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) return img;
  const nw = maxX - minX + 1, nh = maxY - minY + 1;
  const out = Buffer.alloc(nw * nh * 4);
  for (let y = 0; y < nh; y++) {
    data.copy(out, y * nw * 4, ((minY + y) * w + minX) * 4, ((minY + y) * w + minX + nw) * 4);
  }
  return { w: nw, h: nh, data: out };
}

function resizeFit(img, maxW, maxH) {
  const s = Math.min(maxW / img.w, maxH / img.h, 1);
  const tw = Math.max(1, Math.round(img.w * s)), th = Math.max(1, Math.round(img.h * s));
  if (tw === img.w && th === img.h) return img;
  const out = Buffer.alloc(tw * th * 4);
  const xr = img.w / tw, yr = img.h / th;
  for (let y = 0; y < th; y++) {
    const sy0 = Math.floor(y * yr), sy1 = Math.max(sy0 + 1, Math.min(img.h, Math.floor((y + 1) * yr)));
    for (let x = 0; x < tw; x++) {
      const sx0 = Math.floor(x * xr), sx1 = Math.max(sx0 + 1, Math.min(img.w, Math.floor((x + 1) * xr)));
      let r = 0, g = 0, b = 0, a = 0, n = 0;
      for (let sy = sy0; sy < sy1; sy++) for (let sx = sx0; sx < sx1; sx++) {
        const i = (sy * img.w + sx) * 4, al = img.data[i + 3] / 255;
        r += img.data[i] * al; g += img.data[i + 1] * al; b += img.data[i + 2] * al;
        a += img.data[i + 3]; n++;
      }
      const d = (y * tw + x) * 4, am = a / n;
      if (am > 0) {
        out[d] = Math.min(255, r / n * 255 / am);
        out[d + 1] = Math.min(255, g / n * 255 / am);
        out[d + 2] = Math.min(255, b / n * 255 / am);
      }
      out[d + 3] = Math.round(am);
    }
  }
  return { w: tw, h: th, data: out };
}

const report = [];
const meta = {};
for (const [id, rel] of Object.entries(MAP)) {
  const file = path.join(SRC, rel);
  if (!fs.existsSync(file)) { report.push([id, 'NO EXISTE', rel]); continue; }
  let img;
  try { img = inset(decode(file), 2); } catch (e) { report.push([id, 'ERROR', e.message]); continue; }

  const bc = borderColor(img);
  let modo = 'sin fondo';
  let esPlaca = false;   // fondo de color deliberado, no un blanco de recorte
  if (bc) {
    const [r, g, b] = bc.rgb;
    const claro = r > 225 && g > 225 && b > 225;
    if (claro && bc.share + bc.transShare > 0.55) {
      keyBackground(img, bc.rgb, BG_TOL); modo = 'blanco->transparente';
    } else if (!claro && bc.transShare < 0.02 && bc.share > 0.55) {
      // una placa de color es opaca de borde a borde: nada de transparencia previa
      esPlaca = true; modo = 'placa ' + [r, g, b].map(v => Math.round(v)).join(',');
    }
  }

  const trimmed = trim(img);
  // la web los muestra en un cuadro de ~150px; 300px cubre pantallas 2x
  const fit = resizeFit(trimmed, 300, 300);

  // los logos sin transparencia pesan mucho menos en JPEG (≈40% de ahorro)
  let opaco = true;
  for (let i = 3; i < fit.data.length; i += 4) { if (fit.data[i] < 250) { opaco = false; break; } }

  const ext = opaco ? 'jpg' : 'png';
  if (opaco) {
    fs.writeFileSync(path.join(OUT, id + '.jpg'), jpeg.encode({ data: fit.data, width: fit.w, height: fit.h }, 84).data);
  } else {
    const png = new PNG({ width: fit.w, height: fit.h });
    fit.data.copy(png.data);
    fs.writeFileSync(path.join(OUT, id + '.png'), PNG.sync.write(png, { deflateLevel: 9 }));
  }
  // limpia la versión con la otra extensión si quedó de una corrida anterior
  const viejo = path.join(OUT, id + (opaco ? '.png' : '.jpg'));
  if (fs.existsSync(viejo)) fs.unlinkSync(viejo);

  /* La web muestra cada logo en un cuadrado de esquinas redondeadas.
     Sólo una placa de color ya cuadrada llena el cuadrado de borde a borde: ahí el
     recorte no se nota. Un logo con fondo blanco NO se llena aunque sea cuadrado,
     porque el recorte le comería las orillas del texto. */
  const prop = fit.w / fit.h;
  const llena = esPlaca && opaco && prop > 0.95 && prop < 1.05;

  meta[id] = { ext: ext, fill: llena };
  report.push([id, modo, `${img.w}x${img.h} -> ${fit.w}x${fit.h} .${ext}${llena ? ' (llena el cuadro)' : ''}`]);
}

/* js/logos.js es GENERADO: le dice a la web la extensión de cada logo y si llena
   el cuadro. Así no hay que mantenerlo a mano ni provocar 404s probando extensiones. */
const cuerpo = Object.keys(meta).sort()
  .map(k => "  '" + k + "': { ext: '" + meta[k].ext + "', fill: " + meta[k].fill + " }")
  .join(',\n');
fs.writeFileSync(
  path.join(SITE, 'js/logos.js'),
  '/* GENERADO por tools/normalizar-logos.js — no editar a mano. */\n' +
  'const LOGO_META = {\n' + cuerpo + '\n};\n'
);

report.forEach(r => console.log(r[0].padEnd(28), String(r[1]).padEnd(22), r[2]));
console.log('\ntotal:', report.length, '| js/logos.js actualizado');
