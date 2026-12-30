import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { generateEvaluation } from './lib/evaluationGenerator.ts';
import { generateLessonPlan } from './lib/lessonGenerator.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  const apiKey = process.env.GEMINI_API_KEY;
  res.json({
    status: 'ok',
    geminiConfigured: Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY'),
  });
});

app.post('/api/generate-lesson', async (req: Request, res: Response) => {
  const result = await generateLessonPlan(req.body);
  if (result.status === 200 && result.plan) {
    res.status(200).json({ plan: result.plan });
    return;
  }

  res.status(result.status).json({
    error: result.error,
    ...(result.diagnostic ? { diagnostic: result.diagnostic } : {}),
  });
});

app.post('/api/generate-evaluation', async (req: Request, res: Response) => {
  const result = await generateEvaluation(req.body);
  res.setHeader('Cache-Control', 'no-store');
  res.status(result.status).json(result.assessment ? { assessment: result.assessment } : { error: result.error });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`STEM & Évaluation Hub prêt sur http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Échec du démarrage du serveur:', err);
  process.exit(1);
});
