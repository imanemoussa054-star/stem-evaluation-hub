import { generateEvaluation } from '../lib/evaluationGenerator.ts';
interface ServerlessRequest { method?: string; body?: unknown }
interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}
export default async function handler(req: ServerlessRequest, res: ServerlessResponse): Promise<void> {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({error: 'Méthode non autorisée.'}); return;
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { res.status(400).json({error: 'JSON invalide.'}); return; }
  }
  const result = await generateEvaluation(body);
  res.status(result.status).json(result.assessment ? {assessment: result.assessment} : {error: result.error});
}
