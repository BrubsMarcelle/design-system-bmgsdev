import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type SkeletonVariant = 'text' | 'circle' | 'rect';

@Component({
  selector: 'ds-skeleton',
  templateUrl: './skeleton.component.html',
  styleUrl: './skeleton.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'status',
    'aria-busy': 'true',
    '[attr.aria-label]': 'ariaLabel()',
  },
})
export class DsSkeletonComponent {
  readonly variant = input<SkeletonVariant>('text');
  readonly width = input<string>('100%');
  readonly height = input<string | null>(null);
  readonly lines = input<number>(1);
  readonly animated = input<boolean>(true);
  readonly ariaLabel = input<string>('Carregando conteúdo');

  protected readonly lineItems = computed(() => {
    const count = Math.max(1, Math.floor(this.lines()));
    return Array.from({ length: count }, (_, index) => index);
  });

  protected readonly resolvedHeight = computed(() => {
    const explicit = this.height();
    if (explicit) {
      return explicit;
    }
    switch (this.variant()) {
      case 'circle':
        return '44px';
      case 'rect':
        return '56px';
      default:
        return '14px';
    }
  });

  protected readonly resolvedWidth = computed(() => {
    if (this.variant() === 'circle' && this.width() === '100%') {
      return this.resolvedHeight();
    }
    return this.width();
  });

  protected lineWidth(index: number, total: number): string {
    if (total > 1 && index === total - 1 && this.width() === '100%') {
      return '75%';
    }
    return this.resolvedWidth();
  }
}
