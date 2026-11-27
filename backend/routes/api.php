<?php

declare(strict_types=1);

require_once __DIR__ . '/../app/Controllers/PerfilController.php';
require_once __DIR__ . '/../app/Controllers/ExperienciaController.php';
require_once __DIR__ . '/../app/Controllers/AuthController.php';
require_once __DIR__ . '/../app/Middleware/AuthMiddleware.php';
require_once __DIR__ . '/../app/Controllers/MultimediaController.php';

return function (PDO $conexion, string $metodo, string $ruta): void {

    /*
    |--------------------------------------------------------------------------
    | AUTENTICACIÓN
    |--------------------------------------------------------------------------
    */

    if ($metodo === 'POST' && $ruta === '/api/auth/login') {
        $controller = new AuthController($conexion);
        $controller->login();
        return;
    }

    if ($metodo === 'POST' && $ruta === '/api/auth/logout') {
        $controller = new AuthController($conexion);
        $controller->logout();
        return;
    }

    if ($metodo === 'GET' && $ruta === '/api/auth/me') {
        $controller = new AuthController($conexion);
        $controller->usuarioActual();
        return;
    }

    /*
    |--------------------------------------------------------------------------
    | PERFIL PROFESIONAL - PÚBLICO
    |--------------------------------------------------------------------------
    */

    if ($metodo === 'GET' && $ruta === '/api/perfil') {
        $controller = new PerfilController($conexion);
        $controller->obtener();
        return;
    }
    /*
    |--------------------------------------------------------------------------
    | MULTIMEDIA - FOTOGRAFÍA DEL PERFIL
    |--------------------------------------------------------------------------
    */

    if ($metodo === 'POST' && $ruta === '/api/perfil/fotografia') {

        if (!AuthMiddleware::verificarAdministrador()) {
            return;
        }

        $controller = new MultimediaController($conexion);
        $controller->subirFotografia();
        return;
    }
    if ($metodo === 'POST' && $ruta === '/api/perfil/portada') {

        if (!AuthMiddleware::verificarAdministrador()) {
            return;
        }

        $controller = new MultimediaController($conexion);
        $controller->subirPortada();
        return;
    }

    if (
        $metodo === 'GET' &&
        preg_match('#^/api/media/perfil/([a-f0-9]{32}\.(?:jpg|png|webp))$#', $ruta, $coincidencias)
    ) {
        $controller = new MultimediaController($conexion);
        $controller->visualizarFotografia($coincidencias[1]);
        return;
    }
    /*
    |--------------------------------------------------------------------------
    | PERFIL PROFESIONAL - ACTUALIZAR (SOLO ADMINISTRADOR)
    |--------------------------------------------------------------------------
    */

    if ($metodo === 'PUT' && $ruta === '/api/perfil') {

        if (!AuthMiddleware::verificarAdministrador()) {
            return;
        }

        $controller = new PerfilController($conexion);
        $controller->actualizar();
        return;
    }
    /*
    |--------------------------------------------------------------------------
    | EXPERIENCIA LABORAL - CONSULTAS PÚBLICAS
    |--------------------------------------------------------------------------
    */

    if ($metodo === 'GET' && $ruta === '/api/experiencia') {
        $controller = new ExperienciaController($conexion);
        $controller->listar();
        return;
    }

    if (
        $metodo === 'GET' &&
        preg_match('#^/api/experiencia/(\d+)$#', $ruta, $coincidencias)
    ) {
        $id = (int) $coincidencias[1];

        $controller = new ExperienciaController($conexion);
        $controller->obtener($id);
        return;
    }

    /*
        EXPERIENCIA LABORAL - CREAR (SOLO ADMINISTRADOR)
    */

    if ($metodo === 'POST' && $ruta === '/api/experiencia') {

        if (!AuthMiddleware::verificarAdministrador()) {
            return;
        }

        $controller = new ExperienciaController($conexion);
        $controller->crear();
        return;
    }

    /*
    |--------------------------------------------------------------------------
    | EXPERIENCIA LABORAL - ACTUALIZAR (SOLO ADMINISTRADOR)
    |--------------------------------------------------------------------------
    */

    if (
        $metodo === 'PUT' &&
        preg_match('#^/api/experiencia/(\d+)$#', $ruta, $coincidencias)
    ) {

        if (!AuthMiddleware::verificarAdministrador()) {
            return;
        }

        $id = (int) $coincidencias[1];

        $controller = new ExperienciaController($conexion);
        $controller->actualizar($id);
        return;
    }

    /*
    |--------------------------------------------------------------------------
    | EXPERIENCIA LABORAL - ELIMINAR (SOLO ADMINISTRADOR)
    |--------------------------------------------------------------------------
    */

    if (
        $metodo === 'DELETE' &&
        preg_match('#^/api/experiencia/(\d+)$#', $ruta, $coincidencias)
    ) {

        if (!AuthMiddleware::verificarAdministrador()) {
            return;
        }

        $id = (int) $coincidencias[1];

        $controller = new ExperienciaController($conexion);
        $controller->eliminar($id);
        return;
    }

    /*
    |--------------------------------------------------------------------------
    | RUTA NO ENCONTRADA
    |--------------------------------------------------------------------------
    */

    http_response_code(404);

    echo json_encode([
        'success' => false,
        'mensaje' => 'Endpoint no encontrado.',
        'ruta' => $ruta
    ], JSON_UNESCAPED_UNICODE);
};