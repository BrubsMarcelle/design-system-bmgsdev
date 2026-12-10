import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { DsSpinComponent } from '../spin/spin.component';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonType = 'button' | 'submit' | 'reset';

@Component({
  selector: 'ds-button',
  imports: [DsSpinComponent],
  templateUrl: './button.component.html',
  styleUrl: './button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.ds-button-host--full]': 'fullWidth()',
  },
})
export class DsButtonComponent {
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<ButtonSize>('md');
  readonly type = input<ButtonType>('button');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly iconLeft = input<string | null>(null);
  readonly iconRight = input<string | null>(null);
  readonly iconOnly = input<boolean>(false);
  readonly fullWidth = input<boolean>(false);
  readonly ariaLabel = input<string | null>(null);
  readonly ariaExpanded = input<boolean | null>(null);
  readonly ariaPressed = input<boolean | null>(null);

  readonly clicked = output<MouseEvent>();

  protected readonly isDisabled = computed(() => this.disabled() || this.loading());

  protected readonly btnClass = computed(() => {
    const classes = ['ds-btn', `ds-btn--${this.variant()}`, `ds-btn--${this.size()}`];
    if (this.iconOnly()) {
      classes.push('ds-btn--icon-only');
    }
    if (this.fullWidth()) {
      classes.push('ds-btn--full');
    }
    if (this.loading()) {
      classes.push('ds-btn--loading');
    }
    return classes.join(' ');
  });

  protected onClick(event: MouseEvent): void {
    if (this.isDisabled()) {
      event.preventDefault();
      return;
    }
    this.clicked.emit(event);
  }
}
