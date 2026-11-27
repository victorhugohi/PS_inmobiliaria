<?php
// Plantilla de conexion.php. Este archivo SÍ va a git; conexion.php, con el
// usuario y la contraseña de verdad, está en el .gitignore.
// Para usarlo: cópialo como conexion.php y completa el usuario y la clave.
// En XAMPP, en la computadora propia, el usuario es root y la clave va vacía.

$host    = 'localhost';
$base    = 'sharaon';
$usuario = '';          // completa: el usuario de la base
$clave   = '';          // completa: su contraseña

$dsn = "mysql:host=$host;dbname=$base;charset=utf8mb4";

$opciones = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $usuario, $clave, $opciones);
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'No se pudo conectar a la base de datos']);
    exit;
}
