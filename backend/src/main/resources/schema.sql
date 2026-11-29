-- backend/src/main/resources/schema.sql
CREATE DATABASE IF NOT EXISTS yallego CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE yallego;

CREATE TABLE IF NOT EXISTS estudiante (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre_completo VARCHAR(150) NOT NULL,
    universidad VARCHAR(120) NOT NULL,
    correo_institucional VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    rol ENUM('CONDUCTOR', 'PASAJERO') NOT NULL,
    verificado BOOLEAN NOT NULL DEFAULT FALSE,
    codigo_verificacion VARCHAR(6),
    intentos_fallidos INT NOT NULL DEFAULT 0,
    bloqueado BOOLEAN NOT NULL DEFAULT FALSE,
    token_sesion VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS vehiculo (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    marca VARCHAR(60) NOT NULL,
    modelo VARCHAR(60) NOT NULL,
    placa VARCHAR(10) NOT NULL UNIQUE,
    color VARCHAR(40) NOT NULL,
    estudiante_id BIGINT NOT NULL,
    CONSTRAINT fk_vehiculo_estudiante FOREIGN KEY (estudiante_id) REFERENCES estudiante(id)
);