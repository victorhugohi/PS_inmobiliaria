-- ═══════════════════════════════════════════════════════════════════════════
-- Esquema de la base de datos - Sharaon Garcia, agente inmobiliaria
--
-- De dónde sale: del datos.json de la página de Programación Web (la que está
-- en esta misma carpeta) y del problema del proyecto (propuesta.md y
-- requerimientos.md). El JSON tiene lo que se repite:
--
--    1. la zona: "Miraflores" aparece en dos propiedades, y cada zona tiene sus
--       coordenadas guardadas aparte, en "zonas"
--    2. el tipo y la operación: "departamento", "venta", "alquiler"... se
--       repiten, pero son una lista fija y no tienen datos propios
--
-- Y lo que no existía: el pedido de visita, que hoy llega por WhatsApp y se
-- anota en un cuaderno. Es el problema central del proyecto (RF-01 a RF-07).
-- ═══════════════════════════════════════════════════════════════════════════

-- DROP primero: así el script se puede volver a importar las veces que haga
-- falta (al corregir una tabla, al cambiar los datos de ejemplo). Borra todo lo
-- que había en la base, también los pedidos de visita: sirve mientras se
-- desarrolla, nunca con los datos reales de la agente (para eso, el respaldo
-- del Día 16).
DROP DATABASE IF EXISTS sharaon;

CREATE DATABASE sharaon
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sharaon;

-- ── Zonas ───────────────────────────────────────────────────────────────────
-- La zona sale a su tabla porque tiene datos propios: sus coordenadas, que el
-- mapa de la página usa. En el JSON ya estaban aparte; aquí la propiedad guarda
-- el número de la zona.

CREATE TABLE zonas (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  nombre  VARCHAR(60)   NOT NULL UNIQUE,
  lat     DECIMAL(9,6)  NOT NULL,
  lon     DECIMAL(9,6)  NOT NULL
);

-- ── Propiedades ─────────────────────────────────────────────────────────────

CREATE TABLE propiedades (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  titulo       VARCHAR(120)   NOT NULL,
  tipo         ENUM('departamento', 'casa', 'terreno', 'oficina') NOT NULL,
  operacion    ENUM('venta', 'alquiler', 'anticrético')           NOT NULL,
  zona_id      INT            NOT NULL,
  precio       DECIMAL(12,2)  NOT NULL,
  moneda       ENUM('USD', 'Bs') NOT NULL,
  dormitorios  INT            NOT NULL DEFAULT 0,
  banos        INT            NOT NULL DEFAULT 0,
  superficie   INT            NOT NULL,
  estado       ENUM('disponible', 'reservada') NOT NULL DEFAULT 'disponible',
  destacada    BOOLEAN        NOT NULL DEFAULT FALSE,
  imagen       VARCHAR(120),
  descripcion  VARCHAR(300),

  FOREIGN KEY (zona_id) REFERENCES zonas(id)
);

-- Decisiones que hay que poder defender:
--
-- 1. tipo, operacion y moneda son ENUM y no tablas. Se repiten, pero son una
--    lista fija y sin datos propios: una tabla "operaciones" con una sola
--    columna no agregaría nada. Normalizar es una herramienta, no una
--    obligación (es la misma decisión que "cliente" en la panadería).
--    Y el ENUM sigue impidiendo escribir "Venta" o "vent" por error.
--
-- 2. precio es DECIMAL(12,2), no FLOAT: es dinero, y 210000 dólares tienen
--    que sumarse exactos.
--
-- 3. estado SÍ se guarda: que una propiedad esté reservada no se calcula
--    desde ningún otro dato; lo decide la agente (RF-08).
--
-- 4. imagen y descripcion aceptan NULL: una propiedad nueva puede no tener
--    foto todavía, y es mejor un NULL que una foto inventada.

-- ── Pedidos de visita ───────────────────────────────────────────────────────
-- El problema del proyecto: quién quiere ver qué propiedad, y cuándo. Es el
-- cuaderno de la agente convertido en tabla (RF-01 a RF-07).

CREATE TABLE pedidos_visita (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(100) NOT NULL,
  celular      CHAR(8)      NOT NULL,
  propiedad_id INT          NOT NULL,
  fecha        DATE         NOT NULL,
  franja       ENUM('mañana', 'tarde') NOT NULL,
  atendido     BOOLEAN      NOT NULL DEFAULT FALSE,
  creado       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (propiedad_id) REFERENCES propiedades(id)
);

-- celular NOT NULL: en el cuaderno de octubre, 6 de 38 visitas no tenían
-- número, y sin número no se puede confirmar la visita (RF-02). Que tenga 8
-- dígitos y empiece con 6 o 7 lo revisa el PHP del Día 12 antes de guardar.
--
-- franja y no una hora: la hora exacta la acuerda la agente por WhatsApp
-- (requerimientos.md, definiciones). Guardar una hora inventada sería peor.
--
-- La persona que pide la visita es texto, no una tabla: en el sitio no tiene
-- cuenta ni datos que mantener. Los prospectos con seguimiento (RF-09) y las
-- publicaciones planificadas (RF-10) son "debería": sus tablas llegan después,
-- en otro incremento, si el tiempo alcanza.

