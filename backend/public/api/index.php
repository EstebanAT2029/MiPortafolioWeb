<?php

declare(strict_types=1);

// Configuración de respuestas JSON
header('Content-Type: application/json; charset=utf-8');

// Permitir solicitudes desde nuestro frontend
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Manejar solicitudes OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Respuesta estándar de la API
$respuesta = [
    'success' => true,
    'mensaje' => 'MiPortfolio CMS API funcionando correctamente',
    'version' => '1.0.0',
    'sistema' => 'MiPortfolio CMS',
    'codificacion' => 'UTF-8',
    'fecha' => date('Y-m-d H:i:s')
];

echo json_encode(
    $respuesta,
    JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT
);