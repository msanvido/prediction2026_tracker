import { ExternalLink, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Evidence } from '@/types';

const sentimentConfig = {
  positive: { icon: TrendingUp, className: 'text-green-400 bg-green-500/10 border-green-500/20', label: 'Positive' },
  negative: { icon: TrendingDown, className: 'text-red-400 bg-red-500/10 border-red-500/20', label: 'Negative' },
  neutral:  { icon: Minus, className: 'text-gray-400 bg-gray-500/10 border-gray-500/20', label: 'Neutral' },
};

export function EvidenceItem({ evidence }: { evidence: Evidence }) {
  const config = sentimentConfig[evidence.sentiment] ?? sentimentConfig.neutral;
  const Icon = config.icon;
  const date = new Date(evidence.scan_date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="bg-[#0d1424] border border-[#1f2937] rounded-lg p-4 hover:border-[#2d3748] transition-colors">
      <div className="flex items-start gap-3">
        <div className={cn('flex-shrink-0 p-1.5 rounded-md border mt-0.5', config.className)}>
          <Icon className="w-3.5 h-3.5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-sm font-medium text-white leading-snug line-clamp-2">
              {evidence.title ?? 'Untitled'}
            </h4>
            <span className={cn('flex-shrink-0 text-xs px-2 py-0.5 rounded-full border font-medium', config.className)}>
              {config.label}
            </span>
          </div>

          {evidence.excerpt && (
            <p className="mt-1.5 text-xs text-gray-400 leading-relaxed line-clamp-3">
              {evidence.excerpt}
            </p>
          )}

          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-xs text-gray-600">{date}</span>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-600">
                Relevance: {Math.round(evidence.relevance_score * 100)}%
              </span>
              {evidence.url && (
                <a
                  href={evidence.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 transition-colors"
                  onClick={e => e.stopPropagation()}
                >
                  <ExternalLink className="w-3 h-3" />
                  Source
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
