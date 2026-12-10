import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type ProgressVariant = 'linear' | 'circular';
export type ProgressTone = 'primary' | 'success' | 'warning' | 'danger';

@Component({
  selector: 'ds-progress',
  templateUrl: './progress.component.html',
  styleUrl: './progress.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsProgressComponent {
  readonly variant = input<ProgressVariant>('linear');
  readonly value = input<number>(0);
  readonly max = input<number>(100);
  readonly indeterminate = input<boolean>(false);
  readonly tone = input<ProgressTone>('primary');
  readonly showLabel = input<boolean>(true);
  readonly label = input<string | null>(null);
  readonly size = input<number>(64);
  readonly ariaLabel = input<string>('Progresso');

  protected readonly ringRadius = 22;
  protected readonly ringCircumference = 2 * Math.PI * this.ringRadius;

  protected readonly percent = computed(() => {
    const cap = Math.max(1, this.max());
    const raw = (this.value() / cap) * 100;
    return Math.round(Math.min(100, Math.max(0, raw)));
  });

  protected readonly strokeDashoffset = computed(() => {
    const ratio = this.percent() / 100;
    return this.ringCircumference * (1 - ratio);
  });
}
