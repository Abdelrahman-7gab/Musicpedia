import { Component, effect, inject, input } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { AlbumCard } from '../../cards/album-card/album-card';
import { ArtistCard } from '../../cards/artist-card/artist-card';
import { loadable, parseId } from '../../core/loadable';
import { MusicApi } from '../../core/music-api';
import { SearchHistory } from '../../core/search-history';
import { DetailLayout } from '../../layout/detail-layout/detail-layout';

/** /artist?id=… : the artist's card and their albums. */
@Component({
  selector: 'app-artist-page',
  imports: [DetailLayout, ArtistCard, AlbumCard],
  template: `
    @let state = artist();
    @switch (state.status) {
      @case ('ready') {
        <app-detail-layout [deezerUrl]="state.value.deezerUrl" deezerLabel="View the artist on Deezer:" panelLabel="Albums">
          <app-artist-card card variant="feature" [artist]="state.value" />
          <div class="albums">
            <h2>Top Albums</h2>
            @let list = albums();
            @switch (list.status) {
              @case ('ready') {
                <div class="grid">
                  @for (album of list.value; track album.id) {
                    <app-album-card variant="compact" [album]="album" />
                  } @empty {
                    <p>No albums yet.</p>
                  }
                </div>
              }
              @case ('error') {
                <p>The albums couldn't be loaded.</p>
              }
              @default {
                <p aria-live="polite">Loading albums…</p>
              }
            }
          </div>
        </app-detail-layout>
      }
      @case ('error') {
        <p class="status">This artist couldn't be found.</p>
      }
      @default {
        <p class="status" aria-live="polite">Loading…</p>
      }
    }
  `,
  styles: `
    .albums {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 10px 0 15px;
      color: #fff;
      background: var(--ink);
    }

    h2 {
      font-size: 2rem;
      font-weight: 500;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, 280px);
      justify-content: center;
      gap: 25px 50px;
      width: 100%;
      padding-top: 15px;
    }

    .status {
      margin-top: 3rem;
      text-align: center;
      font-size: 1.8rem;
    }
  `,
})
export class ArtistPage {
  private readonly api = inject(MusicApi);
  private readonly history = inject(SearchHistory);
  private readonly title = inject(Title);

  readonly id = input<string>();

  protected readonly artist = loadable(() => parseId(this.id()), (id) => this.api.artist(id));

  protected readonly albums = loadable(
    () => {
      const state = this.artist();
      return state.status === 'ready' ? state.value : undefined;
    },
    (artist) => this.api.artistAlbums(artist),
  );

  constructor() {
    effect(() => {
      const state = this.artist();
      if (state.status !== 'ready') return;
      this.title.setTitle(`${state.value.name} · Musicpedia`);
      this.history.viewed('artist', state.value.name);
    });
  }
}
