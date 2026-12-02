import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { Footer } from './layout/footer/footer';
import { Navbar } from './layout/navbar/navbar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Footer],
  template: `
    <div class="content">
      @if (!isHome()) {
        <app-navbar />
      }
      <main>
        <router-outlet />
      </main>
    </div>
    <app-footer [raised]="!isHome()" />
  `,
  styles: `
    :host {
      display: grid;
      grid-template-rows: 1fr auto;
      row-gap: 1rem;
      min-height: 100vh;
    }

    .content {
      display: grid;
      grid-template-rows: auto 1fr;
      width: 85%;
      margin: 0 auto;
    }

    @media (max-width: 870px) {
      .content {
        width: 100%;
      }
    }
  `,
})
export class App {
  private readonly router = inject(Router);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** The home page has its own big search bar, so it hides the navbar. */
  protected readonly isHome = computed(() => this.url().split(/[?#]/)[0] === '/');
}
