import type { Request, Response } from 'express';
import type { ArtistPool, DecadeFilter, GenreId } from '@musickrillion/shared';
import { filterCatalog, getCatalogStats } from '../services/catalogService.js';

export function handleGetCatalogStats(_req: Request, res: Response): void {
  const stats = getCatalogStats();
  res.json(stats);
}

export function handlePreviewFilterCount(req: Request, res: Response): void {
  const pool = (req.query.pool as ArtistPool) || 'ambos';
  const decade = (req.query.decade as DecadeFilter) || 'all';
  const genre = (req.query.genre as GenreId) || 'all';

  const matched = filterCatalog({ pool, decade, genre });
  const audioTracks = matched.reduce(
    (sum, a) => sum + a.tracks.filter((t) => t.hasPreview).length,
    0
  );

  res.json({
    matchedArtistsCount: matched.length,
    audioReadyTracksCount: audioTracks,
    playable: matched.length >= 4,
  });
}
