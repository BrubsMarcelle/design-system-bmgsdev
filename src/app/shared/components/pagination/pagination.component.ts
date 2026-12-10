import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';

type PageToken = number | 'ellipsis-left' | 'ellipsis-right';

@Component({
  selector: 'ds-pagination',
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsPaginationComponent {
  readonly currentPage = model<number>(1);
  readonly totalItems = input<number>(0);
  readonly totalPages = input<number | null>(null);
  readonly pageSize = model<number>(25);
  readonly pageSizeOptions = input<readonly number[]>([10, 25, 50, 100]);
  readonly showPageSizeSelector = input<boolean>(true);
  readonly compact = input<boolean>(false);
  readonly siblingCount = input<number>(1);
  readonly ariaLabel = input<string>('Paginação');

  readonly pageChange = output<number>();

  protected readonly resolvedTotalPages = computed(() => {
    const explicit = this.totalPages();
    if (explicit !== null) {
      return Math.max(1, Math.floor(explicit));
    }
    const size = Math.max(1, this.pageSize());
    return Math.max(1, Math.ceil(this.totalItems() / size));
  });

  protected readonly clampedPage = computed(() =>
    Math.min(Math.max(1, this.currentPage()), this.resolvedTotalPages()),
  );

  protected readonly tokens = computed<readonly PageToken[]>(() => {
    const total = this.resolvedTotalPages();
    const current = this.clampedPage();
    const siblings = Math.max(0, this.siblingCount());
    const totalVisibleNumbers = siblings * 2 + 5;

    if (total <= totalVisibleNumbers) {
      return Array.from({ length: total }, (_, idx) => idx + 1);
    }

    const leftSibling = Math.max(current - siblings, 1);
    const rightSibling = Math.min(current + siblings, total);
    const showLeftEllipsis = leftSibling > 2;
    const showRightEllipsis = rightSibling < total - 1;

    if (!showLeftEllipsis && showRightEllipsis) {
      const leftCount = 3 + 2 * siblings;
      return [
        ...Array.from({ length: leftCount }, (_, idx) => idx + 1),
        'ellipsis-right',
        total,
      ];
    }

    if (showLeftEllipsis && !showRightEllipsis) {
      const rightCount = 3 + 2 * siblings;
      const start = total - rightCount + 1;
      return [
        1,
        'ellipsis-left',
        ...Array.from({ length: rightCount }, (_, idx) => start + idx),
      ];
    }

    const middleCount = rightSibling - leftSibling + 1;
    return [
      1,
      'ellipsis-left',
      ...Array.from({ length: middleCount }, (_, idx) => leftSibling + idx),
      'ellipsis-right',
      total,
    ];
  });

  protected goToPage(page: number): void {
    const clamped = Math.min(Math.max(1, page), this.resolvedTotalPages());
    if (clamped === this.clampedPage()) {
      return;
    }
    this.currentPage.set(clamped);
    this.pageChange.emit(clamped);
  }

  protected onPageSizeSelect(event: Event): void {
    const selectEl = event.target as HTMLSelectElement;
    const nextSize = Number(selectEl.value);
    if (!Number.isFinite(nextSize) || nextSize <= 0) {
      return;
    }
    this.pageSize.set(nextSize);
    this.currentPage.set(1);
    this.pageChange.emit(1);
  }
}
