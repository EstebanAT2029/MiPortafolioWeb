<?php

declare(strict_types=1);

class ExperienciaModel
{
    private PDO $conexion;

    public function __construct(PDO $conexion)
    {
        $this->conexion = $conexion;
    }

    /**
     * Listar experiencias laborales activas
     */
    public function listar(): array
    {
        $sql = "
            SELECT
                id,
                empresa,
                cargo,
                ubicacion,
                descripcion,
                fecha_inicio,
                fecha_fin,
                actualmente_trabajando,
                orden
            FROM experiencia_laboral
            WHERE estado = 'activo'
            ORDER BY
                actualmente_trabajando DESC,
                fecha_inicio DESC,
                orden ASC
        ";

        $consulta = $this->conexion->query($sql);

        return $consulta->fetchAll();
    }

    /**
     * Obtener una experiencia laboral por ID
     */
    public function obtenerPorId(int $id): ?array
    {
        $sql = "
            SELECT
                id,
                empresa,
                cargo,
                ubicacion,
                descripcion,
                fecha_inicio,
                fecha_fin,
                actualmente_trabajando,
                orden,
                estado
            FROM experiencia_laboral
            WHERE id = :id
            LIMIT 1
        ";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([
            ':id' => $id
        ]);

        $experiencia = $consulta->fetch();

        return $experiencia ?: null;
    }
    /**
     * Registrar experiencia laboral
     */
    public function crear(array $datos): int
    {
        $sql = "
            INSERT INTO experiencia_laboral (
                empresa,
                cargo,
                ubicacion,
                descripcion,
                fecha_inicio,
                fecha_fin,
                actualmente_trabajando,
                orden,
                estado
            ) VALUES (
                :empresa,
                :cargo,
                :ubicacion,
                :descripcion,
                :fecha_inicio,
                :fecha_fin,
                :actualmente_trabajando,
                :orden,
                'activo'
            )
        ";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([
            ':empresa' => $datos['empresa'],
            ':cargo' => $datos['cargo'],
            ':ubicacion' => $datos['ubicacion'] ?: null,
            ':descripcion' => $datos['descripcion'] ?: null,
            ':fecha_inicio' => $datos['fecha_inicio'],
            ':fecha_fin' => $datos['fecha_fin'] ?: null,
            ':actualmente_trabajando' => !empty($datos['actualmente_trabajando']) ? 1 : 0,
            ':orden' => (int) $datos['orden']
        ]);

        return (int) $this->conexion->lastInsertId();
    }
    /**
     * Actualizar experiencia laboral
     */
    public function actualizar(int $id, array $datos): bool
    {
        $sql = "
            UPDATE experiencia_laboral
            SET
                empresa = :empresa,
                cargo = :cargo,
                ubicacion = :ubicacion,
                descripcion = :descripcion,
                fecha_inicio = :fecha_inicio,
                fecha_fin = :fecha_fin,
                actualmente_trabajando = :actualmente_trabajando,
                orden = :orden
            WHERE id = :id
        ";

        $consulta = $this->conexion->prepare($sql);

        return $consulta->execute([
            ':empresa' => $datos['empresa'],
            ':cargo' => $datos['cargo'],
            ':ubicacion' => $datos['ubicacion'] ?: null,
            ':descripcion' => $datos['descripcion'] ?: null,
            ':fecha_inicio' => $datos['fecha_inicio'],
            ':fecha_fin' => $datos['fecha_fin'] ?: null,
            ':actualmente_trabajando' => !empty($datos['actualmente_trabajando']) ? 1 : 0,
            ':orden' => (int) $datos['orden'],
            ':id' => $id
        ]);
    }

    /**
     * Eliminar experiencia laboral de forma lógica
     */
    public function eliminar(int $id): bool
    {
        $sql = "
            UPDATE experiencia_laboral
            SET estado = 'inactivo'
            WHERE id = :id
        ";

        $consulta = $this->conexion->prepare($sql);

        return $consulta->execute([
            ':id' => $id
        ]);
    }
}