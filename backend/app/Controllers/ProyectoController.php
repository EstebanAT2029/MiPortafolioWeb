<?php

declare(strict_types=1);

require_once __DIR__ . '/../Models/ProyectoModel.php';

class ProyectoController
{
    private ProyectoModel $proyectoModel;

    public function __construct(PDO $conexion)
    {
        $this->proyectoModel = new ProyectoModel($conexion);
    }

    /**
     * Listar proyectos publicados.
     */
    public function listarPublicados(): void
    {
        $proyectos = $this->proyectoModel->listarPublicados();

        http_response_code(200);

        echo json_encode([
            'success' => true,
            'mensaje' => 'Proyectos publicados obtenidos correctamente.',
            'total' => count($proyectos),
            'data' => $proyectos
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    /**
     * Listar todos los proyectos para administración.
     */
    public function listarTodos(): void
    {
        $proyectos = $this->proyectoModel->listarTodos();

        http_response_code(200);

        echo json_encode([
            'success' => true,
            'mensaje' => 'Proyectos obtenidos correctamente.',
            'total' => count($proyectos),
            'data' => $proyectos
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    /**
     * Obtener proyecto por ID.
     */
    public function obtener(int $id): void
    {
        $proyecto = $this->proyectoModel->obtenerPorId($id);

        if ($proyecto === null) {
            http_response_code(404);

            echo json_encode([
                'success' => false,
                'mensaje' => 'No se encontró el proyecto solicitado.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        http_response_code(200);

        echo json_encode([
            'success' => true,
            'mensaje' => 'Proyecto obtenido correctamente.',
            'data' => $proyecto
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    /**
     * Crear proyecto.
     */
    public function crear(): void
    {
        $datos = $this->obtenerDatosJSON();

        if ($datos === null) {
            return;
        }

        $datosPreparados = $this->validarYPreparar($datos);

        if ($datosPreparados === null) {
            return;
        }

        $id = $this->proyectoModel->crear($datosPreparados);

        http_response_code(201);

        echo json_encode([
            'success' => true,
            'mensaje' => 'Proyecto registrado correctamente.',
            'id' => $id
        ], JSON_UNESCAPED_UNICODE);
    }

    /**
     * Actualizar proyecto.
     */
    public function actualizar(int $id): void
    {
        $proyecto = $this->proyectoModel->obtenerPorId($id);

        if ($proyecto === null) {
            http_response_code(404);

            echo json_encode([
                'success' => false,
                'mensaje' => 'No se encontró el proyecto solicitado.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        $datos = $this->obtenerDatosJSON();

        if ($datos === null) {
            return;
        }

        $datosPreparados = $this->validarYPreparar($datos);

        if ($datosPreparados === null) {
            return;
        }

        $resultado = $this->proyectoModel->actualizar(
            $id,
            $datosPreparados
        );

        if (!$resultado) {
            http_response_code(500);

            echo json_encode([
                'success' => false,
                'mensaje' => 'No se pudo actualizar el proyecto.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        http_response_code(200);

        echo json_encode([
            'success' => true,
            'mensaje' => 'Proyecto actualizado correctamente.',
            'id' => $id
        ], JSON_UNESCAPED_UNICODE);
    }

    /**
     * Eliminar proyecto lógicamente.
     */
    public function eliminar(int $id): void
    {
        $proyecto = $this->proyectoModel->obtenerPorId($id);

        if ($proyecto === null) {
            http_response_code(404);

            echo json_encode([
                'success' => false,
                'mensaje' => 'No se encontró el proyecto solicitado.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        $resultado = $this->proyectoModel->eliminar($id);

        if (!$resultado) {
            http_response_code(500);

            echo json_encode([
                'success' => false,
                'mensaje' => 'No se pudo eliminar el proyecto.'
            ], JSON_UNESCAPED_UNICODE);

            return;
        }

        http_response_code(200);

        echo json_encode([
            'success' => true,
            'mensaje' => 'Proyecto eliminado correctamente.'
        ], JSON_UNESCAPED_UNICODE);
    }

    /**
     * Obtener el contenido JSON.
     */
    private function obtenerDatosJSON(): ?array
    {
        $contenido = file_get_contents('php://input');
        $datos = json_decode($contenido, true);

        if (!is_array($datos)) {
            http_response_code(400);

            echo json_encode([
                'success' => false,
                'mensaje' => 'El cuerpo de la solicitud debe contener un JSON válido.'
            ], JSON_UNESCAPED_UNICODE);

            return null;
        }

        return $datos;
    }

    /**
     * Validar y preparar información del proyecto.
     */
    private function validarYPreparar(array $datos): ?array
    {
        $nombre = trim((string) ($datos['nombre'] ?? ''));

        if ($nombre === '') {
            $this->responderValidacion(
                'El nombre del proyecto es obligatorio.'
            );
            return null;
        }

        if (strlen($nombre) > 200) {
            $this->responderValidacion(
                'El nombre no puede superar los 200 caracteres.'
            );
            return null;
        }

        $estadosPermitidos = [
            'en_desarrollo',
            'completado',
            'pausado'
        ];

        $estado = $datos['estado'] ?? 'en_desarrollo';

        if (!in_array($estado, $estadosPermitidos, true)) {
            $this->responderValidacion(
                'El estado del proyecto no es válido.'
            );
            return null;
        }

        $github = trim((string) ($datos['github_url'] ?? ''));
        $demo = trim((string) ($datos['demo_url'] ?? ''));

        if (
            $github !== '' &&
            filter_var($github, FILTER_VALIDATE_URL) === false
        ) {
            $this->responderValidacion(
                'La URL de GitHub no es válida.'
            );
            return null;
        }

        if (
            $demo !== '' &&
            filter_var($demo, FILTER_VALIDATE_URL) === false
        ) {
            $this->responderValidacion(
                'La URL de demostración no es válida.'
            );
            return null;
        }

        $tecnologias = $datos['tecnologias'] ?? [];
        $imagenes = $datos['imagenes'] ?? [];

        if (!is_array($tecnologias) || !is_array($imagenes)) {
            $this->responderValidacion(
                'Las tecnologías y las imágenes deben enviarse como listas.'
            );
            return null;
        }

        foreach ($tecnologias as $tecnologia) {
            if (!is_string($tecnologia)) {
                $this->responderValidacion(
                    'Cada tecnología debe ser un texto.'
                );
                return null;
            }

            if (strlen(trim($tecnologia)) > 100) {
                $this->responderValidacion(
                    'Cada tecnología debe tener como máximo 100 caracteres.'
                );
                return null;
            }
        }

        foreach ($imagenes as $imagen) {
            if (
                !is_array($imagen) ||
                empty($imagen['imagen']) ||
                !is_string($imagen['imagen'])
            ) {
                $this->responderValidacion(
                    'Cada imagen debe contener una ruta válida.'
                );
                return null;
            }
        }

        $slug = $this->generarSlug($nombre);

        return [
            'nombre' => $nombre,
            'slug' => $slug,
            'descripcion_corta' => trim((string) ($datos['descripcion_corta'] ?? '')) ?: null,
            'descripcion' => trim((string) ($datos['descripcion'] ?? '')) ?: null,
            'categoria' => trim((string) ($datos['categoria'] ?? '')) ?: null,
            'estado' => $estado,
            'imagen_principal' => trim((string) ($datos['imagen_principal'] ?? '')) ?: null,
            'github_url' => $github ?: null,
            'demo_url' => $demo ?: null,
            'publicado' => filter_var(
                $datos['publicado'] ?? false,
                FILTER_VALIDATE_BOOLEAN
            ),
            'orden' => (int) ($datos['orden'] ?? 0),
            'tecnologias' => $tecnologias,
            'imagenes' => $imagenes
        ];
    }

    /**
     * Generar slug a partir del nombre.
     */
    private function generarSlug(string $texto): string
    {
        $texto = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $texto);

        $texto = strtolower($texto);
        $texto = preg_replace('/[^a-z0-9]+/', '-', $texto);
        $texto = trim($texto, '-');

        return substr($texto, 0, 220);
    }

    /**
     * Responder error de validación.
     */
    private function responderValidacion(string $mensaje): void
    {
        http_response_code(422);

        echo json_encode([
            'success' => false,
            'mensaje' => $mensaje
        ], JSON_UNESCAPED_UNICODE);
    }
}
