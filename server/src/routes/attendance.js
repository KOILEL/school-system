import { Router } from 'express';
import { query } from '../db/pool.js';

const router = Router();

// List attendance records, filterable by date and/or class_id
router.get('/', async (req, res, next) => {
  try {
    const { date, class_id } = req.query;
    const params = [];
    const filters = [];
    if (date) {
      params.push(date);
      filters.push(`a.date = $${params.length}`);
    }
    if (class_id) {
      params.push(class_id);
      filters.push(`s.class_id = $${params.length}`);
    }
    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    const { rows } = await query(
      `SELECT a.id, a.student_id, a.date, a.status,
              s.first_name, s.last_name, s.class_id, c.name AS class_name
       FROM attendance a
       JOIN students s ON s.id = a.student_id
       LEFT JOIN classes c ON c.id = s.class_id
       ${where}
       ORDER BY a.date DESC, s.last_name`,
      params
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// Roster for a class on a given date: every student plus their status (if marked)
router.get('/roster', async (req, res, next) => {
  try {
    const { class_id, date } = req.query;
    if (!class_id || !date) {
      return res.status(400).json({ error: 'class_id and date are required' });
    }
    const { rows } = await query(
      `SELECT s.id AS student_id, s.first_name, s.last_name,
              a.id AS attendance_id, a.status
       FROM students s
       LEFT JOIN attendance a ON a.student_id = s.id AND a.date = $2
       WHERE s.class_id = $1
       ORDER BY s.last_name, s.first_name`,
      [class_id, date]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// Upsert a single attendance record
router.post('/', async (req, res, next) => {
  try {
    const { student_id, date, status } = req.body;
    if (!student_id || !date || !status) {
      return res.status(400).json({ error: 'student_id, date and status are required' });
    }
    const { rows } = await query(
      `INSERT INTO attendance (student_id, date, status)
       VALUES ($1, $2, $3)
       ON CONFLICT (student_id, date)
       DO UPDATE SET status = EXCLUDED.status
       RETURNING *`,
      [student_id, date, status]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23514') return res.status(400).json({ error: 'Invalid status' });
    next(err);
  }
});

// Bulk upsert: mark attendance for many students at once
router.post('/bulk', async (req, res, next) => {
  const { date, records } = req.body;
  if (!date || !Array.isArray(records)) {
    return res.status(400).json({ error: 'date and records[] are required' });
  }
  const client = await (await import('../db/pool.js')).pool.connect();
  try {
    await client.query('BEGIN');
    for (const { student_id, status } of records) {
      await client.query(
        `INSERT INTO attendance (student_id, date, status)
         VALUES ($1, $2, $3)
         ON CONFLICT (student_id, date) DO UPDATE SET status = EXCLUDED.status`,
        [student_id, date, status]
      );
    }
    await client.query('COMMIT');
    res.status(201).json({ saved: records.length });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23514') return res.status(400).json({ error: 'Invalid status' });
    next(err);
  } finally {
    client.release();
  }
});

export default router;
