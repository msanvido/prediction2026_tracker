import { NextResponse } from 'next/server';
import { getPredictions, getRecentEvidence, createSummary } from '@/lib/db';
import { generateSummary } from '@/lib/gemini';

export const maxDuration = 120;

function getPeriodLabel(type: string): { label: string; start: string; end: string } {
  const now = new Date();
  if (type === 'weekly') {
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const week = Math.ceil(((now.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getDay() + 1) / 7);
    return {
      label: `${now.getFullYear()}-W${String(week).padStart(2, '0')}`,
      start: new Date(now.getTime() - 7 * 86400000).toISOString(),
      end: now.toISOString(),
    };
  }
  if (type === 'quarterly') {
    const quarter = Math.ceil((now.getMonth() + 1) / 3);
    return {
      label: `${now.getFullYear()}-Q${quarter}`,
      start: new Date(now.getFullYear(), (quarter - 1) * 3, 1).toISOString(),
      end: now.toISOString(),
    };
  }
  return {
    label: String(now.getFullYear()),
    start: new Date(now.getFullYear(), 0, 1).toISOString(),
    end: now.toISOString(),
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const type = (body?.type ?? 'weekly') as 'weekly' | 'quarterly' | 'annual';

    const [predictions, evidence] = await Promise.all([
      getPredictions(),
      getRecentEvidence(type === 'weekly' ? 7 : type === 'quarterly' ? 90 : 365),
    ]);

    const period = getPeriodLabel(type);
    const { content, highlights } = await generateSummary({
      type,
      periodLabel: period.label,
      predictions,
      recentEvidence: evidence,
    });

    const summary = await createSummary({
      type,
      period_label: period.label,
      period_start: period.start,
      period_end: period.end,
      content,
      highlights,
    });

    return NextResponse.json(summary, { status: 201 });
  } catch (err) {
    console.error('POST /api/summaries/generate error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Summary generation failed' },
      { status: 500 }
    );
  }
}
