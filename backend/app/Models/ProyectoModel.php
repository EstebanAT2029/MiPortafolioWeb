<?php

declare(strict_types=1);

class ProyectoModel
{
    private PDO $conexion;

    public function __construct(PDO $conexion)
    {
        $this->conexion = $conexion;
    }

    /**
     * Listar proyectos publicados para la web pública.
     */
    public function listarPublicados(): array
    {
        $sql = "
            SELECT
                id,
                nombre,
                slug,
                descripcion_corta,
                categoria,
                estado,
                imagen_principal,
                github_url,
                demo_url,
                orden
            FROM proyectos
            WHERE publicado = 1
              AND fecha_eliminacion IS NULL
            ORDER BY orden ASC, fecha_creacion DESC
        ";

        return $this->conexion->query($sql)->fetchAll();
    }

    /**
     * Listar todos los proyectos para administración.
     */
    public function listarTodos(): array
    {
        $sql = "
            SELECT
                id,
                nombre,
                slug,
                descripcion_corta,
                categoria,
                estado,
                imagen_principal,
                github_url,
                demo_url,
                publicado,
                orden,
                fecha_creacion
            FROM proyectos
            WHERE fecha_eliminacion IS NULL
            ORDER BY orden ASC, fecha_creacion DESC
        ";

        $proyectos = $this->conexion->query($sql)->fetchAll();

        foreach ($proyectos as &$proyecto) {
            $proyecto['tecnologias'] = $this->obtenerTecnologias(
                (int) $proyecto['id']
            );
        }

        unset($proyecto);

        return $proyectos;
    }


    /**
     * Obtener proyecto por ID con tecnologías e imágenes.
     */
    public function obtenerPorId(int $id): ?array
    {
        $sql = "
            SELECT *
            FROM proyectos
            WHERE id = :id
              AND fecha_eliminacion IS NULL
            LIMIT 1
        ";

        $consulta = $this->conexion->prepare($sql);
        $consulta->execute([':id' => $id]);

        $proyecto = $consulta->fetch();

        if (!$proyecto) {
            return null;
        }

        $proyecto['tecnologias'] = $this->obtenerTecnologias($id);
        $proyecto['imagenes'] = $this->obtenerImagenes($id);

        return $proyecto;
    }

    /**
     * Obtener tecnologías de un proyecto.
     */
    private function obtenerTecnologias(int $proyectoId): array
    {
        $sql = "
            SELECT id, tecnologia, orden
            FROM proyecto_tecnologias
            WHERE proyecto_id = :proyecto_id
            ORDER BY orden ASC, id ASC
        ";

        $consulta = $this->conexion->prepare($sql);
        $consulta->execute([':proyecto_id' => $proyectoId]);

        return $consulta->fetchAll();
    }

    /**
     * Obtener imágenes de un proyecto.
     */
    private function obtenerImagenes(int $proyectoId): array
    {
        $sql = "
            SELECT id, imagen, descripcion, orden
            FROM proyecto_imagenes
            WHERE proyecto_id = :proyecto_id
            ORDER BY orden ASC, id ASC
        ";

        $consulta = $this->conexion->prepare($sql);
        $consulta->execute([':proyecto_id' => $proyectoId]);

        return $consulta->fetchAll();
    }

    /**
     * Crear proyecto con tecnologías e imágenes.
     */
    public function crear(array $datos): int
    {
        $this->conexion->beginTransaction();

        try {
            $sql = "
                INSERT INTO proyectos (
                    nombre,
                    slug,
                    descripcion_corta,
                    descripcion,
                    categoria,
                    estado,
                    imagen_principal,
                    github_url,
                    demo_url,
                    publicado,
                    orden
                ) VALUES (
                    :nombre,
                    :slug,
                    :descripcion_corta,
                    :descripcion,
                    :categoria,
                    :estado,
                    :imagen_principal,
                    :github_url,
                    :demo_url,
                    :publicado,
                    :orden
                )
            ";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([
                ':nombre' => $datos['nombre'],
                ':slug' => $datos['slug'],
                ':descripcion_corta' => $datos['descripcion_corta'],
                ':descripcion' => $datos['descripcion'],
                ':categoria' => $datos['categoria'],
                ':estado' => $datos['estado'],
                ':imagen_principal' => $datos['imagen_principal'],
                ':github_url' => $datos['github_url'],
                ':demo_url' => $datos['demo_url'],
                ':publicado' => $datos['publicado'] ? 1 : 0,
                ':orden' => $datos['orden']
            ]);

            $id = (int) $this->conexion->lastInsertId();

            $this->guardarTecnologias($id, $datos['tecnologias']);
            $this->guardarImagenes($id, $datos['imagenes']);

            $this->conexion->commit();

