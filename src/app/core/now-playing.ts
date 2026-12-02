import { Injectable, signal } from '@angular/core';

/** Which audio preview is playing, so starting one pauses the others. */
@Injectable({ providedIn: 'root' })
export class NowPlaying {
  private nextId = 0;
  private readonly playing = signal<number | null>(null);
  readonly current = this.playing.asReadonly();

  /** A unique id for each player on the page. */
  register(): number {
    return ++this.nextId;
  }

  start(id: number): void {
    this.playing.set(id);
  }

  stop(id: number): void {
    if (this.playing() === id) this.playing.set(null);
  }
}
