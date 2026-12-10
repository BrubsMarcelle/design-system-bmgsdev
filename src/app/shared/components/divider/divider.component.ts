import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type DividerOrientation = 'horizontal' | 'vertical';
export type DividerVariant = 'solid' | 'dashed';
export type DividerLabelAlign = 'center' | 'left';

@Component({
  selector: 'ds-divider',
  templateUrl: './divider.component.html',
  styleUrl: './divider.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'separator',
    '[attr.aria-orientation]': 'orientation()',
    '[class]': 'hostClass()',
  },
})
export class DsDividerComponent {
  readonly orientation = input<DividerOrientation>('horizontal');
  readonly variant = input<DividerVariant>('solid');
  readonly label = input<string | null>(null);
  readonly labelAlign = input<DividerLabelAlign>('center');

  protected readonly hostClass = computed(() =>
    this.orientation() === 'vertical' ? 'ds-divider-host ds-divider-host--vertical' : 'ds-divider-host',
  );
}
