/*
 * alumno.js — App del alumno: menú → carrito → pago → turno.
 */
(function () {
  'use strict';

  const { esc, dinero, icono } = UI;
  const $ = s => document.querySelector(s);
  const CARRITO = 'itsu-cafe:carrito';

  const pintarIconos = (raiz = document) =>
    raiz.querySelectorAll('[data-icono]').forEach(el => {
      if (!el.dataset.pintado) { el.insertAdjacentHTML('afterbegin', icono(el.dataset.icono)); el.dataset.pintado = '1'; }
    });

  /* =========================================================
     Carrito (vive en este dispositivo)
     ========================================================= */
  let carrito = [];
  try { carrito = JSON.parse(localStorage.getItem(CARRITO)) || []; } catch { carrito = []; }

  const guardarCarrito = () => { localStorage.setItem(CARRITO, JSON.stringify(carrito)); pintarCarrito(); };
  const totalCarrito = () => carrito.reduce((t, l) => t + l.precioUnitario * l.cantidad, 0);
  const piezas = () => carrito.reduce((t, l) => t + l.cantidad, 0);

  function agregarAlCarrito(producto, seleccion, notas, cantidad) {
    const clave = producto.id + '|' + JSON.stringify(seleccion) + '|' + notas.trim();
    const existente = carrito.find(l => l.clave === clave);
    if (existente) existente.cantidad += cantidad;
    else carrito.push({
      clave,
      productoId: producto.id,
      nombre: producto.nombre,
      img: producto.img,
      seleccion,
      detalles: Store.descripcionSeleccion(producto, seleccion),
      notas: notas.trim(),
      cantidad,
      precioUnitario: Store.precioUnitario(producto, seleccion)
    });
    guardarCarrito();
    const c = $('#contador');
    c.classList.add('salta');
    setTimeout(() => c.classList.remove('salta'), 250);
  }

  // Si el admin cambió precios o agotó algo, el carrito se ajusta antes de pagar.
  function revisarCarrito() {
    const quitados = [];
    carrito = carrito.filter(l => {
      const p = Store.producto(l.productoId);
      if (!p || !p.disponible) { quitados.push(l.nombre); return false; }
      l.precioUnitario = Store.precioUnitario(p, l.seleccion);
      l.nombre = p.nombre;
      l.img = p.img;
      return true;
    });
    if (quitados.length) {
      UI.toast('Se agotó: ' + quitados.join(', '), 'error');
    }
    guardarCarrito();
    return quitados.length === 0;
  }

  function pintarCarrito() {
    const n = piezas();
    const c = $('#contador');
    c.textContent = n;
    c.classList.toggle('oculto', n === 0);

    const cuerpo = $('#carrito-lineas');
    if (!carrito.length) {
      cuerpo.innerHTML = `<div class="carrito-vacio">${icono('taza')}<p>Aún no hay nada aquí.<br>Elige algo rico del menú.</p></div>`;
      $('#carrito-pie').classList.add('oculto');
    } else {
      cuerpo.innerHTML = carrito.map((l, i) => `
        <div class="linea">
          <img src="${esc(l.img)}" alt="">
          <div>
            <h4>${esc(l.nombre)}</h4>
            ${l.detalles.length ? `<small>${esc(l.detalles.join(' · '))}</small>` : ''}
            ${l.notas ? `<small>“${esc(l.notas)}”</small>` : ''}
            <div class="cantidad">
              <button data-menos="${i}" aria-label="Quitar uno">${icono(l.cantidad === 1 ? 'basura' : 'menos')}</button>
              <b>${l.cantidad}</b>
              <button data-mas="${i}" aria-label="Agregar uno">${icono('mas')}</button>
            </div>
          </div>
          <span class="precio">${dinero(l.precioUnitario * l.cantidad)}</span>
        </div>`).join('');
      $('#carrito-pie').classList.remove('oculto');
    }
    $('#carrito-total').textContent = dinero(totalCarrito());
    pintarResumen();
  }

  $('#carrito-lineas').addEventListener('click', e => {
    const mas = e.target.closest('[data-mas]');
    const menos = e.target.closest('[data-menos]');
    if (mas) { carrito[+mas.dataset.mas].cantidad++; guardarCarrito(); }
    if (menos) {
      const i = +menos.dataset.menos;
      if (--carrito[i].cantidad <= 0) carrito.splice(i, 1);
      guardarCarrito();
    }
  });

  /* =========================================================
     Velos (hoja de producto y carrito)
     ========================================================= */
  let ultimoFoco = null;
  function abrir(velo) {
    ultimoFoco = document.activeElement;
    velo.classList.add('visible');
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const f = velo.querySelector('button, input, textarea'); f && f.focus(); }, 60);
  }
  function cerrar(velo) {
    velo.classList.remove('visible');
    document.body.style.overflow = '';
    ultimoFoco && ultimoFoco.focus && ultimoFoco.focus();
  }
  document.querySelectorAll('.velo').forEach(v => {
    v.addEventListener('click', e => {
      if (e.target === v || e.target.closest('[data-cerrar]')) cerrar(v);
    });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') document.querySelectorAll('.velo.visible').forEach(cerrar);
  });

  $('#abrir-carrito').addEventListener('click', () => abrir($('#velo-carrito')));
  $('#ir-pago').addEventListener('click', () => { cerrar($('#velo-carrito')); location.hash = 'pago'; });

  /* =========================================================
     Menú
     ========================================================= */
  let categoria = 'todo';
  let busqueda = '';

  function pintarFiltros() {
    const chips = [{ id: 'todo', nombre: 'Todo' }].concat(Store.CATEGORIAS);
    $('#filtros').innerHTML = chips.map(c =>
      `<button class="chip ${c.id === categoria ? 'activo' : ''}" data-cat="${c.id}">${esc(c.nombre)}</button>`
    ).join('') + `
      <label class="buscador">${icono('buscar')}<span class="sr">Buscar</span>
        <input type="search" id="buscar" placeholder="Buscar…" value="${esc(busqueda)}">
      </label>`;
  }

  $('#filtros').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    categoria = b.dataset.cat;
    pintarFiltros();
    pintarMenu();
  });
  $('#filtros').addEventListener('input', e => {
    if (e.target.id === 'buscar') { busqueda = e.target.value; pintarMenu(); }
  });

  function pintarMenu() {
    const q = busqueda.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const coincide = p => !q || (p.nombre + ' ' + p.desc).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q);
    const cats = Store.CATEGORIAS.filter(c => categoria === 'todo' || c.id === categoria);
    let html = '';
    cats.forEach(c => {
      const prods = Store.productos().filter(p => p.categoria === c.id && coincide(p));
      if (!prods.length) return;
      html += `
        <div class="seccion-titulo"><h2>${esc(c.nombre)}</h2><span>${prods.length} ${prods.length === 1 ? 'opción' : 'opciones'}</span></div>
        <div class="rejilla">${prods.map(tarjeta).join('')}</div>`;
    });
    $('#menu').innerHTML = html || `<div class="vacio">No encontramos “${esc(busqueda)}”. Prueba con otra palabra.</div>`;
  }

  function tarjeta(p) {
    const etiqueta = !p.disponible
      ? '<span class="etiqueta">Agotado</span>'
      : p.etiqueta ? `<span class="etiqueta ${p.etiqueta === 'Nuevo' ? 'nuevo' : ''}">${esc(p.etiqueta)}</span>` : '';
    return `
      <button class="tarjeta ${p.disponible ? '' : 'agotado'}" data-prod="${esc(p.id)}" ${p.disponible ? '' : 'aria-disabled="true"'}>
        <div class="tarjeta-foto"><img src="${esc(p.img)}" alt="${esc(p.nombre)}" loading="lazy">${etiqueta}</div>
        <div class="tarjeta-cuerpo">
          <h3>${esc(p.nombre)}</h3>
          <p>${esc(p.desc)}</p>
          <div class="tarjeta-pie">
            <span class="precio">${(p.opciones || []).length ? '<small style="font-weight:600;color:var(--cafe-3)">desde</small> ' : ''}${dinero(p.precio)}</span>
            <span class="agregar">${icono('mas')}</span>
          </div>
        </div>
      </button>`;
  }

  $('#menu').addEventListener('click', e => {
    const t = e.target.closest('[data-prod]');
    if (!t) return;
    const p = Store.producto(t.dataset.prod);
    if (!p || !p.disponible) return;
    abrirProducto(p);
  });

  /* ---------- Hoja de producto ---------- */
  function abrirProducto(p) {
    const sel = {};
    (p.opciones || []).forEach(op => { sel[op] = Store.OPCIONES[op].valores[0].id; });
    let cantidad = 1;

    const hoja = $('#hoja-producto');
    hoja.innerHTML = `
      <div class="hoja-foto">
        <img src="${esc(p.img)}" alt="">
        <button class="btn-icono" data-cerrar aria-label="Cerrar">${icono('cerrar')}</button>
      </div>
      <div class="hoja-cuerpo">
        <h2 id="prod-nombre">${esc(p.nombre)}</h2>
        <p>${esc(p.desc)}</p>
        ${(p.opciones || []).map(op => {
          const def = Store.OPCIONES[op];
          return `
          <fieldset class="grupo" style="border:0;padding:0;margin-inline:0">
            <legend class="grupo-titulo">${esc(def.nombre)}</legend>
            <div class="opciones">
              ${def.valores.map((v, i) => `
                <label class="opcion">
                  <input type="radio" name="${op}" value="${v.id}" ${i === 0 ? 'checked' : ''}>
                  <span>${esc(v.nombre)}${v.extra ? ` <small>+${dinero(v.extra)}</small>` : ''}</span>
                </label>`).join('')}
            </div>
          </fieldset>`;
        }).join('')}
        <div class="grupo">
          <label class="grupo-titulo" for="notas">Indicaciones</label>
          <textarea id="notas" maxlength="80" placeholder="Ej. sin azúcar, poco hielo…"></textarea>
        </div>
        <div class="hoja-acciones">
          <div class="cantidad">
            <button data-c="-1" aria-label="Menos">${icono('menos')}</button>
            <b id="cant">1</b>
            <button data-c="1" aria-label="Más">${icono('mas')}</button>
          </div>
          <button class="btn primario" id="agregar">Agregar · <span id="precio-hoja"></span></button>
        </div>
      </div>`;

    const actualizarPrecio = () => {
      $('#precio-hoja').textContent = dinero(Store.precioUnitario(p, sel) * cantidad);
      $('#cant').textContent = cantidad;
    };
    actualizarPrecio();

    hoja.onchange = e => {
      if (e.target.type === 'radio') { sel[e.target.name] = e.target.value; actualizarPrecio(); }
    };
    hoja.onclick = e => {
      const c = e.target.closest('[data-c]');
      if (c) { cantidad = Math.max(1, Math.min(20, cantidad + +c.dataset.c)); actualizarPrecio(); }
      if (e.target.closest('#agregar')) {
        agregarAlCarrito(p, Object.assign({}, sel), $('#notas').value, cantidad);
        cerrar($('#velo-producto'));
        UI.toast(`${p.nombre} agregado a tu pedido`, 'ok');
      }
    };
    abrir($('#velo-producto'));
  }

  /* =========================================================
     Pago (simulado)
     ========================================================= */
  const form = $('#form-pago');
  const TARJETA_PRUEBA = '4242 4242 4242 4242';
  const TARJETA_RECHAZO = '4000000000000002';

  function pintarResumen() {
    $('#resumen-lineas').innerHTML = carrito.map(l => `
      <div class="linea">
        <img src="${esc(l.img)}" alt="">
        <div><h4>${l.cantidad > 1 ? l.cantidad + ' × ' : ''}${esc(l.nombre)}</h4>${l.detalles.length ? `<small>${esc(l.detalles.join(' · '))}</small>` : ''}</div>
        <span class="precio">${dinero(l.precioUnitario * l.cantidad)}</span>
      </div>`).join('');
    $('#resumen-total').textContent = dinero(totalCarrito());
  }

  const soloDigitos = s => s.replace(/\D/g, '');
  function luhn(num) {
    let suma = 0, doble = false;
    for (let i = num.length - 1; i >= 0; i--) {
      let d = +num[i];
      if (doble) { d *= 2; if (d > 9) d -= 9; }
      suma += d; doble = !doble;
    }
    return num.length >= 13 && suma % 10 === 0;
  }
  function venceValido(v) {
    const m = /^(\d{2})\/(\d{2})$/.exec(v);
    if (!m) return false;
    const mes = +m[1], anio = 2000 + +m[2];
    if (mes < 1 || mes > 12) return false;
    const fin = new Date(anio, mes, 1);
    return fin > new Date();
  }

  // Formato mientras se escribe.
  form.addEventListener('input', e => {
    const t = e.target;
    if (t.name === 'tarjeta') {
      t.value = soloDigitos(t.value).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
      const d = soloDigitos(t.value).padEnd(16, '•');
      $('#vista-num').textContent = d.replace(/(.{4})(?=.)/g, '$1 ');
    }
    if (t.name === 'vence') {
      let d = soloDigitos(t.value).slice(0, 4);
      if (d.length > 2) d = d.slice(0, 2) + '/' + d.slice(2);
      t.value = d;
      $('#vista-vence').textContent = d || 'MM/AA';
    }
    if (t.name === 'cvv' || t.name === 'control') t.value = soloDigitos(t.value);
    if (t.name === 'nombre') $('#vista-titular').textContent = t.value || 'Tu nombre';
    t.closest('.campo') && t.closest('.campo').classList.remove('error');
  });

  $('#usar-prueba').addEventListener('click', () => {
    const anio = String((new Date().getFullYear() + 2) % 100).padStart(2, '0');
    form.tarjeta.value = TARJETA_PRUEBA;
    form.vence.value = '12/' + anio;
    form.cvv.value = '123';
    ['tarjeta', 'vence'].forEach(n => form[n].dispatchEvent(new Event('input', { bubbles: true })));
  });

  function validar() {
    const errores = [];
    const marca = (id, ok) => { $('#' + id).classList.toggle('error', !ok); if (!ok) errores.push(id); };
    marca('c-nombre', form.nombre.value.trim().length >= 2);
    marca('c-control', /^\d{8}$/.test(form.control.value));
    marca('c-tarjeta', luhn(soloDigitos(form.tarjeta.value)));
    marca('c-vence', venceValido(form.vence.value));
    marca('c-cvv', /^\d{3,4}$/.test(form.cvv.value));
    if (errores.length) {
      const primero = $('#' + errores[0] + ' input');
      primero && primero.focus();
    }
    return !errores.length;
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!Store.ajustes().abierto) { UI.toast('La cafetería está cerrada', 'error'); return; }
    if (!carrito.length) { UI.toast('Tu pedido está vacío', 'error'); location.hash = 'menu'; return; }
    if (!validar()) return;
    if (!revisarCarrito()) return; // algo se agotó: que el alumno revise

    const total = totalCarrito();
    const capa = document.createElement('div');
    capa.className = 'procesando';
    capa.innerHTML = `<div><img src="img/ambiente/vertiendo.jpg" alt=""><h3>Procesando tu pago</h3><p>${dinero(total)} · un momento…</p><div class="puntos"><span></span><span></span><span></span></div></div>`;
    document.body.appendChild(capa);
    await new Promise(r => setTimeout(r, 1600));

    const num = soloDigitos(form.tarjeta.value);
    if (num === TARJETA_RECHAZO) {
      capa.remove();
      $('#c-tarjeta').classList.add('error');
      UI.toast('Pago rechazado por el banco (simulado). Prueba otra tarjeta.', 'error');
      return;
    }

    try {
      const alumno = { nombre: form.nombre.value, control: form.control.value };
      const pedido = Store.crearPedido({
        alumno,
        lineas: carrito.map(({ clave, ...l }) => l),
        pago: { metodo: 'tarjeta', ultimos4: num.slice(-4), referencia: 'PAY-' + Date.now().toString(36).toUpperCase().slice(-7) }
      });
      Store.guardarPerfil(alumno);
      Store.recordarPedido(pedido.id);
      carrito = [];
      guardarCarrito();
      ['tarjeta', 'vence', 'cvv'].forEach(n => { form[n].value = ''; });
      $('#vista-num').textContent = '•••• •••• •••• ••••';
      $('#vista-vence').textContent = 'MM/AA';
      capa.remove();
      estadosVistos[pedido.id] = pedido.estado;
      location.hash = 'turno/' + pedido.id;
    } catch (err) {
      capa.remove();
      UI.toast(err.message, 'error');
    }
  });

  /* =========================================================
     Turno
     ========================================================= */
  const PASOS = [
    { id: 'en_cola', nombre: 'Pagado', icono: 'check' },
    { id: 'preparando', nombre: 'Preparando', icono: 'taza' },
    { id: 'listo', nombre: 'Listo', icono: 'campana' },
    { id: 'entregado', nombre: 'Entregado', icono: 'hoja' }
  ];

  function pintarTurno(id) {
    const v = $('#vista-turno');
    const p = Store.pedido(id);
    if (!p) {
      v.innerHTML = `<div class="vacio"><p>No encontramos ese turno.</p><a class="btn primario" href="#menu">Ir al menú</a></div>`;
      return;
    }
    const idx = PASOS.findIndex(s => s.id === p.estado);
    const avance = p.estado === 'cancelado' ? 0 : idx / (PASOS.length - 1);
    const pasos = PASOS.map((s, i) => {
      const clase = p.estado === 'entregado' || i < idx ? 'hecho' : i === idx ? 'actual' : '';
      return `<div class="paso ${clase}"><span class="bola">${icono(s.icono)}</span>${s.nombre}</div>`;
    }).join('');

    let espera = '';
    if (p.estado === 'en_cola') {
      const activos = Store.estado.pedidos.filter(x => (x.estado === 'en_cola' || x.estado === 'preparando') && x.creado < p.creado).length;
      espera = `${icono('reloj')} ~${Store.esperaEstimada(p.id)} min · ${activos === 0 ? 'eres el siguiente' : activos === 1 ? '1 pedido antes que el tuyo' : activos + ' pedidos antes que el tuyo'}`;
    } else if (p.estado === 'preparando') {
      espera = `${icono('taza')} Ya lo están preparando`;
    } else if (p.estado === 'listo') {
      espera = `${icono('campana')} Pasa a la barra con tu número`;
    } else if (p.estado === 'entregado') {
      espera = `¡Que lo disfrutes!`;
    }

    const mensajes = {
      en_cola: 'Puedes dejar esta pantalla abierta: sonará una campanita cuando tu pedido esté listo.',
      preparando: 'Ve guardando tus cosas, ya casi está.',
      listo: `Muestra el número ${Store.formatoTurno(p.turno)} en la barra para recoger.`,
      entregado: 'Gracias por pedir en la Cafetería ITSU.',
      cancelado: 'Este pedido fue cancelado. Acércate a la barra para tu reembolso.'
    };

    v.innerHTML = `
      <button class="volver" data-ir="menu">${icono('atras')} Volver al menú</button>
      <div class="turno-vista">
        <article class="ticket">
          <div class="ticket-cabeza">
            <small>Tu turno</small>
            <div class="numero-turno">${Store.formatoTurno(p.turno)}</div>
            <span class="estado-grande ${p.estado}">${esc(Store.NOMBRE_ESTADO[p.estado])}</span>
            ${espera ? `<div class="espera">${espera}</div>` : ''}
          </div>
          ${p.estado === 'listo' ? '<div class="listo-foto"><img src="img/ambiente/brindis.jpg" alt=""></div>' : ''}
          ${p.estado !== 'cancelado' ? `
          <div class="progreso">
            <div class="relleno" style="width:calc((100% - 88px) * ${avance})"></div>
            ${pasos}
          </div>` : ''}
          <div class="corte"><i></i></div>
          <div class="ticket-cuerpo">
            ${p.lineas.map(l => `
              <div class="linea">
                <div><h4>${l.cantidad} × ${esc(l.nombre)}</h4>
                  ${l.detalles.length ? `<small>${esc(l.detalles.join(' · '))}</small>` : ''}
                  ${l.notas ? `<small>“${esc(l.notas)}”</small>` : ''}
                </div>
                <span class="precio">${dinero(l.precioUnitario * l.cantidad)}</span>
              </div>`).join('')}
            <div class="separador" style="margin:12px 0"></div>
            <div class="dato"><span>Nombre</span><b>${esc(p.alumno.nombre)}</b></div>
            <div class="dato"><span>Pagado con</span><b>Tarjeta •••• ${esc(p.pago.ultimos4)}</b></div>
            <div class="dato"><span>Referencia</span><b>${esc(p.pago.referencia)}</b></div>
            <div class="dato"><span>Hora</span><b>${UI.hora(p.creado)}</b></div>
            <div class="fila-total" style="margin:12px 0 0"><span>Total</span><b>${dinero(p.total)}</b></div>
          </div>
        </article>
        <p class="mensaje-turno">${mensajes[p.estado]}</p>
        <p style="text-align:center;margin-top:18px"><a class="btn suave" href="#menu">Hacer otro pedido</a></p>
      </div>`;
  }

  /* ---------- Mis turnos ---------- */
  function pintarMisTurnos() {
    const lista = Store.misPedidos().map(id => Store.pedido(id)).filter(Boolean);
    $('#lista-turnos').innerHTML = lista.length ? lista.map(p => `
      <a class="item-turno" href="#turno/${p.id}" style="text-decoration:none;color:inherit">
        <span class="n">${Store.formatoTurno(p.turno)}</span>
        <span class="info"><b>${p.lineas.map(l => esc(l.nombre)).join(', ')}</b>
          <small>${new Date(p.creado).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })} · ${UI.hora(p.creado)} · ${dinero(p.total)}</small></span>
        <span class="estado-grande ${p.estado}" style="font-size:.8rem">${esc(Store.NOMBRE_ESTADO[p.estado])}</span>
      </a>`).join('')
      : `<div class="vacio">Todavía no tienes turnos en este dispositivo.<br><br><a class="btn primario" href="#menu">Pedir algo</a></div>`;
  }

  /* =========================================================
     Avisos cuando un pedido mío cambia (aunque esté en otra vista)
     ========================================================= */
  const estadosVistos = {};
  Store.misPedidos().forEach(id => { const p = Store.pedido(id); if (p) estadosVistos[id] = p.estado; });

  function revisarMisPedidos() {
    Store.misPedidos().forEach(id => {
      const p = Store.pedido(id);
      if (!p) return;
      const antes = estadosVistos[id];
      if (antes && antes !== p.estado) {
        if (p.estado === 'listo') {
          UI.campanita([660, 880, 990]);
          UI.toast(`¡Turno ${Store.formatoTurno(p.turno)} listo! Pasa a recogerlo`, 'ok');
          if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
        } else if (p.estado === 'preparando') {
          UI.toast(`Estamos preparando tu turno ${Store.formatoTurno(p.turno)}`);
        } else if (p.estado === 'cancelado') {
          UI.toast(`El turno ${Store.formatoTurno(p.turno)} fue cancelado`, 'error');
        }
      }
      estadosVistos[id] = p.estado;
    });
  }

  /* =========================================================
     Navegación por hash
     ========================================================= */
  function ruta() {
    const h = location.hash.replace(/^#/, '') || 'menu';
    const [vista, id] = h.split('/');
    return { vista, id };
  }

  function mostrar() {
    const { vista, id } = ruta();
    const existe = ['menu', 'pago', 'turno', 'mis-turnos'].includes(vista) ? vista : 'menu';
    if (existe === 'pago' && !carrito.length) { location.hash = 'menu'; return; }
    document.querySelectorAll('.vista-app').forEach(s => s.classList.add('oculto'));
    $('#vista-' + existe).classList.remove('oculto');
    if (existe === 'turno') pintarTurno(id);
    if (existe === 'mis-turnos') pintarMisTurnos();
    if (existe === 'pago') {
      const perfil = Store.perfil();
      if (!form.nombre.value && perfil.nombre) { form.nombre.value = perfil.nombre; $('#vista-titular').textContent = perfil.nombre; }
      if (!form.control.value && perfil.control) form.control.value = perfil.control;
      pintarResumen();
    }
    window.scrollTo({ top: 0 });
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-ir]');
    if (b) location.hash = b.dataset.ir;
  });
  window.addEventListener('hashchange', mostrar);

  function pintarEstadoCafeteria() {
    const { abierto } = Store.ajustes();
    const pill = $('#estado-cafeteria');
    const espera = Store.esperaEstimada();
    pill.textContent = abierto ? (espera ? `Abierto · ~${espera} min de espera` : 'Abierto · sin espera') : 'Cerrado';
    pill.classList.toggle('cerrado', !abierto);
    $('#aviso-cerrado').classList.toggle('oculto', abierto);
    $('#pagar').disabled = !abierto;
  }

  // Cuando otra pestaña (barista/admin) cambia algo:
  Store.suscribir(() => {
    pintarEstadoCafeteria();
    pintarMenu();
    revisarMisPedidos();
    const { vista, id } = ruta();
    if (vista === 'turno') pintarTurno(id);
    if (vista === 'mis-turnos') pintarMisTurnos();
  });

  /* ---------- Arranque ---------- */
  $('#saludo').textContent = UI.saludo();
  pintarIconos();
  pintarFiltros();
  pintarMenu();
  pintarCarrito();
  pintarEstadoCafeteria();
  mostrar();
})();
