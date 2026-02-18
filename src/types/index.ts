export interface Prediction {
  id: number;
  title: string;
  description: string;
  category: string;
  source_url: string | null;
  year: number;
  status: 'pending' | 'progressing' | 'fulfilled' | 'missed' | 'mixed';
  progress_score: number;
  author_name: string;
  created_at: string;
  updated_at: string;
}

export interface Evidence {
  id: number;
  prediction_id: number;
  title: string | null;
  url: string | null;
  excerpt: string | null;
  sentiment: 'positive' | 'negative' | 'neutral';
  relevance_score: number;
  scan_date: string;
}

export interface Summary {
  id: number;
  type: 'weekly' | 'quarterly' | 'annual';
  period_label: string;
  period_start: string | null;
  period_end: string | null;
  content: string;
  highlights: SummaryHighlight[];
  created_at: string;
}

export interface SummaryHighlight {
  prediction_id: number;
  title: string;
  progress: number;
  headline: string;
}

export interface ScanRun {
  id: number;
  started_at: string;
  completed_at: string | null;
  status: 'running' | 'completed' | 'failed';
  predictions_scanned: number;
  evidence_found: number;
  error_message: string | null;
}

export interface ScanResult {
  evidence: Array<{
    title: string;
    url: string;
    excerpt: string;
    sentiment: 'positive' | 'negative' | 'neutral';
    relevance: number;
  }>;
  progress_score: number;
  summary: string;
}

export interface DashboardStats {
  total: number;
  avgProgress: number;
  fulfilled: number;
  progressing: number;
  lastScanDate: string | null;
}
