import { Routes } from '@angular/router';
import { HomePage } from './pages/home/home-page';

// Page URLs are kept from the first version (/track?id=…&type=track) so old links still work.
// Pages other than home are loaded on demand.
export const routes: Routes = [
  { path: '', component: HomePage, title: 'Musicpedia' },
  {
    path: 'search',
    loadComponent: () => import('./pages/search/search-page').then((m) => m.SearchPage),
    title: 'Search · Musicpedia',
  },
  {
    path: 'track',
    loadComponent: () => import('./pages/track/track-page').then((m) => m.TrackPage),
    title: 'Track · Musicpedia',
  },
  {
    path: 'album',
    loadComponent: () => import('./pages/album/album-page').then((m) => m.AlbumPage),
    title: 'Album · Musicpedia',
  },
  {
    path: 'artist',
    loadComponent: () => import('./pages/artist/artist-page').then((m) => m.ArtistPage),
    title: 'Artist · Musicpedia',
  },
  { path: '**', redirectTo: '' },
];
