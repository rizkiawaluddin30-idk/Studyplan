import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import 'dotenv/config';
import { pool } from './db.js';
import { enrich, explain } from './priority.js';
import { sendEmail } from './mailer.js';

const app = express();
app.use(cors());
app.use(express.json());

const getUserId = (req) => Number(req.header('x-user-id') || 1);

const TASK_SELECT = `
  SELECT t.*, s.name AS subject_name, s.code AS subject_code
  FROM tasks t JOIN subjects s ON s.id = t.subject_id
  WHERE t.user_id = ?`;

const wrap = (fn) => (req, res) =>
  fn(req, res).catch((err) => {
    console.error(err);
    res.status(500).json({ error: err.code === 'ECONNREFUSED' ? 'Cannot connect to MySQL. Is XAMPP MySQL running?' : err.message });
  });

function startOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diff = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - diff);
  return d;
}

// ---------- Dashboard ----------
app.get('/api/dashboard', wrap(async (req, res) => {
  const now = new Date();
  const range = req.query.range || '7'; // '7' | '14' | 'all'
  const subjectId = req.query.subject ? Number(req.query.subject) : null;
  const weekOffset = Number(req.query.week || 0); // 0 = this week, -1 = last week

  const userId = getUserId(req);
  const [[user]] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
  const [subjects] = await pool.query('SELECT * FROM subjects WHERE user_id = ? ORDER BY name', [userId]);
  const [rows] = await pool.query(`${TASK_SELECT} ORDER BY t.deadline`, [userId]);
  const tasks = rows.map((t) => enrich(t, now));

  const active = tasks.filter((t) => t.status !== 'completed');
  const completed = tasks.filter((t) => t.status === 'completed');
  // "Due soon" = due today, tomorrow or the day after (calendar days, so it matches the list labels)
  const in48h = active.filter((t) => t.days_left <= 2);

  const weekStart = startOfWeek(now);
  weekStart.setDate(weekStart.getDate() + weekOffset * 7);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const thisWeekStart = startOfWeek(now);
  const completedThisWeek = completed.filter((t) => new Date(t.completed_at) >= thisWeekStart).length;

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const count = completed.filter((t) => {
      const c = new Date(t.completed_at);
      return c >= d && c < next;
    }).length;
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return {
      label: 'MTWTFSS'[i],
      date: d.toISOString(),
      count,
      isToday: d.getTime() === today.getTime(),
      isFuture: d > today,
    };
  });

  const ranked = [...active].sort((a, b) => b.priority_score - a.priority_score);
  const top = ranked[0] || null;

  let upcoming = ranked.filter((t) => (subjectId ? t.subject_id === subjectId : true));
  if (range !== 'all') upcoming = upcoming.filter((t) => t.days_left <= Number(range));

  const termWeek = Math.min(
    user.term_weeks,
    Math.max(1, Math.floor((now - new Date(user.term_start)) / (7 * 86400000)) + 1),
  );

  res.json({
    user: { name: user.name, role: user.role },
    term: { name: user.term_name, week: termWeek, weeks: user.term_weeks },
    subjects,
    summary: {
      active: active.length,
      activeSubjects: new Set(active.map((t) => t.subject_id)).size,
      dueSoon: in48h.length,
      completed: completed.length,
      completedThisWeek,
      total: tasks.length,
      completionRate: tasks.length ? Math.round((completed.length / tasks.length) * 100) : 0,
    },
    recommended: top ? { ...top, reason: explain(top, now) } : null,
    upcoming,
    weekly: {
      total: days.reduce((s, d) => s + d.count, 0),
      start: weekStart.toISOString(),
      end: new Date(weekEnd - 1).toISOString(),
      days,
    },
    latestCompleted: [...completed]
      .sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at))
      .slice(0, 1),
  });
}));

