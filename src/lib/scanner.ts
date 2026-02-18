import { getPredictions, createEvidence, updatePrediction, createScanRun, updateScanRun, getPredictionById } from './db';
import { scanPrediction } from './gemini';
import type { Prediction } from '@/types';

function deriveStatus(score: number): Prediction['status'] {
  if (score >= 90) return 'fulfilled';
  if (score >= 50) return 'progressing';
  if (score >= 10) return 'progressing';
  return 'pending';
}

export async function scanAllPredictions(): Promise<{
  scanRunId: number;
  predictionsScanned: number;
  evidenceFound: number;
}> {
  const scanRun = await createScanRun();
  let evidenceCount = 0;

  try {
    const predictions = await getPredictions();

    for (const prediction of predictions) {
      const result = await scanPrediction(prediction);

      // Save evidence
      for (const e of result.evidence) {
        await createEvidence({
          prediction_id: prediction.id,
          title: e.title,
          url: e.url,
          excerpt: e.excerpt,
          sentiment: e.sentiment,
          relevance_score: e.relevance,
        });
        evidenceCount++;
      }

      // Update prediction progress
      await updatePrediction(prediction.id, {
        progress_score: result.progress_score,
        status: deriveStatus(result.progress_score),
      });

      // Small delay to avoid rate limiting
      await new Promise(r => setTimeout(r, 1000));
    }

    await updateScanRun(scanRun.id, {
      status: 'completed',
      predictions_scanned: predictions.length,
      evidence_found: evidenceCount,
    });

    return {
      scanRunId: scanRun.id,
      predictionsScanned: predictions.length,
      evidenceFound: evidenceCount,
    };
  } catch (err) {
    await updateScanRun(scanRun.id, {
      status: 'failed',
      error_message: err instanceof Error ? err.message : String(err),
    });
    throw err;
  }
}

export async function scanSinglePrediction(predictionId: number): Promise<{
  evidenceFound: number;
  progressScore: number;
}> {
  const prediction = await getPredictionById(predictionId);
  if (!prediction) throw new Error(`Prediction ${predictionId} not found`);

  const result = await scanPrediction(prediction);

  for (const e of result.evidence) {
    await createEvidence({
      prediction_id: prediction.id,
      title: e.title,
      url: e.url,
      excerpt: e.excerpt,
      sentiment: e.sentiment,
      relevance_score: e.relevance,
    });
  }

  await updatePrediction(prediction.id, {
    progress_score: result.progress_score,
    status: deriveStatus(result.progress_score),
  });

  return {
    evidenceFound: result.evidence.length,
    progressScore: result.progress_score,
  };
}
