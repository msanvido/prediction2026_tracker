import { Calendar, TrendingUp } from 'lucide-react';
import type { Summary } from '@/types';

const typeColors = {
  weekly:    'text-blue-400 bg-blue-500/10 border-blue-500/20',
  quarterly: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
  annual:    'text-green-400 bg-green-500/10 border-green-500/20',
};

export function SummaryCard({ summary, compact = false }: { summary: Summary; compact?: boolean }) {
  const date = new Date(summary.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const colorClass = typeColors[summary.type] ?? typeColors.weekly;

  // Extract the first non-heading paragraph for compact view
  const preview = summary.content
    .split('\n')
    .filter(l => l.trim() && !l.startsWith('#'))
    .slice(0, 2)
    .join(' ')
    .slice(0, 300);

  return (
    <div className="bg-[#111827] border border-[#1f2937] rounded-xl p-5">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${colorClass}`}>
            {summary.type}
          </span>
          <h3 className="mt-2 font-semibold text-white">{summary.period_label}</h3>
          <div className="flex items-center gap-1 mt-1">
            <Calendar className="w-3 h-3 text-gray-600" />
            <span className="text-xs text-gray-500">{date}</span>
          </div>
        </div>

        {summary.highlights.length > 0 && (
          <div className="text-right">
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <TrendingUp className="w-3 h-3" />
              {summary.highlights.length} highlights
            </div>
          </div>
        )}
      </div>

      {compact ? (
        <p className="text-sm text-gray-400 leading-relaxed">{preview}</p>
      ) : (
        <div className="prose prose-invert prose-sm max-w-none text-gray-300">
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-gray-300 bg-transparent p-0 border-0">
            {summary.content}
          </pre>
        </div>
      )}

      {summary.highlights.length > 0 && (
        <div className="mt-4 pt-4 border-t border-[#1f2937]">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Highlights</h4>
          <div className="space-y-2">
            {summary.highlights.slice(0, compact ? 2 : undefined).map((h, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-purple-600/20 flex items-center justify-center mt-0.5">
                  <span className="text-xs font-bold text-purple-300">{h.progress}%</span>
                </div>
                <div>
                  <p className="text-xs font-medium text-white">{h.title}</p>
                  <p className="text-xs text-gray-400">{h.headline}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
