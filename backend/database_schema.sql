CREATE DATABASE IF NOT EXISTS internal_mgmt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE internal_mgmt;

CREATE TABLE departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
);

CREATE TABLE roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(32) NOT NULL UNIQUE,
  description TEXT NULL,
  INDEX idx_roles_name (name)
);

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  role_id INT NOT NULL,
  department_id INT NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  INDEX idx_users_role (role_id),
  INDEX idx_users_dept (department_id),
  INDEX idx_users_active (is_active),
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id),
  CONSTRAINT fk_users_dept FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE interdependances (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  department_id INT NOT NULL,
  status ENUM('in_review','validated','rejected') NOT NULL DEFAULT 'in_review',
  deleted_at DATETIME(6) NULL,
  payload JSON NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  INDEX idx_int_user (user_id),
  INDEX idx_int_dept (department_id),
  INDEX idx_int_status (status),
  INDEX idx_int_deleted (deleted_at),
  INDEX idx_int_created (created_at),
  CONSTRAINT fk_int_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_int_dept FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE parties_prenantes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  department_id INT NOT NULL,
  status ENUM('in_review','validated','rejected') NOT NULL DEFAULT 'in_review',
  deleted_at DATETIME(6) NULL,
  payload JSON NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  INDEX idx_pp_user (user_id),
  INDEX idx_pp_dept (department_id),
  INDEX idx_pp_status (status),
  INDEX idx_pp_deleted (deleted_at),
  INDEX idx_pp_created (created_at),
  CONSTRAINT fk_pp_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_pp_dept FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE risques (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  department_id INT NOT NULL,
  status ENUM('in_review','validated','rejected') NOT NULL DEFAULT 'in_review',
  deleted_at DATETIME(6) NULL,
  payload JSON NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  INDEX idx_rsk_user (user_id),
  INDEX idx_rsk_dept (department_id),
  INDEX idx_rsk_status (status),
  INDEX idx_rsk_deleted (deleted_at),
  INDEX idx_rsk_created (created_at),
  CONSTRAINT fk_rsk_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_rsk_dept FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE validation_cadrage (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  department_id INT NOT NULL,
  status ENUM('in_review','validated','rejected') NOT NULL DEFAULT 'in_review',
  deleted_at DATETIME(6) NULL,
  payload JSON NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  INDEX idx_vcd_user (user_id),
  INDEX idx_vcd_dept (department_id),
  INDEX idx_vcd_status (status),
  INDEX idx_vcd_deleted (deleted_at),
  INDEX idx_vcd_created (created_at),
  CONSTRAINT fk_vcd_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_vcd_dept FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  recipient_id INT NOT NULL,
  department_id INT NOT NULL,
  entity_type VARCHAR(64) NOT NULL,
  entity_id INT NOT NULL,
  message VARCHAR(255) NOT NULL,
  is_resolved TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  resolved_at DATETIME(6) NULL,
  INDEX idx_notif_recipient_open (recipient_id, is_resolved),
  INDEX idx_notif_entity (entity_type, entity_id),
  CONSTRAINT fk_notif_user FOREIGN KEY (recipient_id) REFERENCES users(id),
  CONSTRAINT fk_notif_dept FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE refresh_token_blocklist (
  id INT AUTO_INCREMENT PRIMARY KEY,
  jti VARCHAR(36) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  INDEX idx_rtb_user (user_id),
  CONSTRAINT fk_rtb_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id VARCHAR(100) NOT NULL,
  timestamp DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  meta JSON NULL,
  INDEX idx_audit_user_time (user_id, timestamp),
  INDEX idx_audit_entity (entity_type, entity_id),
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id)
);
