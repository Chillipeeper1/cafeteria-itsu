/*
 * ui.js — Utilidades de interfaz compartidas por todas las pantallas.
 */
(function () {
  'use strict';

  const fmtDinero = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
  const fmtHora = new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit' });

  // Iconos en línea (trazo fino, estilo tranquilo).
  const I = (d, extra = '') => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const ICONOS = {
    taza: I('<path d="M4 9h13v4a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6V9Z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 2.5c-.6.8-.6 1.7 0 2.5M12 2.5c-.6.8-.6 1.7 0 2.5"/>'),
    bolsa: I('<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
    ticket: I('<path d="M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4V6Z"/><path d="M14 6v12" stroke-dasharray="2 2.5"/>'),
    mas: I('<path d="M12 5v14M5 12h14"/>'),
    menos: I('<path d="M5 12h14"/>'),
    cerrar: I('<path d="M6 6l12 12M18 6 6 18"/>'),
    atras: I('<path d="M15 5l-7 7 7 7"/>'),
    basura: I('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
    reloj: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    check: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    tarjeta: I('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/>'),
    candado: I('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>'),
    campana: I('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
    sonido: I('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
    silencio: I('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M16 10l4 4M20 10l-4 4"/>'),
    lapiz: I('<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="M13.5 6.5l4 4"/>'),
    hoja: I('<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z"/><path d="M5 19 13 11"/>'),
    buscar: I('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>'),
    flecha: I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    usuario: I('<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
    pantalla: I('<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9 20h6M12 16.5V20"/>'),
    ajustes: I('<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>')
  };

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function hace(ms) {
    const min = Math.floor((Date.now() - ms) / 60000);
    if (min < 1) return 'hace un momento';
    if (min === 1) return 'hace 1 min';
    if (min < 60) return `hace ${min} min`;
    const h = Math.floor(min / 60);
    return `hace ${h} h ${min % 60} min`;
  }

  function saludo() {
    const h = new Date().getHours();
    if (h < 12) return 'Buenos días';
    if (h < 19) return 'Buenas tardes';
    return 'Buenas noches';
  }

  /* ---------- Avisos flotantes ---------- */
  function toast(msg, tipo = '') {
    let caja = document.querySelector('.toasts');
    if (!caja) {
      caja = document.createElement('div');
      caja.className = 'toasts';
      caja.setAttribute('role', 'status');
      caja.setAttribute('aria-live', 'polite');
      document.body.appendChild(caja);
    }
    const t = document.createElement('div');
    t.className = 'toast ' + tipo;
    t.textContent = msg;
    caja.appendChild(t);
    setTimeout(() => t.classList.add('sale'), 2600);
    setTimeout(() => t.remove(), 3100);
  }

  /* ---------- Diálogo de confirmación (sin window.confirm) ---------- */
  function confirmar(titulo, texto, { aceptar = 'Sí, continuar', peligro = false } = {}) {
    return new Promise(res => {
      const fondo = document.createElement('div');
      fondo.className = 'velo visible';
      fondo.innerHTML = `
        <div class="dialogo" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t">
          <h3 id="dlg-t">${esc(titulo)}</h3>
          <p>${esc(texto)}</p>
          <div class="dialogo-acciones">
            <button class="btn suave" data-r="0">Cancelar</button>
            <button class="btn ${peligro ? 'peligro' : 'primario'}" data-r="1">${esc(aceptar)}</button>
          </div>
        </div>`;
      document.body.appendChild(fondo);
      const cerrar = r => { fondo.remove(); res(r); };
      fondo.addEventListener('click', e => {
        if (e.target === fondo) cerrar(false);
        const b = e.target.closest('[data-r]');
        if (b) cerrar(b.dataset.r === '1');
      });
      fondo.querySelector('[data-r="1"]').focus();
    });
  }

  /* ---------- Sonido suave (Web Audio, sin archivos) ---------- */
  let ctx = null;
  function campanita(notas = [660, 880]) {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      notas.forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        const t0 = ctx.currentTime + i * 0.18;
        g.gain.setValueAtTime(0, t0);
        g.gain.linearRampToValueAtTime(0.18, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.9);
        o.connect(g).connect(ctx.destination);
        o.start(t0);
        o.stop(t0 + 1);
      });
    } catch (e) { /* sin audio, no pasa nada */ }
  }

  function reloj(el) {
    const pinta = () => { el.textContent = fmtHora.format(new Date()); };
    pinta();
    setInterval(pinta, 15000);
  }

  window.UI = {
    dinero: n => fmtDinero.format(n),
    hora: ms => fmtHora.format(new Date(ms)),
    esc, hace, saludo, toast, confirmar, campanita, reloj,
    icono: n => ICONOS[n] || ''
  };
})();
