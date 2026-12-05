import fs from 'node:fs';
import path from 'node:path';
import type { ArtistPool, DecadeFilter, GenreId } from '@musickrillion/shared';
import type { CuratedArtistSeed } from './curate-artists.js';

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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function norm(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanTrackTitle(raw: string): string {
  return raw
    .replace(/\s*\((feat\.?|ft\.?|with|con)\s+[^)]+\)/gi, '')
    .replace(/\s*\[(feat\.?|ft\.?|with|con)\s+[^\]]+\]/gi, '')
    .replace(/\s*\(\d{4}\s*remaster(ed)?\)/gi, '')
    .replace(/\s*-\s*\d{4}\s*remaster(ed)?/gi, '')
    .replace(/\s*\(remaster(ed)?(\s*\d{4})?\)/gi, '')
    .replace(/\s*-\s*remaster(ed)?(\s*\d{4})?/gi, '')
    .replace(/\s*\(radio edit\)/gi, '')
    .replace(/\s*\(album version\)/gi, '')
    .replace(/\s*\(single version\)/gi, '')
    .replace(/\s*\(en vivo[^)]*\)/gi, '')
    .replace(/\s*\(live[^)]*\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanAlbumTitle(raw: string): string {
  return raw
    .replace(/\s*\((deluxe|expanded|special|anniversary|remastered|edici[oó]n de lujo|super deluxe)[^)]*\)/gi, '')
    .replace(/\s*\[(deluxe|expanded|special|remastered)[^\]]*\]/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function yearToDecade(year: number): DecadeFilter | null {
  if (year >= 1940 && year <= 1969) return '50s-60s';
  if (year >= 1970 && year <= 1979) return '70s';
  if (year >= 1980 && year <= 1989) return '80s';
  if (year >= 1990 && year <= 1999) return '90s';
  if (year >= 2000 && year <= 2009) return '2000s';
  if (year >= 2010 && year <= 2019) return '2010s';
  if (year >= 2020 && year <= 2029) return '2020s';
  return null;
}

async function fetchJsonWithRetry(url: string, retries = 4): Promise<any> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'MusicKrillionCatalogBuilder/1.0' },
      });
      if (!res.ok) {
        await sleep(600 * (attempt + 1));
        continue;
      }
      const data: any = await res.json();
      if (data?.error?.code === 4) {
        // Deezer quota limit exceeded — polite backoff
        await sleep(1200 + attempt * 800);
        continue;
      }
      return data;
    } catch {
      await sleep(700 * (attempt + 1));
    }
  }
  return null;
}

function pickBestArtistMatch(seed: CuratedArtistSeed, candidates: any[]): any | null {
  if (!Array.isArray(candidates) || candidates.length === 0) return null;
  const targetNorm = norm(seed.name);
  const aliasNorms = seed.aliases.map(norm);

  // Exact canonical match first
  const exact = candidates.find((c) => norm(c.name) === targetNorm);
  if (exact) return exact;

  // Alias match
  const aliasMatch = candidates.find((c) => aliasNorms.includes(norm(c.name)));
  if (aliasMatch) return aliasMatch;

  // Close containment sorted by fans
  const close = candidates
    .filter((c) => {
      const cn = norm(c.name);
      return cn.includes(targetNorm) || targetNorm.includes(cn);
    })
    .sort((a, b) => (b.nb_fan || 0) - (a.nb_fan || 0));
  if (close.length > 0) return close[0];

  // Fallback to top result if it has reasonable fans
  return candidates[0];
}

