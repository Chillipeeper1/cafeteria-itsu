/*
 * admin.js — Menú, ajustes y resumen del día.
 */
(function () {
  'use strict';

  const { esc, dinero, icono } = UI;
  const $ = s => document.querySelector(s);

  document.querySelectorAll('[data-icono]').forEach(el => el.insertAdjacentHTML('afterbegin', icono(el.dataset.icono)));

  /* ---------- Pestañas ---------- */
  let pestana = 'menu';
  document.querySelector('.pestanas').addEventListener('click', e => {
    const b = e.target.closest('[data-tab]');
    if (!b) return;
    pestana = b.dataset.tab;
    document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('activo', x === b));
    document.querySelectorAll('[data-panel]').forEach(p => p.classList.toggle('oculto', p.dataset.panel !== pestana));
    pintar();
  });

  /* =========================================================
     Menú
     ========================================================= */
  const nombreCat = id => (Store.CATEGORIAS.find(c => c.id === id) || {}).nombre || id;
  $('#filtro-cat').innerHTML = '<option value="">Todas las categorías</option>' +
    Store.CATEGORIAS.map(c => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('');
  $('#filtro-cat').addEventListener('change', pintarLista);

  function pintarLista() {
    const cat = $('#filtro-cat').value;
    const prods = Store.productos().filter(p => !cat || p.categoria === cat);
    $('#lista').innerHTML = prods.map(p => `
      <div class="admin-item ${p.disponible ? '' : 'apagado'}">
        <img src="${esc(p.img)}" alt="">
        <div><b>${esc(p.nombre)}</b><small>${esc(nombreCat(p.categoria))}${p.etiqueta ? ' · ' + esc(p.etiqueta) : ''}</small></div>
        <span class="precio">${dinero(p.precio)}</span>
        <label class="interruptor" title="Disponible">
          <input type="checkbox" data-disp="${esc(p.id)}" ${p.disponible ? 'checked' : ''}>
          <span class="riel"></span><span class="txt">${p.disponible ? 'Disponible' : 'Agotado'}</span>
        </label>
        <button class="btn-icono" data-editar="${esc(p.id)}" aria-label="Editar ${esc(p.nombre)}">${icono('lapiz')}</button>
      </div>`).join('') || '<div class="vacio">No hay productos en esta categoría.</div>';
  }

  $('#lista').addEventListener('change', e => {
    const id = e.target.dataset.disp;
    if (!id) return;
    const p = Object.assign({}, Store.producto(id), { disponible: e.target.checked });
    Store.guardarProducto(p);
    UI.toast(p.disponible ? `${p.nombre} disponible` : `${p.nombre} marcado como agotado`);
  });
  $('#lista').addEventListener('click', e => {
    const b = e.target.closest('[data-editar]');
    if (b) abrirEditor(Store.producto(b.dataset.editar));
  });
  $('#nuevo').addEventListener('click', () => abrirEditor(null));

  /* ---------- Editor ---------- */
  const velo = $('#velo-editor');
  const editor = $('#editor');
  const cerrarEditor = () => { velo.classList.remove('visible'); document.body.style.overflow = ''; };
  velo.addEventListener('click', e => { if (e.target === velo || e.target.closest('[data-cerrar]')) cerrarEditor(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarEditor(); });

  function abrirEditor(prod) {
    const nuevo = !prod;
    const p = prod ? JSON.parse(JSON.stringify(prod)) : {
      id: '', nombre: '', categoria: 'calientes', precio: 30, img: Store.IMAGENES[0],
      desc: '', opciones: ['tamano'], disponible: true, etiqueta: ''
    };
    let img = p.img;

    editor.innerHTML = `
      <div class="hoja-cuerpo">
        <div class="cabeza-lista" style="margin-bottom:6px">
          <h2 id="editor-titulo">${nuevo ? 'Nuevo producto' : 'Editar producto'}</h2>
          <button type="button" class="btn-icono" data-cerrar aria-label="Cerrar">${icono('cerrar')}</button>
        </div>
        <label class="campo" id="e-nombre"><span>Nombre</span><input type="text" name="nombre" maxlength="40" value="${esc(p.nombre)}"><span class="msg">Ponle nombre.</span></label>
        <label class="campo"><span>Descripción</span><textarea name="desc" maxlength="120">${esc(p.desc)}</textarea></label>
        <div class="fila">
          <label class="campo"><span>Categoría</span>
            <select name="categoria">${Store.CATEGORIAS.map(c => `<option value="${c.id}" ${c.id === p.categoria ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}</select>
          </label>
          <label class="campo" id="e-precio"><span>Precio base (MXN)</span><input type="number" name="precio" min="1" max="999" step="1" value="${p.precio}"><span class="msg">Entre $1 y $999.</span></label>
        </div>
        <label class="campo"><span>Etiqueta</span>
          <select name="etiqueta">${['', 'Favorito', 'Nuevo', 'Temporada'].map(t => `<option value="${t}" ${t === (p.etiqueta || '') ? 'selected' : ''}>${t || 'Sin etiqueta'}</option>`).join('')}</select>
        </label>
        <div class="grupo" style="margin-top:4px">
          <div class="grupo-titulo">Personalización</div>
          <div class="checks">
            ${Object.keys(Store.OPCIONES).map(op => `<label><input type="checkbox" name="op" value="${op}" ${p.opciones.includes(op) ? 'checked' : ''}> ${esc(Store.OPCIONES[op].nombre)}</label>`).join('')}
          </div>
        </div>
        <div class="grupo">
          <div class="grupo-titulo">Foto</div>
          <div class="selector-fotos">
            ${Store.IMAGENES.map(src => `<button type="button" data-img="${esc(src)}" class="${src === img ? 'activo' : ''}" aria-label="Usar esta foto"><img src="${esc(src)}" alt=""></button>`).join('')}
          </div>
        </div>
        <label class="interruptor" style="margin-top:18px"><input type="checkbox" name="disponible" ${p.disponible ? 'checked' : ''}><span class="riel"></span><span>Disponible para pedir</span></label>
        <div class="hoja-acciones">
          ${nuevo ? '' : `<button type="button" class="btn suave" id="eliminar" style="flex:0">${icono('basura')}</button>`}
          <button type="submit" class="btn primario">${nuevo ? 'Agregar al menú' : 'Guardar cambios'}</button>
        </div>
      </div>`;

    editor.onclick = async e => {
      const f = e.target.closest('[data-img]');
      if (f) {
        img = f.dataset.img;
        editor.querySelectorAll('[data-img]').forEach(b => b.classList.toggle('activo', b === f));
      }
      if (e.target.closest('#eliminar')) {
        const ok = await UI.confirmar(`¿Eliminar “${p.nombre}”?`, 'Dejará de aparecer en el menú. Los pedidos anteriores no cambian.', { aceptar: 'Eliminar', peligro: true });
        if (ok) { Store.eliminarProducto(p.id); cerrarEditor(); UI.toast('Producto eliminado'); }
      }
    };

    editor.onsubmit = e => {
      e.preventDefault();
      const nombre = editor.nombre.value.trim();
      const precio = Math.round(+editor.precio.value);
      $('#e-nombre').classList.toggle('error', !nombre);
      $('#e-precio').classList.toggle('error', !(precio >= 1 && precio <= 999));
      if (!nombre || !(precio >= 1 && precio <= 999)) return;
      const guardado = {
        id: p.id || Store.nuevoIdProducto(nombre),
        nombre,
        desc: editor.desc.value.trim(),
        categoria: editor.categoria.value,
        precio,
        img,
        etiqueta: editor.etiqueta.value,
        opciones: [...editor.querySelectorAll('[name=op]:checked')].map(x => x.value),
        disponible: editor.disponible.checked
      };
      Store.guardarProducto(guardado);
      cerrarEditor();
      UI.toast(nuevo ? `${nombre} agregado al menú` : 'Cambios guardados', 'ok');
    };

    velo.classList.add('visible');
    document.body.style.overflow = 'hidden';
    setTimeout(() => editor.nombre.focus(), 60);
  }

  /* =========================================================
     Ajustes
     ========================================================= */
  function pintarAjustes() {
    const a = Store.ajustes();
    $('#abierto').checked = a.abierto;
    if (document.activeElement !== $('#minutos')) $('#minutos').value = a.minutosPorPedido;
  }
  $('#abierto').addEventListener('change', e => {
    Store.guardarAjustes({ abierto: e.target.checked });
    UI.toast(e.target.checked ? 'Cafetería abierta: se reciben pedidos' : 'Cafetería cerrada', e.target.checked ? 'ok' : '');
  });
  $('#minutos').addEventListener('change', e => {
    const v = Math.max(1, Math.min(30, Math.round(+e.target.value) || 3));
    e.target.value = v;
    Store.guardarAjustes({ minutosPorPedido: v });
    UI.toast('Tiempo promedio actualizado');
  });
  $('#ejemplos').addEventListener('click', () => {
    if (!Store.ajustes().abierto) { UI.toast('Primero abre la cafetería', 'error'); return; }
    Store.generarEjemplos(6);
    UI.toast('6 pedidos de ejemplo creados · míralos en Barista', 'ok');
  });
  $('#restablecer').addEventListener('click', async () => {
    if (await UI.confirmar('¿Restablecer el menú?', 'Se perderán los productos agregados o editados.', { aceptar: 'Restablecer' })) {
      Store.restablecerMenu(); UI.toast('Menú original restablecido');
    }
  });
  $('#borrar').addEventListener('click', async () => {
    if (await UI.confirmar('¿Borrar todos los pedidos?', 'Se eliminan los pedidos y el contador de turnos vuelve a 001.', { aceptar: 'Borrar todo', peligro: true })) {
      Store.borrarPedidos(); UI.toast('Pedidos borrados');
    }
  });

  /* =========================================================
     Resumen del día
     ========================================================= */
  function barras(datos, max) {
    return datos.map(([nombre, n]) => `
      <div class="barra-fila"><span>${esc(nombre)}</span><span class="riel"><i style="width:${max ? (n / max) * 100 : 0}%"></i></span><span>${n}</span></div>`).join('');
  }

  function pintarResumen() {
    const hoy = Store.pedidosDeHoy();
    const validos = hoy.filter(p => p.estado !== 'cancelado');
    const ventas = validos.reduce((t, p) => t + p.total, 0);
    const entregados = hoy.filter(p => p.estado === 'entregado');
    const tiempos = entregados.map(p => {
      const listo = p.historial.find(h => h.estado === 'listo');
      return listo ? (listo.en - p.creado) / 60000 : null;
    }).filter(x => x !== null);
    const promedio = tiempos.length ? Math.round(tiempos.reduce((a, b) => a + b, 0) / tiempos.length) : 0;

    $('#metricas').innerHTML = [
      ['Pedidos hoy', validos.length],
      ['Ventas', dinero(ventas)],
      ['Ticket promedio', dinero(validos.length ? ventas / validos.length : 0)],
      ['Minutos hasta “listo”', tiempos.length ? promedio : '—'],
      ['Cancelados', hoy.length - validos.length]
    ].map(([t, v]) => `<div class="caja"><small>${t}</small><b>${v}</b></div>`).join('');

    const conteo = {};
    validos.forEach(p => p.lineas.forEach(l => { conteo[l.nombre] = (conteo[l.nombre] || 0) + l.cantidad; }));
    const top = Object.entries(conteo).sort((a, b) => b[1] - a[1]).slice(0, 6);
    $('#top').innerHTML = top.length ? barras(top, top[0][1]) : '<p>Aún no hay ventas hoy.</p>';

    const horas = {};
    validos.forEach(p => { const h = new Date(p.creado).getHours(); horas[h] = (horas[h] || 0) + 1; });
    const filas = Object.keys(horas).map(Number).sort((a, b) => a - b).map(h => [`${String(h).padStart(2, '0')}:00`, horas[h]]);
    $('#por-hora').innerHTML = filas.length ? barras(filas, Math.max(...filas.map(f => f[1]))) : '<p>Aún no hay pedidos hoy.</p>';
  }

  function pintar() {
    if (pestana === 'menu') pintarLista();
    if (pestana === 'ajustes') pintarAjustes();
    if (pestana === 'resumen') pintarResumen();
  }

  Store.suscribir(pintar);
  pintar();
})();
