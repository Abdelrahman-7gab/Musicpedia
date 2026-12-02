// Shapes of the Deezer API answers the site reads (see https://developers.deezer.com/api).
// Only the fields Musicpedia uses are listed. Fields are optional where some endpoints leave
// them out; the mappers in ./mappers.ts turn these into the strict models in ./music.ts.

export interface DeezerList<T> {
  data: T[];
  total?: number;
  next?: string;
}

export interface DeezerArtistRef {
  id: number;
  name: string;
}

export interface DeezerAlbumRef {
  id: number;
  title: string;
  md5_image: string;
  release_date?: string;
}

export interface DeezerTrack {
  id: number;
  title: string;
  title_short?: string;
  link: string;
  /** 30-second MP3 preview; empty for some tracks. */
  preview?: string;
  explicit_lyrics: boolean;
  md5_image?: string;
  /** Only on /track/{id}. */
  release_date?: string;
  artist: DeezerArtistRef;
  album: DeezerAlbumRef;
}

export interface DeezerAlbum {
  id: number;
  title: string;
  link: string;
  md5_image: string;
  nb_tracks?: number;
  record_type?: string;
  release_date?: string;
  /** Missing on /artist/{id}/albums, where the artist is known from the request. */
  artist?: DeezerArtistRef;
  /** Only on /album/{id}. */
  tracks?: DeezerList<DeezerTrack>;
}

export interface DeezerArtist {
  id: number;
  name: string;
  link: string;
  picture_medium: string;
  picture_big: string;
}
