import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  model,
  output,
} from '@angular/core';

export type PopoverPlacement = 'top' | 'bottom' | 'left' | 'right';

@Component({
  selector: 'ds-popover',
  templateUrl: './popover.component.html',
  styleUrl: './popover.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class DsPopoverComponent {
  private readonly hostRef = inject(ElementRef<HTMLElement>);

  readonly title = input<string | null>(null);
  readonly content = input<string | null>(null);
  readonly placement = input<PopoverPlacement>('bottom');
  readonly open = model<boolean>(false);
  readonly closeOnOutsideClick = input<boolean>(true);

  readonly opened = output<void>();
  readonly closed = output<void>();

  protected toggle(): void {
    const next = !this.open();
    this.open.set(next);
    if (next) {
      this.opened.emit();
    } else {
      this.closed.emit();
    }
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.open() || !this.closeOnOutsideClick()) {
      return;
    }
    const target = event.target as Node | null;
    if (target && !this.hostRef.nativeElement.contains(target)) {
      this.open.set(false);
      this.closed.emit();
    }
  }

  protected onEscape(): void {
    if (this.open()) {
      this.open.set(false);
      this.closed.emit();
    }
  }
}
