import type { Request, Response } from 'express';
import { z } from 'zod';
import {
  GameError,
  startGame,
  submitKrillionAnswer,
  submitTriviaAnswer,
} from '../services/gameService.js';

const startGameSchema = z.object({
  mode: z.enum(['krillion', 'trivia']),
  filters: z.object({
    pool: z.enum(['papas', 'leo', 'ambos']),
    decade: z.enum(['all', '50s-60s', '70s', '80s', '90s', '2000s', '2010s', '2020s']),
    genre: z.enum([
      'all',
      'regional_mexicano',
      'salsa_tropical',
      'pop_balada_es',
      'rock_es',
      'rock_metal_clasico',
      'pop_disco_clasico',
      'hiphop_rap',
      'reggaeton_urbano',
      'rnb_indie_electronica',
    ]),
  }),
  isDaily: z.boolean().optional(),
  timerPreset: z.enum(['normal', 'relaxed', 'unlimited']).optional(),
  triviaInputStyle: z.enum(['multiple_choice', 'expert']).optional(),
  roundsCount: z.number().int().min(3).max(12).optional(),
  audioOnly: z.boolean().optional(),
});

const krillionAnswerSchema = z.object({
  sessionToken: z.string().min(10),
  questionIndex: z.number().int().min(0).max(20),
  answer: z.string().max(160),
  timedOut: z.boolean().optional(),
  revealOnMiss: z.boolean().optional(),
});

const triviaAnswerSchema = z.object({
  sessionToken: z.string().min(10),
  questionIndex: z.number().int().min(0).max(20),
  answer: z.string().max(200),
  audioSecondsUsed: z.union([z.literal(3), z.literal(5), z.literal(10)]).optional(),
  timedOut: z.boolean().optional(),
});

export function handleStartGame(req: Request, res: Response): void {
  const parsed = startGameSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Parámetros de partida inválidos', details: parsed.error.flatten() });
    return;
  }

  try {
    const result = startGame(parsed.data);
    res.json(result);
  } catch (err) {
    if (err instanceof GameError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    console.error('handleStartGame error:', err);
    res.status(500).json({ error: 'Error interno al iniciar la partida.' });
  }
}

export function handleSubmitKrillionAnswer(req: Request, res: Response): void {
  const parsed = krillionAnswerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Respuesta inválida', details: parsed.error.flatten() });
    return;
  }

  try {
    const result = submitKrillionAnswer(parsed.data);
    res.json(result);
  } catch (err) {
    if (err instanceof GameError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    console.error('handleSubmitKrillionAnswer error:', err);
    res.status(500).json({ error: 'Error interno al validar la respuesta.' });
  }
}

export function handleSubmitTriviaAnswer(req: Request, res: Response): void {
  const parsed = triviaAnswerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Respuesta inválida', details: parsed.error.flatten() });
    return;
  }

  try {
    const result = submitTriviaAnswer(parsed.data);
    res.json(result);
  } catch (err) {
    if (err instanceof GameError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    console.error('handleSubmitTriviaAnswer error:', err);
    res.status(500).json({ error: 'Error interno al validar la respuesta.' });
  }
}
