import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SearchHistory } from '../../core/search-history';
import { SearchBar } from '../../search/search-bar/search-bar';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, SearchBar],
  template: `
    <nav class="navbar">
      <a class="logo" [routerLink]="back().path" [queryParams]="back().queryParams" aria-label="Back to results">
        <img src="assets/head.webp" width="376" height="96" alt="Musicpedia" />
      </a>
      <app-search-bar [compact]="true" />
    </nav>
  `,
  styles: `
    .navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      min-height: 6.5rem;
      padding-right: 1rem;
      background: linear-gradient(to left, var(--teal), transparent);
    }

    .logo img {
      display: block;
      width: auto;
      max-width: 100%;
      height: 6rem;
    }

    app-search-bar {
      margin-top: 18px;
    }

    @media (max-width: 768px) {
      .navbar {
        flex-direction: column;
        padding: 0 0 0.5rem;
      }

      app-search-bar {
        margin-top: 0;
      }
    }
  `,
})
export class Navbar {
  private readonly history = inject(SearchHistory);

  /** The logo leads back to the last results, or home if nothing was searched yet. */
  protected readonly back = computed(() => {
    const target = this.history.backTarget();
    return target
      ? { path: ['/search'], queryParams: { t: target.kind, q: target.query } }
      : { path: ['/'], queryParams: {} };
  });
}
