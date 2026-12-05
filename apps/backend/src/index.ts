import express from 'express';
import { configureApp } from './app.js';

const app = configureApp(express());
const PORT = Number(process.env.PORT || 3001);

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`MusicKrillion API escuchando en http://localhost:${PORT}/api/v1`);
  });
}

export default app;
