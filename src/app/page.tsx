import Link from 'next/link';
import { Brain, TrendingUp, CheckCircle, Clock, ExternalLink } from 'lucide-react';
import { getPredictions, getLatestSummary, getLatestScanRun } from '@/lib/db';
import type { Prediction, Summary, ScanRun } from '@/types';
import { PredictionCard } from '@/components/PredictionCard';
import { SummaryCard } from '@/components/SummaryCard';
import { ScanButton } from '@/components/ScanButton';
import { ProgressChart } from '@/components/ProgressChart';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  let predictions: Prediction[] = [];
  let latestSummary: Summary | null = null;
  let lastScan: ScanRun | null = null;
  let dbError = false;

  try {
    [predictions, latestSummary, lastScan] = await Promise.all([
      getPredictions(),
      getLatestSummary('weekly'),
      getLatestScanRun(),
    ]);
  } catch {
    dbError = true;
  }

  const total = predictions.length;
  const avgProgress = total > 0
    ? Math.round(predictions.reduce((s, p) => s + p.progress_score, 0) / total)
    : 0;
  const fulfilled = predictions.filter(p => p.status === 'fulfilled').length;
  const progressing = predictions.filter(p => p.status === 'progressing').length;

  const lastScanDate = lastScan?.completed_at
    ? new Date(lastScan.completed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : null;

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1a0533] via-[#0f1a3a] to-[#0a0f1e] border border-[#1f2937] p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 to-transparent pointer-events-none" />
        <div className="relative">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Brain className="w-5 h-5 text-purple-400" />
                <span className="text-purple-400 text-sm font-medium">AI Prediction Tracker</span>
              </div>
              <h1 className="text-3xl font-bold text-white mb-1">2026 Predictions</h1>
              <p className="text-gray-400 text-sm max-w-lg">
                Tracking {total} AI predictions from{' '}
                <a
                  href="https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-400 hover:text-purple-300 inline-flex items-center gap-1"
                >
                  Marco Sanvido's LinkedIn article
                  <ExternalLink className="w-3 h-3" />
                </a>
                . Scanned weekly with Gemini AI.
              </p>
            </div>
            <ScanButton />
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
            <StatCard label="Predictions" value={total} icon={Brain} color="text-purple-400" />
            <StatCard label="Avg Progress" value={`${avgProgress}%`} icon={TrendingUp} color="text-blue-400" />
            <StatCard label="Fulfilled" value={fulfilled} icon={CheckCircle} color="text-green-400" />
            <StatCard label="Progressing" value={progressing} icon={Clock} color="text-yellow-400" />
          </div>

          {lastScanDate && (
            <p className="mt-4 text-xs text-gray-600">Last scanned: {lastScanDate}</p>
          )}
        </div>
      </div>

      {dbError && (
        <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-4">
          <p className="text-red-400 text-sm font-medium">Database not connected</p>
          <p className="text-red-400/70 text-xs mt-1">
            Set POSTGRES_URL and run <code className="bg-red-900/30 px-1 rounded">POST /api/init</code> to initialize the database.
          </p>
        </div>
      )}

      {/* Progress Chart */}
      {predictions.length > 0 && (
        <div className="bg-[#111827] border border-[#1f2937] rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Progress Overview</h2>
          <ProgressChart predictions={predictions} />
        </div>
      )}

      {/* Predictions Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">All Predictions</h2>
          <Link href="/predictions/new" className="text-sm text-purple-400 hover:text-purple-300 transition-colors">
            + Add prediction
          </Link>
        </div>
        {predictions.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {predictions.map(p => (
              <PredictionCard key={p.id} prediction={p} />
            ))}
          </div>
        )}
      </div>

      {/* Latest Summary */}
      {latestSummary && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Latest Weekly Summary</h2>
            <Link href="/summaries" className="text-sm text-purple-400 hover:text-purple-300 transition-colors">
              View all
            </Link>
          </div>
          <SummaryCard summary={latestSummary} compact />
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="bg-white/5 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-1">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className="text-xs text-gray-500">{label}</span>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-16 bg-[#111827] border border-[#1f2937] rounded-xl">
      <Brain className="w-12 h-12 text-gray-700 mx-auto mb-4" />
      <h3 className="text-gray-400 font-medium mb-2">No predictions yet</h3>
      <p className="text-gray-600 text-sm mb-4">Initialize the database to load the 13 pre-seeded predictions</p>
      <InitButton />
    </div>
  );
}

function InitButton() {
  return (
    <form action={async () => {
      'use server';
      await fetch(`${process.env.NEXT_PUBLIC_URL ?? 'http://localhost:3000'}/api/init`, { method: 'POST' });
    }}>
      <button
        type="submit"
        className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm font-medium transition-colors"
      >
        Initialize Database
      </button>
    </form>
  );
}
