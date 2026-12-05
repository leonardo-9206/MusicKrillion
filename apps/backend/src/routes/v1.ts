import { Router } from 'express';
import { handleStreamAudioClip } from '../controllers/audioController.js';
import {
  handleGetCatalogStats,
  handlePreviewFilterCount,
} from '../controllers/catalogController.js';
import {
  handleStartGame,
  handleSubmitKrillionAnswer,
  handleSubmitTriviaAnswer,
} from '../controllers/gameController.js';

export function createV1Router(): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'musickrillion-api', timestamp: new Date().toISOString() });
  });

  // Catalog endpoints
  router.get('/catalog/stats', handleGetCatalogStats);
  router.get('/catalog/count', handlePreviewFilterCount);

  // Game session endpoints
  router.post('/game/start', handleStartGame);
  router.post('/game/krillion/answer', handleSubmitKrillionAnswer);
  router.post('/game/trivia/answer', handleSubmitTriviaAnswer);

  // Audio preview proxy endpoint
  router.get('/audio/stream/:clipToken', handleStreamAudioClip);

  return router;
}