            return $id;

        } catch (Throwable $e) {
            $this->conexion->rollBack();
            throw $e;
        }
    }

    /**
     * Actualizar proyecto y sus relaciones.
     */
    public function actualizar(int $id, array $datos): bool
    {
        $this->conexion->beginTransaction();

        try {
            $sql = "
                UPDATE proyectos
                SET
                    nombre = :nombre,
                    slug = :slug,
                    descripcion_corta = :descripcion_corta,
                    descripcion = :descripcion,
                    categoria = :categoria,
                    estado = :estado,
                    imagen_principal = :imagen_principal,
                    github_url = :github_url,
                    demo_url = :demo_url,
                    publicado = :publicado,
                    orden = :orden
                WHERE id = :id
                  AND fecha_eliminacion IS NULL
            ";

            $consulta = $this->conexion->prepare($sql);

            $consulta->execute([
                ':nombre' => $datos['nombre'],
                ':slug' => $datos['slug'],
                ':descripcion_corta' => $datos['descripcion_corta'],
                ':descripcion' => $datos['descripcion'],
                ':categoria' => $datos['categoria'],
                ':estado' => $datos['estado'],
                ':imagen_principal' => $datos['imagen_principal'],
                ':github_url' => $datos['github_url'],
                ':demo_url' => $datos['demo_url'],
                ':publicado' => $datos['publicado'] ? 1 : 0,
                ':orden' => $datos['orden'],
                ':id' => $id
            ]);

            $eliminacionTecnologias = $this->conexion->prepare(
                "DELETE FROM proyecto_tecnologias WHERE proyecto_id = :id"
            );
            $eliminacionTecnologias->execute([':id' => $id]);

            $this->guardarTecnologias($id, $datos['tecnologias']);

            $this->sincronizarImagenes(
                $id,
                $datos['imagenes']
            );

            $this->conexion->commit();

            return true;

        } catch (Throwable $e) {
            $this->conexion->rollBack();
            throw $e;
        }
    }

    /**
     * Guardar tecnologías asociadas.
     */
    private function guardarTecnologias(int $proyectoId, array $tecnologias): void
    {
        $sql = "
            INSERT INTO proyecto_tecnologias (
                proyecto_id,
                tecnologia,
                orden
            ) VALUES (
                :proyecto_id,
                :tecnologia,
                :orden
            )
        ";

        $consulta = $this->conexion->prepare($sql);

        foreach ($tecnologias as $orden => $tecnologia) {
            $tecnologia = trim((string) $tecnologia);

            if ($tecnologia === '') {
                continue;
            }

            $consulta->execute([
                ':proyecto_id' => $proyectoId,
                ':tecnologia' => $tecnologia,
                ':orden' => $orden
            ]);
        }
    }

    /**
     * Guardar imágenes asociadas.
     */
    private function guardarImagenes(int $proyectoId, array $imagenes): void
    {
        $sql = "
            INSERT INTO proyecto_imagenes (
                proyecto_id,
                imagen,
                descripcion,
                orden
            ) VALUES (
                :proyecto_id,
                :imagen,
                :descripcion,
                :orden
            )
        ";

        $consulta = $this->conexion->prepare($sql);

        foreach ($imagenes as $orden => $imagen) {
            if (empty($imagen['imagen'])) {
                continue;
            }

            $consulta->execute([
                ':proyecto_id' => $proyectoId,
                ':imagen' => $imagen['imagen'],
                ':descripcion' => $imagen['descripcion'] ?? null,
                ':orden' => $imagen['orden'] ?? $orden
            ]);
        }
    }
    /**
     * Sincronizar imágenes sin eliminar registros existentes.
     *
     * Las imágenes con ID se actualizan.
     * Las imágenes sin ID se registran como nuevas.
     */
    private function sincronizarImagenes(
        int $proyectoId,
        array $imagenes
    ): void {

        foreach ($imagenes as $orden => $imagen) {

            $idImagen = isset($imagen['id'])
                ? (int) $imagen['id']
                : 0;

            $ruta = trim((string) ($imagen['imagen'] ?? ''));

            if ($ruta === '') {
                continue;
            }

            $descripcion = trim(
                (string) ($imagen['descripcion'] ?? '')
            ) ?: null;

            $ordenImagen = (int) ($imagen['orden'] ?? $orden);

            // Actualizar imagen existente.
            if ($idImagen > 0) {

                $verificar = $this->conexion->prepare("
                    SELECT id
                    FROM proyecto_imagenes
                    WHERE id = :id
                    AND proyecto_id = :proyecto_id
                    LIMIT 1
                ");

                $verificar->execute([
                    ':id' => $idImagen,
                    ':proyecto_id' => $proyectoId
                ]);

                if (!$verificar->fetch()) {
                    throw new RuntimeException(
                        'La imagen indicada no pertenece al proyecto.'
                    );
                }

                $actualizar = $this->conexion->prepare("
                    UPDATE proyecto_imagenes
                    SET imagen = :imagen,
                        descripcion = :descripcion,
                        orden = :orden
                    WHERE id = :id
                    AND proyecto_id = :proyecto_id
                ");

                $actualizar->execute([
                    ':imagen' => $ruta,
                    ':descripcion' => $descripcion,
                    ':orden' => $ordenImagen,
                    ':id' => $idImagen,
                    ':proyecto_id' => $proyectoId
                ]);

            } else {

                // Registrar imagen nueva.
                $insertar = $this->conexion->prepare("
                    INSERT INTO proyecto_imagenes (
                        proyecto_id,
                        imagen,
                        descripcion,
                        orden
                    ) VALUES (
                        :proyecto_id,
                        :imagen,
                        :descripcion,
                        :orden
                    )
                ");

                $insertar->execute([
                    ':proyecto_id' => $proyectoId,
                    ':imagen' => $ruta,
                    ':descripcion' => $descripcion,
                    ':orden' => $ordenImagen
                ]);
            }
        }
    }

    /**
     * Eliminar proyecto de forma lógica.
     */
    public function eliminar(int $id): bool
    {
        $sql = "
            UPDATE proyectos
            SET fecha_eliminacion = NOW(),
                publicado = 0
            WHERE id = :id
              AND fecha_eliminacion IS NULL
        ";

        $consulta = $this->conexion->prepare($sql);

        return $consulta->execute([':id' => $id]);
    }
}