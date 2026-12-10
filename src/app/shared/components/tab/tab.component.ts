import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  model,
  output,
  viewChildren,
} from '@angular/core';

export interface DsTabItem {
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
  readonly disabled?: boolean;
  readonly badge?: string | number;
}

@Component({
  selector: 'ds-tab',
  templateUrl: './tab.component.html',
  styleUrl: './tab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsTabComponent {
  readonly items = input.required<readonly DsTabItem[]>();
  readonly activeTabId = model<string>('');
  readonly ariaLabel = input<string>('Abas de navegação');

  readonly tabChange = output<string>();

  private readonly tabButtons = viewChildren<ElementRef<HTMLButtonElement>>('tabBtn');

  protected readonly resolvedActiveId = computed(() => {
    const current = this.activeTabId();
    const list = this.items();
    if (current && list.some((item) => item.id === current && !item.disabled)) {
      return current;
    }
    return list.find((item) => !item.disabled)?.id ?? list[0]?.id ?? '';
  });

  protected selectTab(item: DsTabItem): void {
    if (item.disabled || item.id === this.resolvedActiveId()) {
      return;
    }
    this.activeTabId.set(item.id);
    this.tabChange.emit(item.id);
  }

  protected onKeydown(event: KeyboardEvent, currentIndex: number): void {
    const list = this.items();
    const enabledIndices = list
      .map((item, idx) => (!item.disabled ? idx : -1))
      .filter((idx) => idx !== -1);

    if (enabledIndices.length === 0) {
      return;
    }

    let targetIndex: number | null = null;
    const pos = enabledIndices.indexOf(currentIndex);

    switch (event.key) {
      case 'ArrowRight':
        targetIndex = enabledIndices[(pos + 1) % enabledIndices.length];
        break;
      case 'ArrowLeft':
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
    const targetItem = list[targetIndex];
    if (!targetItem) {
      return;
    }
    this.activeTabId.set(targetItem.id);
    this.tabChange.emit(targetItem.id);
    this.tabButtons()[targetIndex]?.nativeElement.focus();
  }
}
