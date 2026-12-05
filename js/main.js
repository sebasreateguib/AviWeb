/* Servicios Avícolas Santa Clara — interacciones del sitio */
(function () {
  'use strict';

  var WA = '51970378109';
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------------- menú móvil ---------------- */
  var nav = $('#nav'), burger = $('#hamburger');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------------- catálogo ---------------- */
  var grid = $('#grid-products');

  function productoHTML(p) {
    var img = p.img === null ? null : (p.img || p.id);
    var media = img
      ? '<div class="card-media"><img src="img/productos/' + img + '.jpg" alt="' + p.nombre +
        '" loading="lazy" width="880" height="640">' + tagHTML(p) + '</div>'
      : '<div class="card-media is-empty"><span>' + p.nombre + '</span>' + tagHTML(p) + '</div>';

    var cls = p.destacado ? 'card is-featured' : 'card';
    return '<article class="' + cls + '" data-cat="' + p.cat + '">' + media +
      '<div class="card-body">' +
        '<h3>' + p.nombre + '</h3>' +
        '<p>' + p.desc + '</p>' +
        '<button class="card-add" data-add="' + p.id + '">Agregar a cotización</button>' +
      '</div></article>';
  }

  function tagHTML(p) {
    if (p.destacado) return '<span class="card-tag is-hot">Más pedido</span>';
    return '<span class="card-tag">' + (CATEGORIAS[p.cat] || '') + '</span>';
  }

  if (grid) {
    grid.innerHTML = PRODUCTOS.map(productoHTML).join('');
  }

  $$('.filters .filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.filter;
      $$('.filters .filter').forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      $$('.card', grid).forEach(function (card) {
        card.hidden = !(f === 'all' || card.dataset.cat === f);
      });
    });
  });

  /* ---------------- muro de clientes ---------------- */
  var wall = $('#client-wall');

  if (wall) {
    CLIENTES.forEach(function (c) {
      var meta = (typeof LOGO_META !== 'undefined' && LOGO_META[c.id]) || { ext: 'png', fill: false };

      var cell = document.createElement('div');
      cell.className = 'client';
      cell.dataset.cat = c.cat;

      // cuadro uniforme: todos los logos ocupan la misma caja
      var tile = document.createElement('div');
      tile.className = 'client-tile' + (meta.fill ? ' is-fill' : '');

      var logo = new Image();
      logo.alt = c.nombre;
      logo.loading = 'lazy';
      logo.src = 'img/clientes/' + c.id + '.' + meta.ext;
      // si el archivo falta, el cuadro queda vacío pero el nombre sigue ahí
      logo.addEventListener('error', function () {
        logo.remove();
        tile.classList.add('is-empty');
      });
      tile.appendChild(logo);

      var name = document.createElement('span');
      name.className = 'client-name';
      name.textContent = c.nombre;

      cell.appendChild(tile);
      cell.appendChild(name);
      wall.appendChild(cell);
    });
  }

  /* El muro arranca recortado. El botón sólo aparece si de verdad hay algo tapado,
     así que se revisa también después de cada filtro. */
  var wallWrap = $('#wall-wrap');
  var wallMore = $('#wall-more');
  var wallToggle = $('#wall-toggle');

  function visibles() {
    return $$('.client', wall).filter(function (el) { return !el.hidden; }).length;
  }

  // ¿el contenido excede el alto recortado? se mide siempre con la clase puesta,
  // así la respuesta es la misma esté abierto o cerrado (p. ej. tras filtrar)
  function excede() {
    var estaba = wall.classList.contains('is-collapsed');
    if (!estaba) wall.classList.add('is-collapsed');
    var r = wall.scrollHeight > wall.clientHeight + 4;
    if (!estaba) wall.classList.remove('is-collapsed');
    return r;
  }

  function actualizarMuro() {
    if (!wallWrap || !wallMore) return;
    var recortado = excede();
    if (!recortado) wall.classList.add('is-collapsed'); // ya cabe: no dejar el botón colgado
    var colapsado = wall.classList.contains('is-collapsed');

    wallMore.hidden = !recortado;
    wallWrap.classList.toggle('is-collapsed', colapsado && recortado);
    wallToggle.textContent = colapsado ? 'Ver las ' + visibles() + ' marcas' : 'Ver menos';
    wallToggle.setAttribute('aria-expanded', String(!colapsado));
  }

  if (wallToggle) {
    wallToggle.addEventListener('click', function () {
      var abriendo = wall.classList.contains('is-collapsed');
      wall.classList.toggle('is-collapsed', !abriendo);
      if (!abriendo) wall.scrollIntoView({ block: 'start', behavior: 'smooth' });
      actualizarMuro();
    });
  }

  $$('.client-tabs .filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.cfilter;
      $$('.client-tabs .filter').forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      $$('.client', wall).forEach(function (el) {
        el.hidden = !(f === 'all' || el.dataset.cat === f);
      });
      actualizarMuro();
    });
  });

  // los logos cargan en diferido, así que la altura real cambia después del load
  if (wall) {
    actualizarMuro();
    window.addEventListener('load', actualizarMuro);
    window.addEventListener('resize', actualizarMuro);
  }

  /* ---------------- distritos ---------------- */
  var districts = $('#districts');
  if (districts) {
    districts.innerHTML = DISTRITOS.map(function (d) { return '<li>' + d + '</li>'; }).join('');
  }

  /* ---------------- cotizador ---------------- */
  var cesta = [];                       // [{ id, nombre, kg }]
  var bar = $('#quote-bar');
  var panel = $('#quote-panel');
  var toggle = $('#quote-toggle');
  var itemsEl = $('#quote-items');
  var countEl = $('#quote-count');
  var sendEl = $('#quote-send');

  function find(id) {
    for (var i = 0; i < cesta.length; i++) if (cesta[i].id === id) return cesta[i];
    return null;
  }

  function agregar(id) {
    if (find(id)) return;
    var p = PRODUCTOS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    cesta.push({ id: p.id, nombre: p.nombre, kg: 20 });
    render();
  }

  function quitar(id) {
    cesta = cesta.filter(function (x) { return x.id !== id; });
    render();
  }

  function mensaje() {
    if (!cesta.length) return 'Hola, quiero cotizar pollo para mi negocio.';
    var txt = 'Hola, quiero cotizar los siguientes productos:\n\n';
    cesta.forEach(function (it) { txt += '• ' + it.nombre + ' — ' + it.kg + ' kg\n'; });
    txt += '\n¿Me pueden pasar precio por kilo y condiciones de entrega?';
    return txt;
  }

  // sólo el enlace + contadores: no toca el DOM de la lista, así no se pierde el foco
  function sync() {
    var n = cesta.length;
    bar.hidden = n === 0;
    document.body.classList.toggle('has-quote-bar', n > 0);
    countEl.textContent = String(n);
    sendEl.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(mensaje());

    $$('[data-add]').forEach(function (b) {
      var added = !!find(b.dataset.add);
      b.classList.toggle('is-added', added);
      b.textContent = added ? '✓ Agregado — quitar' : 'Agregar a cotización';
    });
  }

  function render() {
    itemsEl.innerHTML = cesta.map(function (it) {
      return '<li>' +
        '<strong>' + it.nombre + '</strong>' +
        '<div class="qty">' +
          '<button type="button" data-step="-10" data-id="' + it.id + '" aria-label="Restar 10 kg de ' + it.nombre + '">−</button>' +
          '<input type="number" min="1" step="1" value="' + it.kg + '" data-kg="' + it.id + '" aria-label="Kilos de ' + it.nombre + '">' +
          '<button type="button" data-step="10" data-id="' + it.id + '" aria-label="Sumar 10 kg de ' + it.nombre + '">+</button>' +
          '<span class="qty-unit">kg</span>' +
        '</div>' +
        '<button type="button" class="quote-remove" data-remove="' + it.id + '" aria-label="Quitar ' + it.nombre + '">×</button>' +
      '</li>';
    }).join('');
    sync();
  }

  document.addEventListener('click', function (e) {
    if (!e.target || typeof e.target.closest !== 'function') return;
    var add = e.target.closest('[data-add]');
    if (add) {
      var id = add.dataset.add;
      if (find(id)) { quitar(id); } else { agregar(id); }
      return;
    }
    var rm = e.target.closest('[data-remove]');
    if (rm) { quitar(rm.dataset.remove); return; }

    var step = e.target.closest('[data-step]');
    if (step) {
      var it = find(step.dataset.id);
      if (!it) return;
      it.kg = Math.max(1, it.kg + Number(step.dataset.step));
      var input = itemsEl.querySelector('[data-kg="' + it.id + '"]');
      if (input) input.value = it.kg;
      sync();
    }
  });

  if (itemsEl) {
    itemsEl.addEventListener('change', function (e) {
      var input = e.target.closest('[data-kg]');
      if (!input) return;
      var it = find(input.dataset.kg);
      if (!it) return;
      it.kg = Math.max(1, parseInt(input.value, 10) || 1);
      input.value = it.kg;
      sync();
    });
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  var clear = $('#quote-clear');
  if (clear) {
    clear.addEventListener('click', function () { cesta = []; panel.hidden = true; toggle.setAttribute('aria-expanded', 'false'); render(); });
  }

  /* ---------------- formulario → WhatsApp ---------------- */
  var form = $('#quote-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var note = $('#form-note');
      var faltan = 0;

      ['nombre', 'telefono', 'distrito'].forEach(function (name) {
        var field = form.elements[name];
        var ok = field.value.trim().length > 1;
        field.classList.toggle('is-error', !ok);
        if (!ok) faltan++;
      });

      if (faltan) {
        note.hidden = false;
        note.textContent = 'Completa tu nombre, teléfono y distrito para poder cotizarte.';
        form.querySelector('.is-error').focus();
        return;
      }
      note.hidden = true;

      var f = form.elements;
      var txt = 'Hola, quiero una cotización.\n\n' +
        'Nombre / negocio: ' + f.nombre.value.trim() + '\n' +
        'Teléfono: ' + f.telefono.value.trim() + '\n' +
        'Distrito: ' + f.distrito.value.trim() + '\n' +
        'Rubro: ' + f.rubro.value + '\n';

      if (f.detalle.value.trim()) txt += 'Necesito: ' + f.detalle.value.trim() + '\n';
      if (cesta.length) {
        txt += '\nProductos seleccionados en la web:\n';
        cesta.forEach(function (it) { txt += '• ' + it.nombre + ' — ' + it.kg + ' kg\n'; });
      }

      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(txt), '_blank', 'noopener');
    });
  }

  /* ---------------- año del footer ---------------- */
  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
