import { sql } from '@vercel/postgres';
import type { Prediction, Evidence, Summary, ScanRun } from '@/types';

// ─── Predictions ─────────────────────────────────────────────────────────────

export async function getPredictions(): Promise<Prediction[]> {
  const { rows } = await sql<Prediction>`
    SELECT * FROM predictions ORDER BY id ASC
  `;
  return rows;
}

export async function getPredictionById(id: number): Promise<Prediction | null> {
  const { rows } = await sql<Prediction>`
    SELECT * FROM predictions WHERE id = ${id}
  `;
  return rows[0] ?? null;
}

export async function createPrediction(data: {
  title: string;
  description: string;
  category?: string;
  source_url?: string;
}): Promise<Prediction> {
  const { rows } = await sql<Prediction>`
    INSERT INTO predictions (title, description, category, source_url)
    VALUES (${data.title}, ${data.description}, ${data.category ?? 'technology'}, ${data.source_url ?? null})
    RETURNING *
  `;
  return rows[0];
}

export async function updatePrediction(
  id: number,
  data: Partial<Pick<Prediction, 'status' | 'progress_score' | 'title' | 'description' | 'category'>>
): Promise<Prediction | null> {
  const { rows } = await sql<Prediction>`
    UPDATE predictions
    SET
      status = COALESCE(${data.status ?? null}, status),
      progress_score = COALESCE(${data.progress_score ?? null}, progress_score),
      title = COALESCE(${data.title ?? null}, title),
      description = COALESCE(${data.description ?? null}, description),
      category = COALESCE(${data.category ?? null}, category),
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] ?? null;
}

export async function deletePrediction(id: number): Promise<void> {
  await sql`DELETE FROM predictions WHERE id = ${id}`;
}

// ─── Evidence ────────────────────────────────────────────────────────────────

export async function getEvidenceForPrediction(predictionId: number): Promise<Evidence[]> {
  const { rows } = await sql<Evidence>`
    SELECT * FROM evidence
    WHERE prediction_id = ${predictionId}
    ORDER BY scan_date DESC
  `;
  return rows;
}

export async function createEvidence(data: {
  prediction_id: number;
  title: string;
  url: string;
  excerpt: string;
  sentiment: string;
  relevance_score: number;
}): Promise<Evidence> {
  const { rows } = await sql<Evidence>`
    INSERT INTO evidence (prediction_id, title, url, excerpt, sentiment, relevance_score)
    VALUES (${data.prediction_id}, ${data.title}, ${data.url}, ${data.excerpt}, ${data.sentiment}, ${data.relevance_score})
    RETURNING *
  `;
  return rows[0];
}

export async function getRecentEvidence(days = 7): Promise<Evidence[]> {
  const { rows } = await sql<Evidence>`
    SELECT e.*, p.title as prediction_title
    FROM evidence e
    JOIN predictions p ON e.prediction_id = p.id
    WHERE e.scan_date >= NOW() - INTERVAL '${days} days'
    ORDER BY e.scan_date DESC
    LIMIT 50
  `;
  return rows;
}

// ─── Summaries ───────────────────────────────────────────────────────────────

export async function getSummaries(type?: string): Promise<Summary[]> {
  if (type) {
    const { rows } = await sql<Summary>`
      SELECT * FROM summaries WHERE type = ${type} ORDER BY created_at DESC
    `;
    return rows.map(row => ({
      ...row,
      highlights: typeof row.highlights === 'string' ? JSON.parse(row.highlights) : row.highlights,
    }));
  }
  const { rows } = await sql<Summary>`
    SELECT * FROM summaries ORDER BY created_at DESC
  `;
  return rows.map(row => ({
    ...row,
    highlights: typeof row.highlights === 'string' ? JSON.parse(row.highlights) : row.highlights,
  }));
}

export async function createSummary(data: {
  type: string;
  period_label: string;
  period_start?: string;
  period_end?: string;
  content: string;
  highlights: object[];
}): Promise<Summary> {
  const { rows } = await sql<Summary>`
    INSERT INTO summaries (type, period_label, period_start, period_end, content, highlights)
    VALUES (
      ${data.type},
      ${data.period_label},
      ${data.period_start ?? null},
      ${data.period_end ?? null},
      ${data.content},
      ${JSON.stringify(data.highlights)}
    )
    RETURNING *
  `;
  const row = rows[0];
  return {
    ...row,
    highlights: typeof row.highlights === 'string' ? JSON.parse(row.highlights) : row.highlights,
  };
}

export async function getLatestSummary(type: string): Promise<Summary | null> {
  const { rows } = await sql<Summary>`
    SELECT * FROM summaries WHERE type = ${type} ORDER BY created_at DESC LIMIT 1
  `;
  if (!rows[0]) return null;
  const row = rows[0];
  return {
    ...row,
    highlights: typeof row.highlights === 'string' ? JSON.parse(row.highlights) : row.highlights,
  };
}

// ─── Scan Runs ───────────────────────────────────────────────────────────────

export async function createScanRun(): Promise<ScanRun> {
  const { rows } = await sql<ScanRun>`
    INSERT INTO scan_runs DEFAULT VALUES RETURNING *
  `;
  return rows[0];
}

export async function updateScanRun(
  id: number,
  data: Partial<Pick<ScanRun, 'status' | 'predictions_scanned' | 'evidence_found' | 'error_message'>>
): Promise<void> {
  await sql`
    UPDATE scan_runs
    SET
      completed_at = CASE WHEN ${data.status ?? null} IN ('completed', 'failed') THEN NOW() ELSE completed_at END,
      status = COALESCE(${data.status ?? null}, status),
      predictions_scanned = COALESCE(${data.predictions_scanned ?? null}, predictions_scanned),
      evidence_found = COALESCE(${data.evidence_found ?? null}, evidence_found),
      error_message = COALESCE(${data.error_message ?? null}, error_message)
    WHERE id = ${id}
  `;
}

export async function getLatestScanRun(): Promise<ScanRun | null> {
  const { rows } = await sql<ScanRun>`
    SELECT * FROM scan_runs ORDER BY started_at DESC LIMIT 1
  `;
  return rows[0] ?? null;
}

// ─── Schema Init ─────────────────────────────────────────────────────────────

export async function initSchema(): Promise<void> {
  await sql`
    CREATE TABLE IF NOT EXISTS predictions (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT DEFAULT 'technology',
      source_url TEXT,
      year INTEGER DEFAULT 2026,
      status TEXT DEFAULT 'pending',
      progress_score INTEGER DEFAULT 0,
      author_name TEXT DEFAULT 'Marco Sanvido',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS evidence (
      id SERIAL PRIMARY KEY,
      prediction_id INTEGER REFERENCES predictions(id) ON DELETE CASCADE,
      title TEXT,
      url TEXT,
      excerpt TEXT,
      sentiment TEXT DEFAULT 'neutral',
      relevance_score FLOAT DEFAULT 0.5,
      scan_date TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS summaries (
      id SERIAL PRIMARY KEY,
      type TEXT NOT NULL,
      period_label TEXT NOT NULL,
      period_start TIMESTAMPTZ,
      period_end TIMESTAMPTZ,
      content TEXT NOT NULL,
      highlights JSONB DEFAULT '[]',
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS scan_runs (
      id SERIAL PRIMARY KEY,
      started_at TIMESTAMPTZ DEFAULT NOW(),
      completed_at TIMESTAMPTZ,
      status TEXT DEFAULT 'running',
      predictions_scanned INTEGER DEFAULT 0,
      evidence_found INTEGER DEFAULT 0,
      error_message TEXT
    )
  `;
}

export async function seedPredictions(): Promise<void> {
  const predictions = [
    {
      title: 'World Models Breakthrough',
      description: 'AI systems will develop robust world models in 2026, enabling them to simulate and reason about physical and social environments with unprecedented accuracy. This will lead to AI that can predict consequences of actions and plan more effectively.',
      category: 'AI Research',
    },
    {
      title: 'Non-Language Model Growth',
      description: 'Beyond LLMs, 2026 will see significant growth in non-language AI models: vision models, audio models, robotic control models, and multimodal systems that process diverse data types without forcing everything through text.',
      category: 'AI Research',
    },
    {
      title: 'Distributed Learning & Agent Flywheel',
      description: 'AI agents will create a self-reinforcing flywheel: agents gather data, improve models, deploy better agents that gather more data. Distributed learning across devices and organizations will accelerate this cycle dramatically.',
      category: 'AI Systems',
    },
    {
      title: 'Convergence: AI + Control Theory + Formal Methods',
      description: 'A major convergence will occur between AI, classical control theory, and formal verification methods. This will produce AI systems that are provably safe and reliable, especially for robotics and autonomous systems.',
      category: 'AI Research',
    },
    {
      title: 'Abstraction of Prompt Engineering',
      description: 'Prompt engineering as a manual skill will be abstracted away. New tools and frameworks will automatically optimize prompts, making AI accessible to non-experts and shifting focus from "how to ask" to "what to accomplish".',
      category: 'AI Tools',
    },
    {
      title: 'New App Distribution via Vibe-Coding',
      description: 'AI-assisted "vibe-coding" will create new distribution mechanisms for applications. Apps will be generated on-the-fly, personalized to users, and distributed through AI agents rather than traditional app stores.',
      category: 'Software Development',
    },
    {
      title: 'Beyond Source-Code Versioning',
      description: 'Traditional git-style version control will be augmented or replaced by new systems designed for AI agents and model weights. Version control will track intentions, behaviors, and outcomes — not just source code diffs.',
      category: 'Developer Tools',
    },
    {
      title: 'AI-Generated Content Raises Quality Bar',
      description: 'The flood of AI-generated content will paradoxically raise quality standards. Audiences and algorithms will become sophisticated enough to distinguish high-quality from generic AI content, rewarding originality and human insight.',
      category: 'Content & Media',
    },
    {
      title: 'Intelligence Moves to Physical World',
      description: 'AI will rapidly move from digital-only to physical environments. Robotics, smart manufacturing, autonomous vehicles, and intelligent infrastructure will see major breakthroughs as AI learns to navigate physical constraints.',
      category: 'Robotics & Physical AI',
    },
    {
      title: 'Agent Certifications Emerge',
      description: 'Formal certification frameworks for AI agents will emerge in 2026. Similar to software safety standards (ISO 26262, DO-178C), agent certifications will validate reliability, safety, and ethical behavior for high-stakes deployments.',
      category: 'AI Governance',
    },
    {
      title: 'Market Correction for AI Hype',
      description: '(Hope) A healthy market correction will separate genuine AI value from hype. Inflated valuations will deflate, forcing companies to demonstrate real revenue and utility, leading to a more sustainable and innovative ecosystem.',
      category: 'Business & Markets',
    },
    {
      title: 'Regulate M&A Structures in AI',
      description: '(Hope) Regulators will develop new frameworks specifically for AI company mergers and acquisitions, preventing monopolistic consolidation while allowing beneficial partnerships and ensuring competitive, open AI development.',
      category: 'Policy & Regulation',
    },
    {
      title: 'Apple + OpenAI Strategic Merger',
      description: '(Bonus) Apple and OpenAI will announce a deep strategic partnership or merger in 2026, combining Apple\'s hardware ecosystem and privacy-focused approach with OpenAI\'s frontier AI capabilities.',
      category: 'Business & Markets',
    },
  ];

  for (const p of predictions) {
    await sql`
      INSERT INTO predictions (title, description, category, source_url)
      VALUES (
        ${p.title},
        ${p.description},
        ${p.category},
        ${'https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido'}
      )
      ON CONFLICT DO NOTHING
    `;
  }
}
