/**
 * SQLite database adapter — used when DATABASE_PROVIDER=sqlite.
 * Provides the same async API as db-postgres.ts but backed by a local .db file.
 */
import Database from 'better-sqlite3';
import path from 'path';
import type { Prediction, Evidence, Summary, ScanRun } from '@/types';

let _db: Database.Database | null = null;

function getDb(): Database.Database {
  if (!_db) {
    const dbPath = process.env.SQLITE_PATH ?? path.join(process.cwd(), 'local.db');
    _db = new Database(dbPath);
    _db.pragma('journal_mode = WAL');
    _db.pragma('foreign_keys = ON');
  }
  return _db;
}

/** Execute a query that returns rows (SELECT / RETURNING). */
function query<T>(sql: string, params: unknown[] = []): T[] {
  return getDb().prepare(sql).all(...params) as T[];
}

/** Execute a statement that doesn't return rows (INSERT without RETURNING, UPDATE, DELETE). */
function run(sql: string, params: unknown[] = []): void {
  getDb().prepare(sql).run(...params);
}

// ─── Predictions ─────────────────────────────────────────────────────────────

export async function getPredictions(): Promise<Prediction[]> {
  return query<Prediction>('SELECT * FROM predictions ORDER BY id ASC');
}

export async function getPredictionById(id: number): Promise<Prediction | null> {
  return query<Prediction>('SELECT * FROM predictions WHERE id = ?', [id])[0] ?? null;
}

export async function createPrediction(data: {
  title: string;
  description: string;
  category?: string;
  source_url?: string;
}): Promise<Prediction> {
  return query<Prediction>(
    `INSERT INTO predictions (title, description, category, source_url)
     VALUES (?, ?, ?, ?) RETURNING *`,
    [data.title, data.description, data.category ?? 'technology', data.source_url ?? null]
  )[0];
}

export async function updatePrediction(
  id: number,
  data: Partial<Pick<Prediction, 'status' | 'progress_score' | 'title' | 'description' | 'category'>>
): Promise<Prediction | null> {
  return query<Prediction>(
    `UPDATE predictions SET
       status        = COALESCE(?, status),
       progress_score = COALESCE(?, progress_score),
       title         = COALESCE(?, title),
       description   = COALESCE(?, description),
       category      = COALESCE(?, category),
       updated_at    = datetime('now')
     WHERE id = ?
     RETURNING *`,
    [
      data.status ?? null,
      data.progress_score ?? null,
      data.title ?? null,
      data.description ?? null,
      data.category ?? null,
      id,
    ]
  )[0] ?? null;
}

export async function deletePrediction(id: number): Promise<void> {
  run('DELETE FROM predictions WHERE id = ?', [id]);
}

// ─── Evidence ────────────────────────────────────────────────────────────────

export async function getEvidenceForPrediction(predictionId: number): Promise<Evidence[]> {
  return query<Evidence>(
    'SELECT * FROM evidence WHERE prediction_id = ? ORDER BY scan_date DESC',
    [predictionId]
  );
}

export async function createEvidence(data: {
  prediction_id: number;
  title: string;
  url: string;
  excerpt: string;
  sentiment: string;
  relevance_score: number;
}): Promise<Evidence> {
  return query<Evidence>(
    `INSERT INTO evidence (prediction_id, title, url, excerpt, sentiment, relevance_score)
     VALUES (?, ?, ?, ?, ?, ?) RETURNING *`,
    [data.prediction_id, data.title, data.url, data.excerpt, data.sentiment, data.relevance_score]
  )[0];
}

export async function getRecentEvidence(days = 7): Promise<Evidence[]> {
  return query<Evidence>(
    `SELECT e.*, p.title as prediction_title
     FROM evidence e
     JOIN predictions p ON e.prediction_id = p.id
     WHERE e.scan_date >= datetime('now', ?)
     ORDER BY e.scan_date DESC
     LIMIT 50`,
    [`-${days} days`]
  );
}

// ─── Summaries ───────────────────────────────────────────────────────────────

