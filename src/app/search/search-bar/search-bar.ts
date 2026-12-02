import { Component, inject, input, linkedSignal } from '@angular/core';
import { Router } from '@angular/router';
import { ITEM_KINDS, ItemKind, isItemKind } from '../../core/music';
import { SearchHistory } from '../../core/search-history';

let nextId = 0;

@Component({
  selector: 'app-search-bar',
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.scss',
  host: { '[class.compact]': 'compact()' },
})
export class SearchBar {
  private readonly router = inject(Router);
  private readonly history = inject(SearchHistory);

  /** The smaller bar in the navbar. */
  readonly compact = input(false);

  protected readonly kinds = ITEM_KINDS;
  protected readonly id = `search-${++nextId}`;

  // Start from the last search and follow it when another search happens elsewhere.
  protected readonly query = linkedSignal(() => this.history.last()?.query ?? '');
  protected readonly kind = linkedSignal<ItemKind>(() => this.history.last()?.kind ?? 'track');

  protected placeholder(kind: ItemKind): string {
    return `search for ${/^[aeiou]/.test(kind) ? 'an' : 'a'} ${kind}`;
  }

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected onKind(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (isItemKind(value)) this.kind.set(value);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const query = this.query().trim();
    if (!query) return;
    // The router encodes the parameters, so "&", "#" or "?" in a search are safe.
    this.router.navigate(['/search'], { queryParams: { t: this.kind(), q: query } });
  }
}
