import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Artist } from '../../core/music';
import { CARD_HOST, CardVariant } from '../card-variant';

@Component({
  selector: 'app-artist-card',
  imports: [RouterLink],
  template: `
    @let a = artist();
    <a class="artwork-link" routerLink="/artist" [queryParams]="{ id: a.id, type: 'artist' }" tabindex="-1" aria-hidden="true">
      <img
        class="artwork"
        [src]="a.artwork.small"
        [srcset]="a.artwork.small + ' 1x, ' + a.artwork.large + ' 2x'"
        width="250"
        height="250"
        alt=""
        loading="lazy"
      />
    </a>
    <a class="title" routerLink="/artist" [queryParams]="{ id: a.id, type: 'artist' }">
      <span class="clamp">{{ a.name }}</span>
    </a>
  `,
  styles: `
    @use 'card';
    @include card.frame;

    :host(.feature) .artwork {
      border: 4px solid var(--ink);
      box-sizing: border-box;
    }
  `,
  host: CARD_HOST,
})
export class ArtistCard {
  readonly artist = input.required<Artist>();
  readonly variant = input<CardVariant>('grid');
}
