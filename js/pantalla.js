/*
 * pantalla.js — Pantalla grande de turnos para la cafetería.
 */
(function () {
  'use strict';

  const { esc, icono } = UI;
  const $ = s => document.querySelector(s);

  document.querySelectorAll('[data-icono]').forEach(el => el.insertAdjacentHTML('afterbegin', icono(el.dataset.icono)));
  UI.reloj($('#reloj'));
  $('#url').textContent = location.host ? location.host + location.pathname.replace(/pantalla\.html$/, '') : 'la app de la cafetería';

  // Anuncio por voz (opcional; el navegador lo permite tras un clic).
  let voz = false;
  const pintarVoz = () => {
    $('#voz').innerHTML = icono(voz ? 'sonido' : 'silencio');
    $('#voz').title = voz ? 'Voz activada' : 'Activar anuncio por voz';
  };
  $('#voz').addEventListener('click', () => {
    voz = !voz;
    pintarVoz();
    if (voz) anunciar('Anuncios por voz activados');
  });
  pintarVoz();

  $('#completa').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
  });

  function anunciar(texto) {
    if (!voz || !('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'es-MX';
    u.rate = 0.95;
    speechSynthesis.speak(u);
  }

  const listosVistos = new Set(Store.estado.pedidos.filter(p => p.estado === 'listo').map(p => p.id));
  let reciente = null;

  function primerNombre(n) { return (n || '').trim().split(/\s+/)[0]; }

  function pintar() {
    const ped = Store.estado.pedidos;
    const prep = ped.filter(p => p.estado === 'en_cola' || p.estado === 'preparando').sort((a, b) => a.turno - b.turno);
    // Los listos más recientes primero.
    const momentoListo = p => (p.historial.filter(h => h.estado === 'listo').pop() || {}).en || 0;
    const listos = ped.filter(p => p.estado === 'listo').sort((a, b) => momentoListo(b) - momentoListo(a));

    listos.forEach(p => {
      if (!listosVistos.has(p.id)) {
        listosVistos.add(p.id);
        reciente = p.id;
        UI.campanita([660, 880, 990]);
        anunciar(`Turno ${p.turno}, ${primerNombre(p.alumno.nombre)}. Tu pedido está listo.`);
      }
    });

    $('#preparando').innerHTML = prep.map(p =>
      `<div class="tv-turno">${Store.formatoTurno(p.turno)}</div>`).join('')
      || '<p class="tv-vacio">Sin pedidos en preparación</p>';

    $('#listos').innerHTML = listos.map(p =>
      `<div class="tv-turno ${p.id === reciente ? 'reciente' : ''}">${Store.formatoTurno(p.turno)}<small>${esc(primerNombre(p.alumno.nombre))}</small></div>`).join('')
      || '<p class="tv-vacio">Aquí aparecerá tu número cuando esté listo</p>';

    const espera = Store.esperaEstimada();
    $('#espera').textContent = !Store.ajustes().abierto ? 'Cerrado por ahora' : espera ? `Espera aproximada: ${espera} min` : 'Sin espera';
  }

  Store.suscribir(pintar);
  pintar();
})();
