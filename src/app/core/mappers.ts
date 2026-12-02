import { DeezerAlbum, DeezerArtist, DeezerArtistRef, DeezerTrack } from './deezer';
import { Album, AlbumWithTracks, Artist, ArtistRef, Artwork, ItemKind, MusicItem, Track } from './music';

const COVER_CDN = 'https://cdn-images.dzcdn.net/images/cover';

/** Deezer serves any square size of a cover from its image hash. */
export const coverArtwork = (hash: string): Artwork => ({
  small: `${COVER_CDN}/${hash}/264x264-000000-80-0-0.jpg`,
  large: `${COVER_CDN}/${hash}/500x500-000000-80-0-0.jpg`,
});

const artistRef = ({ id, name }: DeezerArtistRef): ArtistRef => ({ id, name });

export function toTrack(raw: DeezerTrack): Track {
  return {
    kind: 'track',
    id: raw.id,
    title: raw.title,
    shortTitle: raw.title_short || raw.title,
    explicit: raw.explicit_lyrics,
    previewUrl: raw.preview ?? '',
    deezerUrl: raw.link,
    artwork: coverArtwork(raw.album.md5_image || raw.md5_image || ''),
    artist: artistRef(raw.artist),
    album: { id: raw.album.id, title: raw.album.title },
    releaseDate: raw.release_date ?? raw.album.release_date ?? null,
  };
}

/** `artist` is needed for an artist's album list, where Deezer leaves it out of each album. */
export function toAlbum(raw: DeezerAlbum, artist?: ArtistRef): Album {
  const owner = raw.artist ? artistRef(raw.artist) : artist;
  if (!owner) {
    throw new Error(`Album ${raw.id} has no artist`);
  }
  return {
    kind: 'album',
    id: raw.id,
    title: raw.title,
    deezerUrl: raw.link,
    artwork: coverArtwork(raw.md5_image),
    artist: owner,
    recordType: raw.record_type ?? 'album',
    trackCount: raw.nb_tracks ?? null,
    releaseDate: raw.release_date ?? null,
  };
}

export function toAlbumWithTracks(raw: DeezerAlbum): AlbumWithTracks {
  return { ...toAlbum(raw), tracks: (raw.tracks?.data ?? []).map(toTrack) };
}

export function toArtist(raw: DeezerArtist): Artist {
  return {
    kind: 'artist',
    id: raw.id,
    name: raw.name,
    deezerUrl: raw.link,
    artwork: { small: raw.picture_medium, large: raw.picture_big },
  };
}

/** Maps one search hit; Deezer's search answers hold one kind of item each. */
export function toSearchItem(kind: ItemKind, raw: unknown): MusicItem {
  switch (kind) {
    case 'track':
      return toTrack(raw as DeezerTrack);
    case 'album':
      return toAlbum(raw as DeezerAlbum);
    case 'artist':
      return toArtist(raw as DeezerArtist);
  }
}

/** What an album card shows under the cover: "14 Songs", "Single" or the record type. */
export function albumSubtitle(album: Album): string {
  if (album.trackCount !== null) {
    return album.trackCount > 1 ? `${album.trackCount} Songs` : 'Single';
  }
  const labels: Record<string, string> = { album: 'Album', single: 'Single', ep: 'EP', compile: 'Compilation' };
  return labels[album.recordType] ?? 'Album';
}
