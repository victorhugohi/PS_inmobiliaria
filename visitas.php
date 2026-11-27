<?php
// ── Endpoint de pedidos de visita (Día 12) ──────────────────────────────────
// El problema del proyecto: el cuaderno de la agente convertido en tabla.
// propiedades.php lee; este archivo escribe. La validación de verdad es esta,
// la del servidor: la del formulario se puede saltar.
//
//   GET  visitas.php                          pendientes de hoy (RF-03)
//   GET  visitas.php?fecha=2026-11-30         pendientes de ese día
//   POST visitas.php                          registrar un pedido (JSON)
//   POST visitas.php?accion=atender&id=3      marcarlo como atendido
//
// Desde el Día 13 lo usa el formulario de contacto.html (contacto.js). También
// se puede probar con curl (ver el final del archivo).

require 'conexion.php';

header('Content-Type: application/json; charset=utf-8');

function responder(int $codigo, array $datos): void
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

// La forma con la expresión regular; que exista, con checkdate():
// "2026-02-31" tiene la forma correcta y no existe.
function fecha_valida(string $texto): bool
{
    if (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $texto, $partes)) {
        return false;
    }
    return checkdate((int) $partes[2], (int) $partes[3], (int) $partes[1]);
}

function tipos(array $filas): array
{
    foreach ($filas as &$fila) {
        $fila['id']       = (int)  $fila['id'];
        $fila['atendido'] = (bool) $fila['atendido'];
    }
    unset($fila);
    return $filas;
}

$metodo = $_SERVER['REQUEST_METHOD'];

