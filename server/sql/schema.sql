-- Studyplan: Student Academic Task Management & Prioritization System
CREATE DATABASE IF NOT EXISTS studyplan CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE studyplan;

DROP TABLE IF EXISTS tasks;
DROP TABLE IF EXISTS subjects;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'Student',
  term_name VARCHAR(100) NOT NULL DEFAULT 'Semester Gasal 2026',
  term_start DATE NOT NULL,
  term_weeks INT NOT NULL DEFAULT 16
);

CREATE TABLE subjects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  code VARCHAR(20),
  lecturer VARCHAR(150),
  semester VARCHAR(60) DEFAULT 'Fall 2026',
  color VARCHAR(20) DEFAULT '#5354d9',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  subject_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  deadline DATETIME NOT NULL,
  estimated_hours DECIMAL(5,1) NOT NULL DEFAULT 1,
  difficulty ENUM('low','medium','high') NOT NULL DEFAULT 'medium',
  weight_percent INT NOT NULL DEFAULT 10,
  status ENUM('active','in_progress','completed') NOT NULL DEFAULT 'active',
  completed_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
  INDEX idx_tasks_status_deadline (status, deadline)
);
