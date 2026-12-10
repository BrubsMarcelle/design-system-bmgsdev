import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type ResultStatus = 'success' | 'info' | 'warning' | 'error';

@Component({
  selector: 'ds-result',
  templateUrl: './result.component.html',
  styleUrl: './result.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsResultComponent {
  readonly status = input<ResultStatus>('info');
  readonly title = input.required<string>();
  readonly description = input<string | null>(null);
  readonly icon = input<string | null>(null);

  protected readonly resolvedIcon = computed(() => {
    const custom = this.icon();
    if (custom) {
      return custom;
    }
    switch (this.status()) {
      case 'success':
        return 'task_alt';
      case 'warning':
        return 'warning';
      case 'error':
        return 'gpp_bad';
      default:
        return 'info';
    }
  });
}
