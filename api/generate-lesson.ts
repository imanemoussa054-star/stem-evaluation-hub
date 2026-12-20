import { generateLessonPlan } from '../lib/lessonGenerator.ts';

interface ServerlessRequest {
  method?: string;
  body?: unknown;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
): Promise<void> {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({
      error: 'Méthode HTTP non autorisée pour cette route. Utilisez POST.',
    });
    return;
  }

  let parsedBody: unknown = req.body;
  if (typeof parsedBody === 'string') {
    try {
      parsedBody = JSON.parse(parsedBody);
    } catch {
      res.status(400).json({ error: 'Corps de requête JSON invalide.' });
      return;
    }
  }

  const result = await generateLessonPlan(parsedBody);
  if (result.status === 200 && result.plan) {
    res.status(200).json({ plan: result.plan });
    return;
  }

  res.status(result.status).json({
    error: result.error,
    ...(result.diagnostic ? { diagnostic: result.diagnostic } : {}),
  });
}
