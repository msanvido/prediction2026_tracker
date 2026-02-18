import { NextResponse } from 'next/server';
import { getSummaries } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') ?? undefined;
    const summaries = await getSummaries(type);
    return NextResponse.json(summaries);
  } catch (err) {
    console.error('GET /api/summaries error:', err);
    return NextResponse.json({ error: 'Failed to fetch summaries' }, { status: 500 });
  }
}
