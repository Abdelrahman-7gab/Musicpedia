import { Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Track } from '../../core/music';
import { AudioPreview } from '../../player/audio-preview/audio-preview';
import { CARD_HOST, CardVariant } from '../card-variant';

@Component({
  selector: 'app-track-card',
  imports: [RouterLink, AudioPreview],
  templateUrl: './track-card.html',
  styleUrl: './track-card.scss',
  host: { ...CARD_HOST, '[class.playing]': 'playing()' },
})
export class TrackCard {
  readonly track = input.required<Track>();
  readonly variant = input<CardVariant>('grid');

  /** The card grows a little while its preview plays. */
  protected readonly playing = signal(false);
}
