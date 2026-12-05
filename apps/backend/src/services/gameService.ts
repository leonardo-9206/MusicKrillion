import crypto from 'node:crypto';
import {
  DEFAULT_ROUNDS,
  TIMER_SECONDS_MAP,
  type GameFilters,
  type GameMode,
  type StartGameRequest,
  type StartGameResponse,
  type SubmitKrillionAnswerRequest,
  type SubmitKrillionAnswerResponse,
  type SubmitTriviaAnswerRequest,
  type SubmitTriviaAnswerResponse,
} from '@musickrillion/shared';
import {
  evaluateKrillionAnswer,
  generateKrillionRoundSet,
  toPublicKrillionQuestion,
} from '../engine/krillionEngine.js';
import { generateRandomSeed, getTodayDateString } from '../engine/rng.js';
import {
  evaluateTriviaAnswer,
  generateTriviaRoundSet,
  toPublicTriviaQuestion,
} from '../engine/triviaEngine.js';
import { filterCatalog, loadCatalog } from './catalogService.js';

interface SessionPayload {
  mode: GameMode;
  seed: string;
  filters: GameFilters;
  roundsCount: number;
  audioOnly: boolean;
  isDaily: boolean;
}

const SESSION_SECRET = process.env.SESSION_TOKEN_SECRET || 'musickrillion-v1-session-hmac-key';

function sign(data: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url').slice(0, 16);
}

export function encodeSessionToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  return `${encoded}.${sign(encoded)}`;
}

export function decodeSessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig || sign(encoded) !== sig) return null;
  try {
    return JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as SessionPayload;
  } catch {
    return null;
  }
}

export class GameError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function startGame(req: StartGameRequest): StartGameResponse {
  const allCatalog = loadCatalog();
  const isDaily = Boolean(req.isDaily);
  const dailyDate = isDaily ? getTodayDateString() : undefined;
  const seed = isDaily ? `daily-${dailyDate}` : generateRandomSeed();

  const filters: GameFilters = isDaily
    ? { pool: req.filters.pool, decade: 'all', genre: 'all' }
    : req.filters;

  const filtered = filterCatalog(filters, allCatalog);
  if (filtered.length < 4) {
    throw new GameError(
      'Esta combinación de filtros tiene muy pocos artistas (mínimo 4). Prueba ampliar la década o el género.',
      422
    );
  }

  const roundsCount = Math.min(Math.max(req.roundsCount ?? DEFAULT_ROUNDS, 3), 12);
  const audioOnly = Boolean(req.audioOnly);
  const timerPreset = req.timerPreset ?? 'normal';
  const timerSeconds = TIMER_SECONDS_MAP[timerPreset];
  const triviaInputStyle = req.triviaInputStyle ?? 'multiple_choice';

  if (req.mode === 'krillion') {
    const questions = generateKrillionRoundSet(filtered, allCatalog, filters, seed, roundsCount);
    if (questions.length === 0) {
      throw new GameError(
        'No se pudieron generar preguntas Krillion con estos filtros. Intenta ampliar el género o la década.',
        422
      );
    }

    const sessionToken = encodeSessionToken({
      mode: 'krillion',
      seed,
      filters,
      roundsCount: questions.length,
      audioOnly: false,
      isDaily,
    });

    return {
      sessionToken,
      mode: 'krillion',
      isDaily,
      dailyDate,
      seed,
      filters,
      timerSeconds,
      triviaInputStyle,
      totalRounds: questions.length,
      maxPoints: questions.length * 100,
      krillionQuestions: questions.map(toPublicKrillionQuestion),
      matchedArtistsCount: filtered.length,
    };
  }

  const questions = generateTriviaRoundSet(filtered, filters, seed, roundsCount, audioOnly);
  if (questions.length === 0) {
    throw new GameError(
      'No se pudieron generar preguntas de Trivia con estos filtros. Intenta con otro filtro.',
      422
    );
  }

  const sessionToken = encodeSessionToken({
    mode: 'trivia',
    seed,
    filters,
    roundsCount: questions.length,
    audioOnly,
    isDaily,
  });

  return {
    sessionToken,
    mode: 'trivia',
    isDaily,
    dailyDate,
    seed,
    filters,
    timerSeconds,
    triviaInputStyle,
    totalRounds: questions.length,
    maxPoints: questions.length * 100,
    triviaQuestions: questions.map(toPublicTriviaQuestion),
    matchedArtistsCount: filtered.length,
  };
}

export function submitKrillionAnswer(
  req: SubmitKrillionAnswerRequest
): SubmitKrillionAnswerResponse {
  const session = decodeSessionToken(req.sessionToken);
  if (!session || session.mode !== 'krillion') {
    throw new GameError('Sesión de Krillion inválida o expirada.', 400);
  }

  const allCatalog = loadCatalog();
  const filtered = filterCatalog(session.filters, allCatalog);
  const questions = generateKrillionRoundSet(
    filtered,
    allCatalog,
    session.filters,
    session.seed,
    session.roundsCount
  );

  const question = questions[req.questionIndex];
  if (!question) {
    throw new GameError('Índice de ronda inválido.', 404);
  }

  return evaluateKrillionAnswer(
    question,
    req.answer ?? '',
    Boolean(req.timedOut),
    Boolean(req.revealOnMiss || req.timedOut)
  );
}

export function submitTriviaAnswer(req: SubmitTriviaAnswerRequest): SubmitTriviaAnswerResponse {
  const session = decodeSessionToken(req.sessionToken);
  if (!session || session.mode !== 'trivia') {
    throw new GameError('Sesión de Trivia inválida o expirada.', 400);
  }

  const allCatalog = loadCatalog();
  const filtered = filterCatalog(session.filters, allCatalog);
  const questions = generateTriviaRoundSet(
    filtered,
    session.filters,
    session.seed,
    session.roundsCount,
    session.audioOnly
  );

  const question = questions[req.questionIndex];
  if (!question) {
    throw new GameError('Índice de ronda inválido.', 404);
  }

  return evaluateTriviaAnswer(
    question,
    req.answer ?? '',
    req.audioSecondsUsed ?? 3,
    Boolean(req.timedOut)
  );
}
