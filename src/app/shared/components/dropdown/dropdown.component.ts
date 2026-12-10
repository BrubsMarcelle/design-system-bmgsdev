import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  model,
  output,
  viewChild,
  viewChildren,
} from '@angular/core';
import { type ButtonVariant, DsButtonComponent } from '../button/button.component';

export type DropdownAlign = 'start' | 'end';

export interface DsDropdownItem {
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
  readonly disabled?: boolean;
  readonly danger?: boolean;
  readonly dividerBefore?: boolean;
}

@Component({
  selector: 'ds-dropdown',
  imports: [DsButtonComponent],
  templateUrl: './dropdown.component.html',
  styleUrl: './dropdown.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class DsDropdownComponent {
  private readonly hostRef = inject(ElementRef<HTMLElement>);

  readonly label = input<string>('Opções');
  readonly items = input.required<readonly DsDropdownItem[]>();
  readonly selectedId = model<string | null>(null);
  readonly variant = input<ButtonVariant>('outline');
  readonly align = input<DropdownAlign>('start');
  readonly disabled = input<boolean>(false);
  readonly open = model<boolean>(false);
  readonly ariaLabel = input<string | null>(null);

  readonly itemSelected = output<DsDropdownItem>();

  private readonly triggerRef = viewChild('triggerBtn', { read: ElementRef });
  private readonly menuItemRefs = viewChildren<ElementRef<HTMLButtonElement>>('menuItem');

  protected toggleMenu(): void {
    if (this.disabled()) {
      return;
    }
    const next = !this.open();
    this.open.set(next);
    if (next) {
      queueMicrotask(() => {
        const firstEnabled = this.menuItemRefs().find((ref) => !ref.nativeElement.disabled);
        firstEnabled?.nativeElement.focus();
      });
    }
  }

  protected selectItem(item: DsDropdownItem): void {
    if (item.disabled) {
      return;
    }
    this.selectedId.set(item.id);
    this.itemSelected.emit(item);
    this.closeMenu(true);
  }

  protected onMenuKeydown(event: KeyboardEvent, currentIndex: number): void {
    const refs = this.menuItemRefs();
    const list = this.items();
    const enabledIndices = list
      .map((item, idx) => (!item.disabled ? idx : -1))
      .filter((idx) => idx !== -1);

    if (enabledIndices.length === 0) {
      return;
    }

    const pos = enabledIndices.indexOf(currentIndex);
    let targetIndex: number | null = null;

    switch (event.key) {
      case 'ArrowDown':
        targetIndex = enabledIndices[(pos + 1) % enabledIndices.length];
        break;
      case 'ArrowUp':
        targetIndex = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
        break;
      case 'Home':
        targetIndex = enabledIndices[0];
        break;
      case 'End':
        targetIndex = enabledIndices[enabledIndices.length - 1];
        break;
      default:
        return;
    }

    event.preventDefault();
    refs[targetIndex]?.nativeElement.focus();
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.open()) {
      return;
    }
    const target = event.target as Node | null;
    if (target && !this.hostRef.nativeElement.contains(target)) {
      this.open.set(false);
    }
  }

  protected onEscape(): void {
    if (this.open()) {
      this.closeMenu(true);
    }
  }

  private closeMenu(restoreFocus: boolean): void {
    this.open.set(false);
    if (restoreFocus) {
      const btn = this.triggerRef()?.nativeElement.querySelector('button') as HTMLButtonElement | null;
      btn?.focus();
    }
  }
}
