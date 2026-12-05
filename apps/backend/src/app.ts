import cors from 'cors';
import express, { type Express } from 'express';
import { createV1Router } from './routes/v1.js';

export function configureApp(app: Express): Express {
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.use('/api/v1', createV1Router());

  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint no encontrado' });
  });

  return app;
}

export function createApp(): Express {
  return configureApp(express());
}
