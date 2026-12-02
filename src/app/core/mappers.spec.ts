import { DeezerAlbum, DeezerArtist, DeezerTrack } from './deezer';
import { albumSubtitle, toAlbum, toAlbumWithTracks, toArtist, toSearchItem, toTrack } from './mappers';

const track: DeezerTrack = {
  id: 3135556,
  title: 'Harder, Better, Faster, Stronger (Remastered)',
  title_short: 'Harder, Better, Faster, Stronger',
  link: 'https://www.deezer.com/track/3135556',
  preview: 'https://cdnt-preview.dzcdn.net/x.mp3',
  explicit_lyrics: false,
  md5_image: 'trackhash',
  artist: { id: 27, name: 'Daft Punk' },
  album: { id: 302127, title: 'Discovery', md5_image: 'albumhash', release_date: '2001-03-07' },
};

const album: DeezerAlbum = {
  id: 302127,
  title: 'Discovery',
  link: 'https://www.deezer.com/album/302127',
  md5_image: 'albumhash',
  nb_tracks: 14,
  record_type: 'album',
  artist: { id: 27, name: 'Daft Punk' },
};

describe('mappers', () => {
  it('maps a track, preferring the album cover and short title', () => {
    const t = toTrack(track);
    expect(t.kind).toBe('track');
    expect(t.shortTitle).toBe('Harder, Better, Faster, Stronger');
    expect(t.artwork.small).toContain('/albumhash/264x264');
    expect(t.artwork.large).toContain('/albumhash/500x500');
    expect(t.artist).toEqual({ id: 27, name: 'Daft Punk' });
    expect(t.album).toEqual({ id: 302127, title: 'Discovery' });
    expect(t.releaseDate).toBe('2001-03-07');
  });

  it('handles a track without a preview or short title', () => {
    const t = toTrack({ ...track, preview: undefined, title_short: '' });
    expect(t.previewUrl).toBe('');
    expect(t.shortTitle).toBe(track.title);
  });

  it('uses the given artist for albums from an artist list', () => {
    const a = toAlbum({ ...album, artist: undefined, nb_tracks: undefined }, { id: 27, name: 'Daft Punk' });
    expect(a.artist.name).toBe('Daft Punk');
    expect(a.trackCount).toBeNull();
  });

  it('refuses an album with no artist at all', () => {
    expect(() => toAlbum({ ...album, artist: undefined })).toThrowError(/no artist/);
  });

  it('maps an album with its tracks', () => {
    const a = toAlbumWithTracks({ ...album, tracks: { data: [track, track] } });
    expect(a.tracks.length).toBe(2);
    expect(a.tracks[0].kind).toBe('track');
  });

  it('maps an artist', () => {
    const raw: DeezerArtist = { id: 27, name: 'Daft Punk', link: 'l', picture_medium: 'm', picture_big: 'b' };
    expect(toArtist(raw)).toEqual({ kind: 'artist', id: 27, name: 'Daft Punk', deezerUrl: 'l', artwork: { small: 'm', large: 'b' } });
  });

  it('maps search hits by kind', () => {
    expect(toSearchItem('track', track).kind).toBe('track');
    expect(toSearchItem('album', album).kind).toBe('album');
  });

  it('describes albums by track count or record type', () => {
    const a = toAlbum(album);
    expect(albumSubtitle(a)).toBe('14 Songs');
    expect(albumSubtitle({ ...a, trackCount: 1 })).toBe('Single');
    expect(albumSubtitle({ ...a, trackCount: null, recordType: 'ep' })).toBe('EP');
  });
});
