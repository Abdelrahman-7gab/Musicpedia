import { Component, computed, effect, inject, input } from '@angular/core';
import { AlbumCard } from '../../cards/album-card/album-card';
import { ArtistCard } from '../../cards/artist-card/artist-card';
import { TrackCard } from '../../cards/track-card/track-card';
import { loadable } from '../../core/loadable';
import { MusicApi } from '../../core/music-api';
import { isItemKind } from '../../core/music';
import { SearchHistory, SearchQuery } from '../../core/search-history';

/** /search?t=track|album|artist&q=… */
@Component({
  selector: 'app-search-page',
  imports: [TrackCard, AlbumCard, ArtistCard],
  template: `
    @let state = results();
    @switch (state.status) {
      @case ('ready') {
        @if (state.value.length) {
          <h1 class="visually-hidden">Results for {{ search()?.query }}</h1>
          <div class="results">
            @for (item of state.value; track item.kind + item.id) {
              @switch (item.kind) {
                @case ('track') { <app-track-card [track]="item" /> }
                @case ('album') { <app-album-card [album]="item" /> }
                @case ('artist') { <app-artist-card [artist]="item" /> }
              }
            }
          </div>
        } @else {
          <p class="status">No {{ search()?.kind }}s found for “{{ search()?.query }}”.</p>
        }
      }
      @case ('error') {
        <p class="status">The search didn't work. Please try again in a moment.</p>
      }
      @case ('idle') {
        <p class="status">Type something in the search bar above.</p>
      }
      @default {
        <p class="status" aria-live="polite">Searching…</p>
      }
    }
  `,
  styles: `
    .results {
      display: grid;
      grid-template-columns: repeat(auto-fit, 280px);
      justify-content: center;
      justify-items: center;
      align-items: start;
      gap: 2rem 5rem;
      margin-top: 30px;
    }

    .status {
      margin-top: 3rem;
      text-align: center;
      font-size: 1.8rem;
    }

    @media (max-width: 870px) {
      .results {
        width: 95%;
        margin-inline: auto;
        column-gap: 3rem;
      }
    }
  `,
})
export class SearchPage {
  private readonly api = inject(MusicApi);
  private readonly history = inject(SearchHistory);

  /** Query parameters. */
  readonly q = input<string>();
  readonly t = input<string>();

  protected readonly search = computed(
    (): SearchQuery | undefined => {
      const query = this.q()?.trim();
      if (!query) return undefined;
      const kind = this.t();
      return { kind: isItemKind(kind) ? kind : 'track', query };
    },
    { equal: (a, b) => a?.kind === b?.kind && a?.query === b?.query },
  );

  protected readonly results = loadable(this.search, ({ kind, query }) => this.api.search(kind, query));

  constructor() {
    effect(() => {
      const search = this.search();
      if (search) this.history.searched(search);
    });
  }
}