// ── GET: las visitas pendientes de un día ───────────────────────────────────
// Lo que la agente hoy busca cada noche en el cuaderno. "Hoy" lo decide la
// base con CURDATE(), igual que los datos de ejemplo del esquema.
if ($metodo === 'GET') {
    $fecha = $_GET['fecha'] ?? null;
    if ($fecha !== null && !fecha_valida($fecha)) {
        responder(400, ['error' => 'La fecha tiene que tener la forma AAAA-MM-DD']);
    }
    $consulta = $pdo->prepare("
        SELECT v.id, v.fecha, v.franja, v.nombre, v.celular,
               p.titulo AS propiedad, z.nombre AS zona, v.atendido
        FROM pedidos_visita v
        JOIN propiedades p ON p.id = v.propiedad_id
        JOIN zonas z ON z.id = p.zona_id
        WHERE v.fecha = COALESCE(:fecha, CURDATE()) AND v.atendido = FALSE
        ORDER BY v.franja, v.id
    ");
    $consulta->bindValue(':fecha', $fecha, $fecha === null ? PDO::PARAM_NULL : PDO::PARAM_STR);
    $consulta->execute();
    responder(200, tipos($consulta->fetchAll()));
}

// ── POST ?accion=atender: la visita ya se hizo ──────────────────────────────
if ($metodo === 'POST' && ($_GET['accion'] ?? '') === 'atender') {
    $id = filter_var($_GET['id'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id === false) {
        responder(400, ['error' => 'Falta el número del pedido de visita']);
    }
    $consulta = $pdo->prepare('UPDATE pedidos_visita SET atendido = TRUE WHERE id = :id AND atendido = FALSE');
    $consulta->bindValue(':id', $id, PDO::PARAM_INT);
    $consulta->execute();
    if ($consulta->rowCount() === 0) {
        responder(404, ['error' => 'Ese pedido de visita no existe o ya estaba atendido']);
    }
    responder(200, ['ok' => true]);
}

// ── POST: registrar un pedido de visita ─────────────────────────────────────
if ($metodo === 'POST') {
    // php://input y no $_POST: la página manda JSON, y $_POST solo entiende
    // lo que manda un formulario HTML clásico.
    $datos = json_decode(file_get_contents('php://input'), true);
    if (!is_array($datos)) {
        responder(400, ['error' => 'Los datos no llegaron como JSON']);
    }

    // is_string() antes de trim(): si llega un array, trim() imprime un aviso
    // de PHP antes del JSON y lo rompe.
    $nombre    = is_string($datos['nombre'] ?? null) ? trim($datos['nombre']) : '';
    $celular   = is_string($datos['celular'] ?? null) ? trim($datos['celular']) : '';
    $fecha     = is_string($datos['fecha'] ?? null) ? $datos['fecha'] : '';
    $franja    = $datos['franja'] ?? '';
    $propiedad = filter_var($datos['propiedad_id'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);

    // Cada regla es una fila de la matriz de pruebas del Día 14, y cada error
    // dice qué campo corregir, para que la página lo marque.
    if ($nombre === '' || mb_strlen($nombre) > 100) {
        responder(400, ['error' => 'Falta el nombre (hasta 100 letras)', 'campo' => 'nombre']);
    }
    // RF-02: sin número no se puede confirmar la visita. 8 dígitos, empieza
    // con 6 o 7 (celular de Bolivia).
    if (!preg_match('/^[67]\d{7}$/', $celular)) {
        responder(400, ['error' => 'El celular tiene que tener 8 dígitos y empezar con 6 o 7', 'campo' => 'celular']);
    }
    if ($propiedad === false) {
        responder(400, ['error' => 'Falta elegir la propiedad', 'campo' => 'propiedad_id']);
    }
    if (!fecha_valida($fecha)) {
        responder(400, ['error' => 'Falta la fecha de la visita', 'campo' => 'fecha']);
    }
    $hoy = $pdo->query('SELECT CURDATE()')->fetchColumn();
    if ($fecha < $hoy) {
        responder(400, ['error' => 'La fecha de la visita no puede ser anterior a hoy', 'campo' => 'fecha']);
    }
    // Los domingos no hay visitas (la misma regla de la página, aquí la que vale)
    if (date('w', strtotime($fecha)) === '0') {
        responder(400, ['error' => 'Los domingos no hay visitas', 'campo' => 'fecha']);
    }
    if (!in_array($franja, ['mañana', 'tarde'], true)) {
        responder(400, ['error' => 'La franja tiene que ser mañana o tarde', 'campo' => 'franja']);
    }

    // La propiedad tiene que existir y estar disponible: una reservada ya no
    // se muestra. Sin esta revisión, un id que no existe haría fallar la
    // FOREIGN KEY y la respuesta sería un 500 en vez de un 400 que se entiende.
    $consulta = $pdo->prepare('SELECT estado FROM propiedades WHERE id = :id');
    $consulta->bindValue(':id', $propiedad, PDO::PARAM_INT);
    $consulta->execute();
    $estado = $consulta->fetchColumn();
    if ($estado === false) {
        responder(400, ['error' => 'Esa propiedad no existe', 'campo' => 'propiedad_id']);
    }
    if ($estado !== 'disponible') {
        responder(400, ['error' => 'Esa propiedad ya está reservada', 'campo' => 'propiedad_id']);
    }

    $consulta = $pdo->prepare('
        INSERT INTO pedidos_visita (nombre, celular, propiedad_id, fecha, franja)
        VALUES (:nombre, :celular, :propiedad, :fecha, :franja)
    ');
    $consulta->bindValue(':nombre', $nombre);
    $consulta->bindValue(':celular', $celular);
    $consulta->bindValue(':propiedad', $propiedad, PDO::PARAM_INT);
    $consulta->bindValue(':fecha', $fecha);
    $consulta->bindValue(':franja', $franja);
    $consulta->execute();

    // 201: se creó algo nuevo. Se devuelve su número para poder ubicarlo.
    responder(201, ['ok' => true, 'id' => (int) $pdo->lastInsertId()]);
}

responder(405, ['error' => 'Método no permitido']);

// Para probarlo sin la página (XAMPP encendido, la carpeta en htdocs):
//
//   curl http://localhost/sharaon/visitas.php
//   curl -X POST http://localhost/sharaon/visitas.php \
//        -H "Content-Type: application/json" \
//        -d '{"nombre":"Juan Pérez","celular":"71234567","propiedad_id":1,"fecha":"2026-12-01","franja":"tarde"}'
//
// Y en phpMyAdmin, la tabla pedidos_visita tiene la fila nueva.
