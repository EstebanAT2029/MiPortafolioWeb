<?php
declare(strict_types=1);

require_once __DIR__ . '/../Models/PerfilModel.php';

class MultimediaController
{
    private const DIRECTORIO_PERFIL = __DIR__ . '/../../storage/uploads/perfil';
    private const TAMANO_MAXIMO = 5 * 1024 * 1024;

    private PerfilModel $perfilModel;

    public function __construct(PDO $conexion)
    {
        $this->perfilModel = new PerfilModel($conexion);
    }

    // Subir fotografía de perfil
    public function subirFotografia(): void
    {
        $this->subirImagen('fotografia', 'fotografia');
    }

    // Subir imagen de portada
    public function subirPortada(): void
    {
        $this->subirImagen('fotografia_portada', 'portada');
    }

    // Motor común de carga de imágenes
    private function subirImagen(string $campo, string $tipo): void
    {
        if (!isset($_FILES[$campo])) {
            $this->responder(400, 'No se recibió ninguna imagen.');
            return;
        }

        $archivo = $_FILES[$campo];

        if ($archivo['error'] !== UPLOAD_ERR_OK) {
            $this->responder(400, 'Error al recibir el archivo.');
            return;
        }

        if ($archivo['size'] > self::TAMANO_MAXIMO) {
            $this->responder(422, 'La imagen no debe superar los 5 MB.');
            return;
        }

        $mimePermitidos = [
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
        ];

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($archivo['tmp_name']);

        if (!isset($mimePermitidos[$mime])) {
            $this->responder(422, 'Formato no permitido. Utiliza JPG, PNG o WebP.');
            return;
        }

        if (@getimagesize($archivo['tmp_name']) === false) {
            $this->responder(422, 'El archivo no es una imagen válida.');
            return;
        }

        if (!is_dir(self::DIRECTORIO_PERFIL)) {
            if (!mkdir(self::DIRECTORIO_PERFIL, 0755, true)) {
                $this->responder(500, 'No se pudo preparar el almacenamiento.');
                return;
            }
        }

        $nombreArchivo = bin2hex(random_bytes(16))
            . '.' . $mimePermitidos[$mime];

        $destino = self::DIRECTORIO_PERFIL . DIRECTORY_SEPARATOR . $nombreArchivo;

        if (!move_uploaded_file($archivo['tmp_name'], $destino)) {
            $this->responder(500, 'No se pudo guardar la imagen.');
            return;
        }

        $perfil = $this->perfilModel->obtenerPerfil();

        if ($perfil === null) {
            unlink($destino);
            $this->responder(404, 'No existe un perfil activo.');
            return;
        }

        $campoAnterior = $tipo === 'fotografia'
            ? 'fotografia'
            : 'fotografia_portada';

        $rutaAnterior = $perfil[$campoAnterior] ?? null;

        $actualizado = $tipo === 'fotografia'
            ? $this->perfilModel->actualizarFotografia(
                (int) $perfil['id'],
                $nombreArchivo
            )
            : $this->perfilModel->actualizarFotografiaPortada(
                (int) $perfil['id'],
                $nombreArchivo
            );

        if (!$actualizado) {
            unlink($destino);
            $this->responder(500, 'No se pudo registrar la imagen.');
            return;
        }

        // Eliminar imagen anterior después de actualizar MySQL.
        if (
            !empty($rutaAnterior) &&
            preg_match('/^[a-f0-9]{32}\.(jpg|png|webp)$/', $rutaAnterior)
        ) {
            $anterior = self::DIRECTORIO_PERFIL
                . DIRECTORY_SEPARATOR . $rutaAnterior;

            if (is_file($anterior)) {
                unlink($anterior);
            }
        }

        $this->responder(201, 'Imagen cargada y registrada correctamente.', [
            'archivo' => $nombreArchivo,
            'url' => '/api/media/perfil/' . $nombreArchivo
        ]);
    }

    // Visualizar fotografía o portada
    public function visualizarFotografia(string $nombre): void
    {
        if (!preg_match('/^[a-f0-9]{32}\.(jpg|png|webp)$/', $nombre)) {
            http_response_code(400);
            return;
        }

        $ruta = self::DIRECTORIO_PERFIL . DIRECTORY_SEPARATOR . $nombre;

        if (!is_file($ruta)) {
            http_response_code(404);
            return;
        }

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($ruta);

        $permitidos = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!in_array($mime, $permitidos, true)) {
            http_response_code(415);
            return;
        }

        header('Content-Type: ' . $mime);
        header('Content-Length: ' . filesize($ruta));
        header('X-Content-Type-Options: nosniff');
        header('Cache-Control: public, max-age=86400');

        readfile($ruta);
    }

    private function responder(
        int $codigo,
        string $mensaje,
        array $datos = []
    ): void {
        http_response_code($codigo);

        echo json_encode([
            'success' => $codigo >= 200 && $codigo < 300,
            'mensaje' => $mensaje,
            'data' => $datos
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
}
