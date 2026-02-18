import Link from 'next/link';
import { Plus } from 'lucide-react';
import { getPredictions } from '@/lib/db';
import { PredictionCard } from '@/components/PredictionCard';
import { ScanButton } from '@/components/ScanButton';

export const dynamic = 'force-dynamic';

const CATEGORIES = ['All', 'AI Research', 'AI Systems', 'AI Tools', 'Software Development',
  'Developer Tools', 'Content & Media', 'Robotics & Physical AI', 'AI Governance',
  'Business & Markets', 'Policy & Regulation'];

export default async function PredictionsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sort?: string }>;
}) {
  const { category, sort } = await searchParams;
  const allPredictions = await getPredictions().catch(() => []);

  const filtered = category && category !== 'All'
    ? allPredictions.filter(p => p.category === category)
    : allPredictions;

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'progress') return b.progress_score - a.progress_score;
    if (sort === 'status') return a.status.localeCompare(b.status);
    return a.id - b.id;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Predictions</h1>
          <p className="text-gray-400 text-sm mt-1">{allPredictions.length} predictions tracked for 2026</p>
        </div>
        <div className="flex items-center gap-3">
          <ScanButton size="sm" />
          <Link
            href="/predictions/new"
            className="flex items-center gap-2 px-3 py-2 bg-[#111827] border border-[#1f2937] hover:border-purple-500/40 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map(cat => (
          <Link
            key={cat}
            href={cat === 'All' ? '/predictions' : `/predictions?category=${encodeURIComponent(cat)}`}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              (cat === 'All' && !category) || cat === category
                ? 'bg-purple-600 text-white'
                : 'bg-[#111827] border border-[#1f2937] text-gray-400 hover:text-white hover:border-purple-500/40'
            }`}
          >
            {cat}
          </Link>
        ))}
      </div>

      {/* Sort */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-600">Sort:</span>
        {[
          { value: '', label: 'Default' },
          { value: 'progress', label: 'Progress ↓' },
          { value: 'status', label: 'Status' },
        ].map(s => (
          <Link
            key={s.value}
            href={`/predictions?${category ? `category=${encodeURIComponent(category)}&` : ''}sort=${s.value}`}
            className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
              (sort ?? '') === s.value
                ? 'bg-purple-600/20 text-purple-300'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            {s.label}
          </Link>
        ))}
      </div>

      {sorted.length === 0 ? (
        <div className="text-center py-16 text-gray-500">No predictions found</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sorted.map(p => (
            <PredictionCard key={p.id} prediction={p} />
          ))}
        </div>
      )}
    </div>
  );
}
