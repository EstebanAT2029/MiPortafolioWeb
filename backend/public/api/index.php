<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

$origen = $_SERVER['HTTP_ORIGIN'] ?? '';

$origenesPermitidos = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'https://nexustartup.com',
    'https://www.nexustartup.com'
];

if (in_array($origen, $origenesPermitidos, true)) {
    header("Access-Control-Allow-Origin: {$origen}");
    header('Vary: Origin');
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

try {

    $conexion = require __DIR__ . '/../../config/database.php';

    $metodo = $_SERVER['REQUEST_METHOD'];

    $ruta = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

    $rutas = require __DIR__ . '/../../routes/api.php';

    $rutas($conexion, $metodo, $ruta);

} catch (Throwable $e) {

    error_log('[MiPortfolio CMS API] ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'mensaje' => 'Error interno del servidor.'
    ], JSON_UNESCAPED_UNICODE);
}