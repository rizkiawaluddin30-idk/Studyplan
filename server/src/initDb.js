// Creates the database, tables and demo data. Usage: npm run db:init
import mysql from 'mysql2/promise';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import 'dotenv/config';

const dir = path.dirname(fileURLToPath(import.meta.url));

const conn = await mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true,
});

for (const file of ['schema.sql', 'seed.sql']) {
  const sql = await fs.readFile(path.join(dir, '..', 'sql', file), 'utf8');
  await conn.query(sql);
  console.log(`✔ ${file} executed`);
}
await conn.end();
console.log('Database "studyplan" is ready.');