const hashPw = (pw) => {
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${crypto.scryptSync(pw, salt, 64).toString('hex')}`;
};
const verifyPw = (pw, stored) => {
  if (!stored) return true; // demo user without password set yet
  const [salt, hash] = stored.split(':');
  const buf = crypto.scryptSync(pw, salt, 64);
  return crypto.timingSafeEqual(buf, Buffer.from(hash, 'hex'));
};

async function issueOtp(email, name) {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  await pool.query('DELETE FROM email_otps WHERE email = ?', [email]);
  await pool.query('INSERT INTO email_otps (email, code, expires_at) VALUES (?, ?, ?)', [email, code, expiresAt]);
  const result = await sendEmail({
    to: email,
    subject: `Your Studyplan verification code: ${code}`,
    html: `<p>Hi ${name || 'there'},</p><p>Your Studyplan 2FA verification code is <strong style="font-size:20px;letter-spacing:2px;">${code}</strong>.</p><p>This code expires in 10 minutes.</p>`,
  });
  return result.devMode ? code : null;
}

// ---------- Auth ----------
app.post('/api/auth/login', wrap(async (req, res) => {
  const { email, password } = req.body;
  if (!email?.trim() || !password) return res.status(400).json({ error: 'Email and password are required' });
  const [[user]] = await pool.query('SELECT id, name, email, role, password_hash FROM users WHERE email = ?', [email.trim()]);
  if (!user || !verifyPw(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const devOtp = await issueOtp(user.email, user.name);
  res.json({ requiresOtp: true, email: user.email, ...(devOtp ? { devOtp } : {}) });
}));

app.post('/api/auth/register', wrap(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Full name is required' });
  if (!email?.trim() || !email.includes('@')) return res.status(400).json({ error: 'Valid email address is required' });
  if (!password || password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  const [[existing]] = await pool.query('SELECT id FROM users WHERE email = ?', [email.trim()]);
  if (existing) return res.status(409).json({ error: 'An account with this email already exists' });
  await pool.query(
    'INSERT INTO users (name, email, role, term_name, term_start, term_weeks, password_hash) VALUES (?, ?, ?, ?, CURDATE(), 16, ?)',
    [name.trim(), email.trim(), 'Student', 'Semester Gasal 2026', hashPw(password)],
  );
  const devOtp = await issueOtp(email.trim(), name.trim());
  res.status(201).json({ requiresOtp: true, email: email.trim(), ...(devOtp ? { devOtp } : {}) });
}));

app.post('/api/auth/verify-otp', wrap(async (req, res) => {
  const { email, code } = req.body;
  if (!email?.trim() || !code?.trim()) return res.status(400).json({ error: 'Email and verification code are required' });
  const [[otp]] = await pool.query(
    'SELECT * FROM email_otps WHERE email = ? AND code = ? AND expires_at > NOW() ORDER BY id DESC LIMIT 1',
    [email.trim(), code.trim()],
  );
  if (!otp) return res.status(401).json({ error: 'Invalid or expired verification code' });
  await pool.query('DELETE FROM email_otps WHERE email = ?', [email.trim()]);
  const [[user]] = await pool.query('SELECT id, name, email, role FROM users WHERE email = ?', [email.trim()]);
  res.json({ user });
}));

// ---------- Deadline Email Reminders ----------
async function sendDeadlineReminders() {
  const [rows] = await pool.query(`
    SELECT u.email, u.name, t.title, t.deadline, s.name AS subject_name
    FROM tasks t
    JOIN users u ON u.id = t.user_id
    JOIN subjects s ON s.id = t.subject_id
    WHERE t.status != 'completed' AND t.deadline BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 48 HOUR)
    ORDER BY t.deadline
  `);
  const byUser = new Map();
  for (const r of rows) {
    if (!byUser.has(r.email)) byUser.set(r.email, { name: r.name, items: [] });
    byUser.get(r.email).items.push(r);
  }
  for (const [email, info] of byUser.entries()) {
    const listHtml = info.items.map((i) => `<li><strong>${i.title}</strong> (${i.subject_name}) — due ${new Date(i.deadline).toLocaleString()}</li>`).join('');
    await sendEmail({
      to: email,
      subject: `Studyplan Reminder: ${info.items.length} task(s) due within 48 hours`,
      html: `<p>Hi ${info.name},</p><p>You have upcoming deadlines within the next 48 hours:</p><ul>${listHtml}</ul>`,
    });
  }
  return byUser.size;
}

app.post('/api/notifications/send-reminders', wrap(async (_req, res) => {
  const sentTo = await sendDeadlineReminders();
  res.json({ ok: true, usersNotified: sentTo });
}));

// Check deadline reminders every 12 hours
setInterval(() => { sendDeadlineReminders().catch(console.error); }, 12 * 60 * 60 * 1000);

// ---------- Settings ----------
app.get('/api/settings', wrap(async (req, res) => {
  const userId = getUserId(req);
  const [[user]] = await pool.query('SELECT id, name, role, email, university, theme, language, date_format, time_format, calendar_start_day, default_sort, term_name FROM users WHERE id = ?', [userId]);
  res.json(user);
}));

app.put('/api/settings/profile', wrap(async (req, res) => {
  const userId = getUserId(req);
  const { name, email, university } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Full name is required' });
  if (!email?.trim()) return res.status(400).json({ error: 'Email address is required' });
  await pool.query('UPDATE users SET name=?, email=?, university=? WHERE id=?', [name.trim(), email.trim(), university?.trim() || null, userId]);
  res.json({ ok: true });
}));

app.put('/api/settings/preferences', wrap(async (req, res) => {
  const userId = getUserId(req);
  const { theme, language, date_format, time_format, calendar_start_day, default_sort } = req.body;
  await pool.query(
    'UPDATE users SET theme=?, language=?, date_format=?, time_format=?, calendar_start_day=?, default_sort=? WHERE id=?',
    [theme || 'light', language || 'en', date_format || 'MMM D, YYYY', time_format || '12h', calendar_start_day || 'monday', default_sort || 'priority', userId],
  );
  res.json({ ok: true });
}));

app.post('/api/settings/password', wrap(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters' });
  }
  res.json({ ok: true });
}));

// ---------- Subjects ----------
app.get('/api/subjects', wrap(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM subjects WHERE user_id = ? ORDER BY name', [getUserId(req)]);
  res.json(rows);
}));

app.post('/api/subjects', wrap(async (req, res) => {
  const { name, code, lecturer, semester, color } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Subject name is required' });
  const [r] = await pool.query(
    'INSERT INTO subjects (user_id, name, code, lecturer, semester, color) VALUES (?, ?, ?, ?, ?, ?)',
    [getUserId(req), name.trim(), code?.trim() || null, lecturer?.trim() || null, semester?.trim() || 'Fall 2026', color || '#5354d9'],
  );
  res.status(201).json({ id: r.insertId });
}));

app.put('/api/subjects/:id', wrap(async (req, res) => {
  const { name, code, lecturer, semester, color } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Subject name is required' });
  await pool.query(
    'UPDATE subjects SET name=?, code=?, lecturer=?, semester=?, color=? WHERE id=? AND user_id=?',
    [name.trim(), code?.trim() || null, lecturer?.trim() || null, semester?.trim() || 'Fall 2026', color || '#5354d9', req.params.id, getUserId(req)],
  );
  res.json({ ok: true });
}));

app.delete('/api/subjects/:id', wrap(async (req, res) => {
  await pool.query('DELETE FROM subjects WHERE id=? AND user_id=?', [req.params.id, getUserId(req)]);
  res.json({ ok: true });
}));

// ---------- Tasks ----------
app.get('/api/tasks', wrap(async (req, res) => {
  const userId = getUserId(req);
  const q = req.query.q ? `%${req.query.q}%` : null;
  const [rows] = await pool.query(
    `${TASK_SELECT} ${q ? 'AND (t.title LIKE ? OR s.name LIKE ?)' : ''} ORDER BY t.deadline`,
    q ? [userId, q, q] : [userId],
  );
  res.json(rows.map((t) => enrich(t)));
}));

app.get('/api/tasks/:id', wrap(async (req, res) => {
  const [[row]] = await pool.query(`${TASK_SELECT} AND t.id = ?`, [getUserId(req), req.params.id]);
  if (!row) return res.status(404).json({ error: 'Task not found' });
  const [checklist] = await pool.query('SELECT * FROM task_checklist WHERE task_id = ? ORDER BY id', [req.params.id]);
  const enriched = enrich(row);
  const { breakdown } = (await import('./priority.js')).scoreTask(row);
  res.json({ ...enriched, reason: explain(row), breakdown, checklist });
}));

app.patch('/api/tasks/:id/notes', wrap(async (req, res) => {
  await pool.query('UPDATE tasks SET notes = ? WHERE id = ? AND user_id = ?', [req.body.notes ?? null, req.params.id, getUserId(req)]);
  res.json({ ok: true });
}));

app.post('/api/tasks/:id/checklist', wrap(async (req, res) => {
  const title = req.body.title?.trim();
  if (!title) return res.status(400).json({ error: 'Checklist item title is required' });
  const [r] = await pool.query('INSERT INTO task_checklist (task_id, title) VALUES (?, ?)', [req.params.id, title]);
  res.status(201).json({ id: r.insertId, title, is_done: 0 });
}));

app.patch('/api/checklist/:itemId', wrap(async (req, res) => {
  await pool.query('UPDATE task_checklist SET is_done = ? WHERE id = ?', [req.body.is_done ? 1 : 0, req.params.itemId]);
  res.json({ ok: true });
}));

app.delete('/api/checklist/:itemId', wrap(async (req, res) => {
  await pool.query('DELETE FROM task_checklist WHERE id = ?', [req.params.itemId]);
  res.json({ ok: true });
}));

function validate(body) {
  const errors = [];
  if (!body.title?.trim()) errors.push('Title is required');
  if (!body.subject_id) errors.push('Subject is required');
  if (!body.deadline || isNaN(new Date(body.deadline))) errors.push('Valid deadline is required');
  if (!(Number(body.estimated_hours) > 0)) errors.push('Estimated hours must be > 0');
  if (!['low', 'medium', 'high'].includes(body.difficulty)) errors.push('Invalid difficulty');
  const w = Number(body.weight_percent);
  if (!(w >= 0 && w <= 100)) errors.push('Weight must be 0-100');
  return errors;
}

app.post('/api/tasks', wrap(async (req, res) => {
  const errors = validate(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join(', ') });
  const b = req.body;
  const [r] = await pool.query(
    `INSERT INTO tasks (user_id, subject_id, title, description, deadline, estimated_hours, difficulty, weight_percent)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [getUserId(req), b.subject_id, b.title.trim(), b.description || null, new Date(b.deadline), b.estimated_hours, b.difficulty, b.weight_percent],
  );
  res.status(201).json({ id: r.insertId });
}));

