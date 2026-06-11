import { Router } from 'express';
import { query } from '../db/pool.js';

const router = Router();

// List students, optionally filtered by class_id
router.get('/', async (req, res, next) => {
  try {
    const { class_id } = req.query;
    const params = [];
    let where = '';
    if (class_id) {
      params.push(class_id);
      where = 'WHERE s.class_id = $1';
    }
    const { rows } = await query(
      `SELECT s.*, c.name AS class_name
       FROM students s
       LEFT JOIN classes c ON c.id = s.class_id
       ${where}
       ORDER BY s.last_name, s.first_name`,
      params
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT s.*, c.name AS class_name
       FROM students s LEFT JOIN classes c ON c.id = s.class_id
       WHERE s.id = $1`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Student not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { first_name, last_name, email, date_of_birth, class_id } = req.body;
    if (!first_name || !last_name) {
      return res.status(400).json({ error: 'first_name and last_name are required' });
    }
    const { rows } = await query(
      `INSERT INTO students (first_name, last_name, email, date_of_birth, class_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [first_name, last_name, email || null, date_of_birth || null, class_id || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Email already exists' });
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { first_name, last_name, email, date_of_birth, class_id } = req.body;
    const { rows } = await query(
      `UPDATE students SET
         first_name = COALESCE($1, first_name),
         last_name = COALESCE($2, last_name),
         email = COALESCE($3, email),
         date_of_birth = COALESCE($4, date_of_birth),
         class_id = $5
       WHERE id = $6 RETURNING *`,
      [
        first_name ?? null,
        last_name ?? null,
        email ?? null,
        date_of_birth ?? null,
        class_id ?? null,
        req.params.id,
      ]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Student not found' });
    res.json(rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Email already exists' });
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { rowCount } = await query('DELETE FROM students WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Student not found' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
