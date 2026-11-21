<?php

declare(strict_types=1);

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// Permitir archivos estáticos existentes
$archivo = __DIR__ . $uri;

if ($uri !== '/' && file_exists($archivo) && !is_dir($archivo)) {
    return false;
}

// Todas las rutas API pasan por el punto de entrada
require __DIR__ . '/api/index.php';