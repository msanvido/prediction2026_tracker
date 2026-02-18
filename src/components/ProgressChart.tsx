'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { Prediction } from '@/types';

function getBarColor(score: number): string {
  if (score >= 75) return '#22c55e';
  if (score >= 40) return '#eab308';
  if (score > 0)   return '#a855f7';
  return '#374151';
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; payload: { name: string } }>;
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1f2937] border border-[#374151] rounded-lg px-3 py-2 shadow-xl">
      <p className="text-xs text-gray-400 max-w-[200px] mb-1">{payload[0].payload.name}</p>
      <p className="text-sm font-bold text-white">{payload[0].value}%</p>
    </div>
  );
}

export function ProgressChart({ predictions }: { predictions: Prediction[] }) {
  const data = predictions.map(p => ({
    name: p.title,
    short: p.title.length > 20 ? p.title.slice(0, 20) + '…' : p.title,
    progress: p.progress_score,
  }));

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
          <XAxis
            dataKey="short"
            tick={{ fill: '#6b7280', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            interval={0}
            angle={-35}
            textAnchor="end"
            height={60}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: '#6b7280', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="progress" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={index} fill={getBarColor(entry.progress)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
