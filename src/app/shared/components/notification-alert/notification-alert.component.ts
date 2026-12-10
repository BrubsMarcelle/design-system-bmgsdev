import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  model,
  output,
} from '@angular/core';

export type NotificationTone = 'info' | 'success' | 'warning' | 'error';
export type NotificationPosition =
  | 'inline'
  | 'top-right'
  | 'top-left'
  | 'bottom-right'
  | 'bottom-left';

@Component({
  selector: 'ds-notification-alert',
  templateUrl: './notification-alert.component.html',
  styleUrl: './notification-alert.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsNotificationAlertComponent {
  readonly tone = input<NotificationTone>('info');
  readonly title = input.required<string>();
  readonly message = input<string | null>(null);
  readonly icon = input<string | null>(null);
  readonly actionLabel = input<string | null>(null);
  readonly dismissible = input<boolean>(true);
  readonly open = model<boolean>(true);
  readonly position = input<NotificationPosition>('inline');
  readonly durationMs = input<number>(0);

  readonly actionClick = output<void>();
  readonly dismissed = output<void>();

  protected readonly resolvedIcon = computed(() => {
    const custom = this.icon();
    if (custom) {
      return custom;
    }
    switch (this.tone()) {
      case 'success':
        return 'check_circle';
      case 'warning':
        return 'warning';
      case 'error':
        return 'error';
      default:
        return 'notifications';
    }
  });

  constructor() {
    effect((onCleanup) => {
      const isOpen = this.open();
      const ms = this.durationMs();
      if (!isOpen || ms <= 0) {
        return;
      }
      const timer = setTimeout(() => this.dismiss(), ms);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected onAction(): void {
    this.actionClick.emit();
  }

  protected dismiss(): void {
    this.open.set(false);
    this.dismissed.emit();
  }
}
