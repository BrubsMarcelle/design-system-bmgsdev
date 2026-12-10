import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';

export type BreadcrumbSeparator = 'chevron' | 'slash';

export interface DsBreadcrumbItem {
  readonly id: string;
  readonly label: string;
  readonly href?: string;
  readonly icon?: string;
  readonly disabled?: boolean;
}

type BreadcrumbToken =
  | { readonly kind: 'item'; readonly item: DsBreadcrumbItem; readonly isLast: boolean }
  | { readonly kind: 'ellipsis' };

@Component({
  selector: 'ds-breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrl: './breadcrumb.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsBreadcrumbComponent {
  readonly items = input.required<readonly DsBreadcrumbItem[]>();
  readonly separator = input<BreadcrumbSeparator>('chevron');
  readonly maxItems = input<number | null>(null);
  readonly ariaLabel = input<string>('Navegação estrutural');

  readonly itemClick = output<DsBreadcrumbItem>();

  protected readonly expanded = signal(false);

  protected readonly tokens = computed<readonly BreadcrumbToken[]>(() => {
    const list = this.items();
    const cap = this.maxItems();
    const shouldTruncate = cap !== null && cap >= 3 && !this.expanded() && list.length > cap;

    if (!shouldTruncate) {
      return list.map((item, idx) => ({
        kind: 'item',
        item,
        isLast: idx === list.length - 1,
      }));
    }

    const tailCount = Math.max(1, cap - 1);
    const tail = list.slice(list.length - tailCount);
    return [
      { kind: 'item', item: list[0], isLast: false },
      { kind: 'ellipsis' },
      ...tail.map((item, idx) => ({
        kind: 'item' as const,
        item,
        isLast: idx === tail.length - 1,
      })),
    ];
  });

  protected onSelect(item: DsBreadcrumbItem, event: MouseEvent): void {
    if (item.disabled) {
      event.preventDefault();
      return;
    }
    if (!item.href) {
      event.preventDefault();
    }
    this.itemClick.emit(item);
  }

  protected expandAll(): void {
    this.expanded.set(true);
  }
}
