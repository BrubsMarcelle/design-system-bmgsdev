import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type SpinSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'ds-spin',
  templateUrl: './spin.component.html',
  styleUrl: './spin.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'status',
    'aria-live': 'polite',
    '[class]': 'hostClass()',
    '[attr.aria-label]': 'label() ? null : ariaLabel()',
  },
})
export class DsSpinComponent {
  readonly size = input<SpinSize>('md');
  readonly label = input<string | null>(null);
  readonly ariaLabel = input<string>('Carregando');
  readonly inline = input<boolean>(false);

  protected readonly hostClass = computed(() =>
    this.inline() ? 'ds-spin-host ds-spin-host--inline' : 'ds-spin-host',
  );
}