-- ── Datos iniciales ─────────────────────────────────────────────────────────
-- Los mismos del datos.json de la página, también la imagen y la descripción:
-- sin ellas, la página del Día 12 mostraría las tarjetas sin foto y sin texto.

INSERT INTO zonas (nombre, lat, lon) VALUES
  ('Sopocachi',    -16.5105, -68.1265),
  ('Miraflores',   -16.4985, -68.1215),
  ('Villa Fátima', -16.4855, -68.1185),
  ('Obrajes',      -16.5275, -68.1075),
  ('Calacoto',     -16.5405, -68.0855),
  ('Achumani',     -16.5300, -68.0690),
  ('Irpavi',       -16.5250, -68.0830),
  ('San Miguel',   -16.5420, -68.0780);

INSERT INTO propiedades (titulo, tipo, operacion, zona_id, precio, moneda, dormitorios, banos, superficie, estado, destacada, imagen, descripcion) VALUES
  ('Departamento con vista a la ciudad', 'departamento', 'venta', 1, 115000, 'USD', 3, 2, 120, 'disponible', TRUE,
   'img/departamento.svg', 'Piso 7, balcón, garaje y baulera. A dos cuadras de la plaza Abaroa.'),
  ('Casa con jardín', 'casa', 'venta', 4, 210000, 'USD', 4, 3, 280, 'disponible', TRUE,
   'img/casa.svg', 'Dos plantas, jardín de 80 m², garaje para dos autos.'),
  ('Departamento recién pintado', 'departamento', 'anticrético', 2, 30000, 'USD', 2, 1, 85, 'disponible', TRUE,
   'img/departamento.svg', 'Cerca del estadio, con cocina equipada. Contrato por dos años.'),
  ('Departamento amoblado', 'departamento', 'alquiler', 5, 3500, 'Bs', 2, 2, 90, 'disponible', FALSE,
   'img/departamento.svg', 'Muebles nuevos, lavandería en el edificio y seguridad las 24 horas.'),
  ('Casa de dos plantas', 'casa', 'venta', 3, 98000, 'USD', 3, 2, 160, 'disponible', FALSE,
   'img/casa.svg', 'Terraza con vista al Illimani, cerca de la avenida principal.'),
  ('Terreno para construir', 'terreno', 'venta', 6, 135000, 'USD', 0, 0, 400, 'disponible', FALSE,
   'img/terreno.svg', 'Plano, con papeles al día y servicios básicos en la puerta.'),
  ('Oficina en edificio corporativo', 'oficina', 'alquiler', 8, 4200, 'Bs', 0, 1, 70, 'reservada', FALSE,
   'img/oficina.svg', 'Planta libre, dos parqueos y sala de reuniones compartida.'),
  ('Monoambiente para estudiantes', 'departamento', 'alquiler', 2, 1800, 'Bs', 1, 1, 35, 'disponible', FALSE,
   'img/departamento.svg', 'A diez minutos a pie de la UMSA, con internet incluido.'),
  ('Casa en condominio', 'casa', 'anticrético', 7, 45000, 'USD', 3, 2, 150, 'disponible', FALSE,
   'img/casa.svg', 'Condominio cerrado con áreas verdes y parque infantil.');

INSERT INTO pedidos_visita (nombre, celular, propiedad_id, fecha, franja) VALUES
  ('Juan Pérez',  '71234567', 1, CURDATE(),                     'mañana'),
  ('María López', '62345678', 4, CURDATE(),                     'tarde'),
  ('Ana García',  '73456789', 2, CURDATE() + INTERVAL 1 DAY,    'mañana'),
  ('Luis Torres', '64567890', 8, CURDATE() + INTERVAL 2 DAY,    'tarde');

-- CURDATE() y no una fecha escrita a mano: así "las visitas de hoy" existen el
-- día que se carga el script.

-- ── La consulta que devuelve lo mismo que el JSON ───────────────────────────
-- Demuestra que al separar en tablas no se perdió nada.

SELECT p.id, p.titulo, p.tipo, p.operacion, z.nombre AS zona, p.precio, p.moneda,
       p.dormitorios, p.banos, p.superficie, p.estado, p.destacada
FROM propiedades p
JOIN zonas z ON z.id = p.zona_id
ORDER BY p.id;

-- JOIN y no LEFT JOIN: zona_id es NOT NULL, toda propiedad tiene zona.

-- ── Y la consulta del problema: las visitas de hoy, pendientes ──────────────
-- Lo que la agente hoy busca cada noche en el cuaderno (RF-03, RF-04).

SELECT v.fecha, v.franja, v.nombre, v.celular, p.titulo, z.nombre AS zona
FROM pedidos_visita v
JOIN propiedades p ON p.id = v.propiedad_id
JOIN zonas z ON z.id = p.zona_id
WHERE v.fecha = CURDATE() AND v.atendido = FALSE
ORDER BY v.franja, v.id;
