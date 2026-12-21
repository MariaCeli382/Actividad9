const { PGlite } = require('@electric-sql/pglite');
const { Pool } = require('pg');
const { readFile, mkdir } = require('node:fs/promises');
const path = require('node:path');

// PGlite ejecuta PostgreSQL localmente con persistencia en disco.
// DATABASE_URL permite usar el mismo esquema en un PostgreSQL independiente.
async function connect({ databaseUrl = process.env.DATABASE_URL, dataDir = process.env.DB_PATH || './data/huella' } = {}) {
  if (!databaseUrl && !dataDir.startsWith('memory:')) await mkdir(path.resolve(dataDir), { recursive: true });
  const db = databaseUrl ? new Pool({ connectionString: databaseUrl }) : new PGlite(dataDir);
  try {
    const schema = await readFile(path.resolve(__dirname, '../../../db/schema.sql'), 'utf8');
    if (databaseUrl) await db.query(schema);
    else await db.exec(schema);
    return {
      query: (sql, params = []) => db.query(sql, params),
      close: () => databaseUrl ? db.end() : db.close()
    };
  } catch (err) {
    await (databaseUrl ? db.end() : db.close());
    throw err;
  }
}
module.exports = { connect };
