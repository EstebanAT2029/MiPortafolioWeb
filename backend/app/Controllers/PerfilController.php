<?php

declare(strict_types=1);

require_once __DIR__ . '/../Models/PerfilModel.php';

class PerfilController
{
    private PerfilModel $perfilModel;

    public function __construct(PDO $conexion)
    {
        $this->perfilModel = new PerfilModel($conexion);
    }

    public function obtener(): void
    {
        $perfil = $this->perfilModel->obtenerPerfil();

        if ($perfil === null) {
            http_response_code(404);

            echo json_encode([
                'success' => false,
                'mensaje' => 'No se encontró un perfil profesional activo.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        http_response_code(200);

        echo json_encode([
            'success' => true,
            'mensaje' => 'Perfil obtenido correctamente.',
            'data' => $perfil
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
}