import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Calendar } from 'lucide-react';
import { getPredictionById, getEvidenceForPrediction } from '@/lib/db';
import { StatusBadge } from '@/components/StatusBadge';
import { ProgressRing } from '@/components/ProgressRing';
import { EvidenceItem } from '@/components/EvidenceItem';
import { ScanButton } from '@/components/ScanButton';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ id: string }> };

export default async function PredictionDetailPage({ params }: Params) {
  const { id } = await params;
  const [prediction, evidence] = await Promise.all([
    getPredictionById(Number(id)).catch(() => null),
    getEvidenceForPrediction(Number(id)).catch(() => []),
  ]);

  if (!prediction) notFound();

  const posCount = evidence.filter(e => e.sentiment === 'positive').length;
  const negCount = evidence.filter(e => e.sentiment === 'negative').length;
  const neuCount = evidence.filter(e => e.sentiment === 'neutral').length;

  return (
    <div className="max-w-4xl space-y-6">
      <Link href="/predictions" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to predictions
      </Link>

      {/* Header */}
      <div className="bg-[#111827] border border-[#1f2937] rounded-xl p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs text-purple-400 font-medium uppercase tracking-wide">
                {prediction.category}
              </span>
              <span className="text-gray-700">·</span>
              <StatusBadge status={prediction.status} />
            </div>
            <h1 className="text-2xl font-bold text-white leading-tight">{prediction.title}</h1>
            <p className="mt-3 text-gray-400 leading-relaxed">{prediction.description}</p>

            {prediction.source_url && (
              <a
                href={prediction.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-sm text-purple-400 hover:text-purple-300 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Source article
              </a>
            )}

            <div className="mt-3 flex items-center gap-1 text-xs text-gray-600">
              <Calendar className="w-3.5 h-3.5" />
              Updated {new Date(prediction.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
          </div>

          <div className="flex flex-col items-center gap-3">
            <ProgressRing progress={prediction.progress_score} size={80} strokeWidth={6} />
            <ScanButton predictionId={prediction.id} size="sm" />
          </div>
        </div>
      </div>

      {/* Evidence Stats */}
      {evidence.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <StatBadge label="Positive" count={posCount} color="text-green-400 bg-green-500/10 border-green-500/20" />
          <StatBadge label="Neutral" count={neuCount} color="text-gray-400 bg-gray-500/10 border-gray-500/20" />
          <StatBadge label="Negative" count={negCount} color="text-red-400 bg-red-500/10 border-red-500/20" />
        </div>
      )}

      {/* Evidence Timeline */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Evidence ({evidence.length})</h2>
        </div>
        {evidence.length === 0 ? (
          <div className="text-center py-12 bg-[#111827] border border-[#1f2937] rounded-xl">
            <p className="text-gray-500 text-sm">No evidence yet. Click "Scan This" to gather evidence.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {evidence.map(e => (
              <EvidenceItem key={e.id} evidence={e} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatBadge({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div className={`border rounded-lg p-3 text-center ${color}`}>
      <p className="text-2xl font-bold">{count}</p>
      <p className="text-xs mt-0.5">{label}</p>
    </div>
  );
}
