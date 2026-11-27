<?php
// ── Endpoint: las propiedades en JSON (Día 12) ──────────────────────────────
// Devuelve lo mismo que datos.json, con la misma forma: { agente, zonas,
// propiedades }. Por eso las tres páginas siguen funcionando sin tocar el
// render: en remoto.js solo cambia "datos.json" por "propiedades.php".
// Es el contrato entre el frontend y el backend.
//
//   propiedades.php                     todas
//   propiedades.php?operacion=alquiler  solo las de esa operación

require 'conexion.php';

header('Content-Type: application/json; charset=utf-8');

function responder(int $codigo, array $datos): void
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

// ── 1. El parámetro opcional, revisado antes de usarlo ──────────────────────
// La operación es una lista fija (el ENUM del esquema). Si llega otra cosa,
// se responde 400 y se dice por qué, en vez de una lista vacía que parece
// "no hay propiedades".
$operacion = $_GET['operacion'] ?? null;
$operaciones = ['venta', 'alquiler', 'anticrético'];

if ($operacion !== null && !in_array($operacion, $operaciones, true)) {
    responder(400, ['error' => 'La operación tiene que ser venta, alquiler o anticrético']);
}

// ── 2. La agente: un dato fijo, no una tabla ────────────────────────────────
// Hay una sola agente y sus datos casi no cambian: una tabla de una fila no
// agrega nada. Si un día hay más agentes, recién ahí se vuelve tabla.
$agente = [
    'nombre'    => 'Sharaon Garcia',
    'profesion' => 'Agente inmobiliaria',
    'ciudad'    => 'La Paz',
    'whatsapp'  => '70000000',
    'horario'   => 'Lunes a sábado, de 9:00 a 19:00',
];

// ── 3. Las zonas, como en datos.json: { "Sopocachi": { lat, lon }, ... } ──
// La página busca la zona por su nombre (datos.zonas[p.zona]) para medir la
// distancia, así que se arma el mismo objeto.
$zonas = [];
foreach ($pdo->query('SELECT nombre, lat, lon FROM zonas ORDER BY id') as $z) {
    $zonas[$z['nombre']] = ['lat' => (float) $z['lat'], 'lon' => (float) $z['lon']];
}

// ── 4. Las propiedades, con el nombre de la zona y no su número ─────────────
// Es la consulta del Día 11. JOIN y no LEFT JOIN: zona_id es NOT NULL.
$sql = "
    SELECT p.id, p.titulo, p.tipo, p.operacion, z.nombre AS zona,
           p.precio, p.moneda, p.dormitorios, p.banos, p.superficie,
           p.estado, p.destacada, p.imagen, p.descripcion
    FROM propiedades p
    JOIN zonas z ON z.id = p.zona_id
";
if ($operacion !== null) {
    $sql .= " WHERE p.operacion = :operacion";
}
$sql .= " ORDER BY p.id";

// prepare y bindValue: la operación viaja separada de la consulta, así que
// nunca se lee como SQL. La revisión de arriba controla la forma del dato;
// esta, que no se pueda inyectar. Son dos barreras distintas.
$consulta = $pdo->prepare($sql);
if ($operacion !== null) {
    $consulta->bindValue(':operacion', $operacion);
}
$consulta->execute();
$propiedades = $consulta->fetchAll();

// ── 5. Los tipos, para que el JSON sea igual al de datos.json ───────────────
// El precio (DECIMAL) llega como texto, "115000.00", y destacada como 0 o 1.
// En JavaScript, "115000.00" + 1 da "115000.001". Se convierte cada campo.
foreach ($propiedades as &$p) {
    $p['id']          = (int)   $p['id'];
    $p['precio']      = (float) $p['precio'];
    $p['dormitorios'] = (int)   $p['dormitorios'];
    $p['banos']       = (int)   $p['banos'];
    $p['superficie']  = (int)   $p['superficie'];
    $p['destacada']   = (bool)  $p['destacada'];
}
unset($p);

responder(200, ['agente' => $agente, 'zonas' => $zonas, 'propiedades' => $propiedades]);
