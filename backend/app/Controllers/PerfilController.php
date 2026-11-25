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

    public function actualizar(): void
    {
        $datos = json_decode(file_get_contents('php://input'), true);

        if (!is_array($datos)) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'mensaje' => 'Los datos enviados no son válidos.'
            ], JSON_UNESCAPED_UNICODE);
            return;
        }

        $nombre = trim((string) ($datos['nombre_completo'] ?? ''));

        if ($nombre === '') {
            http_response_code(422);
            echo json_encode([
                'success' => false,
                'mensaje' => 'El nombre completo es obligatorio.'
            ], JSON_UNESCAPED_UNICODE);
            return;
        }

        $correo = trim((string) ($datos['correo_contacto'] ?? ''));

        if ($correo !== '' && !filter_var($correo, FILTER_VALIDATE_EMAIL)) {
            http_response_code(422);
            echo json_encode([
                'success' => false,
                'mensaje' => 'El correo electrónico no tiene un formato válido.'
            ], JSON_UNESCAPED_UNICODE);
            return;
        }

        $perfil = $this->perfilModel->obtenerPerfil();

        if ($perfil === null) {
            http_response_code(404);
            echo json_encode([
                'success' => false,
                'mensaje' => 'No existe un perfil activo para actualizar.'
            ], JSON_UNESCAPED_UNICODE);
            return;
        }

        $campos = [
            'nombre_completo' => $nombre,
            'titulo_profesional' => trim((string) ($datos['titulo_profesional'] ?? '')),
            'especialidad' => trim((string) ($datos['especialidad'] ?? '')),
            'descripcion_corta' => trim((string) ($datos['descripcion_corta'] ?? '')),
            'descripcion' => trim((string) ($datos['descripcion'] ?? '')),
            'correo_contacto' => $correo,
            'telefono' => trim((string) ($datos['telefono'] ?? '')),
            'ubicacion' => trim((string) ($datos['ubicacion'] ?? ''))
        ];

        $actualizado = $this->perfilModel->actualizar(
            (int) $perfil['id'],
            $campos
        );

        if (!$actualizado) {
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'mensaje' => 'No fue posible actualizar el perfil.'
            ], JSON_UNESCAPED_UNICODE);
            return;
        }

        http_response_code(200);
        echo json_encode([
            'success' => true,
            'mensaje' => 'Perfil actualizado correctamente.'
        ], JSON_UNESCAPED_UNICODE);
    }
}
