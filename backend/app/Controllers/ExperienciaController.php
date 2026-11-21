<?php

declare(strict_types=1);

require_once __DIR__ . '/../Models/ExperienciaModel.php';

class ExperienciaController
{
    private ExperienciaModel $experienciaModel;

    public function __construct(PDO $conexion)
    {
        $this->experienciaModel = new ExperienciaModel($conexion);
    }

    /**
     * Listar experiencias laborales
     */
    public function listar(): void
    {
        $experiencias = $this->experienciaModel->listar();

        http_response_code(200);

        echo json_encode([
            'success' => true,
            'mensaje' => 'Experiencias laborales obtenidas correctamente.',
            'total' => count($experiencias),
            'data' => $experiencias
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    /**
     * Obtener experiencia por ID
     */
    public function obtener(int $id): void
    {
        $experiencia = $this->experienciaModel->obtenerPorId($id);

        if ($experiencia === null) {
            http_response_code(404);

            echo json_encode([
                'success' => false,
                'mensaje' => 'No se encontró la experiencia laboral solicitada.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        http_response_code(200);

        echo json_encode([
            'success' => true,
            'mensaje' => 'Experiencia laboral obtenida correctamente.',
            'data' => $experiencia
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
    /**
     * Registrar experiencia laboral
     */
    public function crear(): void
    {
        $contenido = file_get_contents('php://input');

        $datos = json_decode($contenido, true);

        if (!is_array($datos)) {
            http_response_code(400);

            echo json_encode([
                'success' => false,
                'mensaje' => 'El cuerpo de la solicitud debe contener un JSON válido.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        // Validar campos obligatorios
        if (
            empty($datos['empresa']) ||
            empty($datos['cargo']) ||
            empty($datos['fecha_inicio'])
        ) {
            http_response_code(422);

            echo json_encode([
                'success' => false,
                'mensaje' => 'Empresa, cargo y fecha de inicio son obligatorios.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        // Validar fecha de inicio
        $fechaInicio = DateTime::createFromFormat(
            'Y-m-d',
            $datos['fecha_inicio']
        );

        if (
            !$fechaInicio ||
            $fechaInicio->format('Y-m-d') !== $datos['fecha_inicio']
        ) {
            http_response_code(422);

            echo json_encode([
                'success' => false,
                'mensaje' => 'La fecha de inicio no tiene un formato válido. Use YYYY-MM-DD.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        // Determinar si actualmente trabaja
        $actualmenteTrabajando = filter_var(
            $datos['actualmente_trabajando'] ?? false,
            FILTER_VALIDATE_BOOLEAN
        );

        $fechaFin = $datos['fecha_fin'] ?? null;

        // Si actualmente trabaja, no debe tener fecha de fin
        if ($actualmenteTrabajando) {
            $fechaFin = null;
        }

        // Validar fecha de fin
        if (!$actualmenteTrabajando && !empty($fechaFin)) {

            $fechaFinValida = DateTime::createFromFormat(
                'Y-m-d',
                $fechaFin
            );

            if (
                !$fechaFinValida ||
                $fechaFinValida->format('Y-m-d') !== $fechaFin
            ) {
                http_response_code(422);

                echo json_encode([
                    'success' => false,
                    'mensaje' => 'La fecha de fin no tiene un formato válido.'
                ], JSON_UNESCAPED_UNICODE);

                return;
            }

            if ($fechaFin < $datos['fecha_inicio']) {
                http_response_code(422);

                echo json_encode([
                    'success' => false,
                    'mensaje' => 'La fecha de fin no puede ser anterior a la fecha de inicio.'
                ], JSON_UNESCAPED_UNICODE);

                return;
            }
        }

        // Preparar datos
        $datosPreparados = [
            'empresa' => trim($datos['empresa']),
            'cargo' => trim($datos['cargo']),
            'ubicacion' => $datos['ubicacion'] ?? null,
            'descripcion' => $datos['descripcion'] ?? null,
            'fecha_inicio' => $datos['fecha_inicio'],
            'fecha_fin' => $fechaFin,
            'actualmente_trabajando' => $actualmenteTrabajando,
            'orden' => (int) ($datos['orden'] ?? 0)
        ];

        // Registrar
        $id = $this->experienciaModel->crear($datosPreparados);

        http_response_code(201);

        echo json_encode([
            'success' => true,
            'mensaje' => 'Experiencia laboral registrada correctamente.',
            'id' => $id
        ], JSON_UNESCAPED_UNICODE);
    }

    /**
     * Actualizar experiencia laboral
     */
    public function actualizar(int $id): void
    {
        // Verificar que exista
        $experiencia = $this->experienciaModel->obtenerPorId($id);

        if ($experiencia === null) {
            http_response_code(404);

            echo json_encode([
                'success' => false,
                'mensaje' => 'No se encontró la experiencia laboral solicitada.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        // Obtener JSON
        $contenido = file_get_contents('php://input');
        $datos = json_decode($contenido, true);

        if (!is_array($datos)) {
            http_response_code(400);

            echo json_encode([
                'success' => false,
                'mensaje' => 'El cuerpo de la solicitud debe contener un JSON válido.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        // Validar campos obligatorios
        if (
            empty($datos['empresa']) ||
            empty($datos['cargo']) ||
            empty($datos['fecha_inicio'])
        ) {
            http_response_code(422);

            echo json_encode([
                'success' => false,
                'mensaje' => 'Empresa, cargo y fecha de inicio son obligatorios.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        // Validar fecha de inicio
        $fechaInicio = DateTime::createFromFormat(
            'Y-m-d',
            $datos['fecha_inicio']
        );

        if (
            !$fechaInicio ||
            $fechaInicio->format('Y-m-d') !== $datos['fecha_inicio']
        ) {
            http_response_code(422);

            echo json_encode([
                'success' => false,
                'mensaje' => 'La fecha de inicio no tiene un formato válido.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        // Situación laboral
        $actualmenteTrabajando = filter_var(
            $datos['actualmente_trabajando'] ?? false,
            FILTER_VALIDATE_BOOLEAN
        );

        $fechaFin = $datos['fecha_fin'] ?? null;

        if ($actualmenteTrabajando) {
            $fechaFin = null;
        }

        // Validar fecha de fin
        if (!$actualmenteTrabajando && !empty($fechaFin)) {

            $fechaFinValida = DateTime::createFromFormat(
                'Y-m-d',
                $fechaFin
            );

            if (
                !$fechaFinValida ||
                $fechaFinValida->format('Y-m-d') !== $fechaFin
            ) {
                http_response_code(422);

                echo json_encode([
                    'success' => false,
                    'mensaje' => 'La fecha de fin no tiene un formato válido.'
                ], JSON_UNESCAPED_UNICODE);

                return;
            }

            if ($fechaFin < $datos['fecha_inicio']) {
                http_response_code(422);

                echo json_encode([
                    'success' => false,
                    'mensaje' => 'La fecha de fin no puede ser anterior a la fecha de inicio.'
                ], JSON_UNESCAPED_UNICODE);

                return;
            }
        }

        // Preparar datos
        $datosPreparados = [
            'empresa' => trim($datos['empresa']),
            'cargo' => trim($datos['cargo']),
            'ubicacion' => $datos['ubicacion'] ?? null,
            'descripcion' => $datos['descripcion'] ?? null,
            'fecha_inicio' => $datos['fecha_inicio'],
            'fecha_fin' => $fechaFin,
            'actualmente_trabajando' => $actualmenteTrabajando,
            'orden' => (int) ($datos['orden'] ?? 0)
        ];

        // Actualizar
        $resultado = $this->experienciaModel->actualizar(
            $id,
            $datosPreparados
        );

        if (!$resultado) {
            http_response_code(500);

            echo json_encode([
                'success' => false,
                'mensaje' => 'No se pudo actualizar la experiencia laboral.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        http_response_code(200);

        echo json_encode([
            'success' => true,
            'mensaje' => 'Experiencia laboral actualizada correctamente.',
            'id' => $id
        ], JSON_UNESCAPED_UNICODE);
    }
    /**
     * Eliminar experiencia laboral (eliminación lógica)
     */
    public function eliminar(int $id): void
    {
        // Verificar existencia
        $experiencia = $this->experienciaModel->obtenerPorId($id);

        if ($experiencia === null) {
            http_response_code(404);

            echo json_encode([
                'success' => false,
                'mensaje' => 'No se encontró la experiencia laboral solicitada.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        // Eliminar lógicamente
        $resultado = $this->experienciaModel->eliminar($id);

        if (!$resultado) {
            http_response_code(500);

            echo json_encode([
                'success' => false,
                'mensaje' => 'No se pudo eliminar la experiencia laboral.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        http_response_code(200);

        echo json_encode([
            'success' => true,
            'mensaje' => 'Experiencia laboral eliminada correctamente.'
        ], JSON_UNESCAPED_UNICODE);
    }
}