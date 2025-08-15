import express from 'express';
import cors from 'cors';
import pkg from 'pg';
const { Pool } = pkg;

const cfg = {
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE || 'appdb',
  user: process.env.PGUSER || 'app',
  password: process.env.PGPASSWORD || 'app_pw'
};

const pool = new Pool(cfg);
const app = express();
app.use(cors());
app.use(express.json());

async function ensure() {
  await pool.query('CREATE SCHEMA IF NOT EXISTS app');
  await pool.query(`CREATE TABLE IF NOT EXISTS app.items (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await pool.query(`CREATE TABLE IF NOT EXISTS app.request_logs (
    id BIGSERIAL PRIMARY KEY,
    method TEXT NOT NULL,
    path TEXT NOT NULL,
    status INT NOT NULL,
    duration_ms INT NOT NULL,
    ip TEXT,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
}

// simple wait for DB ready
async function waitForPostgres(retries = 30) {
  let delay = 1000;
  for (let i = 0; i < retries; i++) {
    try { await pool.query('SELECT 1'); return; }
    catch (e) { console.log(`PG not ready (${i+1}/${retries})`, e.message); }
    await new Promise(r => setTimeout(r, delay));
    delay = Math.min(delay * 1.5, 8000);
  }
  throw new Error('Postgres did not become ready');
}

// request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', async () => {
    const duration_ms = Date.now() - start;
    try {
      await pool.query(
        'INSERT INTO app.request_logs(method, path, status, duration_ms, ip, user_agent) VALUES ($1,$2,$3,$4,$5,$6)',
        [req.method, req.path, res.statusCode, duration_ms, req.ip || req.connection?.remoteAddress || null, req.headers['user-agent'] || null]
      );
    } catch (e) {
      console.error('log insert failed:', e.message);
    }
  });
  next();
});

// CRUD for /items
app.get('/items', async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM app.items ORDER BY id DESC');
  res.json(rows);
});

app.get('/items/:id', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM app.items WHERE id=$1', [req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

app.post('/items', async (req, res) => {
  const { name, completed = false } = req.body || {};
  if (!name) return res.status(400).json({ error: 'name is required' });
  const { rows } = await pool.query(
    'INSERT INTO app.items(name, completed) VALUES ($1,$2) RETURNING *',
    [name, !!completed]
  );
  res.status(201).json(rows[0]);
});

app.put('/items/:id', async (req, res) => {
  const { name, completed } = req.body || {};
  const { rows } = await pool.query(
    'UPDATE app.items SET name=COALESCE($1,name), completed=COALESCE($2,completed) WHERE id=$3 RETURNING *',
    [name ?? null, completed ?? null, req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

app.delete('/items/:id', async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM app.items WHERE id=$1', [req.params.id]);
  if (!rowCount) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
});

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await waitForPostgres();
    await ensure();
    app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
  } catch (e) {
    console.error('fatal:', e);
    process.exit(1);
  }
})();
