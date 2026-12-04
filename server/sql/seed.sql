USE studyplan;

INSERT INTO users (id, name, role, term_name, term_start, term_weeks)
VALUES (1, 'Alex Morgan', 'Student', 'Semester Gasal 2026', DATE_SUB(CURDATE(), INTERVAL 7 WEEK), 16);

INSERT INTO subjects (id, user_id, name, code) VALUES
  (1, 1, 'Database Systems', 'IS301'),
  (2, 1, 'Business Process Management', 'IS302'),
  (3, 1, 'Human-Computer Interaction', 'IS303'),
  (4, 1, 'Enterprise Architecture', 'IS304');

-- Active tasks (deadlines relative to today so the demo always looks fresh)
INSERT INTO tasks (user_id, subject_id, title, description, deadline, estimated_hours, difficulty, weight_percent, status) VALUES
  (1, 1, 'Database Design Report', 'ERD, normalization to 3NF and physical schema for the library case study.', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 1 DAY), '23:59:00'), 3, 'high', 25, 'active'),
  (1, 2, 'Business Process Analysis', 'As-is / to-be BPMN models for the procurement process.', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 2 DAY), '23:59:00'), 2, 'medium', 20, 'active'),
  (1, 3, 'UI Prototype', 'Interactive mid-fidelity prototype with 5 core screens.', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 4 DAY), '23:59:00'), 4, 'medium', 15, 'active'),
  (1, 4, 'Enterprise Architecture Documentation', 'TOGAF ADM phase B & C documentation.', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 6 DAY), '23:59:00'), 3, 'low', 10, 'active'),
  (1, 1, 'Query Optimization Quiz Prep', 'Review indexing and execution plans.', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 9 DAY), '10:00:00'), 2, 'medium', 5, 'active'),
  (1, 3, 'Usability Testing Plan', 'Define tasks, participants and metrics.', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 11 DAY), '23:59:00'), 2, 'low', 10, 'active'),
  (1, 2, 'Process Simulation Lab', 'Run Bizagi simulation and report KPIs.', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 13 DAY), '23:59:00'), 3, 'medium', 10, 'active'),
  (1, 4, 'Capability Map Draft', 'Level 1-2 business capability map.', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 16 DAY), '23:59:00'), 2, 'low', 10, 'active');

-- Completed tasks (spread across the current week and earlier in the semester)
INSERT INTO tasks (user_id, subject_id, title, deadline, estimated_hours, difficulty, weight_percent, status, completed_at) VALUES
  (1, 1, 'SQL practice exercises', NOW(), 1, 'low', 5, 'completed', NOW()),
  (1, 3, 'Persona & journey map', DATE_SUB(NOW(), INTERVAL 1 DAY), 2, 'medium', 10, 'completed', DATE_SUB(NOW(), INTERVAL 1 DAY)),
  (1, 2, 'BPMN notation worksheet', DATE_SUB(NOW(), INTERVAL 1 DAY), 1, 'low', 5, 'completed', DATE_SUB(NOW(), INTERVAL 1 DAY)),
  (1, 4, 'Stakeholder analysis', DATE_SUB(NOW(), INTERVAL 2 DAY), 2, 'medium', 10, 'completed', DATE_SUB(NOW(), INTERVAL 2 DAY)),
  (1, 1, 'ER diagram draft', DATE_SUB(NOW(), INTERVAL 9 DAY), 2, 'medium', 10, 'completed', DATE_SUB(NOW(), INTERVAL 9 DAY)),
  (1, 2, 'Process discovery interview', DATE_SUB(NOW(), INTERVAL 12 DAY), 2, 'medium', 10, 'completed', DATE_SUB(NOW(), INTERVAL 12 DAY)),
  (1, 3, 'Heuristic evaluation', DATE_SUB(NOW(), INTERVAL 15 DAY), 3, 'medium', 15, 'completed', DATE_SUB(NOW(), INTERVAL 15 DAY)),
  (1, 4, 'Architecture vision summary', DATE_SUB(NOW(), INTERVAL 18 DAY), 2, 'low', 10, 'completed', DATE_SUB(NOW(), INTERVAL 18 DAY)),
  (1, 1, 'Relational algebra homework', DATE_SUB(NOW(), INTERVAL 22 DAY), 2, 'medium', 5, 'completed', DATE_SUB(NOW(), INTERVAL 22 DAY)),
  (1, 2, 'Value chain analysis', DATE_SUB(NOW(), INTERVAL 26 DAY), 2, 'low', 5, 'completed', DATE_SUB(NOW(), INTERVAL 26 DAY)),
  (1, 3, 'Sketching exercise', DATE_SUB(NOW(), INTERVAL 30 DAY), 1, 'low', 5, 'completed', DATE_SUB(NOW(), INTERVAL 30 DAY)),
  (1, 4, 'EA frameworks comparison', DATE_SUB(NOW(), INTERVAL 34 DAY), 2, 'medium', 10, 'completed', DATE_SUB(NOW(), INTERVAL 34 DAY));
