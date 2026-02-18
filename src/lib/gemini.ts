import { GoogleGenAI } from '@google/genai';
import type { Prediction, ScanResult } from '@/types';

function getAI() {
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
}

export async function scanPrediction(prediction: Prediction): Promise<ScanResult> {
  const ai = getAI();
  const prompt = `
Search for recent news (last 7 days) about this 2026 prediction:
"${prediction.title}: ${prediction.description}"

Find 3-5 relevant articles or developments. For each, provide:
- title: article/source title
- url: source URL
- excerpt: 2-3 sentence summary of relevant content
- sentiment: "positive", "negative", or "neutral" toward the prediction coming true
- relevance: 0.0-1.0 score

Also estimate:
- progress_score: 0-100 (how much has this prediction come true so far in 2026)
- summary: 2-3 sentence narrative of current state

Respond ONLY with valid JSON in this exact format:
{
  "evidence": [
    {
      "title": "...",
      "url": "...",
      "excerpt": "...",
      "sentiment": "positive|negative|neutral",
      "relevance": 0.0
    }
  ],
  "progress_score": 0,
  "summary": "..."
}
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.3,
      },
    });

    const text = response.text ?? '';

    // Extract JSON from the response (may have markdown code blocks)
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/) ??
                      text.match(/(\{[\s\S]*\})/);
    const jsonStr = jsonMatch ? jsonMatch[1] : text;

    const result = JSON.parse(jsonStr.trim()) as ScanResult;

    // Validate and clamp values
    result.progress_score = Math.max(0, Math.min(100, result.progress_score ?? 0));
    result.evidence = (result.evidence ?? []).map(e => ({
      ...e,
      sentiment: (['positive', 'negative', 'neutral'].includes(e.sentiment)
        ? e.sentiment
        : 'neutral') as 'positive' | 'negative' | 'neutral',
      relevance: Math.max(0, Math.min(1, e.relevance ?? 0.5)),
    }));

    return result;
  } catch (err) {
    console.error(`Scan failed for prediction ${prediction.id}:`, err);
    return {
      evidence: [],
      progress_score: prediction.progress_score,
      summary: 'Scan failed — unable to retrieve evidence at this time.',
    };
  }
}

export async function generateSummary(params: {
  type: 'weekly' | 'quarterly' | 'annual';
  periodLabel: string;
  predictions: Prediction[];
  recentEvidence: Array<{
    prediction_title?: string;
    title: string | null;
    url: string | null;
    excerpt: string | null;
    sentiment: string;
    scan_date: string;
  }>;
}): Promise<{ content: string; highlights: Array<{ prediction_id: number; title: string; progress: number; headline: string }> }> {
  const ai = getAI();
  const { type, periodLabel, predictions, recentEvidence } = params;

  const predictionsSummary = predictions
    .map(p => `- ${p.title} (${p.progress_score}% progress, status: ${p.status})`)
    .join('\n');

  const evidenceSummary = recentEvidence
    .slice(0, 20)
    .map(e => `[${e.sentiment}] ${e.title ?? 'Untitled'}: ${e.excerpt ?? ''}`)
    .join('\n');

  const typeLabel = type === 'weekly' ? 'Weekly' : type === 'quarterly' ? 'Quarterly' : 'Annual';

  const prompt = `
Generate a ${typeLabel} Summary Report for the period: ${periodLabel}

These are 2026 AI predictions being tracked:
${predictionsSummary}

Recent evidence gathered:
${evidenceSummary || 'No evidence gathered yet.'}

Write a compelling ${typeLabel.toLowerCase()} summary report in Markdown format:
1. Start with a brief executive summary (2-3 sentences)
2. For each prediction with notable activity, write a short paragraph (2-4 sentences) describing progress
3. End with key themes and outlook

Also identify the top 3 most active predictions as highlights.

Respond with JSON:
{
  "content": "# ${typeLabel} Summary: ${periodLabel}\\n\\n...",
  "highlights": [
    {
      "prediction_id": 1,
      "title": "...",
      "progress": 45,
      "headline": "One sentence headline about this prediction's progress"
    }
  ]
}
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: { temperature: 0.7 },
    });

    const text = response.text ?? '';
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/) ??
                      text.match(/(\{[\s\S]*\})/s);
    const jsonStr = jsonMatch ? jsonMatch[1] : text;

    const result = JSON.parse(jsonStr.trim());
    return {
      content: result.content ?? `# ${typeLabel} Summary: ${periodLabel}\n\nNo content generated.`,
      highlights: result.highlights ?? [],
    };
  } catch (err) {
    console.error('Summary generation failed:', err);
    return {
      content: `# ${typeLabel} Summary: ${periodLabel}\n\nSummary generation failed. Please try again.`,
      highlights: [],
    };
  }
}
