import { cn } from '@/lib/utils';

type Status = 'pending' | 'progressing' | 'fulfilled' | 'missed' | 'mixed';

const config: Record<Status, { label: string; className: string }> = {
  pending:     { label: 'Pending',     className: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  progressing: { label: 'Progressing', className: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' },
  fulfilled:   { label: 'Fulfilled',   className: 'bg-green-500/20 text-green-300 border-green-500/30' },
  missed:      { label: 'Missed',      className: 'bg-red-500/20 text-red-300 border-red-500/30' },
  mixed:       { label: 'Mixed',       className: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
};

export function StatusBadge({ status }: { status: Status }) {
  const { label, className } = config[status] ?? config.pending;
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border', className)}>
      {label}
    </span>
  );
}
