import type { Request, Response } from 'express';
import { decodeClipToken, resolvePreviewAudio } from '../services/audioService.js';

export async function handleStreamAudioClip(req: Request, res: Response): Promise<void> {
  const token = String(req.params.clipToken || '');
  const payload = decodeClipToken(token);
  if (!payload) {
    res.status(400).json({ error: 'Token de audio inválido.' });
    return;
  }

  const resolved = await resolvePreviewAudio(payload);
  if (!resolved) {
    res.status(404).json({ error: 'No se encontró preview de audio para esta canción.' });
    return;
  }

  try {
    const upstreamHeaders: Record<string, string> = {
      'User-Agent': 'MusicKrillion/1.0',
    };
    if (req.headers.range) {
      upstreamHeaders.Range = req.headers.range;
    }

    const upstream = await fetch(resolved.url, { headers: upstreamHeaders });
    if (!upstream.ok && upstream.status !== 206) {
      res.status(502).json({ error: 'No se pudo cargar el clip de audio.' });
      return;
    }

    const arrayBuffer = await upstream.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    res.status(upstream.status);
    res.setHeader(
      'Content-Type',
      upstream.headers.get('content-type') || resolved.contentType
    );
    res.setHeader('Content-Length', String(buffer.length));
    res.setHeader('Accept-Ranges', 'bytes');
    const contentRange = upstream.headers.get('content-range');
    if (contentRange) {
      res.setHeader('Content-Range', contentRange);
    }
    res.setHeader('Cache-Control', 'public, max-age=600');
    res.send(buffer);
  } catch (err) {
    console.error('handleStreamAudioClip error:', err);
    res.status(502).json({ error: 'Error al transmitir el audio.' });
  }
}
