import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { albumSubtitle } from '../../core/mappers';
import { Album } from '../../core/music';
import { CARD_HOST, CardVariant } from '../card-variant';

@Component({
  selector: 'app-album-card',
  imports: [RouterLink],
  template: `
    @let a = album();
    <a class="heading clamp" routerLink="/album" [queryParams]="{ id: a.id, type: 'album' }">{{ a.title }}</a>
    <a class="artwork-link" routerLink="/album" [queryParams]="{ id: a.id, type: 'album' }" tabindex="-1" aria-hidden="true">
      <img
        class="artwork"
        [src]="a.artwork.small"
        [srcset]="a.artwork.small + ' 1x, ' + a.artwork.large + ' 2x'"
        width="264"
        height="264"
        alt=""
        loading="lazy"
      />
    </a>
    <p class="subtitle">{{ subtitle() }}</p>
    <p class="byline">
      by <a routerLink="/artist" [queryParams]="{ id: a.artist.id, type: 'artist' }">{{ a.artist.name }}</a>
    </p>
  `,
  styles: `
    @use 'card';
    @include card.frame;
  `,
  host: CARD_HOST,
})
export class AlbumCard {
  readonly album = input.required<Album>();
  readonly variant = input<CardVariant>('grid');

  protected readonly subtitle = computed(() => albumSubtitle(this.album()));
}
