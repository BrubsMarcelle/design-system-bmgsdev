import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';

export type ModalSize = 'sm' | 'md' | 'lg';

let nextModalId = 0;

@Component({
  selector: 'ds-modal',
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class DsModalComponent {
  private readonly document = inject(DOCUMENT);
  private readonly uid = `ds-modal-title-${++nextModalId}`;

  readonly open = model<boolean>(false);
  readonly title = input.required<string>();
  readonly size = input<ModalSize>('md');
  readonly closable = input<boolean>(true);
  readonly closeOnBackdrop = input<boolean>(true);
  readonly closeOnEscape = input<boolean>(true);

  readonly closed = output<void>();

  private readonly dialogRef = viewChild<ElementRef<HTMLElement>>('dialogEl');
  private previousActiveElement: HTMLElement | null = null;
  protected readonly titleId = this.uid;

  constructor() {
    effect(() => {
      const isOpen = this.open();
      if (isOpen) {
        this.previousActiveElement = this.document.activeElement as HTMLElement | null;
        queueMicrotask(() => {
          const dialog = this.dialogRef()?.nativeElement;
          if (!dialog) {
            return;
          }
          const focusables = this.getFocusableElements(dialog);
          (focusables[0] ?? dialog).focus();
        });
      } else if (this.previousActiveElement) {
        const toRestore = this.previousActiveElement;
        this.previousActiveElement = null;
        queueMicrotask(() => toRestore.focus());
      }
    });
  }

  protected onBackdropClick(): void {
    if (this.closeOnBackdrop()) {
      this.close();
    }
  }

  protected onEscape(): void {
    if (this.open() && this.closeOnEscape()) {
      this.close();
    }
  }

  protected onDialogKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Tab') {
      return;
    }
    const dialog = this.dialogRef()?.nativeElement;
    if (!dialog) {
      return;
    }
    const focusables = this.getFocusableElements(dialog);
    if (focusables.length === 0) {
      event.preventDefault();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = this.document.activeElement;

    if (event.shiftKey && (active === first || active === dialog)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  protected close(): void {
    this.open.set(false);
    this.closed.emit();
  }

  private getFocusableElements(container: HTMLElement): HTMLElement[] {
    const selector =
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.from(container.querySelectorAll<HTMLElement>(selector));
  }
}
