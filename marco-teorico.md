# Marco teórico

## Sistema web de gestión de contactos, visitas y publicaciones para Sharaon Garcia

---

## Introducción

Organizar consultas y visitas es un problema que el mercado ya resolvió de
varias formas: desde las herramientas gratuitas que la agente tiene en el
celular hasta sistemas de gestión pensados para inmobiliarias. Este apartado
revisa cuatro alternativas y establece por qué ninguna se ajusta tal cual a las
condiciones del trabajo de Sharaon Garcia, lo que fundamenta ampliar el sitio
que ya existe en lugar de adoptar otra herramienta.

## Estado del arte

### Condiciones que deciden la comparación

Las columnas de la matriz salen de la propuesta y de la recolección de
información de los días 20 y 21 de noviembre:

- **Costo:** la agente es independiente y paga sus herramientas de su bolsillo.
- **Recibe el pedido del sitio:** el sitio de Programación Web ya existe, y hoy
  sus pedidos llegan mezclados con los demás chats (S. Garcia, comunicación
  personal, 20 de noviembre de 2026).
- **Visitas por fecha:** es el problema central; cada noche revisa el cuaderno
  para saber qué visitas tiene al día siguiente.
- **Con una mano, en el celular:** en la observación del 21 de noviembre
  respondió consultas caminando, con el celular en una mano.
- **Sin internet:** en algunas zonas de la ciudad la señal de datos se corta.

### Alternativas existentes

| Solución | Costo | Recibe el pedido del sitio | Visitas por fecha | Con una mano, en el celular | Sin internet |
|---|---|---|---|---|---|
| **Cuaderno y WhatsApp** *(actual)* | Bs 0 | **no**: llega como un chat más | **no**: se buscan hojas hacia atrás | WhatsApp sí; el cuaderno no | sí |
| **WhatsApp Business con etiquetas** | Bs 0 | no: llega como chat y se etiqueta a mano | **no**: las etiquetas no tienen fecha | sí | lee lo ya recibido |
| **Planilla de cálculo en la nube** | Bs 0 | no: se copia a mano | sí, con filtros | difícil: celdas pequeñas | parcial, si se activa |
| **CRM inmobiliario de suscripción** *(por ejemplo, Wasi)* | USD 30 al mes, unos Bs 2500 al año | solo desde su propio portal, no desde el sitio existente | sí | sí, con su aplicación | no |
| **Solución propuesta** | Bs 600 al año | sí: se guarda en la base | sí | sí: diseñada a 360 px | **no** *(requiere conexión)* |

### Análisis

**El cuaderno y WhatsApp** no cuestan nada y funcionan sin señal. Su límite es
exactamente el problema formulado: en octubre de 2026 el cuaderno registró 38
visitas, 6 de ellas sin número de celular y 4 sin la propiedad, y no permite
ver las visitas de un día sin hojear hacia atrás. La observación mostró además
el paso que pierde datos: una visita acordada a las 10:10 quedó sin anotar.

**WhatsApp Business** agrega etiquetas para clasificar conversaciones, por
ejemplo "pedido pendiente" o "seguimiento" (WhatsApp, s. f.). Ordena los chats,
pero una etiqueta no tiene fecha: sigue sin responder qué visitas hay mañana. Y
el pedido del sitio sigue llegando como un mensaje que la agente tiene que
leer y etiquetar a mano.

**La planilla en la nube** resuelve la consulta por fecha y es gratuita, pero
cada pedido se copia a mano desde WhatsApp, que es justo el paso que hoy falla.
En un celular, con una mano y caminando, editar celdas pequeñas es poco
práctico.

**El CRM inmobiliario** es la alternativa más completa: gestiona contactos,
visitas y publicación en portales. Wasi cobra USD 30 al mes por usuario en su
plan Pro, o USD 288 al año (Appvizer, s. f.), unos Bs 2000 a Bs 2500 al año,
más de tres veces el costo de operar la solución propuesta. Además, recibe
pedidos desde su propio portal: el sitio que ya existe quedaría sin uso, y con
él el trabajo de Programación Web.

### Conclusión del estado del arte

