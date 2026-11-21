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
}