function parseSummaryHighlights<T extends { highlights: unknown }>(row: T): T {
  return {
    ...row,
    highlights: typeof row.highlights === 'string' ? JSON.parse(row.highlights) : row.highlights,
  };
}

export async function getSummaries(type?: string): Promise<Summary[]> {
  const rows = type
    ? query<Summary>('SELECT * FROM summaries WHERE type = ? ORDER BY created_at DESC', [type])
    : query<Summary>('SELECT * FROM summaries ORDER BY created_at DESC');
  return rows.map(parseSummaryHighlights);
}

export async function createSummary(data: {
  type: string;
  period_label: string;
  period_start?: string;
  period_end?: string;
  content: string;
  highlights: object[];
}): Promise<Summary> {
  const row = query<Summary>(
    `INSERT INTO summaries (type, period_label, period_start, period_end, content, highlights)
     VALUES (?, ?, ?, ?, ?, ?) RETURNING *`,
    [
      data.type,
      data.period_label,
      data.period_start ?? null,
      data.period_end ?? null,
      data.content,
      JSON.stringify(data.highlights),
    ]
  )[0];
  return parseSummaryHighlights(row);
}

export async function getLatestSummary(type: string): Promise<Summary | null> {
  const rows = query<Summary>(
    'SELECT * FROM summaries WHERE type = ? ORDER BY created_at DESC LIMIT 1',
    [type]
  );
  return rows[0] ? parseSummaryHighlights(rows[0]) : null;
}

// ─── Scan Runs ───────────────────────────────────────────────────────────────

export async function createScanRun(): Promise<ScanRun> {
  return query<ScanRun>('INSERT INTO scan_runs DEFAULT VALUES RETURNING *')[0];
}

export async function updateScanRun(
  id: number,
  data: Partial<Pick<ScanRun, 'status' | 'predictions_scanned' | 'evidence_found' | 'error_message'>>
): Promise<void> {
  run(
    `UPDATE scan_runs SET
       completed_at        = CASE WHEN ? IN ('completed', 'failed') THEN datetime('now') ELSE completed_at END,
       status              = COALESCE(?, status),
       predictions_scanned = COALESCE(?, predictions_scanned),
       evidence_found      = COALESCE(?, evidence_found),
       error_message       = COALESCE(?, error_message)
     WHERE id = ?`,
    [
      data.status ?? null,
      data.status ?? null,
      data.predictions_scanned ?? null,
      data.evidence_found ?? null,
      data.error_message ?? null,
      id,
    ]
  );
}

export async function getLatestScanRun(): Promise<ScanRun | null> {
  return query<ScanRun>('SELECT * FROM scan_runs ORDER BY started_at DESC LIMIT 1')[0] ?? null;
}

// ─── Schema Init ─────────────────────────────────────────────────────────────

