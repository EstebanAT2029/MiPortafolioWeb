<?php

declare(strict_types=1);

class ProyectoMultimediaController
{
    private PDO $conexion;

    private const DIRECTORIO_PRINCIPALES =
        __DIR__ . '/../../storage/uploads/proyectos/principales';

    private const DIRECTORIO_GALERIA =
        __DIR__ . '/../../storage/uploads/proyectos/galeria';

    private const TAMANO_MAXIMO = 5 * 1024 * 1024;

    public function __construct(PDO $conexion)
    {
        $this->conexion = $conexion;
    }

    /**
     * Subir o reemplazar la imagen principal de un proyecto.
     * Campo esperado: imagen
     */
    public function subirImagenPrincipal(int $proyectoId): void
    {
        $proyecto = $this->obtenerProyecto($proyectoId);

        if (!$proyecto) {
            $this->responder(404, false, 'El proyecto no existe.');
            return;
        }

        $archivo = $this->validarArchivo('imagen');

        if ($archivo === null) {
            return;
        }

        $nombreArchivo = $this->guardarArchivo(
            $archivo,
            self::DIRECTORIO_PRINCIPALES
        );

        if ($nombreArchivo === null) {
            return;
        }

        try {
            $consulta = $this->conexion->prepare("
                UPDATE proyectos
                SET imagen_principal = :imagen
                WHERE id = :id
                  AND fecha_eliminacion IS NULL
            ");

            $consulta->execute([
                ':imagen' => $nombreArchivo,
                ':id' => $proyectoId
            ]);

            if ($consulta->rowCount() === 0) {
                // Puede ser que el mismo nombre no haya cambiado,
                // pero al ser aleatorio normalmente no ocurrirá.
                if ($this->obtenerProyecto($proyectoId) === null) {
                    throw new RuntimeException('El proyecto ya no existe.');
                }
            }

            // Eliminar la imagen anterior después de actualizar MySQL.
            $anterior = $proyecto['imagen_principal'] ?? null;

            if ($anterior) {
                $this->eliminarArchivoSeguro(
                    self::DIRECTORIO_PRINCIPALES,
                    $anterior
                );
            }

            $this->responder(201, true, 'Imagen principal subida correctamente.', [
                'archivo' => $nombreArchivo,
                'url' => '/api/media/proyectos/principales/' . $nombreArchivo
            ]);

        } catch (Throwable $e) {
            $this->eliminarArchivoSeguro(
                self::DIRECTORIO_PRINCIPALES,
                $nombreArchivo
            );

            throw $e;
        }
    }

    /**
     * Agregar una imagen a la galería.
     * Campo esperado: imagen
     */
    public function subirImagenGaleria(int $proyectoId): void
    {
        if (!$this->obtenerProyecto($proyectoId)) {
            $this->responder(404, false, 'El proyecto no existe.');
            return;
        }

        $archivo = $this->validarArchivo('imagen');

        if ($archivo === null) {
            return;
        }

        $nombreArchivo = $this->guardarArchivo(
            $archivo,
            self::DIRECTORIO_GALERIA
        );

        if ($nombreArchivo === null) {
            return;
        }

        try {
            $consulta = $this->conexion->prepare("
                INSERT INTO proyecto_imagenes (
                    proyecto_id,
                    imagen,
                    descripcion,
                    orden
                )
                SELECT :proyecto_id, :imagen, NULL,
                    COALESCE(MAX(orden), -1) + 1
                FROM proyecto_imagenes
                WHERE proyecto_id = :proyecto_id_max
            ");

            $consulta->execute([
                ':proyecto_id' => $proyectoId,
                ':imagen' => $nombreArchivo,
                ':proyecto_id_max' => $proyectoId
            ]);

            $idImagen = (int) $this->conexion->lastInsertId();

            $this->responder(201, true, 'Imagen agregada a la galería correctamente.', [
                'id' => $idImagen,
                'archivo' => $nombreArchivo,
                'url' => '/api/media/proyectos/galeria/' . $nombreArchivo
            ]);

        } catch (Throwable $e) {
            $this->eliminarArchivoSeguro(
                self::DIRECTORIO_GALERIA,
                $nombreArchivo
            );

            throw $e;
        }
    }

    /**
     * Visualizar imagen principal.
     */
    public function visualizarImagenPrincipal(string $nombre): void
    {
        $this->visualizarArchivo(
            $nombre,
            self::DIRECTORIO_PRINCIPALES
        );
    }

    /**
     * Visualizar imagen de galería.
     */
    public function visualizarImagenGaleria(string $nombre): void
    {
        $this->visualizarArchivo(
            $nombre,
            self::DIRECTORIO_GALERIA
        );
    }

    /**
     * Verificar que el proyecto exista y no esté eliminado.
     */
    private function obtenerProyecto(int $id): ?array
    {
        $consulta = $this->conexion->prepare("
            SELECT id, imagen_principal
            FROM proyectos
            WHERE id = :id
              AND fecha_eliminacion IS NULL
            LIMIT 1
        ");

        $consulta->execute([':id' => $id]);

        $proyecto = $consulta->fetch(PDO::FETCH_ASSOC);

        return $proyecto ?: null;
    }

    /**
     * Validar archivo recibido.
     */
    private function validarArchivo(string $campo): ?array
    {
        if (!isset($_FILES[$campo])) {
            $this->responder(400, false, 'No se recibió ningún archivo.');
            return null;
        }

        $archivo = $_FILES[$campo];

        if (is_array($archivo['error'])) {
            $this->responder(400, false, 'Debe enviar una sola imagen por solicitud.');
            return null;
        }

        if ($archivo['error'] !== UPLOAD_ERR_OK) {
            $this->responder(400, false, 'Error al recibir el archivo.');
            return null;
        }

        if ($archivo['size'] > self::TAMANO_MAXIMO) {
            $this->responder(422, false, 'La imagen no puede superar los 5 MB.');
            return null;
        }

        $mimePermitidos = [
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp'
        ];

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($archivo['tmp_name']);

        if (!isset($mimePermitidos[$mime])) {
            $this->responder(422, false, 'Formato no permitido. Use JPG, PNG o WebP.');
            return null;
        }

        if (getimagesize($archivo['tmp_name']) === false) {
            $this->responder(422, false, 'El archivo no es una imagen válida.');
            return null;
        }

        return [
            'tmp_name' => $archivo['tmp_name'],
            'extension' => $mimePermitidos[$mime]
        ];
    }

    /**
     * Guardar archivo con nombre aleatorio.
     */
    private function guardarArchivo(array $archivo, string $directorio): ?string
    {
        if (!is_dir($directorio)) {
            if (!mkdir($directorio, 0755, true) && !is_dir($directorio)) {
                $this->responder(500, false, 'No se pudo crear el directorio de imágenes.');
                return null;
            }
        }

        $nombre = bin2hex(random_bytes(16)) . '.' . $archivo['extension'];

        $destino = $directorio . DIRECTORY_SEPARATOR . $nombre;

        if (!move_uploaded_file($archivo['tmp_name'], $destino)) {
            $this->responder(500, false, 'No se pudo guardar la imagen.');
            return null;
        }

        return $nombre;
    }

    /**
     * Visualizar archivo validando su nombre.
     */
    private function visualizarArchivo(string $nombre, string $directorio): void
    {
        if (!preg_match('/^[a-f0-9]{32}\.(jpg|png|webp)$/', $nombre)) {
            http_response_code(404);
            return;
        }

        $ruta = $directorio . DIRECTORY_SEPARATOR . $nombre;

        if (!is_file($ruta)) {
            http_response_code(404);
            return;
        }

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($ruta);

        $mimePermitidos = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!in_array($mime, $mimePermitidos, true)) {
            http_response_code(404);
            return;
        }

        header('Content-Type: ' . $mime);
        header('Content-Length: ' . filesize($ruta));
        header('X-Content-Type-Options: nosniff');
        header('Cache-Control: public, max-age=86400');

        readfile($ruta);
        exit;
    }

    /**
     * Eliminar archivo únicamente si tiene nombre generado por el sistema.
     */
    private function eliminarArchivoSeguro(
        string $directorio,
        string $nombre
    ): void {
        if (!preg_match('/^[a-f0-9]{32}\.(jpg|png|webp)$/', $nombre)) {
            return;
        }

        $ruta = $directorio . DIRECTORY_SEPARATOR . $nombre;

        if (is_file($ruta)) {
            unlink($ruta);
        }
    }

    /**
     * Respuesta JSON.
     */
    private function responder(
        int $codigo,
        bool $success,
        string $mensaje,
        array $data = []
    ): void {
        http_response_code($codigo);

        echo json_encode([
            'success' => $success,
            'mensaje' => $mensaje,
            'data' => $data
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
}
