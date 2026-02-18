import { NextResponse } from 'next/server';
import { initSchema, seedPredictions } from '@/lib/db';

export async function POST() {
  try {
    await initSchema();
    await seedPredictions();
    return NextResponse.json({ success: true, message: 'Database initialized and seeded.' });
  } catch (err) {
    console.error('POST /api/init error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Init failed' },
      { status: 500 }
    );
  }
}
