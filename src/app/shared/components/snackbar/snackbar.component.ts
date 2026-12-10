import { ChangeDetectionStrategy, Component, effect, input, model, output } from '@angular/core';

export type SnackbarPosition = 'inline' | 'bottom-center' | 'bottom-left' | 'bottom-right';

@Component({
  selector: 'ds-snackbar',
  templateUrl: './snackbar.component.html',
  styleUrl: './snackbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsSnackbarComponent {
  readonly message = input.required<string>();
  readonly actionLabel = input<string | null>(null);
  readonly dismissible = input<boolean>(true);
  readonly open = model<boolean>(false);
  readonly position = input<SnackbarPosition>('bottom-center');
  readonly durationMs = input<number>(0);

  readonly actionClick = output<void>();
  readonly dismissed = output<void>();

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
