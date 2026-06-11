import { Router } from 'express';
import { query } from '../db/pool.js';

const router = Router();

// List classes with student counts
router.get('/', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT c.*, COUNT(s.id)::int AS student_count
       FROM classes c
       LEFT JOIN students s ON s.class_id = c.id
       GROUP BY c.id
       ORDER BY c.name`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM classes WHERE id = $1', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Class not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, grade_level } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    const { rows } = await query(
      'INSERT INTO classes (name, grade_level) VALUES ($1, $2) RETURNING *',
      [name, grade_level || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { name, grade_level } = req.body;
    const { rows } = await query(
      `UPDATE classes SET name = COALESCE($1, name), grade_level = COALESCE($2, grade_level)
       WHERE id = $3 RETURNING *`,
      [name ?? null, grade_level ?? null, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Class not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { rowCount } = await query('DELETE FROM classes WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Class not found' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
