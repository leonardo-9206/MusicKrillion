import type {
  ArtistPool,
  CatalogStatsResponse,
  DecadeFilter,
  GenreId,
  StartGameRequest,
  StartGameResponse,
  SubmitKrillionAnswerRequest,
  SubmitKrillionAnswerResponse,
  SubmitTriviaAnswerRequest,
  SubmitTriviaAnswerResponse,
} from '@musickrillion/shared';

const API_BASE = '/api/v1';

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Error de red (${res.status})`);
  }
  return data as T;
}

export function fetchCatalogStats(): Promise<CatalogStatsResponse> {
  return requestJson<CatalogStatsResponse>('/catalog/stats');
}

export function fetchFilterCount(params: {
  pool: ArtistPool;
  decade: DecadeFilter;
  genre: GenreId;
}): Promise<{ matchedArtistsCount: number; audioReadyTracksCount: number; playable: boolean }> {
  const qs = new URLSearchParams(params).toString();
  return requestJson(`/catalog/count?${qs}`);
}

export function apiStartGame(payload: StartGameRequest): Promise<StartGameResponse> {
  return requestJson<StartGameResponse>('/game/start', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function apiSubmitKrillionAnswer(
  payload: SubmitKrillionAnswerRequest
): Promise<SubmitKrillionAnswerResponse> {
  return requestJson<SubmitKrillionAnswerResponse>('/game/krillion/answer', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function apiSubmitTriviaAnswer(
  payload: SubmitTriviaAnswerRequest
): Promise<SubmitTriviaAnswerResponse> {
  return requestJson<SubmitTriviaAnswerResponse>('/game/trivia/answer', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getAudioStreamUrl(clipToken: string): string {
  return `${API_BASE}/audio/stream/${encodeURIComponent(clipToken)}`;
}
