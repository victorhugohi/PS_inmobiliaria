# Especificación de requerimientos

## Sistema web de gestión de contactos, visitas y publicaciones para Sharaon Garcia

Basado en IEEE 830-1998  
Versión 1.0 · 23 de noviembre de 2026

---

## 1. Introducción

### 1.1 Propósito

Especificar los requerimientos funcionales y no funcionales del sistema de
Sharaon Garcia, de modo que se pueda verificar objetivamente si el sistema
entregado los cumple. Cada requerimiento es una fila de la matriz de pruebas.

### 1.2 Alcance

El sistema amplía el sitio público de Programación Web con una base de datos y
una parte privada para la agente. Las personas interesadas piden una visita
desde el sitio y el pedido queda guardado; la agente entra con su usuario y
consulta, filtra y atiende esos pedidos desde el celular.

En la entrevista del 20 de noviembre la agente fijó el orden: primero, que no se
pierda ninguna visita; después, el seguimiento; al final, las publicaciones
(S. Garcia, comunicación personal, 20 de noviembre de 2026). Por eso los
pedidos de visita son obligatorios ("debe") y el seguimiento y las
publicaciones son deseables ("debería").

No incluye publicación automática en redes sociales, contratos, cobranzas,
varios usuarios ni aplicación nativa, conforme a los límites de la propuesta.

### 1.3 Definiciones

| Término | Significado en este documento |
|---|---|
| **Pedido de visita** | solicitud que una persona envía desde el sitio para ver una propiedad, con la fecha y la franja que prefiere |
| **Franja** | mañana o tarde; la hora exacta la acuerda la agente por WhatsApp |
| **Pendiente** | pedido de visita que la agente todavía no marcó como atendido |
| **Atendido** | pedido que la agente ya respondió y coordinó con la persona |
| **Prospecto** | persona que quiere comprar, alquilar o vender, y a la que la agente da seguimiento |
| **Agente** | Sharaon Garcia, la única usuaria de la parte privada |

### 1.4 Referencias

Ver el marco teórico del proyecto. La forma de este documento sigue la IEEE
830-1998, y el uso de "debe" y "debería" sigue la ISO/IEC/IEEE 29148:2018.

---

## 2. Requerimientos funcionales

| Id | Requerimiento | Prioridad | Origen |
|---|---|---|---|
| RF-01 | El sistema **debe** permitir registrar un pedido de visita con nombre, celular, propiedad, fecha y franja | alta | problema central; entrevista 20/11: los pedidos del sitio llegan mezclados con los chats |
| RF-02 | El sistema **debe** rechazar el pedido si falta el nombre, el celular, la propiedad o la fecha, o si el celular no tiene 8 dígitos empezando con 6 o 7 | alta | cuaderno de octubre: 6 de 38 visitas sin celular y 4 sin propiedad |
| RF-03 | El sistema **debe** listar los pedidos de visita pendientes ordenados por fecha | alta | entrevista 20/11: cada noche revisa las visitas del día siguiente |
| RF-04 | El sistema **debe** permitir filtrar los pedidos de visita por una fecha determinada | alta | entrevista 20/11 |
| RF-05 | El sistema **debe** permitir marcar un pedido de visita como atendido | alta | ciclo de vida del pedido |
| RF-06 | El sistema **debe** mostrar en el panel cuántas visitas hay para hoy y cuántos pedidos siguen sin atender | media | entrevista 20/11: "ver en la mañana las visitas del día" |
| RF-07 | El sistema **debería** permitir buscar un pedido de visita por el nombre de la persona | baja | observación 21/11: 3 minutos buscando un número en WhatsApp |
| RF-08 | El sistema **debe** mostrar el catálogo de propiedades desde la base de datos, con su precio, su operación y si está disponible o reservada | alta | el pedido elige una propiedad; entrevista 20/11: se publicó una propiedad reservada |
| RF-09 | El sistema **debería** mostrar en el panel cuántos prospectos tienen su próximo seguimiento para hoy | media | cuaderno de octubre: 9 de 38 visitas sin seguimiento anotado |
| RF-10 | El sistema **debería** permitir registrar una publicación planificada con propiedad, red social, fecha y estado | baja | nota del celular: 12 publicaciones sin fecha ni estado |

---

## 3. Requerimientos no funcionales

| Id | Requerimiento | Cómo se verifica | Origen |
|---|---|---|---|
| RNF-01 | La agente **debe** ver las visitas del día en no más de **2 toques** y **30 segundos** desde que abre el sitio con la sesión iniciada | cronometrar tres consultas desde un celular | observación 21/11: buscar un pedido tomó 3 minutos |
| RNF-02 | El formulario de pedido de visita **debe** tener a lo sumo **cinco campos obligatorios** | contar los campos obligatorios | entrevista 20/11: una de cada cuatro consultas pide visita, desde el celular |
| RNF-03 | El sistema **debe** usarse desde un navegador móvil de **360 px** de ancho sin desplazamiento horizontal | abrir cada página en el emulador a 360 px | entrevista 20/11: en la calle usa solo el celular |
| RNF-04 | Los botones y enlaces **deben** medir al menos **44 × 44 px** | medir en el inspector del navegador | observación 21/11: usa el celular con una mano, caminando |
| RNF-05 | Los pedidos **deben** conservarse al cerrar el navegador y verse igual desde otro dispositivo | registrar un pedido, cerrar, abrir en otro navegador: el pedido sigue | entrevista 20/11: usa el celular y, en la noche, una laptop |
| RNF-06 | La parte de la agente **debe** pedir usuario y contraseña; sin sesión, ninguna consulta de pedidos devuelve datos | pedir la lista y el panel sin iniciar sesión: responde 401 | entrevista 20/11: los números solo los ve ella |
| RNF-07 | Ninguna página ni respuesta pública **debe** mostrar el celular de quien pidió una visita | revisar las páginas públicas y la respuesta del catálogo: no aparece ningún celular | entrevista 20/11: privacidad de las personas que consultan |

---

## 4. Secciones de la norma que se omiten

La IEEE 830 contempla secciones que no aplican a este proyecto y se omiten:

- **interfaces de hardware:** el sistema no se conecta a ningún dispositivo
- **requisitos de rendimiento en tiempo real:** no hay más restricción de
  tiempo que la de RNF-01
- **portabilidad entre sistemas operativos:** es una aplicación web, y el
  navegador resuelve la portabilidad
