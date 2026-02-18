import { NextResponse } from 'next/server';
import { getPredictionById, updatePrediction, deletePrediction, getEvidenceForPrediction } from '@/lib/db';

type Params = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: Params) {
  const { id } = await params;
  try {
    const prediction = await getPredictionById(Number(id));
    if (!prediction) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const evidence = await getEvidenceForPrediction(Number(id));
    return NextResponse.json({ ...prediction, evidence });
  } catch (err) {
    console.error(`GET /api/predictions/${id} error:`, err);
    return NextResponse.json({ error: 'Failed to fetch prediction' }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: Params) {
  const { id } = await params;
  try {
    const body = await req.json();
    const updated = await updatePrediction(Number(id), body);
    if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(updated);
  } catch (err) {
    console.error(`PUT /api/predictions/${id} error:`, err);
    return NextResponse.json({ error: 'Failed to update prediction' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: Params) {
  const { id } = await params;
  try {
    await deletePrediction(Number(id));
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(`DELETE /api/predictions/${id} error:`, err);
    return NextResponse.json({ error: 'Failed to delete prediction' }, { status: 500 });
  }
}
