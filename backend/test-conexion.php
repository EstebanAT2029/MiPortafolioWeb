<?php

declare(strict_types=1);

try {
    $conexion = require __DIR__ . '/config/database.php';

    echo "=================================\n";
    echo "   MI PORTFOLIO CMS\n";
    echo "   PRUEBA DE CONEXION\n";
    echo "=================================\n\n";

    echo "Estado: CONEXION EXITOSA\n";

    echo "Servidor MySQL: "
        . $conexion->query('SELECT VERSION()')->fetchColumn()
        . "\n";

    echo "Base de datos: "
        . $conexion->query('SELECT DATABASE()')->fetchColumn()
        . "\n";

    echo "Charset: "
        . $conexion->query('SELECT @@character_set_connection')->fetchColumn()
        . "\n";

    echo "\n=================================\n";

} catch (Throwable $e) {

    echo "ERROR DE CONEXION\n";
    echo "Mensaje: " . $e->getMessage() . "\n";

    if ($e->getPrevious() !== null) {
        echo "Detalle PDO: "
            . $e->getPrevious()->getMessage()
            . "\n";
    }
}