CREATE TABLE IF NOT EXISTS predictions (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT DEFAULT 'technology',
  source_url TEXT,
  year INTEGER DEFAULT 2026,
  status TEXT DEFAULT 'pending',   -- pending | progressing | fulfilled | missed | mixed
  progress_score INTEGER DEFAULT 0, -- 0–100
  author_name TEXT DEFAULT 'Marco Sanvido',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS evidence (
  id SERIAL PRIMARY KEY,
  prediction_id INTEGER REFERENCES predictions(id) ON DELETE CASCADE,
  title TEXT,
  url TEXT,
  excerpt TEXT,
  sentiment TEXT DEFAULT 'neutral', -- positive | negative | neutral
  relevance_score FLOAT DEFAULT 0.5,
  scan_date TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS summaries (
  id SERIAL PRIMARY KEY,
  type TEXT NOT NULL,            -- weekly | quarterly | annual
  period_label TEXT NOT NULL,    -- "2026-W07" | "2026-Q1" | "2026"
  period_start TIMESTAMPTZ,
  period_end TIMESTAMPTZ,
  content TEXT NOT NULL,         -- markdown
  highlights JSONB DEFAULT '[]', -- [{prediction_id, title, progress, headline}]
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scan_runs (
  id SERIAL PRIMARY KEY,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  status TEXT DEFAULT 'running',  -- running | completed | failed
  predictions_scanned INTEGER DEFAULT 0,
  evidence_found INTEGER DEFAULT 0,
  error_message TEXT
);

-- Seed predictions
INSERT INTO predictions (title, description, category, source_url) VALUES
(
  'World Models Breakthrough',
  'AI systems will develop robust world models in 2026, enabling them to simulate and reason about physical and social environments with unprecedented accuracy. This will lead to AI that can predict consequences of actions and plan more effectively.',
  'AI Research',
  'https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido'
),
(
  'Non-Language Model Growth',
  'Beyond LLMs, 2026 will see significant growth in non-language AI models: vision models, audio models, robotic control models, and multimodal systems that process diverse data types without forcing everything through text.',
  'AI Research',
  'https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido'
),
(
  'Distributed Learning & Agent Flywheel',
  'AI agents will create a self-reinforcing flywheel: agents gather data, improve models, deploy better agents that gather more data. Distributed learning across devices and organizations will accelerate this cycle dramatically.',
  'AI Systems',
  'https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido'
),
(
  'Convergence: AI + Control Theory + Formal Methods',
  'A major convergence will occur between AI, classical control theory, and formal verification methods. This will produce AI systems that are provably safe and reliable, especially for robotics and autonomous systems.',
  'AI Research',
  'https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido'
),
(
  'Abstraction of Prompt Engineering',
  'Prompt engineering as a manual skill will be abstracted away. New tools and frameworks will automatically optimize prompts, making AI accessible to non-experts and shifting focus from "how to ask" to "what to accomplish".',
  'AI Tools',
  'https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido'
),
(
  'New App Distribution via Vibe-Coding',
  'AI-assisted "vibe-coding" will create new distribution mechanisms for applications. Apps will be generated on-the-fly, personalized to users, and distributed through AI agents rather than traditional app stores.',
  'Software Development',
  'https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido'
),
(
  'Beyond Source-Code Versioning',
  'Traditional git-style version control will be augmented or replaced by new systems designed for AI agents and model weights. Version control will track intentions, behaviors, and outcomes — not just source code diffs.',
  'Developer Tools',
  'https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido'
),
(
  'AI-Generated Content Raises Quality Bar',
  'The flood of AI-generated content will paradoxically raise quality standards. Audiences and algorithms will become sophisticated enough to distinguish high-quality from generic AI content, rewarding originality and human insight.',
  'Content & Media',
  'https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido'
),
(
  'Intelligence Moves to Physical World',
  'AI will rapidly move from digital-only to physical environments. Robotics, smart manufacturing, autonomous vehicles, and intelligent infrastructure will see major breakthroughs as AI learns to navigate physical constraints.',
  'Robotics & Physical AI',
  'https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido'
),
(
  'Agent Certifications Emerge',
  'Formal certification frameworks for AI agents will emerge in 2026. Similar to software safety standards (ISO 26262, DO-178C), agent certifications will validate reliability, safety, and ethical behavior for high-stakes deployments.',
  'AI Governance',
  'https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido'
),
(
  'Market Correction for AI Hype',
  '(Hope) A healthy market correction will separate genuine AI value from hype. Inflated valuations will deflate, forcing companies to demonstrate real revenue and utility, leading to a more sustainable and innovative ecosystem.',
  'Business & Markets',
  'https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido'
),
(
  'Regulate M&A Structures in AI',
  '(Hope) Regulators will develop new frameworks specifically for AI company mergers and acquisitions, preventing monopolistic consolidation while allowing beneficial partnerships and ensuring competitive, open AI development.',
  'Policy & Regulation',
  'https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido'
),
(
  'Apple + OpenAI Strategic Merger',
  '(Bonus Prediction) Apple and OpenAI will announce a deep strategic partnership or merger in 2026, combining Apple''s hardware ecosystem and privacy-focused approach with OpenAI''s frontier AI capabilities.',
  'Business & Markets',
  'https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido'
)
ON CONFLICT DO NOTHING;
