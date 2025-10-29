import pkg from 'pg';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Resolve .env next to db.js/server.js
const envPath = join(__dirname, '.env');
console.log('Loading .env from:', envPath, fs.existsSync(envPath) ? '(found)' : '(NOT FOUND)');

dotenv.config({ path: envPath });   // <— the only dotenv.config()

const { Pool } = pkg;

// Validate required vars
const required = ['PG_USER','PG_HOST','PG_DATABASE','PG_PASSWORD','PG_PORT'];
for (const k of required) {
  const v = process.env[k];
  if (typeof v !== 'string' || v.trim() === '') {
    throw new Error(`Missing or empty env var ${k}. Check ${envPath}`);
  }
}

export const pool = new Pool({
  user: String(process.env.PG_USER),
  host: String(process.env.PG_HOST),
  database: String(process.env.PG_DATABASE),
  password: String(process.env.PG_PASSWORD),
  port: Number(process.env.PG_PORT),
});

// optional—quick connectivity check
pool.query('SELECT 1').catch(e => {
  console.error('DB connection test failed:', e.message);
  process.exit(1);
});
