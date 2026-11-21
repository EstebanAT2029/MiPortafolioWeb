<?php

declare(strict_types=1);

class AuthModel
{
    private PDO $conexion;

    public function __construct(PDO $conexion)
    {
        $this->conexion = $conexion;
    }

    /**
     * Buscar usuario por correo electrónico
     */
    public function buscarPorCorreo(string $correo): ?array
    {
        $sql = "
            SELECT
                id,
                nombre,
                correo,
                contrasena,
                rol,
                estado
            FROM usuarios
            WHERE correo = :correo
            LIMIT 1
        ";

        $consulta = $this->conexion->prepare($sql);

        $consulta->execute([
            ':correo' => $correo
        ]);

        $usuario = $consulta->fetch();

        return $usuario ?: null;
    }

    /**
     * Actualizar último acceso
     */
    public function actualizarUltimoAcceso(int $id): bool
    {
        $sql = "
            UPDATE usuarios
            SET ultimo_acceso = NOW()
            WHERE id = :id
        ";

        $consulta = $this->conexion->prepare($sql);

        return $consulta->execute([
            ':id' => $id
        ]);
    }
}