async function enrichArtist(seed: CuratedArtistSeed): Promise<CatalogArtist> {
  const query = encodeURIComponent(seed.searchQuery || seed.name);
  const searchData = await fetchJsonWithRetry(
    `https://api.deezer.com/search/artist?q=${query}&limit=6`
  );
  const match = pickBestArtistMatch(seed, searchData?.data || []);

  if (!match?.id) {
    return {
      id: seed.id,
      name: seed.name,
      aliases: seed.aliases,
      pool: seed.pool,
      genres: seed.genres,
      decades: seed.decades,
      fans: 0,
      tracks: [],
      albums: [],
      collaborators: [],
    };
  }

  const [topData, albumsData] = await Promise.all([
    fetchJsonWithRetry(`https://api.deezer.com/artist/${match.id}/top?limit=40`),
    fetchJsonWithRetry(`https://api.deezer.com/artist/${match.id}/albums?limit=25`),
  ]);

  // Process albums first so we can map albumId -> releaseYear
  const albumYearMap = new Map<number, number>();
  const seenAlbumNorms = new Set<string>();
  const albums: CatalogAlbum[] = [];

  for (const a of albumsData?.data || []) {
    const year = a.release_date ? Number(String(a.release_date).slice(0, 4)) : undefined;
    if (a.id && year && year >= 1940 && year <= 2026) {
      albumYearMap.set(a.id, year);
    }
    if (a.record_type && a.record_type !== 'album' && a.record_type !== 'ep') continue;
    const cleaned = cleanAlbumTitle(a.title || '');
    if (!cleaned || cleaned.length < 2) continue;
    // Skip obvious compilations/karaoke
    if (/greatest hits|best of|exitos|éxitos|anthology|collection|karaoke|tribute|remixes|en vivo|live at/i.test(cleaned)) {
      continue;
    }
    const key = norm(cleaned);
    if (seenAlbumNorms.has(key)) continue;
    seenAlbumNorms.add(key);

    albums.push({
      deezerId: a.id,
      title: cleaned,
      releaseYear: year && year >= 1940 && year <= 2026 ? year : undefined,
      cover: a.cover_medium || a.cover_big,
    });
    if (albums.length >= 16) break;
  }

  // Process top tracks (deduplicate by cleaned normalized title, keeping highest rank)
  const seenTrackNorms = new Set<string>();
  const tracks: CatalogTrack[] = [];
  const collaboratorSet = new Set<string>();
  const mainArtistNorm = norm(seed.name);
  const matchedArtistNorm = norm(match.name);

  const rawTracks: any[] = Array.isArray(topData?.data) ? topData.data : [];
  rawTracks.sort((a, b) => (b.rank || 0) - (a.rank || 0));

  for (const t of rawTracks) {
    if (!t.title || !t.id) continue;
    const cleaned = cleanTrackTitle(t.title);
    if (!cleaned || cleaned.length < 2) continue;
    const key = norm(cleaned);
    if (seenTrackNorms.has(key)) continue;
    seenTrackNorms.add(key);

    const featured: string[] = [];
    for (const c of t.contributors || []) {
      if (!c?.name) continue;
      const cn = norm(c.name);
      if (cn !== mainArtistNorm && cn !== matchedArtistNorm) {
        featured.push(c.name);
        collaboratorSet.add(c.name);
      }
    }

    const albumId = t.album?.id;
    const albumTitle = cleanAlbumTitle(t.album?.title || '');

    tracks.push({
      deezerId: t.id,
      title: cleaned,
      rawTitle: t.title,
      rank: t.rank || 0,
      albumTitle,
      albumCover: t.album?.cover_medium || t.album?.cover_big,
      releaseYear: albumId ? albumYearMap.get(albumId) : undefined,
      hasPreview: Boolean(t.preview),
      featuredArtists: featured,
    });

    if (tracks.length >= 30) break;
  }

  // Merge decades: preserve curated decades (protects classics from remaster-year drift),
  // and if artist had default decades, enrich from real album release years
  const decadesSet = new Set<DecadeFilter>(seed.decades);
  for (const alb of albums) {
    if (alb.releaseYear) {
      const dec = yearToDecade(alb.releaseYear);
      // Only add recent decades if artist wasn't strictly a 50s-70s legacy legend
      if (dec && !(seed.decades.includes('50s-60s') && (dec === '2010s' || dec === '2020s'))) {
        decadesSet.add(dec);
      }
    }
  }

  return {
    id: seed.id,
    deezerId: match.id,
    name: seed.name,
    aliases: seed.aliases,
    pool: seed.pool,
    genres: seed.genres,
    decades: Array.from(decadesSet),
    fans: match.nb_fan || 0,
    image: match.picture_medium || match.picture_big,
    tracks,
    albums,
    collaborators: Array.from(collaboratorSet).slice(0, 25),
  };
}

async function run(): Promise<void> {
  const rootDir = path.resolve(process.cwd());
  const seedPath = path.join(rootDir, 'apps/backend/src/data/artists-seed.json');
  const outPath = path.join(rootDir, 'apps/backend/src/data/catalog.json');

  const seeds: CuratedArtistSeed[] = JSON.parse(fs.readFileSync(seedPath, 'utf-8'));

  // Support resuming from partial catalog if already present
  const existingMap = new Map<string, CatalogArtist>();
  if (fs.existsSync(outPath)) {
    try {
      const prev: CatalogArtist[] = JSON.parse(fs.readFileSync(outPath, 'utf-8'));
      for (const item of prev) {
        if (item.tracks.length > 0) existingMap.set(item.id, item);
      }
    } catch {
      // ignore corrupted partial file
    }
  }

  const results: CatalogArtist[] = [];
  const toFetch = seeds.filter((s) => !existingMap.has(s.id));
  console.log(
    `Total seeds: ${seeds.length} | Cached: ${existingMap.size} | To fetch: ${toFetch.length}`
  );

  // Concurrency 4 with gentle spacing keeps us cleanly under Deezer's 50 req / 5s limit
  const CONCURRENCY = 4;
  let completed = 0;

  async function worker(queue: CuratedArtistSeed[]) {
    while (queue.length > 0) {
      const seed = queue.shift();
      if (!seed) break;
      const enriched = await enrichArtist(seed);
      existingMap.set(seed.id, enriched);
      completed++;
      if (completed % 25 === 0 || completed === toFetch.length) {
        console.log(
          `Progress: ${completed}/${toFetch.length} (${enriched.name} -> ${enriched.tracks.length} tracks, ${enriched.albums.length} albums)`
        );
        // Save checkpoint every 50
        if (completed % 50 === 0) {
          const snapshot = seeds.map((s) => existingMap.get(s.id)).filter(Boolean);
          fs.writeFileSync(outPath, JSON.stringify(snapshot), 'utf-8');
        }
      }
      await sleep(360);
    }
  }

  const queue = [...toFetch];
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker(queue)));

  for (const s of seeds) {
    const item = existingMap.get(s.id);
    if (item) results.push(item);
  }

  fs.writeFileSync(outPath, JSON.stringify(results), 'utf-8');

  const totalTracks = results.reduce((sum, a) => sum + a.tracks.length, 0);
  const totalAlbums = results.reduce((sum, a) => sum + a.albums.length, 0);
  const totalAudio = results.reduce(
    (sum, a) => sum + a.tracks.filter((t) => t.hasPreview).length,
    0
  );
  const withTracks = results.filter((a) => a.tracks.length > 0).length;

  console.log('=== CATALOG ENRICHMENT COMPLETE ===');
  console.log({
    totalArtists: results.length,
    artistsWithTracks: withTracks,
    totalTracks,
    totalAlbums,
    totalAudioReadyTracks: totalAudio,
    fileSizeMB: (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2),
  });
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
