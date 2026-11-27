USE miportfolio_cms;

-- =====================================================
-- TABLA: PROYECTOS
-- =====================================================

CREATE TABLE IF NOT EXISTS proyectos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    slug VARCHAR(220) NOT NULL,
    descripcion_corta VARCHAR(500) NULL,
    descripcion TEXT NULL,
    categoria VARCHAR(100) NULL,
    estado ENUM(
        'en_desarrollo',
        'completado',
        'pausado'
    ) NOT NULL DEFAULT 'en_desarrollo',
    imagen_principal VARCHAR(500) NULL,
    github_url VARCHAR(500) NULL,
    demo_url VARCHAR(500) NULL,
    publicado TINYINT(1) NOT NULL DEFAULT 0,
    orden INT NOT NULL DEFAULT 0,
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    fecha_eliminacion DATETIME NULL,

    UNIQUE KEY uk_proyectos_slug (slug),
    INDEX idx_proyectos_publicado (publicado),
    INDEX idx_proyectos_estado (estado),
    INDEX idx_proyectos_orden (orden)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;


-- =====================================================
-- TABLA: TECNOLOGÍAS DE LOS PROYECTOS
-- =====================================================

CREATE TABLE IF NOT EXISTS proyecto_tecnologias (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    proyecto_id INT UNSIGNED NOT NULL,
    tecnologia VARCHAR(100) NOT NULL,
    orden INT NOT NULL DEFAULT 0,
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_proyecto_tecnologias
        FOREIGN KEY (proyecto_id)
        REFERENCES proyectos(id)
        ON DELETE CASCADE,

    UNIQUE KEY uk_proyecto_tecnologia (
        proyecto_id,
        tecnologia
    ),

    INDEX idx_tecnologias_proyecto (proyecto_id)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;


-- =====================================================
-- TABLA: GALERÍA DE IMÁGENES
-- =====================================================

CREATE TABLE IF NOT EXISTS proyecto_imagenes (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    proyecto_id INT UNSIGNED NOT NULL,
    imagen VARCHAR(500) NOT NULL,
    descripcion VARCHAR(255) NULL,
    orden INT NOT NULL DEFAULT 0,
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_proyecto_imagenes
        FOREIGN KEY (proyecto_id)
        REFERENCES proyectos(id)
        ON DELETE CASCADE,

    INDEX idx_imagenes_proyecto (proyecto_id)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;
