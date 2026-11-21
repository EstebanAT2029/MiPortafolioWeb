<?php

declare(strict_types=1);

require_once __DIR__ . '/../Models/AuthModel.php';

class AuthController
{
    private AuthModel $authModel;

    public function __construct(PDO $conexion)
    {
        $this->authModel = new AuthModel($conexion);
    }

    /**
     * Iniciar sesión
     */
    public function login(): void
    {
        // Leer solicitud JSON
        $contenido = file_get_contents('php://input');
        $datos = json_decode($contenido, true);

        if (!is_array($datos)) {
            http_response_code(400);

            echo json_encode([
                'success' => false,
                'mensaje' => 'Solicitud JSON inválida.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        // Validar datos
        $correo = trim($datos['correo'] ?? '');
        $contrasena = $datos['contrasena'] ?? '';

        if ($correo === '' || $contrasena === '') {
            http_response_code(422);

            echo json_encode([
                'success' => false,
                'mensaje' => 'Correo y contraseña son obligatorios.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
            http_response_code(422);

            echo json_encode([
                'success' => false,
                'mensaje' => 'El correo electrónico no tiene un formato válido.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        // Buscar usuario
        $usuario = $this->authModel->buscarPorCorreo($correo);

        // Verificar credenciales
        if (
            $usuario === null ||
            !password_verify($contrasena, $usuario['contrasena'])
        ) {
            http_response_code(401);

            echo json_encode([
                'success' => false,
                'mensaje' => 'Correo o contraseña incorrectos.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        // Verificar estado
        if ($usuario['estado'] !== 'activo') {
            http_response_code(403);

            echo json_encode([
                'success' => false,
                'mensaje' => 'El usuario se encuentra inactivo.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        // Configurar sesión segura
        if (session_status() !== PHP_SESSION_ACTIVE) {

            session_set_cookie_params([
                'lifetime' => 0,
                'path' => '/',
                'domain' => '',
                'secure' => isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
                'httponly' => true,
                'samesite' => 'Strict'
            ]);

            session_start();
        }

        // Regenerar ID para prevenir Session Fixation
        session_regenerate_id(true);

        // Guardar información del usuario en sesión
        $_SESSION['usuario'] = [
            'id' => (int) $usuario['id'],
            'nombre' => $usuario['nombre'],
            'correo' => $usuario['correo'],
            'rol' => $usuario['rol']
        ];

        // Actualizar último acceso
        $this->authModel->actualizarUltimoAcceso(
            (int) $usuario['id']
        );

        // Respuesta
        http_response_code(200);

        echo json_encode([
            'success' => true,
            'mensaje' => 'Inicio de sesión exitoso.',
            'data' => $_SESSION['usuario']
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    /**
     * Cerrar sesión
     */
    public function logout(): void
    {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            session_start();
        }

        // Eliminar datos de sesión
        $_SESSION = [];

        // Eliminar cookie de sesión
        if (ini_get('session.use_cookies')) {

            $params = session_get_cookie_params();

            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params['path'],
                $params['domain'],
                $params['secure'],
                $params['httponly']
            );
        }

        // Destruir sesión
        session_destroy();

        http_response_code(200);

        echo json_encode([
            'success' => true,
            'mensaje' => 'Sesión cerrada correctamente.'
        ], JSON_UNESCAPED_UNICODE);
    }

    /**
     * Obtener usuario autenticado
     */
    public function usuarioActual(): void
    {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            session_start();
        }

        if (!isset($_SESSION['usuario'])) {
            http_response_code(401);

            echo json_encode([
                'success' => false,
                'mensaje' => 'No hay una sesión autenticada.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        http_response_code(200);

        echo json_encode([
            'success' => true,
            'mensaje' => 'Sesión activa.',
            'data' => $_SESSION['usuario']
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
}