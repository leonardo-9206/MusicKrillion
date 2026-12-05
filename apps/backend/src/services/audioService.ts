import crypto from 'node:crypto';

export interface ClipTokenPayload {
  deezerId: number;
  artistName: string;
  trackTitle: string;
}

const TOKEN_SECRET = process.env.CLIP_TOKEN_SECRET || 'musickrillion-v1-audio-hmac-key';

// Short-lived in-memory cache of resolved preview URLs (safe for serverless, just speeds up warm hits)
const previewCache = new Map<string, { url: string; contentType: string; expiresAt: number }>();

function sign(data: string): string {
  return crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url').slice(0, 16);
}

/**
 * Encodes track metadata into an opaque signed clipToken so the frontend URL
 * never leaks the song title or artist name in the browser network tab.
 */
export function encodeClipToken(payload: ClipTokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = sign(encoded);
  return `${encoded}.${sig}`;
}

export function decodeClipToken(token: string): ClipTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig || sign(encoded) !== sig) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8'));
    if (typeof parsed.deezerId !== 'number' || typeof parsed.trackTitle !== 'string') {
      return null;
    }
    return parsed as ClipTokenPayload;
  } catch {
    return null;
  }
}

async function resolveDeezerPreview(deezerId: number): Promise<string | null> {
  try {
    const res = await fetch(`https://api.deezer.com/track/${deezerId}`, {
      headers: { 'User-Agent': 'MusicKrillion/1.0' },
    });
    if (!res.ok) return null;
    const data: any = await res.json();
    if (typeof data?.preview === 'string' && data.preview.startsWith('http')) {
      return data.preview;
    }
    return null;
  } catch {
    return null;
  }
}

async function resolveItunesPreview(artistName: string, trackTitle: string): Promise<string | null> {
  try {
    const term = encodeURIComponent(`${artistName} ${trackTitle}`);
    const res = await fetch(
      `https://itunes.apple.com/search?term=${term}&entity=song&limit=5`,
      { headers: { 'User-Agent': 'MusicKrillion/1.0' } }
    );
    if (!res.ok) return null;
    const data: any = await res.json();
    const match = (data?.results || []).find(
      (r: any) => typeof r?.previewUrl === 'string' && r.previewUrl.startsWith('http')
    );
    return match?.previewUrl ?? null;
  } catch {
    return null;
  }
}

export async function resolvePreviewAudio(
  payload: ClipTokenPayload
): Promise<{ url: string; contentType: string } | null> {
  const cacheKey = String(payload.deezerId);
  const cached = previewCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { url: cached.url, contentType: cached.contentType };
  }

  // Primary: Deezer live track endpoint (fresh signed mp3 preview)
  const deezerUrl = await resolveDeezerPreview(payload.deezerId);
  if (deezerUrl) {
    const entry = {
      url: deezerUrl,
      contentType: 'audio/mpeg',
      expiresAt: Date.now() + 1000 * 60 * 20, // 20 min
    };
    previewCache.set(cacheKey, entry);
    return { url: entry.url, contentType: entry.contentType };
  }

  // Fallback: iTunes Search API (reliable m4a preview)
  const itunesUrl = await resolveItunesPreview(payload.artistName, payload.trackTitle);
  if (itunesUrl) {
    const entry = {
      url: itunesUrl,
      contentType: 'audio/mp4',
      expiresAt: Date.now() + 1000 * 60 * 60, // 60 min
    };
    previewCache.set(cacheKey, entry);
    return { url: entry.url, contentType: entry.contentType };
  }

  return null;
}
