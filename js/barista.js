/*
 * barista.js — Tablero de la barra: En cola → Preparando → Listo → Entregado.
 */
(function () {
  'use strict';

  const { esc, dinero, icono } = UI;
  const $ = s => document.querySelector(s);

  document.querySelectorAll('[data-icono]').forEach(el => el.insertAdjacentHTML('afterbegin', icono(el.dataset.icono)));
  UI.reloj($('#reloj'));

  const COLUMNAS = [
    { id: 'en_cola', titulo: 'En cola', boton: 'Empezar', clase: 'primario' },
    { id: 'preparando', titulo: 'Preparando', boton: 'Marcar listo', clase: 'caramelo' },
    { id: 'listo', titulo: 'Por recoger', boton: 'Entregado', clase: 'salvia' }
  ];

  // Sonido: el navegador solo deja reproducir audio tras un clic.
  let sonido = localStorage.getItem('itsu-cafe:sonido-barra') !== 'no';
  function pintarBotonSonido() {
    $('#sonido').innerHTML = (sonido ? icono('sonido') + ' Sonido activo' : icono('silencio') + ' Sin sonido');
  }
  $('#sonido').addEventListener('click', () => {
    sonido = !sonido;
    localStorage.setItem('itsu-cafe:sonido-barra', sonido ? 'si' : 'no');
    if (sonido) UI.campanita([520]);
    pintarBotonSonido();
  });
  pintarBotonSonido();

  $('#ejemplos').addEventListener('click', () => {
    if (!Store.ajustes().abierto) { UI.toast('Abre la cafetería desde Admin para recibir pedidos', 'error'); return; }
    Store.generarEjemplos(5);
    UI.toast('Se agregaron 5 pedidos de ejemplo', 'ok');
  });

  const conocidos = new Set(Store.pedidosDeHoy().map(p => p.id));
  const recientes = new Set();

  function minutos(p) {
    // Tiempo desde que entró al estado actual.
    const ultimo = p.historial[p.historial.length - 1];
    return Math.floor((Date.now() - ultimo.en) / 60000);
  }

  function tarjetaPedido(p, col) {
    const min = minutos(p);
    const limite = col.id === 'listo' ? 10 : Store.ajustes().minutosPorPedido * 3;
    return `
      <article class="pedido ${recientes.has(p.id) ? 'nuevo' : ''}" data-id="${p.id}">
        <div class="pedido-cabeza">
          <span class="n">${Store.formatoTurno(p.turno)}</span>
          <span class="quien"><b>${esc(p.alumno.nombre)}</b><small>${esc(p.alumno.control)} · ${UI.hora(p.creado)}</small></span>
          <span class="tiempo ${min >= limite ? 'tarde' : ''}" title="Tiempo en esta columna">${icono('reloj')} ${min} min</span>
        </div>
        <ul>
          ${p.lineas.map(l => `
            <li><span class="x">${l.cantidad}×</span>
              <span>${esc(l.nombre)}
                ${l.detalles.length ? `<small>${esc(l.detalles.join(' · '))}</small>` : ''}
                ${l.notas ? `<small class="nota">“${esc(l.notas)}”</small>` : ''}
              </span></li>`).join('')}
        </ul>
        <div class="pedido-pie">
          <button class="btn ${col.clase} chico" data-avanzar="${p.id}">${col.boton}</button>
          ${col.id === 'en_cola' ? `<button class="btn suave chico" data-cancelar="${p.id}" title="Cancelar pedido">Cancelar</button>` : ''}
          ${col.id === 'preparando' ? `<button class="btn suave chico" data-regresar="${p.id}" title="Regresar a la cola">${icono('atras')}</button>` : ''}
        </div>
      </article>`;
  }

  function pintar() {
    const hoy = Store.pedidosDeHoy();
    const activos = Store.estado.pedidos.filter(p => ['en_cola', 'preparando', 'listo'].includes(p.estado));

    // Pedidos nuevos desde la última vez → campanita y resaltado.
    let hayNuevos = false;
    Store.estado.pedidos.forEach(p => {
      if (!conocidos.has(p.id)) {
        conocidos.add(p.id);
        recientes.add(p.id);
        hayNuevos = true;
        setTimeout(() => { recientes.delete(p.id); const el = document.querySelector(`[data-id="${p.id}"]`); el && el.classList.remove('nuevo'); }, 8000);
      }
    });
    if (hayNuevos && sonido) UI.campanita([587, 784]);

    $('#tablero').innerHTML = COLUMNAS.map(col => {
      const lista = activos.filter(p => p.estado === col.id).sort((a, b) => a.creado - b.creado);
      return `
        <section class="columna ${col.id}" aria-label="${col.titulo}">
          <div class="columna-cabeza"><span class="punto"></span><h2>${col.titulo}</h2><span class="n">${lista.length}</span></div>
          ${lista.map(p => tarjetaPedido(p, col)).join('') || `<div class="columna-vacia">${col.id === 'en_cola' ? 'Sin pedidos por ahora. Momento de un café.' : 'Nada aquí.'}</div>`}
        </section>`;
    }).join('');

    const cuenta = e => activos.filter(p => p.estado === e).length;
    $('#m-cola').textContent = cuenta('en_cola');
    $('#m-prep').textContent = cuenta('preparando');
    $('#m-listos').textContent = cuenta('listo');

    const cerrados = hoy.filter(p => p.estado === 'entregado' || p.estado === 'cancelado').sort((a, b) => b.creado - a.creado);
    $('#m-hoy').textContent = cerrados.filter(p => p.estado === 'entregado').length;
    $('#n-entregados').textContent = cerrados.length;
    $('#tabla-entregados').innerHTML = cerrados.map(p => `
      <tr>
        <td><b>${Store.formatoTurno(p.turno)}</b></td>
        <td>${esc(p.alumno.nombre)}</td>
        <td>${p.lineas.map(l => l.cantidad + '× ' + esc(l.nombre)).join(', ')}</td>
        <td>${dinero(p.total)}</td>
        <td>${UI.hora(p.creado)}</td>
        <td><span class="estado-grande ${p.estado}" style="font-size:.78rem;padding:3px 10px">${Store.NOMBRE_ESTADO[p.estado]}</span></td>
      </tr>`).join('') || '<tr><td colspan="6" style="color:var(--cafe-3)">Aún no hay pedidos cerrados hoy.</td></tr>';

    $('#aviso-cerrado').classList.toggle('oculto', Store.ajustes().abierto);
  }

  $('#tablero').addEventListener('click', async e => {
    const av = e.target.closest('[data-avanzar]');
    const ca = e.target.closest('[data-cancelar]');
    const re = e.target.closest('[data-regresar]');
    if (av) {
      const p = Store.avanzar(av.dataset.avanzar);
      if (p && p.estado === 'listo') UI.toast(`Turno ${Store.formatoTurno(p.turno)} listo · ya aparece en pantalla`, 'ok');
    }
    if (re) Store.cambiarEstado(re.dataset.regresar, 'en_cola');
    if (ca) {
      const p = Store.pedido(ca.dataset.cancelar);
      const ok = await UI.confirmar(`¿Cancelar el turno ${Store.formatoTurno(p.turno)}?`,
        `El pedido de ${p.alumno.nombre} (${dinero(p.total)}) se marcará como cancelado y el alumno lo verá en su pantalla.`,
        { aceptar: 'Cancelar pedido', peligro: true });
      if (ok) Store.cambiarEstado(p.id, 'cancelado');
    }
  });

  Store.suscribir(pintar);
  setInterval(pintar, 30000); // refresca los minutos transcurridos
  pintar();
})();
