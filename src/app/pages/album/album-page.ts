import { Component, effect, inject, input } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { AlbumCard } from '../../cards/album-card/album-card';
import { loadable, parseId } from '../../core/loadable';
import { MusicApi } from '../../core/music-api';
import { SearchHistory } from '../../core/search-history';
import { DetailLayout } from '../../layout/detail-layout/detail-layout';
import { AudioPreview } from '../../player/audio-preview/audio-preview';

/** /album?id=… : the album's card and its track list with previews. */
@Component({
  selector: 'app-album-page',
  imports: [DetailLayout, AlbumCard, AudioPreview, RouterLink],
  template: `
    @let state = album();
    @switch (state.status) {
      @case ('ready') {
        <app-detail-layout
          [deezerUrl]="state.value.deezerUrl"
          deezerLabel="View the album on Deezer:"
          panelLabel="Tracks"
          [releaseDate]="state.value.releaseDate"
        >
          <app-album-card card variant="feature" [album]="state.value" />
          <ol class="tracks">
            @for (track of state.value.tracks; track track.id) {
              <li>
                <a class="name" routerLink="/track" [queryParams]="{ id: track.id, type: 'track' }">
                  {{ track.title }}
                </a>
                @if (track.previewUrl) {
                  <app-audio-preview [src]="track.previewUrl" [label]="track.title" />
                }
              </li>
            }
          </ol>
        </app-detail-layout>
      }
      @case ('error') {
        <p class="status">This album couldn't be found.</p>
      }
      @default {
        <p class="status" aria-live="polite">Loading…</p>
      }
    }
  `,
  styles: `
    .tracks {
      display: grid;
      grid-template-columns: repeat(2, 260px);
      justify-content: center;
      place-items: center;
      gap: 25px 1rem;
      padding: 15px 0;
      list-style: none;
      font-size: 1.6rem;
    }

    li {
      display: grid;
      justify-items: center;
      row-gap: 4px;
      text-align: center;
    }

    .name {
      max-width: 260px;
      color: var(--ink);
      text-decoration: none;
      overflow-wrap: anywhere;

      &:hover,
      &:focus-visible {
        color: var(--hot);
      }
    }

    .status {
      margin-top: 3rem;
      text-align: center;
      font-size: 1.8rem;
    }

    @media (max-width: 1220px) {
      .tracks {
        grid-template-columns: 260px;
      }
    }

    @media (max-width: 700px) {
      .tracks {
        font-size: 1.3rem;
      }
    }
  `,
})
export class AlbumPage {
  private readonly api = inject(MusicApi);
  private readonly history = inject(SearchHistory);
  private readonly router = inject(Router);
  private readonly title = inject(Title);

  readonly id = input<string>();

  protected readonly album = loadable(() => parseId(this.id()), (id) => this.api.album(id));

  constructor() {
    effect(() => {
      const state = this.album();
      if (state.status !== 'ready') return;
      const album = state.value;

      // A one-track release opens straight on the track page.
      if (album.tracks.length === 1) {
        this.router.navigate(['/track'], {
          queryParams: { id: album.tracks[0].id, type: 'track' },
          replaceUrl: true,
        });
        return;
      }
      this.title.setTitle(`${album.title} by ${album.artist.name} · Musicpedia`);
      this.history.viewed('album', album.title);
    });
  }
}
