-- Script básico para inicializar la base de datos SYST
-- Crear tablas esenciales para que el sistema funcione

-- Crear enum básico para roles
CREATE TYPE "UserRole" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'BUSINESS_OWNER', 'STAFF');

-- Tabla de usuarios (necesaria para autenticación)
CREATE TABLE IF NOT EXISTS "User" (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    firstName VARCHAR(255),
    lastName VARCHAR(255),
    role "UserRole" DEFAULT 'STAFF',
    isActive BOOLEAN DEFAULT true,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de configuraciones del sistema (necesaria para el AI service)
CREATE TABLE IF NOT EXISTS "SystemConfig" (
    id SERIAL PRIMARY KEY,
    key VARCHAR(255) UNIQUE NOT NULL,
    value TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar algunas configuraciones básicas
INSERT INTO "SystemConfig" (key, value) VALUES
    ('ai.enabled', 'true'),
    ('ai.provider', 'openai'),
    ('app.name', 'SYST')
ON CONFLICT (key) DO NOTHING;

-- Crear índices básicos
CREATE INDEX IF NOT EXISTS idx_user_email ON "User"(email);
CREATE INDEX IF NOT EXISTS idx_system_config_key ON "SystemConfig"(key);
