import { Injectable, computed, signal } from '@angular/core';
import { ItemKind } from './music';

export interface SearchQuery {
  readonly kind: ItemKind;
  readonly query: string;
}

/**
 * Remembers the last search (to prefill the search bar) and the last item opened, so the logo
 * in the navbar can lead back to results: the last search, or a search for what is on screen.
 */
@Injectable({ providedIn: 'root' })
export class SearchHistory {
  private readonly lastSearch = signal<SearchQuery | null>(null);
  private readonly lastViewed = signal<SearchQuery | null>(null);

  readonly last = this.lastSearch.asReadonly();
  readonly backTarget = computed(() => this.lastSearch() ?? this.lastViewed());

  searched(search: SearchQuery): void {
    this.lastSearch.set(search);
  }

  viewed(kind: ItemKind, name: string): void {
    this.lastViewed.set({ kind, query: name });
  }
}
