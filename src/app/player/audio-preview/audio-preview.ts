import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import WaveSurfer from 'wavesurfer.js';
import { NowPlaying } from '../../core/now-playing';

const formatTime = (seconds: number): string => {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};

/**
 * Play/pause button, waveform and timer for a 30-second Deezer preview.
 *
 * The waveform is only downloaded and drawn once the player scrolls near the screen: a results
 * page has 25 of them. Starting one preview pauses any other (see NowPlaying).
 */
@Component({
  selector: 'app-audio-preview',
  templateUrl: './audio-preview.html',
  styleUrl: './audio-preview.scss',
})
export class AudioPreview {
  readonly src = input.required<string>();
  /** What is playing, for screen readers: "Play preview of …". */
  readonly label = input('');
  readonly playingChange = output<boolean>();

  private readonly nowPlaying = inject(NowPlaying);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly waveContainer = viewChild.required<ElementRef<HTMLElement>>('wave');
  private readonly id = this.nowPlaying.register();
  private readonly nearScreen = signal(false);
  private wave: WaveSurfer | null = null;

  protected readonly ready = signal(false);
  protected readonly failed = signal(false);
  protected readonly playing = signal(false);
  protected readonly time = signal('0:30');

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            this.nearScreen.set(true);
            observer.disconnect();
          }
        },
        { rootMargin: '300px' },
      );
      observer.observe(this.host.nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });

    // (Re)create the waveform when the player is near the screen or its preview changes.
    effect((onCleanup) => {
      const src = this.src();
      if (!this.nearScreen() || !src) return;
      untracked(() => this.createWave(src));
      onCleanup(() => this.destroyWave());
    });

    // Another preview started: pause this one.
    effect(() => {
      const current = this.nowPlaying.current();
      if (current !== this.id && untracked(this.playing)) {
        this.wave?.pause();
      }
    });
  }

  protected toggle(): void {
    if (!this.wave || !this.ready()) return;
    if (this.playing()) {
      this.wave.pause();
    } else {
      this.nowPlaying.start(this.id);
      this.wave.play().catch(() => this.setPlaying(false));
    }
  }

  private createWave(src: string): void {
    this.ready.set(false);
    this.failed.set(false);

    const wave = WaveSurfer.create({
      container: this.waveContainer().nativeElement,
      url: src,
      height: 24,
      waveColor: '#ffffff',
      progressColor: '#1d105a',
      cursorWidth: 0,
      barWidth: 2,
      barGap: 1.5,
      barRadius: 2,
      normalize: true,
      hideScrollbar: true,
    });

    wave.on('ready', (duration) => {
      this.ready.set(true);
      this.time.set(formatTime(duration));
    });
    wave.on('timeupdate', (seconds) => this.time.set(formatTime(seconds)));
    wave.on('play', () => this.setPlaying(true));
    wave.on('pause', () => this.setPlaying(false));
    wave.on('finish', () => {
      this.setPlaying(false);
      this.time.set(formatTime(wave.getDuration()));
    });
    wave.on('error', () => {
      this.ready.set(false);
      this.failed.set(true);
    });

    this.wave = wave;
  }

  private destroyWave(): void {
    this.wave?.destroy();
    this.wave = null;
    this.setPlaying(false);
  }

  private setPlaying(playing: boolean): void {
    if (playing === this.playing()) return;
    this.playing.set(playing);
    this.playingChange.emit(playing);
    if (!playing) this.nowPlaying.stop(this.id);
  }
}
