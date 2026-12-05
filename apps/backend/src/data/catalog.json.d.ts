import type { ArtistPool, DecadeFilter, GenreId } from '@musickrillion/shared';

interface CatalogTrack {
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

interface CatalogAlbum {
  deezerId: number;
  title: string;
  releaseYear?: number;
  cover?: string;
}

interface CatalogArtist {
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

declare const catalog: CatalogArtist[];
export default catalog;
