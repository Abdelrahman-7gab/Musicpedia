// The app's own models. Each kind of item has exactly the fields it always has, and `kind`
// tells them apart, so templates never have to guess which optional fields are filled in.

export const ITEM_KINDS = ['track', 'album', 'artist'] as const;
export type ItemKind = (typeof ITEM_KINDS)[number];

export const isItemKind = (value: unknown): value is ItemKind =>
  (ITEM_KINDS as readonly unknown[]).includes(value);

/** One image at two sizes, for `src` and the 2x `srcset` entry. */
export interface Artwork {
  readonly small: string;
  readonly large: string;
}

export interface ArtistRef {
  readonly id: number;
  readonly name: string;
}

export interface AlbumRef {
  readonly id: number;
  readonly title: string;
}

export interface Track {
  readonly kind: 'track';
  readonly id: number;
  /** Full title, e.g. "One More Time (Radio Edit)"; used to look up lyrics. */
  readonly title: string;
  /** Title without the version, e.g. "One More Time"; shown on cards. */
  readonly shortTitle: string;
  readonly explicit: boolean;
  /** 30-second preview, or '' when Deezer has none. */
  readonly previewUrl: string;
  readonly deezerUrl: string;
  readonly artwork: Artwork;
  readonly artist: ArtistRef;
  readonly album: AlbumRef;
  /** Known on the track page only. */
  readonly releaseDate: string | null;
}

export interface Album {
  readonly kind: 'album';
  readonly id: number;
  readonly title: string;
  readonly deezerUrl: string;
  readonly artwork: Artwork;
  readonly artist: ArtistRef;
  /** "album", "single", "ep" or "compile". */
  readonly recordType: string;
  /** Not given in an artist's album list. */
  readonly trackCount: number | null;
  readonly releaseDate: string | null;
}

/** An album as the album page shows it, with its tracks. */
export interface AlbumWithTracks extends Album {
  readonly tracks: readonly Track[];
}

export interface Artist {
  readonly kind: 'artist';
  readonly id: number;
  readonly name: string;
  readonly deezerUrl: string;
  readonly artwork: Artwork;
}

export type MusicItem = Track | Album | Artist;

