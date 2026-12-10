import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

@Component({
  selector: 'ds-alert',
  templateUrl: './alert.component.html',
  styleUrl: './alert.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsAlertComponent {
  readonly variant = input<AlertVariant>('info');
  readonly title = input<string | null>(null);
  readonly description = input<string | null>(null);
  readonly icon = input<string | null>(null);
  readonly dismissible = input<boolean>(true);
  readonly open = model<boolean>(true);

  readonly dismissed = output<void>();

  protected readonly resolvedIcon = computed(() => {
    const custom = this.icon();
    if (custom) {
      return custom;
    }
    switch (this.variant()) {
      case 'success':
        return 'check_circle';
      case 'warning':
        return 'warning';
      case 'error':
        return 'error';
      default:
        return 'info';
    }
  });

  protected readonly ariaRole = computed(() =>
    this.variant() === 'error' || this.variant() === 'warning' ? 'alert' : 'status',
  );

  protected dismiss(): void {
    this.open.set(false);
    this.dismissed.emit();
  }
}
