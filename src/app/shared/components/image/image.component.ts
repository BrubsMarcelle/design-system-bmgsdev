import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';

export type ImageRatio = '1x1' | '4x3' | '16x9' | 'full' | 'auto';
export type ImageFit = 'cover' | 'contain';
export type ImageLoadState = 'empty' | 'loading' | 'loaded' | 'error';

@Component({
  selector: 'ds-image',
  templateUrl: './image.component.html',
  styleUrl: './image.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsImageComponent {
  readonly src = input<string | null>(null);
  readonly alt = input<string>('');
  readonly ratio = input<ImageRatio>('1x1');
  readonly fit = input<ImageFit>('cover');
  readonly placeholderIcon = input<string>('image');
  readonly placeholderLabel = input<string | null>(null);
  readonly loading = input<'lazy' | 'eager'>('lazy');

  protected readonly loadState = signal<ImageLoadState>('empty');

  protected readonly frameClass = computed(
    () => `ds-image-frame ds-image-frame--${this.ratio()}`,
  );

  constructor() {
    effect(() => {
      const currentSrc = this.src();
      this.loadState.set(currentSrc ? 'loading' : 'empty');
    });
  }

  protected onLoad(): void {
    this.loadState.set('loaded');
  }

  protected onError(): void {
    this.loadState.set('error');
  }
}