app.put('/api/tasks/:id', wrap(async (req, res) => {
  const errors = validate(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join(', ') });
  const b = req.body;
  await pool.query(
    `UPDATE tasks SET subject_id=?, title=?, description=?, deadline=?, estimated_hours=?, difficulty=?, weight_percent=?
     WHERE id=? AND user_id=?`,
    [b.subject_id, b.title.trim(), b.description || null, new Date(b.deadline), b.estimated_hours, b.difficulty, b.weight_percent, req.params.id, getUserId(req)],
  );
  res.json({ ok: true });
}));

app.patch('/api/tasks/:id/status', wrap(async (req, res) => {
  const allowed = ['active', 'in_progress', 'completed'];
  const status = allowed.includes(req.body.status) ? req.body.status : 'active';
  await pool.query(
    'UPDATE tasks SET status=?, completed_at=? WHERE id=? AND user_id=?',
    [status, status === 'completed' ? new Date() : null, req.params.id, getUserId(req)],
  );
  res.json({ ok: true });
}));

app.delete('/api/tasks/:id', wrap(async (req, res) => {
  await pool.query('DELETE FROM tasks WHERE id=? AND user_id=?', [req.params.id, getUserId(req)]);
  res.json({ ok: true });
}));

const port = Number(process.env.PORT || 5000);
if (!process.env.VERCEL) {
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
}

export default app;
