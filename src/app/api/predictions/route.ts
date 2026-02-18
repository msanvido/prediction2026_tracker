import { NextResponse } from 'next/server';
import { getPredictions, createPrediction } from '@/lib/db';

export async function GET() {
  try {
    const predictions = await getPredictions();
    return NextResponse.json(predictions);
  } catch (err) {
    console.error('GET /api/predictions error:', err);
    return NextResponse.json({ error: 'Failed to fetch predictions' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, description, category, source_url } = body;
    if (!title || !description) {
      return NextResponse.json({ error: 'title and description are required' }, { status: 400 });
    }
    const prediction = await createPrediction({ title, description, category, source_url });
    return NextResponse.json(prediction, { status: 201 });
  } catch (err) {
    console.error('POST /api/predictions error:', err);
    return NextResponse.json({ error: 'Failed to create prediction' }, { status: 500 });
  }
}
