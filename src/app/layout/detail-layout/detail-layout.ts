import { Component, input } from '@angular/core';

/**
 * The frame of the track, album and artist pages: the item's card and a Deezer link on the
 * left, a scrolling panel on the right (lyrics, tracks or albums). On phones they stack.
 *
 *   <app-detail-layout deezerUrl="…" deezerLabel="…">
 *     <app-track-card card … />      ← goes on the left
 *     <div class="lyrics">…</div>    ← everything else goes in the panel
 *   </app-detail-layout>
 */
@Component({
  selector: 'app-detail-layout',
  template: `
    <div class="frame">
      <div class="card"><ng-content select="[card]" /></div>
      <p class="meta">
        @if (releaseDate()) {
          Release Date: {{ releaseDate() }}<br />
        }
        <span class="listen">
          {{ deezerLabel() }}
          <a [href]="deezerUrl()" target="_blank" rel="noopener noreferrer">
            <img src="assets/deezer-logo.webp" width="30" height="30" alt="Deezer" />
          </a>
        </span>
      </p>
      <section class="panel" [attr.aria-label]="panelLabel()"><ng-content /></section>
    </div>
  `,
  styleUrl: './detail-layout.scss',
})
export class DetailLayout {
  readonly deezerUrl = input.required<string>();
  readonly deezerLabel = input.required<string>();
  readonly panelLabel = input.required<string>();
  readonly releaseDate = input<string | null>(null);
}
