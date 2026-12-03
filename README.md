# ☕ Cafetería ITSU · Sistema de Gestión de Turnos

Prototipo funcional donde los alumnos piden su café desde el celular, pagan en línea (simulado) y reciben un **número de turno** que se actualiza en vivo hasta que su pedido está listo.

**Demo:** https://chillipeeper1.github.io/cafeteria-itsu/

| Pantalla | Para quién | Enlace |
|---|---|---|
| App del alumno | Alumnos | [`index.html`](https://chillipeeper1.github.io/cafeteria-itsu/) |
| Panel del barista | Personal de barra | [`barista.html`](https://chillipeeper1.github.io/cafeteria-itsu/barista.html) |
| Pantalla de turnos | TV de la cafetería | [`pantalla.html`](https://chillipeeper1.github.io/cafeteria-itsu/pantalla.html) |
| Administración | Encargado | [`admin.html`](https://chillipeeper1.github.io/cafeteria-itsu/admin.html) |
| Pruebas automáticas | QA | [`pruebas.html`](https://chillipeeper1.github.io/cafeteria-itsu/pruebas.html) |

## Cómo probarlo (demo en 1 minuto)

1. Abre **la app del alumno** y, en otra pestaña del **mismo navegador**, el **panel del barista** y la **pantalla de turnos**.
2. En la app del alumno elige un producto, personalízalo y agrégalo.
3. Ve al pago, escribe un nombre y un número de control de 8 dígitos, y pulsa **Usar tarjeta de prueba**.
4. Paga: recibes tu turno (`001`, `002`, …).
5. En el panel del barista pulsa **Empezar** y luego **Marcar listo**: el ticket del alumno y la pantalla de turnos cambian solos, con campanita.

> Para llenar el tablero rápido: **Barista → Simular pedidos** o **Admin → Ajustes → Generar pedidos de ejemplo**.

### Tarjetas de prueba (pago simulado, nunca se cobra)

| Número | Resultado |
|---|---|
| `4242 4242 4242 4242` | Pago aprobado |
| `4000 0000 0000 0002` | Pago rechazado (para probar el error) |
| Cualquier otro número que no pase la validación de Luhn | “Número no válido” |

Vencimiento: cualquier fecha futura (`MM/AA`). CVV: 3 o 4 dígitos.

## Funcionalidades

**Alumno**
- Menú con fotos por categoría (calientes, fríos, para acompañar) y buscador.
- Personalización: tamaño, tipo de leche, carga extra de espresso e indicaciones; el precio se recalcula al momento.
- Carrito que se conserva al recargar.
- Pago con validación de tarjeta (Luhn, fecha, CVV) y número de control de 8 dígitos.
- Ticket con turno, estado en vivo (Pagado → Preparando → Listo → Entregado), espera estimada y aviso con sonido y vibración cuando está listo.
- “Mis turnos”: historial de pedidos en el dispositivo.
- Si la cafetería está cerrada o un producto se agota, no deja pagar y avisa.

**Barista**
- Tablero de 3 columnas (En cola, Preparando, Por recoger) con tiempo transcurrido; se marca en rojo si se tarda.
- Campanita al llegar pedidos nuevos, cancelación con confirmación, historial de entregados.

**Pantalla de turnos**
- Vista para TV: turnos en preparación y listos; el más reciente resalta.
- Anuncio opcional por voz (“Turno 12, Ana. Tu pedido está listo.”) y pantalla completa.

**Administración**
- Alta, edición y baja de productos; marcar como agotado.
- Abrir/cerrar la cafetería y minutos promedio por pedido (afecta la espera estimada).
- Resumen del día: pedidos, ventas, ticket promedio, tiempo hasta “listo”, lo más vendido y pedidos por hora.

## Tecnología

- **HTML, CSS y JavaScript puro**, sin compilación ni dependencias: se abre tal cual y se publica en GitHub Pages.
- **Datos en `localStorage`.** GitHub Pages solo sirve archivos estáticos, así que no hay servidor. Las pestañas del mismo navegador se sincronizan en vivo con el evento `storage`.
  - Limitación conocida: los pedidos **no** se comparten entre dispositivos distintos (celular ↔ PC). Para eso habría que cambiar `js/store.js` por un backend (p. ej. Firebase o una API); el resto del código no cambia porque todas las pantallas usan la misma interfaz `Store`.
- Tipografías: Fraunces y Nunito (Google Fonts).

## Estructura

```
├── index.html        App del alumno (menú, pago, turno, mis turnos)
├── barista.html      Panel de la barra
├── pantalla.html     Pantalla de turnos para TV
├── admin.html        Menú, ajustes y resumen
├── pruebas.html      Pruebas automáticas de la lógica
├── css/styles.css    Estilos (paleta crema/café/salvia)
├── js/
│   ├── store.js      Datos: menú, pedidos, turnos, precios, estados
│   ├── ui.js         Utilidades: formato, iconos, avisos, sonido
│   ├── alumno.js
│   ├── barista.js
│   ├── pantalla.js
│   └── admin.js
└── img/              Fotos de productos y ambiente
```

### Modelo de datos (`localStorage["itsu-cafe:v1"]`)

```js
{
  productos: [{ id, nombre, categoria, precio, img, desc, opciones: ['tamano','leche','shot'], disponible, etiqueta }],
  pedidos:   [{ id, turno, alumno: { nombre, control }, lineas: [...], total,
                pago: { metodo, ultimos4, referencia },
                estado: 'en_cola' | 'preparando' | 'listo' | 'entregado' | 'cancelado',
                creado, historial: [{ estado, en }] }],
  contador:  { fecha: 'AAAA-MM-DD', n },   // el turno se reinicia cada día
  ajustes:   { abierto, minutosPorPedido }
}
```

## Correr en local

Basta con abrir `index.html`. Si tu navegador bloquea algo al abrir archivos locales, sirve la carpeta:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## Pruebas

Abre `pruebas.html`: corre 14 pruebas sobre `store.js` (precios, turnos consecutivos, flujo de estados, espera estimada, cafetería cerrada, cambios de menú que no alteran pedidos pagados, etc.). Respalda tus datos antes de correr y los restaura al terminar.

## Créditos

Fotos de [Unsplash](https://unsplash.com) bajo la [Licencia Unsplash](https://unsplash.com/license). Detalle en [CREDITOS.md](CREDITOS.md).

Proyecto escolar (ITSU). Prototipo con fines académicos: no procesa pagos reales.
