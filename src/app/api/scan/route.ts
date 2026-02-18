import { NextResponse } from 'next/server';
import { scanAllPredictions, scanSinglePrediction } from '@/lib/scanner';

export const maxDuration = 300; // 5 min timeout for Vercel

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const predictionId = body?.prediction_id;

    if (predictionId) {
      const result = await scanSinglePrediction(Number(predictionId));
      return NextResponse.json({ success: true, ...result });
    }

    const result = await scanAllPredictions();
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    console.error('POST /api/scan error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Scan failed' },
      { status: 500 }
    );
  }
}
