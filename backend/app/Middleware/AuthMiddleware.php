<?php

declare(strict_types=1);

class AuthMiddleware
{
    /**
     * Verifica si existe una sesión autenticada.
     */
    public static function verificarAutenticacion(): bool
    {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            session_start();
        }

        if (!isset($_SESSION['usuario']) || !is_array($_SESSION['usuario'])) {
            self::responderError(
                401,
                'No autorizado. Debe iniciar sesión.'
            );

            return false;
        }

        return true;
    }

    /**
     * Verifica que el usuario tenga un rol específico.
     */
    public static function verificarRol(string $rolRequerido): bool
    {
        if (!self::verificarAutenticacion()) {
            return false;
        }

        $rolUsuario = $_SESSION['usuario']['rol'] ?? null;

        if ($rolUsuario !== $rolRequerido) {
            self::responderError(
                403,
                'Acceso denegado. No tiene permisos suficientes.'
            );

            return false;
        }

        return true;
    }

    /**
     * Verifica que el usuario sea administrador.
     */
    public static function verificarAdministrador(): bool
    {
        return self::verificarRol('administrador');
    }

    /**
     * Respuesta JSON para errores de autenticación/autorización.
     */
    private static function responderError(
        int $codigo,
        string $mensaje
    ): void {
        http_response_code($codigo);

        echo json_encode([
            'success' => false,
            'mensaje' => $mensaje
        ], JSON_UNESCAPED_UNICODE);
    }
}