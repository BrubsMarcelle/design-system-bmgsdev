import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { DsCheckboxComponent } from '../checkbox/checkbox.component';

export type TableColumnAlign = 'left' | 'center' | 'right';
export type TableSortDirection = 'asc' | 'desc' | null;

export interface DsTableSortState {
  readonly key: string;
  readonly direction: TableSortDirection;
}

export interface DsTableColumn {
  readonly key: string;
  readonly label: string;
  readonly sortable?: boolean;
  readonly align?: TableColumnAlign;
  readonly width?: string;
  readonly monospace?: boolean;
}

export type DsTableRow = Readonly<Record<string, unknown>> & {
  readonly id: string;
};

@Component({
  selector: 'ds-table',
  imports: [DsCheckboxComponent],
  templateUrl: './table.component.html',
  styleUrl: './table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsTableComponent {
  readonly columns = input.required<readonly DsTableColumn[]>();
  readonly rows = input.required<readonly DsTableRow[]>();
  readonly selectable = input<boolean>(false);
  readonly selectedIds = model<readonly string[]>([]);
  readonly sort = model<DsTableSortState>({ key: '', direction: null });
  readonly striped = input<boolean>(true);
  readonly emptyText = input<string>('Nenhum registro encontrado.');
  readonly caption = input<string | null>(null);

  readonly selectionChange = output<readonly string[]>();
  readonly rowClick = output<DsTableRow>();

  protected readonly sortedRows = computed(() => {
    const list = this.rows();
    const { key, direction } = this.sort();
    if (!key || !direction) {
      return list;
    }

    const factor = direction === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      const va = a[key];
      const vb = b[key];
      if (typeof va === 'number' && typeof vb === 'number') {
        return (va - vb) * factor;
      }
      return String(va ?? '').localeCompare(String(vb ?? ''), undefined, { numeric: true }) * factor;
    });
  });

  protected readonly allSelected = computed(() => {
    const list = this.rows();
    const selected = this.selectedIds();
    return list.length > 0 && list.every((row) => selected.includes(row.id));
  });

  protected readonly someSelected = computed(() => {
    const list = this.rows();
    const selected = this.selectedIds();
    const count = list.filter((row) => selected.includes(row.id)).length;
    return count > 0 && count < list.length;
  });

  protected isRowSelected(id: string): boolean {
    return this.selectedIds().includes(id);
  }

  protected toggleAll(checked: boolean): void {
    const next = checked ? this.rows().map((row) => row.id) : [];
    this.selectedIds.set(next);
    this.selectionChange.emit(next);
  }

  protected toggleRow(id: string, checked: boolean): void {
    const current = this.selectedIds();
    const next = checked
      ? current.includes(id)
        ? current
        : [...current, id]
      : current.filter((x) => x !== id);
    this.selectedIds.set(next);
    this.selectionChange.emit(next);
  }

  protected toggleSort(col: DsTableColumn): void {
    if (!col.sortable) {
      return;
    }
    const current = this.sort();
    let nextDirection: TableSortDirection = 'asc';
    if (current.key === col.key) {
      nextDirection = current.direction === 'asc' ? 'desc' : current.direction === 'desc' ? null : 'asc';
    }
    const next: DsTableSortState = {
      key: nextDirection ? col.key : '',
      direction: nextDirection,
    };
    this.sort.set(next);
  }

  protected ariaSort(col: DsTableColumn): 'ascending' | 'descending' | 'none' | null {
    if (!col.sortable) {
      return null;
    }
    const current = this.sort();
    if (current.key !== col.key || !current.direction) {
      return 'none';
    }
    return current.direction === 'asc' ? 'ascending' : 'descending';
  }

  protected sortIcon(col: DsTableColumn): string {
    const current = this.sort();
    if (current.key !== col.key || !current.direction) {
      return 'swap_vert';
    }
    return current.direction === 'asc' ? 'arrow_upward' : 'arrow_downward';
  }

  protected cellText(row: DsTableRow, key: string): string {
    const val = row[key];
    return val === null || val === undefined ? '—' : String(val);
  }
}
