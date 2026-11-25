<?php
declare(strict_types=1);

class PerfilModel
{
    private PDO $conexion;

    public function __construct(PDO $conexion)
    {
        $this->conexion = $conexion;
    }

    public function obtenerPerfil(): ?array
    {
        $sql = "
            SELECT
                id,
                nombre_completo,
                titulo_profesional,
                especialidad,
                descripcion_corta,
                descripcion,
                fotografia,
                fotografia_portada,
                correo_contacto,
                telefono,
                ubicacion,
                curriculum
            FROM perfil_profesional
            WHERE estado = 'activo'
            ORDER BY id DESC
            LIMIT 1
        ";

        $consulta = $this->conexion->query($sql);
        $perfil = $consulta->fetch();

        return $perfil ?: null;
    }

    public function actualizar(int $id, array $datos): bool
    {
        $sql = "
            UPDATE perfil_profesional SET
                nombre_completo = :nombre_completo,
                titulo_profesional = :titulo_profesional,
                especialidad = :especialidad,
                descripcion_corta = :descripcion_corta,
                descripcion = :descripcion,
                correo_contacto = :correo_contacto,
                telefono = :telefono,
                ubicacion = :ubicacion,
                fecha_actualizacion = NOW()
            WHERE id = :id
              AND estado = 'activo'
        ";

        $consulta = $this->conexion->prepare($sql);

        return $consulta->execute([
            ':nombre_completo' => $datos['nombre_completo'],
            ':titulo_profesional' => $datos['titulo_profesional'],
            ':especialidad' => $datos['especialidad'],
            ':descripcion_corta' => $datos['descripcion_corta'],
            ':descripcion' => $datos['descripcion'],
            ':correo_contacto' => $datos['correo_contacto'],
            ':telefono' => $datos['telefono'],
            ':ubicacion' => $datos['ubicacion'],
            ':id' => $id
        ]);
    }
}
