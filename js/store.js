/*
 * store.js — Capa de datos del prototipo.
 *
 * Todo vive en localStorage (GitHub Pages solo sirve archivos estáticos).
 * Las pestañas abiertas del mismo navegador (alumno, barista, pantalla, admin)
 * se enteran de los cambios con el evento `storage`, así que el turno se
 * actualiza en vivo sin recargar.
 */
(function () {
  'use strict';

  const KEY = 'itsu-cafe:v1';
  const MIS_PEDIDOS = 'itsu-cafe:mis-pedidos';
  const PERFIL = 'itsu-cafe:perfil';

  /* ---------- Catálogo inicial ---------- */

  const CATEGORIAS = [
    { id: 'calientes', nombre: 'Calientes' },
    { id: 'frios', nombre: 'Fríos' },
    { id: 'acompanar', nombre: 'Para acompañar' }
  ];

  // Opciones de personalización. Cada producto dice cuáles admite.
  const OPCIONES = {
    tamano: {
      nombre: 'Tamaño',
      valores: [
        { id: 'ch', nombre: 'Chico · 8 oz', extra: 0 },
        { id: 'md', nombre: 'Mediano · 12 oz', extra: 8 },
        { id: 'gd', nombre: 'Grande · 16 oz', extra: 14 }
      ]
    },
    leche: {
      nombre: 'Leche',
      valores: [
        { id: 'entera', nombre: 'Entera', extra: 0 },
        { id: 'deslactosada', nombre: 'Deslactosada', extra: 0 },
        { id: 'almendra', nombre: 'Almendra', extra: 8 },
        { id: 'avena', nombre: 'Avena', extra: 8 }
      ]
    },
    shot: {
      nombre: 'Extra',
      valores: [
        { id: 'no', nombre: 'Sin extra', extra: 0 },
        { id: 'shot', nombre: 'Carga extra de espresso', extra: 10 }
      ]
    }
  };

  const PRODUCTOS_INICIALES = [
    { id: 'espresso', nombre: 'Espresso', categoria: 'calientes', precio: 25, img: 'img/productos/espresso.jpg', desc: 'Corto, intenso y con crema. Para despertar antes de la primera clase.', opciones: ['shot'], disponible: true },
    { id: 'americano', nombre: 'Americano', categoria: 'calientes', precio: 30, img: 'img/productos/americano.jpg', desc: 'Espresso alargado con agua caliente. El clásico de siempre.', opciones: ['tamano', 'shot'], disponible: true, etiqueta: 'Favorito' },
    { id: 'cappuccino', nombre: 'Cappuccino', categoria: 'calientes', precio: 42, img: 'img/productos/cappuccino.jpg', desc: 'Espresso con leche vaporizada y mucha espuma.', opciones: ['tamano', 'leche', 'shot'], disponible: true },
    { id: 'latte', nombre: 'Latte', categoria: 'calientes', precio: 42, img: 'img/productos/latte.jpg', desc: 'Suave y cremoso, con arte latte cuando hay tiempo.', opciones: ['tamano', 'leche', 'shot'], disponible: true },
    { id: 'moka', nombre: 'Moka', categoria: 'calientes', precio: 48, img: 'img/productos/moka.jpg', desc: 'Latte con chocolate semiamargo. Abrazo en taza.', opciones: ['tamano', 'leche', 'shot'], disponible: true },
    { id: 'chai', nombre: 'Chai latte', categoria: 'calientes', precio: 45, img: 'img/productos/chai.jpg', desc: 'Té negro con canela, cardamomo y jengibre, con leche.', opciones: ['tamano', 'leche'], disponible: true, etiqueta: 'Nuevo' },
    { id: 'iced-latte', nombre: 'Latte helado', categoria: 'frios', precio: 48, img: 'img/productos/iced-latte.jpg', desc: 'Espresso sobre leche fría y hielo.', opciones: ['tamano', 'leche', 'shot'], disponible: true },
    { id: 'latte-caramelo', nombre: 'Latte helado de caramelo', categoria: 'frios', precio: 52, img: 'img/productos/latte-caramelo.jpg', desc: 'Con caramelo de la casa. Para las tardes de laboratorio.', opciones: ['tamano', 'leche', 'shot'], disponible: true, etiqueta: 'Favorito' },
    { id: 'te-helado', nombre: 'Té helado de limón', categoria: 'frios', precio: 32, img: 'img/productos/te-helado.jpg', desc: 'Té negro frío, limón y un toque de miel.', opciones: ['tamano'], disponible: true },
    { id: 'limonada', nombre: 'Limonada con hierbabuena', categoria: 'frios', precio: 30, img: 'img/productos/limonada.jpg', desc: 'Natural o mineral, bien fría.', opciones: ['tamano'], disponible: true },
    { id: 'jugo-naranja', nombre: 'Jugo de naranja', categoria: 'frios', precio: 35, img: 'img/productos/jugo-naranja.jpg', desc: 'Exprimido al momento.', opciones: ['tamano'], disponible: true },
    { id: 'croissant', nombre: 'Croissant', categoria: 'acompanar', precio: 30, img: 'img/productos/croissant.jpg', desc: 'De mantequilla, hojaldrado y tibio.', opciones: [], disponible: true },
    { id: 'galletas', nombre: 'Galletas con chispas (2)', categoria: 'acompanar', precio: 25, img: 'img/productos/galletas.jpg', desc: 'Horneadas en la mañana, con chispas de chocolate.', opciones: [], disponible: true },
    { id: 'brownie', nombre: 'Brownie', categoria: 'acompanar', precio: 32, img: 'img/productos/brownie.jpg', desc: 'Húmedo, con nuez y cobertura de chocolate.', opciones: [], disponible: true },
    { id: 'muffin', nombre: 'Muffin de mora azul', categoria: 'acompanar', precio: 35, img: 'img/productos/muffin.jpg', desc: 'Esponjoso, con moras azules enteras.', opciones: [], disponible: true },
    { id: 'panini', nombre: 'Panini de jamón y queso', categoria: 'acompanar', precio: 55, img: 'img/productos/panini.jpg', desc: 'Pan tostado a la plancha con jamón, manchego y aderezo.', opciones: [], disponible: true },
    { id: 'yogurt-fresa', nombre: 'Yogurt con fresa', categoria: 'acompanar', precio: 38, img: 'img/productos/yogurt-fresa.jpg', desc: 'Yogurt natural, fresas y granola.', opciones: [], disponible: true }
  ];

  const IMAGENES = PRODUCTOS_INICIALES.map(p => p.img);

  /* ---------- Estados del pedido ---------- */

  const ESTADOS = ['en_cola', 'preparando', 'listo', 'entregado'];
  const NOMBRE_ESTADO = {
    en_cola: 'En cola',
    preparando: 'Preparando',
    listo: 'Listo para recoger',
    entregado: 'Entregado',
    cancelado: 'Cancelado'
  };

  /* ---------- Utilidades ---------- */

  const clonar = o => JSON.parse(JSON.stringify(o));
  const hoy = () => {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function estadoInicial() {
    return {
      version: 1,
      productos: clonar(PRODUCTOS_INICIALES),
      pedidos: [],
      contador: { fecha: hoy(), n: 0 },
      ajustes: { abierto: true, minutosPorPedido: 3 }
    };
  }

  /* ---------- Lectura / escritura ---------- */

  const oyentes = new Set();
  let estado = leer();

  function leer() {
    try {
      const crudo = localStorage.getItem(KEY);
      if (!crudo) {
        const s = estadoInicial();
        localStorage.setItem(KEY, JSON.stringify(s));
        return s;
      }
      const s = JSON.parse(crudo);
      // Campos que pudieran faltar en datos viejos.
      s.ajustes = Object.assign({ abierto: true, minutosPorPedido: 3 }, s.ajustes);
      s.contador = s.contador || { fecha: hoy(), n: 0 };
      s.pedidos = s.pedidos || [];
      s.productos = s.productos || clonar(PRODUCTOS_INICIALES);
      return s;
    } catch (e) {
      console.warn('Datos dañados, se reinician.', e);
      return estadoInicial();
    }
  }

  function avisar() {
    oyentes.forEach(fn => { try { fn(estado); } catch (e) { console.error(e); } });
  }

  // Toda escritura relee primero: si otra pestaña cambió algo, no lo pisamos.
  function actualizar(fn) {
    const s = leer();
    const resultado = fn(s);
    localStorage.setItem(KEY, JSON.stringify(s));
    estado = s;
    avisar();
    return resultado;
  }

  window.addEventListener('storage', e => {
    if (e.key === KEY || e.key === null) {
      estado = leer();
      avisar();
    }
  });

  /* ---------- Precios ---------- */

  function precioUnitario(producto, seleccion) {
    let total = producto.precio;
    (producto.opciones || []).forEach(op => {
      const def = OPCIONES[op];
      const val = def && def.valores.find(v => v.id === (seleccion || {})[op]);
      if (val) total += val.extra;
    });
    return total;
  }

  function descripcionSeleccion(producto, seleccion) {
    return (producto.opciones || [])
      .map(op => {
        const val = OPCIONES[op].valores.find(v => v.id === (seleccion || {})[op]);
        if (!val || val.id === 'no') return null;
        return op === 'leche' ? 'Leche ' + val.nombre.toLowerCase() : val.nombre;
      })
      .filter(Boolean);
  }

  /* ---------- Turnos ---------- */

  function siguienteTurno(s) {
    if (s.contador.fecha !== hoy()) s.contador = { fecha: hoy(), n: 0 };
    s.contador.n += 1;
    return s.contador.n;
  }

  const formatoTurno = n => String(n).padStart(3, '0');

  // Pedidos activos antes que éste (en cola o preparando) → minutos estimados.
  function esperaEstimada(pedidoId) {
    const activos = estado.pedidos
      .filter(p => p.estado === 'en_cola' || p.estado === 'preparando')
      .sort((a, b) => a.creado - b.creado);
    const m = estado.ajustes.minutosPorPedido;
    if (!pedidoId) return activos.length * m;
    const i = activos.findIndex(p => p.id === pedidoId);
    if (i === -1) return 0;
    return (i + 1) * m;
  }

  /* ---------- API pública ---------- */

  const Store = {
    CATEGORIAS, OPCIONES, ESTADOS, NOMBRE_ESTADO, IMAGENES,
    formatoTurno, precioUnitario, descripcionSeleccion, esperaEstimada,

    get estado() { return estado; },
    suscribir(fn) { oyentes.add(fn); return () => oyentes.delete(fn); },

    productos() { return estado.productos; },
    producto(id) { return estado.productos.find(p => p.id === id); },
    ajustes() { return estado.ajustes; },
    pedido(id) { return estado.pedidos.find(p => p.id === id); },
    pedidosDeHoy() {
      const inicio = new Date(); inicio.setHours(0, 0, 0, 0);
      return estado.pedidos.filter(p => p.creado >= inicio.getTime());
    },

    /** Crea un pedido ya pagado y le asigna turno. */
    crearPedido({ alumno, lineas, pago }) {
      if (!estado.ajustes.abierto) throw new Error('La cafetería está cerrada.');
      if (!lineas || !lineas.length) throw new Error('El carrito está vacío.');
      return actualizar(s => {
        const ahora = Date.now();
        const total = lineas.reduce((t, l) => t + l.precioUnitario * l.cantidad, 0);
        const pedido = {
          id: nuevoId(),
          turno: siguienteTurno(s),
          alumno: { nombre: alumno.nombre.trim(), control: alumno.control.trim() },
          lineas: clonar(lineas),
          total,
          pago: pago,
          estado: 'en_cola',
          creado: ahora,
          historial: [{ estado: 'en_cola', en: ahora }]
        };
        s.pedidos.push(pedido);
        return pedido;
      });
    },

    cambiarEstado(id, nuevo) {
      return actualizar(s => {
        const p = s.pedidos.find(x => x.id === id);
        if (!p) return null;
        p.estado = nuevo;
        p.historial.push({ estado: nuevo, en: Date.now() });
        return p;
      });
    },

    avanzar(id) {
      const p = Store.pedido(id);
      if (!p) return null;
      const i = ESTADOS.indexOf(p.estado);
      if (i === -1 || i === ESTADOS.length - 1) return p;
      return Store.cambiarEstado(id, ESTADOS[i + 1]);
    },

    /* --- Menú (admin) --- */
    guardarProducto(prod) {
      return actualizar(s => {
        const i = s.productos.findIndex(p => p.id === prod.id);
        if (i === -1) s.productos.push(prod); else s.productos[i] = prod;
        return prod;
      });
    },
    eliminarProducto(id) {
      actualizar(s => { s.productos = s.productos.filter(p => p.id !== id); });
    },
    nuevoIdProducto(nombre) {
      const base = nombre.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'producto';
      let id = base, n = 2;
      while (estado.productos.some(p => p.id === id)) id = base + '-' + n++;
      return id;
    },
    guardarAjustes(cambios) {
      actualizar(s => { Object.assign(s.ajustes, cambios); });
    },

    /* --- Datos de demostración --- */
    restablecerMenu() {
      actualizar(s => { s.productos = clonar(PRODUCTOS_INICIALES); });
    },
    borrarPedidos() {
      actualizar(s => { s.pedidos = []; s.contador = { fecha: hoy(), n: 0 }; });
      localStorage.removeItem(MIS_PEDIDOS);
    },
    generarEjemplos(n = 6) {
      const nombres = ['Ana López', 'Diego Ramírez', 'Fernanda Cruz', 'Luis Hernández', 'Mariana Torres', 'Jorge Ávila', 'Sofía Mendoza', 'Iván Pérez'];
      const disponibles = estado.productos.filter(p => p.disponible);
      if (!disponibles.length) return;
      for (let k = 0; k < n; k++) {
        const lineas = [];
        const cuantas = 1 + Math.floor(Math.random() * 2);
        for (let j = 0; j < cuantas; j++) {
          const prod = disponibles[Math.floor(Math.random() * disponibles.length)];
          const sel = {};
          (prod.opciones || []).forEach(op => {
            const vals = OPCIONES[op].valores;
            sel[op] = vals[Math.floor(Math.random() * vals.length)].id;
          });
          lineas.push({
            productoId: prod.id, nombre: prod.nombre, img: prod.img, seleccion: sel,
            detalles: descripcionSeleccion(prod, sel), notas: '',
            cantidad: 1, precioUnitario: precioUnitario(prod, sel)
          });
        }
        const p = Store.crearPedido({
          alumno: { nombre: nombres[k % nombres.length], control: String(21040000 + Math.floor(Math.random() * 9999)) },
          lineas,
          pago: { metodo: 'tarjeta', ultimos4: '4242', referencia: 'DEMO-' + nuevoId().slice(-6).toUpperCase() }
        });
        // Algunos ya avanzados para que el tablero se vea vivo.
        if (k < n / 3) Store.cambiarEstado(p.id, 'preparando');
        if (k < n / 6) Store.cambiarEstado(p.id, 'listo');
      }
    },

    /* --- Lo que el alumno guarda en su dispositivo --- */
    misPedidos() {
      try { return JSON.parse(localStorage.getItem(MIS_PEDIDOS)) || []; } catch { return []; }
    },
    recordarPedido(id) {
      const lista = Store.misPedidos().filter(x => x !== id);
      lista.unshift(id);
      localStorage.setItem(MIS_PEDIDOS, JSON.stringify(lista.slice(0, 30)));
    },
    perfil() {
      try { return JSON.parse(localStorage.getItem(PERFIL)) || {}; } catch { return {}; }
    },
    guardarPerfil(p) { localStorage.setItem(PERFIL, JSON.stringify(p)); },

    // Solo para pruebas automáticas.
    _reiniciarTodo() {
      localStorage.removeItem(KEY);
      localStorage.removeItem(MIS_PEDIDOS);
      estado = leer();
      avisar();
    }
  };

  window.Store = Store;
})();