export async function initSchema(): Promise<void> {
  const db = getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS predictions (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      title          TEXT NOT NULL,
      description    TEXT NOT NULL,
      category       TEXT DEFAULT 'technology',
      source_url     TEXT,
      year           INTEGER DEFAULT 2026,
      status         TEXT DEFAULT 'pending',
      progress_score INTEGER DEFAULT 0,
      author_name    TEXT DEFAULT 'Marco Sanvido',
      created_at     TEXT DEFAULT (datetime('now')),
      updated_at     TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS evidence (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      prediction_id   INTEGER REFERENCES predictions(id) ON DELETE CASCADE,
      title           TEXT,
      url             TEXT,
      excerpt         TEXT,
      sentiment       TEXT DEFAULT 'neutral',
      relevance_score REAL DEFAULT 0.5,
      scan_date       TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS summaries (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      type         TEXT NOT NULL,
      period_label TEXT NOT NULL,
      period_start TEXT,
      period_end   TEXT,
      content      TEXT NOT NULL,
      highlights   TEXT DEFAULT '[]',
      created_at   TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS scan_runs (
      id                   INTEGER PRIMARY KEY AUTOINCREMENT,
      started_at           TEXT DEFAULT (datetime('now')),
      completed_at         TEXT,
      status               TEXT DEFAULT 'running',
      predictions_scanned  INTEGER DEFAULT 0,
      evidence_found       INTEGER DEFAULT 0,
      error_message        TEXT
    );
  `);
}

export async function seedPredictions(): Promise<void> {
  const predictions = [
    { title: 'World Models Breakthrough', description: 'AI systems will develop robust world models in 2026, enabling them to simulate and reason about physical and social environments with unprecedented accuracy. This will lead to AI that can predict consequences of actions and plan more effectively.', category: 'AI Research' },
    { title: 'Non-Language Model Growth', description: 'Beyond LLMs, 2026 will see significant growth in non-language AI models: vision models, audio models, robotic control models, and multimodal systems that process diverse data types without forcing everything through text.', category: 'AI Research' },
    { title: 'Distributed Learning & Agent Flywheel', description: 'AI agents will create a self-reinforcing flywheel: agents gather data, improve models, deploy better agents that gather more data. Distributed learning across devices and organizations will accelerate this cycle dramatically.', category: 'AI Systems' },
    { title: 'Convergence: AI + Control Theory + Formal Methods', description: 'A major convergence will occur between AI, classical control theory, and formal verification methods. This will produce AI systems that are provably safe and reliable, especially for robotics and autonomous systems.', category: 'AI Research' },
    { title: 'Abstraction of Prompt Engineering', description: 'Prompt engineering as a manual skill will be abstracted away. New tools and frameworks will automatically optimize prompts, making AI accessible to non-experts and shifting focus from "how to ask" to "what to accomplish".', category: 'AI Tools' },
    { title: 'New App Distribution via Vibe-Coding', description: 'AI-assisted "vibe-coding" will create new distribution mechanisms for applications. Apps will be generated on-the-fly, personalized to users, and distributed through AI agents rather than traditional app stores.', category: 'Software Development' },
    { title: 'Beyond Source-Code Versioning', description: 'Traditional git-style version control will be augmented or replaced by new systems designed for AI agents and model weights. Version control will track intentions, behaviors, and outcomes — not just source code diffs.', category: 'Developer Tools' },
    { title: 'AI-Generated Content Raises Quality Bar', description: 'The flood of AI-generated content will paradoxically raise quality standards. Audiences and algorithms will become sophisticated enough to distinguish high-quality from generic AI content, rewarding originality and human insight.', category: 'Content & Media' },
    { title: 'Intelligence Moves to Physical World', description: 'AI will rapidly move from digital-only to physical environments. Robotics, smart manufacturing, autonomous vehicles, and intelligent infrastructure will see major breakthroughs as AI learns to navigate physical constraints.', category: 'Robotics & Physical AI' },
    { title: 'Agent Certifications Emerge', description: 'Formal certification frameworks for AI agents will emerge in 2026. Similar to software safety standards (ISO 26262, DO-178C), agent certifications will validate reliability, safety, and ethical behavior for high-stakes deployments.', category: 'AI Governance' },
    { title: 'Market Correction for AI Hype', description: '(Hope) A healthy market correction will separate genuine AI value from hype. Inflated valuations will deflate, forcing companies to demonstrate real revenue and utility, leading to a more sustainable and innovative ecosystem.', category: 'Business & Markets' },
    { title: 'Regulate M&A Structures in AI', description: '(Hope) Regulators will develop new frameworks specifically for AI company mergers and acquisitions, preventing monopolistic consolidation while allowing beneficial partnerships and ensuring competitive, open AI development.', category: 'Policy & Regulation' },
    { title: 'Apple + OpenAI Strategic Merger', description: "(Bonus) Apple and OpenAI will announce a deep strategic partnership or merger in 2026, combining Apple's hardware ecosystem and privacy-focused approach with OpenAI's frontier AI capabilities.", category: 'Business & Markets' },
  ];

  const source = 'https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido';
  const insert = getDb().prepare(
    'INSERT OR IGNORE INTO predictions (title, description, category, source_url) VALUES (?, ?, ?, ?)'
  );
  for (const p of predictions) {
    insert.run(p.title, p.description, p.category, source);
  }
}
