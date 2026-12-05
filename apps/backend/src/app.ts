import cors from 'cors';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { createV1Router } from './routes/v1.js';

export function configureApp(app: Express): Express {
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.use('/api/v1', createV1Router());

  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint no encontrado' });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled API error:', err);
    const message = err instanceof Error ? err.message : 'Error interno del servidor';
    res.status(500).json({ error: message });
  });

  return app;
}

export function createApp(): Express {
  return configureApp(express());
}

export default createApp();
