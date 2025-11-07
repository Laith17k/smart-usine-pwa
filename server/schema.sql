-- server/schema.sql
-- Schéma de base de données Smart Usine
-- MySQL 8.0+

CREATE DATABASE IF NOT EXISTS smart_usine_db
  CHARACTER SET = 'utf8mb4'
  COLLATE = 'utf8mb4_unicode_ci';

USE smart_usine_db;

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  verification_code VARCHAR(6),
  verification_code_created_at DATETIME,
  login_code VARCHAR(6),
  login_code_created_at DATETIME,
  refresh_token_hash VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_verification (verification_code, verification_code_created_at),
  INDEX idx_login (login_code, login_code_created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Aide au développement : compte admin par défaut
-- Email: admin@smartusine.com
-- Mot de passe : admin123
INSERT INTO users (name, email, password, role, is_verified)
VALUES (
  'Admin',
  'admin@smartusine.com',
  '$2a$10$qcBPfYF71GZ9SGlZj7CqVe6yVjj0K8rZquV.1O9DGJm3wl9LN7pJi',
  'admin',
  TRUE
) ON DUPLICATE KEY UPDATE id = id;