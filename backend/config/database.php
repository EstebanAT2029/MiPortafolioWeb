<?php

declare(strict_types=1);

/**
 * Conexión PDO a MySQL
 * MiPortfolio CMS
 */

$config = require __DIR__ . '/database.local.php';

$host = $config['host'];
$port = $config['port'];
$dbname = $config['database'];
$username = $config['username'];
$password = $config['password'];

$dsn = "mysql:host={$host};port={$port};dbname={$dbname};charset=utf8mb4";

try {
    $conexion = new PDO(
        $dsn,
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::ATTR_TIMEOUT => 5,
        ]
    );

    return $conexion;

} catch (PDOException $e) {

    error_log(
        '[MiPortfolio CMS] Error de conexión MySQL: '
        . $e->getMessage()
    );

    throw new RuntimeException(
        'No se pudo conectar con la base de datos.',
        0,
        $e
    );
}