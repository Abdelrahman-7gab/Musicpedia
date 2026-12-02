import { Signal, computed } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Observable, catchError, map, of, startWith, switchMap } from 'rxjs';

export type Loadable<T> =
  | { readonly status: 'idle' }
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly value: T }
  | { readonly status: 'error' };

const IDLE = { status: 'idle' } as const;
const LOADING = { status: 'loading' } as const;
const ERROR = { status: 'error' } as const;

/**
 * Loads `fetch(key)` whenever `key` changes and exposes the result as a signal. A newer key
 * cancels the request for an older one. `key` returns `undefined` for "nothing to load yet"
 * (idle) and `null` for "nothing valid to load" (error, e.g. a bad id in the URL).
 *
 * Call it from a field initializer or constructor (it needs an injection context).
 */
export function loadable<K, T>(
  key: () => K | null | undefined,
  fetch: (key: K) => Observable<T>,
): Signal<Loadable<T>> {
  const keys = toObservable(computed(key));
  const states = keys.pipe(
    switchMap((k): Observable<Loadable<T>> => {
      if (k === undefined) return of(IDLE);
      if (k === null) return of(ERROR);
      return fetch(k).pipe(
        map((value) => ({ status: 'ready', value }) as const),
        startWith(LOADING),
        catchError(() => of(ERROR)),
      );
    }),
  );
  return toSignal(states, { initialValue: LOADING });
}

/** Reads a positive integer id from a query parameter; null when it is missing or invalid. */
export function parseId(value: string | undefined): number | null {
  return value && /^[1-9]\d{0,14}$/.test(value) ? Number(value) : null;
}
