import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DECADE_LABELS,
  GENRE_LABELS,
  type ArtistPool,
  type CatalogStatsResponse,
  type DecadeFilter,
  type GameFilters,
  type GenreId,
} from '@musickrillion/shared';

export interface CatalogTrack {
  deezerId: number;
  title: string;
  rawTitle: string;
  rank: number;
  albumTitle: string;
  albumCover?: string;
  releaseYear?: number;
  hasPreview: boolean;
  featuredArtists: string[];
}

export interface CatalogAlbum {
  deezerId: number;
  title: string;
  releaseYear?: number;
  cover?: string;
}

export interface CatalogArtist {
  id: string;
  deezerId?: number;
  name: string;
  aliases: string[];
  pool: ArtistPool;
  genres: GenreId[];
  decades: DecadeFilter[];
  fans: number;
  image?: string;
  tracks: CatalogTrack[];
  albums: CatalogAlbum[];
  collaborators: string[];
}

let cachedCatalog: CatalogArtist[] | null = null;

function resolveCatalogPath(): string {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(currentDir, '../data/catalog.json'),
    path.resolve(currentDir, '../../src/data/catalog.json'),
    path.resolve(process.cwd(), 'apps/backend/src/data/catalog.json'),
    path.resolve(process.cwd(), 'src/data/catalog.json'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error(`Catalog file not found. Searched: ${candidates.join(', ')}`);
}

export function loadCatalog(): CatalogArtist[] {
  if (cachedCatalog) return cachedCatalog;
  const catalogPath = resolveCatalogPath();
  const raw = fs.readFileSync(catalogPath, 'utf-8');
  cachedCatalog = JSON.parse(raw) as CatalogArtist[];
  return cachedCatalog;
}

export function setCatalogForTesting(artists: CatalogArtist[] | null): void {
  cachedCatalog = artists;
}

export function matchesPool(artist: CatalogArtist, pool: ArtistPool): boolean {
  if (pool === 'ambos') return true;
  if (pool === 'papas') return artist.pool === 'papas' || artist.pool === 'ambos';
  if (pool === 'leo') return artist.pool === 'leo' || artist.pool === 'ambos';
  return true;
}

export function filterCatalog(filters: GameFilters, source?: CatalogArtist[]): CatalogArtist[] {
  const all = source ?? loadCatalog();
  return all.filter((artist) => {
    if (!matchesPool(artist, filters.pool)) return false;
    if (filters.genre !== 'all' && !artist.genres.includes(filters.genre)) return false;
    if (filters.decade !== 'all' && !artist.decades.includes(filters.decade)) return false;
    return true;
  });
}

export function getCatalogStats(source?: CatalogArtist[]): CatalogStatsResponse {
  const all = source ?? loadCatalog();

  const byPool: Record<ArtistPool, number> = {
    papas: all.filter((a) => a.pool === 'papas' || a.pool === 'ambos').length,
    leo: all.filter((a) => a.pool === 'leo' || a.pool === 'ambos').length,
    ambos: all.length,
  };

  const crossoverCount = all.filter((a) => a.pool === 'ambos').length;
  const totalTracks = all.reduce((s, a) => s + a.tracks.length, 0);
  const totalAlbums = all.reduce((s, a) => s + a.albums.length, 0);
  const totalAudioReadyTracks = all.reduce(
    (s, a) => s + a.tracks.filter((t) => t.hasPreview).length,
    0
  );

  const genreKeys = Object.keys(GENRE_LABELS) as GenreId[];
  const genres = genreKeys.map((id) => ({
    id,
    label: GENRE_LABELS[id],
    count: id === 'all' ? all.length : all.filter((a) => a.genres.includes(id)).length,
  }));

  const decadeKeys = Object.keys(DECADE_LABELS) as DecadeFilter[];
  const decades = decadeKeys.map((id) => ({
    id,
    label: DECADE_LABELS[id],
    count: id === 'all' ? all.length : all.filter((a) => a.decades.includes(id)).length,
  }));

  return {
    totalArtists: all.length,
    byPool,
    crossoverCount,
    totalTracks,
    totalAlbums,
    totalAudioReadyTracks,
    genres,
    decades,
  };
}
