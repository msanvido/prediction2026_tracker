import { NextResponse } from 'next/server';
import { scanAllPredictions } from '@/lib/scanner';
import { getPredictions, getRecentEvidence, createSummary } from '@/lib/db';
import { generateSummary } from '@/lib/gemini';

export const maxDuration = 300;

function getWeekLabel(): { label: string; start: string; end: string } {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const week = Math.ceil(((now.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getDay() + 1) / 7);
  return {
    label: `${now.getFullYear()}-W${String(week).padStart(2, '0')}`,
    start: new Date(now.getTime() - 7 * 86400000).toISOString(),
    end: now.toISOString(),
  };
}

export async function GET(req: Request) {
  // Verify cron secret
  const authHeader = req.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // 1. Scan all predictions
    const scanResult = await scanAllPredictions();

    // 2. Generate weekly summary
    const [predictions, evidence] = await Promise.all([
      getPredictions(),
      getRecentEvidence(7),
    ]);

    const period = getWeekLabel();
    const { content, highlights } = await generateSummary({
      type: 'weekly',
      periodLabel: period.label,
      predictions,
      recentEvidence: evidence,
    });

    await createSummary({
      type: 'weekly',
      period_label: period.label,
      period_start: period.start,
      period_end: period.end,
      content,
      highlights,
    });

    return NextResponse.json({
      success: true,
      scanResult,
      weekLabel: period.label,
    });
  } catch (err) {
    console.error('Cron weekly error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Cron job failed' },
      { status: 500 }
    );
  }
}
