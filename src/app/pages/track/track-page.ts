import { Component, computed, effect, inject, input } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { TrackCard } from '../../cards/track-card/track-card';
import { loadable, parseId } from '../../core/loadable';
import { MusicApi } from '../../core/music-api';
import { SearchHistory } from '../../core/search-history';
import { DetailLayout } from '../../layout/detail-layout/detail-layout';

/** /track?id=… : the track's card and its lyrics. */
@Component({
  selector: 'app-track-page',
  imports: [DetailLayout, TrackCard],
  template: `
    @let state = track();
    @switch (state.status) {
      @case ('ready') {
        <app-detail-layout
          [deezerUrl]="state.value.deezerUrl"
          deezerLabel="Listen to the song on Deezer:"
          panelLabel="Lyrics"
          [releaseDate]="state.value.releaseDate"
        >
          <app-track-card card variant="feature" [track]="state.value" />
          <div class="lyrics" tabindex="0" aria-live="polite">{{ lyricsText() }}</div>
        </app-detail-layout>
      }
      @case ('error') {
        <p class="status">This track couldn't be found.</p>
      }
      @default {
        <p class="status" aria-live="polite">Loading…</p>
      }
    }
  `,
  styles: `
    .lyrics {
      flex: 1;
      padding: 10px 15px 5px;
      font-size: 1.7rem;
      white-space: pre-wrap;
      color: var(--ink-dark);
      background: var(--teal-soft);
    }

    .status {
      margin-top: 3rem;
      text-align: center;
      font-size: 1.8rem;
    }

    @media (max-width: 700px) {
      .lyrics {
        font-size: 1.3rem;
      }
    }
  `,
})
export class TrackPage {
  private readonly api = inject(MusicApi);
  private readonly history = inject(SearchHistory);
  private readonly title = inject(Title);

  readonly id = input<string>();

  protected readonly track = loadable(() => parseId(this.id()), (id) => this.api.track(id));

  private readonly lyrics = loadable(
    () => {
      const state = this.track();
      return state.status === 'ready' ? state.value : undefined;
    },
    (track) => this.api.lyrics(track.artist.name, track.title),
  );

  protected readonly lyricsText = computed(() => {
    const state = this.lyrics();
    if (state.status === 'ready') return state.value;
    if (state.status === 'error') return "Can't find lyrics for this one.";
    return 'Trying to get lyrics …';
  });

  constructor() {
    effect(() => {
      const state = this.track();
      if (state.status !== 'ready') return;
      const { title, artist } = state.value;
      this.title.setTitle(`${title} by ${artist.name} · Musicpedia`);
      this.history.viewed('track', title);
    });
  }
}