Ninguna alternativa combina las cuatro condiciones del caso: un costo que la
agente pueda pagar sola, el pedido del sitio existente guardado sin copiarlo a
mano, la consulta de visitas por fecha, y el uso con una mano desde el celular.

La solución propuesta pierde en dos puntos, y se declaran como límites. Frente
al cuaderno, **requiere conexión**: sin señal, la agente no puede consultar el
panel. Se mitiga de dos formas: el pedido que envía una persona desde el sitio
se guarda en el servidor aunque la agente no tenga señal en ese momento, y el
cuaderno queda como respaldo para las visitas que acuerde sin conexión. Frente
al CRM inmobiliario, **no publica en portales ni en redes sociales y no envía
recordatorios automáticos**: solo registra las publicaciones planificadas, y la
agente publica a mano.

## Metodología de desarrollo

Se adopta un **enfoque incremental**: el sistema crece en entregas que
funcionan, una por semana, alineadas con los laboratorios del módulo
(Sommerville, 2011). El primer incremento es el que la agente pidió primero,
que no se pierda ninguna visita; el seguimiento y las publicaciones van
después.

No se aplica Scrum completo: exige roles, como Product Owner y Scrum Master, y
reuniones que no tienen sentido con un solo desarrollador y cuatro semanas. Sí
se toman dos de sus prácticas: cada incremento termina funcionando, y al
cerrarlo se revisa con la cliente.

| Herramienta | Uso | Por qué |
|---|---|---|
| XAMPP | entorno local con PHP y MySQL | funciona sin internet, como exige el aula |
| PHP 8 y MySQL | backend y base de datos | corren en un hosting compartido de bajo costo (Nixon, 2024) |
| GitHub Copilot | asistente de código | acelera el trabajo; cada cambio se revisa antes de aceptarlo |
| Git | historial de versiones | permite volver atrás si un cambio rompe algo |
| Matriz de casos de prueba | verificación | cada caso se rastrea hasta un requerimiento |

---

## Referencias bibliográficas

Appvizer. (s. f.). *Wasi: opiniones, precios y funcionalidades*. Recuperado el
23 de noviembre de 2026, de
https://www.appvizer.es/construccion/software-inmobiliario/wasi

Hernández Sampieri, R., Fernández Collado, C., y Baptista Lucio, P. (2014).
*Metodología de la investigación* (6ª ed.). McGraw-Hill.

IEEE. (1998). *IEEE Recommended Practice for Software Requirements
Specifications* (IEEE Std 830-1998). Institute of Electrical and Electronics
Engineers.

ISO/IEC/IEEE. (2018). *Systems and software engineering - Life cycle processes
- Requirements engineering* (ISO/IEC/IEEE 29148:2018). ISO.

Nixon, R. (2024). *Learning PHP, MySQL & JavaScript* (7ª ed.). O'Reilly Media.

Sommerville, I. (2011). *Ingeniería de software* (9ª ed.). Pearson Educación.

WhatsApp. (s. f.). *Cómo organizar tu bandeja de entrada y hacer crecer tu
empresa en WhatsApp Business*. Recuperado el 23 de noviembre de 2026, de
https://whatsappbusiness.com/es-la/resources/resource-library/organize-whatsapp-inbox-meta-business-suite/

### Fuentes no bibliográficas

La información sobre el trabajo actual de la agente proviene de:

- entrevista con Sharaon Garcia, 20 de noviembre de 2026, por videollamada
- observación directa de su trabajo, 21 de noviembre de 2026, de 09:00 a 11:00
- revisión de su cuaderno de citas de octubre de 2026 y de la nota de
  publicaciones de su celular

Estas fuentes se citan en el texto como comunicación personal y no se listan en
las referencias bibliográficas, conforme a la norma APA. El detalle está en el
anexo `instrumento.md`.

## Nota sobre integridad académica

Este documento se apoya en las fuentes citadas. La formulación del problema,
la comparación de alternativas y las decisiones del proyecto son propias y se
fundamentan en la información recogida directamente de la cliente. El
asistente de código se usa para escribir código, no para redactar este
documento, y lo que propone se revisa antes de aceptarlo.
