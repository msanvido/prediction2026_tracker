import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { ProgressRing } from './ProgressRing';
import { StatusBadge } from './StatusBadge';
import type { Prediction } from '@/types';

export function PredictionCard({ prediction }: { prediction: Prediction }) {
  return (
    <Link href={`/predictions/${prediction.id}`}>
      <div className="group bg-[#111827] border border-[#1f2937] rounded-xl p-5 hover:border-purple-500/40 hover:bg-[#111827]/80 transition-all duration-200 cursor-pointer h-full flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <span className="text-xs text-purple-400 font-medium uppercase tracking-wide">
              {prediction.category}
            </span>
            <h3 className="mt-1 font-semibold text-white text-sm leading-snug group-hover:text-purple-300 transition-colors line-clamp-2">
              {prediction.title}
            </h3>
          </div>
          <ProgressRing progress={prediction.progress_score} size={52} strokeWidth={4} />
        </div>

        <p className="text-gray-400 text-xs leading-relaxed line-clamp-3 flex-1">
          {prediction.description}
        </p>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#1f2937]">
          <StatusBadge status={prediction.status} />
          {prediction.source_url && (
            <ExternalLink className="w-3.5 h-3.5 text-gray-600 group-hover:text-gray-400 transition-colors" />
          )}
        </div>
      </div>
    </Link>
  );
}
