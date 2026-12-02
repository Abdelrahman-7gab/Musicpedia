import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, defer, map, of, switchMap, tap } from 'rxjs';
import { DeezerAlbum, DeezerArtist, DeezerList, DeezerTrack } from './deezer';
import { toAlbum, toAlbumWithTracks, toArtist, toSearchItem, toTrack } from './mappers';
import { Album, AlbumWithTracks, Artist, ArtistRef, ItemKind, MusicItem, Track } from './music';

/** The Musicpedia API (the Cloudflare Worker in /worker). */
export const API_BASE = 'https://deezerproxy.abdelrahman-hegab.com/api';

interface LyricsSession {
  token: string;
  /** Seconds the token is valid for. */
  expiresIn: number;
}

@Injectable({ providedIn: 'root' })
export class MusicApi {
  private readonly http = inject(HttpClient);
  private session: { token: string; expiresAt: number } | null = null;

  search(kind: ItemKind, query: string): Observable<MusicItem[]> {
    return this.http
      .get<DeezerList<unknown>>(`${API_BASE}/search`, { params: { type: kind, query } })
      .pipe(map((list) => list.data.map((raw) => toSearchItem(kind, raw))));
  }

  track(id: number): Observable<Track> {
    return this.view<DeezerTrack>('track', id).pipe(map(toTrack));
  }

  album(id: number): Observable<AlbumWithTracks> {
    return this.view<DeezerAlbum>('album', id).pipe(map(toAlbumWithTracks));
  }

  artist(id: number): Observable<Artist> {
    return this.view<DeezerArtist>('artist', id).pipe(map(toArtist));
  }

  artistAlbums(artist: ArtistRef): Observable<Album[]> {
    return this.http
      .get<DeezerList<DeezerAlbum>>(`${API_BASE}/albums`, { params: { artistID: artist.id } })
      .pipe(map((list) => list.data.map((raw) => toAlbum(raw, artist))));
  }

  /**
   * Lyrics need a short-lived session token from the API first. The token is kept and reused
   * until shortly before it expires, so browsing several tracks costs one extra call, not one each.
   */
  lyrics(artist: string, title: string): Observable<string> {
    return this.sessionToken().pipe(
      switchMap((token) =>
        this.http.get<string>(`${API_BASE}/lyrics`, {
          params: { artist, title },
          headers: { Authorization: `Bearer ${token}` },
        }),
      ),
    );
  }

  private view<T>(kind: ItemKind, id: number): Observable<T> {
    return this.http.get<T>(`${API_BASE}/view`, { params: { type: kind, id } });
  }

  private sessionToken(): Observable<string> {
    return defer(() => {
      if (this.session && this.session.expiresAt > Date.now()) {
        return of(this.session.token);
      }
      return this.http.post<LyricsSession>(`${API_BASE}/lyrics/session`, null).pipe(
        tap(({ token, expiresIn }) => {
          // Renew a minute early so a token never expires between the two calls.
          this.session = { token, expiresAt: Date.now() + (expiresIn - 60) * 1000 };
        }),
        map(({ token }) => token),
      );
    });
  }
}
