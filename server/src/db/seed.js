import { pool } from './pool.js';

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Clear existing data (idempotent reseed)
    await client.query('TRUNCATE attendance, students, classes RESTART IDENTITY CASCADE');

    const classRows = await client.query(
      `INSERT INTO classes (name, grade_level) VALUES
        ('Grade 1A', 'Grade 1'),
        ('Grade 2B', 'Grade 2'),
        ('Grade 3C', 'Grade 3')
       RETURNING id`
    );
    const [c1, c2, c3] = classRows.rows.map((r) => r.id);

    const students = [
      ['Alice', 'Mwangi', 'alice.mwangi@example.com', '2016-04-12', c1],
      ['Brian', 'Otieno', 'brian.otieno@example.com', '2016-09-03', c1],
      ['Cynthia', 'Wanjiru', 'cynthia.wanjiru@example.com', '2015-01-25', c2],
      ['David', 'Kamau', 'david.kamau@example.com', '2015-07-19', c2],
      ['Esther', 'Achieng', 'esther.achieng@example.com', '2014-11-30', c3],
      ['Felix', 'Mutua', 'felix.mutua@example.com', '2014-02-08', c3],
    ];

    const studentIds = [];
    for (const [first, last, email, dob, classId] of students) {
      const res = await client.query(
        `INSERT INTO students (first_name, last_name, email, date_of_birth, class_id)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [first, last, email, dob, classId]
      );
      studentIds.push(res.rows[0].id);
    }

    const today = new Date().toISOString().slice(0, 10);
    const statuses = ['present', 'present', 'late', 'present', 'absent', 'present'];
    for (let i = 0; i < studentIds.length; i += 1) {
      await client.query(
        `INSERT INTO attendance (student_id, date, status) VALUES ($1, $2, $3)`,
        [studentIds[i], today, statuses[i]]
      );
    }

    await client.query('COMMIT');
    console.log('Seed complete: 3 classes, 6 students, attendance for today.');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
