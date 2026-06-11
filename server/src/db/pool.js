import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const connectionString =
  process.env.DATABASE_URL ||
  'postgres://schooladmin:schoolpass@localhost:5432/school_db';

export const pool = new Pool({ connectionString });

export const query = (text, params) => pool.query(text, params);
