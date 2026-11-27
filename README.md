# Sharaon Garcia · Agente inmobiliaria

**Autor:** proyecto de ejemplo del docente
**Cliente:** Sharaon Garcia, agente inmobiliaria independiente en La Paz
**Módulo:** Programación Web

## Qué resuelve
Quien busca una casa o un departamento solo ve las propiedades de la agente cuando aparece una
publicación en Facebook o TikTok, y para saber el precio o agendar una visita tiene que escribirle.
Este sitio muestra todas las propiedades disponibles en un solo lugar, deja filtrarlas, marcar
favoritas y compararlas, y arma el pedido de visita listo para enviarlo por WhatsApp. Las
propiedades, los precios y el número de contacto son de ejemplo.

## Cómo correrlo
Desde el Día 12 de Proyecto de Software, los datos salen de la base MySQL por PHP, así que se abre
con XAMPP (Apache y MySQL encendidos), nunca con doble clic ni con Live Server:

1. La carpeta va dentro de `htdocs` con el nombre `sharaon` (`C:\xampp\htdocs\sharaon`; en Linux,
   `/opt/lampp/htdocs/sharaon`).
2. Se importa `esquema.sql` en phpMyAdmin (o con `mysql -u root < esquema.sql`). Crea la base
   `sharaon` desde cero: si ya existía, la borra.
3. Se copia `conexion.ejemplo.php` como `conexion.php` y se completa el usuario (en XAMPP, `root`
   con la clave vacía). `conexion.php` no va a git.
4. Se abre `http://localhost/sharaon/`.

Funciona sin internet: jQuery está en la carpeta del proyecto.

## Las tres páginas

| Página | Qué tiene | De qué día viene |
|---|---|---|
| `index.html`, Inicio | portada con el resumen calculado desde los datos, tres propiedades destacadas, cómo trabaja la agente y preguntas frecuentes en acordeón | 1, 4, 7, 8, 11 |
| `propiedades.html`, Propiedades | catálogo con buscador, filtros por operación y tipo, orden, favoritas guardadas, «Ordenar por cercanía» y el comparador de hasta tres | 7 a 9, 12 a 14, 17 |
| `contacto.html`, Agenda una visita | formulario validado mientras se escribe, revisión en un `<dialog>` y el mensaje armado para WhatsApp | 2, 9, 18 |

Las tres comparten la cabecera con el menú accesible y el botón del modo oscuro (Días 1, 13, 16 y 18).

## Cómo está construido

| Archivo | Qué hace |
|---|---|
| `esquema.sql` | la base `sharaon`: zonas, propiedades y pedidos de visita, con los datos de ejemplo (Día 11 de PS) |
| `conexion.php` | la conexión PDO a la base; no va a git, a git va `conexion.ejemplo.php` (Día 12 de PS) |
| `propiedades.php` | las propiedades de la base en JSON, con la misma forma que `datos.json`; `?operacion=` filtra (Día 12 de PS) |
| `visitas.php` | lista las visitas pendientes de un día y registra un pedido de visita, validado en el servidor (Día 12 de PS) |
| `datos.json` | los datos del módulo pasado; quedan como referencia del contrato |
| `funciones.js` | lógica sin DOM: formato del precio, distancia entre dos puntos, fechas en hora local |
| `preferencias.js` | `localStorage` con `try/catch`: favoritas, filtros y tema; el modo oscuro |
| `navegacion.js` | el menú plegable del celular: `aria-expanded`, `aria-controls` y Escape |
| `remoto.js` | `fetch` de `propiedades.php` con los tres estados: cargando, listo y error |
| `render.js` | la tarjeta de una propiedad y el botón de favorita, que usan dos páginas |
| `inicio.js`, `propiedades.js`, `contacto.js` | lo propio de cada página |
| `estilos.css` | mobile-first, custom properties, Flexbox, Grid, `subgrid` y el modo oscuro |

- **Semántica:** `header` con el `nav`, un `main` y un `h1` por página, `section` por bloque,
  cada propiedad es un `article`, un `aside` con la atención y el `footer`.
- **Layout:** Flexbox en la cabecera y en los botones de cada tarjeta. Grid en el catálogo, con
  `repeat(auto-fill, minmax(min(100%, 17rem), 1fr))`, y en el formulario. Las tarjetas usan
  `subgrid`, así el precio y los botones quedan alineados aunque una descripción sea más larga.
- **Datos:** el HTML del catálogo llega vacío y `render.js` lo llena con lo que devuelve `propiedades.php`.
- **APIs del navegador:** Geolocation para ordenar por cercanía, Drag & Drop para llevar una
  tarjeta al comparador, Canvas para el gráfico de superficies, y `localStorage` y
  `sessionStorage`.
- **Accesibilidad:** enlace para saltar el menú, foco visible, controles de 44 px, campos de 16 px,
  `aria-pressed` en los filtros y en las favoritas, y el gráfico de canvas repetido en una tabla.

## Requisitos del proyecto integrador

| Requisito | Dónde se cumple |
|---|---|
| 3 páginas enlazadas, con estructura semántica | Inicio, Propiedades y Agenda una visita |
| Responsive desde 320 px, sin scroll horizontal | auditoría del Día 19 en verde a 1280 y a 320 px |
| Datos cargados de forma asíncrona | `remoto.js`, `fetch` de `datos.json` |
| Un formulario con validación en tiempo real | `contacto.js` |
| Persistencia con Web Storage | favoritas, filtros y tema en `localStorage`; la comparación en `sessionStorage` |
| Una API HTML con sentido | Geolocation, Drag & Drop y Canvas, en `propiedades.js` |
| Navegable con teclado, con foco visible | `:focus-visible`, Escape en el menú y en el `dialog`; «Comparar» también es un botón |

## Capturas
![Inicio en escritorio](capturas/escritorio.png)
![Catálogo en el celular](capturas/movil.png)
![Menú abierto en el celular](capturas/movil-menu.png)
![El comparador](capturas/comparar.png)
![Revisar el pedido de visita](capturas/visita-dialogo.png)

## Lo más difícil
Con la comparación llena, a 360 px apareció una barra horizontal de 609 px. La tabla estaba dentro
de una caja con `overflow-x: auto`, así que no era ella: eran los textos `.visualmente-oculto` de sus
botones, que van con `position: absolute` y se escapaban de la caja. `position: relative` en la caja
los retuvo.

Ordenar por precio mezclaba un alquiler de Bs 1.800 al mes con una venta de USD 115.000. No se
comparan, así que el precio se ordena dentro de cada operación.

Arrastrar no funciona con el dedo en el celular. Por eso cada tarjeta tiene también el botón
«Comparar», que llama a la misma función.

## Lo que no hace
El pedido de visita no se guarda en ningún lado: la página no tiene dónde guardarlo y por eso se
envía por WhatsApp. Las favoritas viven solo en el navegador donde se marcaron. Las dos cosas se
resuelven en Proyecto de Software con la base de datos (ver `MEMORIA.md`).
