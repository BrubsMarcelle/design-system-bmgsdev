import { ChangeDetectionStrategy, Component, computed, effect, input, model, output, signal } from '@angular/core';

export type SidebarMode = 'expanded' | 'rail' | 'drawer';
export type SidebarDrawerOverlay = 'fixed' | 'contained';

export interface DsSidebarSubItem {
  readonly id: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface DsSidebarItem {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
  readonly count?: number | string;
  readonly disabled?: boolean;
  readonly children?: readonly DsSidebarSubItem[];
}

export interface DsSidebarSection {
  readonly id: string;
  readonly title?: string;
  readonly items: readonly DsSidebarItem[];
}

export interface DsSidebarProfile {
  readonly initials: string;
  readonly name: string;
  readonly role?: string;
}

@Component({
  selector: 'ds-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.ds-sidebar-host--docked]': 'docked()',
    '[class.ds-sidebar-host--drawer-closed]': "mode() === 'drawer' && !drawerOpen()",
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class DsSidebarComponent {
  readonly mode = input<SidebarMode>('expanded');
  readonly docked = input<boolean>(false);
  readonly collapsed = model<boolean>(false);
  readonly drawerOpen = model<boolean>(false);
  readonly drawerOverlay = input<SidebarDrawerOverlay>('fixed');

  readonly brandName = input<string>('Atelier UI');
  readonly brandSubtitle = input<string | null>(null);
  readonly brandIcon = input<string>('deployed_code');

  readonly sections = input<readonly DsSidebarSection[]>([]);
  readonly activeItemId = model<string | null>(null);

  readonly searchable = input<boolean>(false);
  readonly searchPlaceholder = input<string>('Filtrar navegação…');
  readonly collapsible = input<boolean>(true);
  readonly profile = input<DsSidebarProfile | null>(null);
  readonly ariaLabel = input<string>('Navegação lateral');

  readonly itemSelected = output<DsSidebarItem | DsSidebarSubItem>();

  protected readonly searchQuery = signal<string>('');
  protected readonly expandedSubmenuIds = signal<ReadonlySet<string>>(new Set());
  protected readonly hoveredRailItem = signal<DsSidebarItem | null>(null);

  protected readonly effectiveMode = computed<SidebarMode>(() => {
    if (this.mode() === 'drawer') {
      return 'drawer';
    }
    if (this.mode() === 'rail' || this.collapsed()) {
      return 'rail';
    }
    return 'expanded';
  });

  protected readonly filteredSections = computed<readonly DsSidebarSection[]>(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const allSections = this.sections();
    if (!query) {
      return allSections;
    }

    return allSections
      .map((section) => {
        const filteredItems = section.items
          .map((item) => {
            const itemMatches = item.label.toLowerCase().includes(query);
            const matchingChildren = item.children?.filter((child) =>
              child.label.toLowerCase().includes(query),
            );
            if (itemMatches) {
              return item;
            }
            if (matchingChildren && matchingChildren.length > 0) {
              return { ...item, children: matchingChildren };
            }
            return null;
          })
          .filter((item): item is DsSidebarItem => item !== null);

        return { ...section, items: filteredItems };
      })
      .filter((section) => section.items.length > 0);
  });

  protected readonly railItems = computed<readonly DsSidebarItem[]>(() =>
    this.sections().flatMap((section) => section.items),
  );

  constructor() {
    effect(() => {
      const activeId = this.activeItemId();
      if (!activeId) {
        return;
      }
      for (const section of this.sections()) {
        for (const item of section.items) {
          if (item.children?.some((child) => child.id === activeId)) {
            this.expandedSubmenuIds.update((prev) => {
              if (prev.has(item.id)) {
                return prev;
              }
              const next = new Set(prev);
              next.add(item.id);
              return next;
            });
          }
        }
      }
    });
  }

  protected toggleCollapse(): void {
    this.collapsed.update((prev) => !prev);
  }

  protected closeDrawer(): void {
    this.drawerOpen.set(false);
  }

  protected onSearchInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    this.searchQuery.set(inputEl.value);
  }

  protected isSubmenuOpen(item: DsSidebarItem): boolean {
    if (this.searchQuery().trim()) {
      return true;
    }
    return this.expandedSubmenuIds().has(item.id);
  }

  protected isItemOrChildActive(item: DsSidebarItem): boolean {
    const activeId = this.activeItemId();
    if (!activeId) {
      return false;
    }
    return item.id === activeId || Boolean(item.children?.some((child) => child.id === activeId));
  }

  protected onItemClick(item: DsSidebarItem): void {
    if (item.disabled) {
      return;
    }
    if (item.children && item.children.length > 0) {
      if (this.effectiveMode() === 'rail' && this.mode() !== 'rail') {
        this.collapsed.set(false);
        this.expandedSubmenuIds.update((prev) => {
          const next = new Set(prev);
          next.add(item.id);
          return next;
        });
        return;
      }
      if (this.effectiveMode() !== 'rail') {
        this.expandedSubmenuIds.update((prev) => {
          const next = new Set(prev);
          if (next.has(item.id)) {
            next.delete(item.id);
          } else {
            next.add(item.id);
          }
          return next;
        });
        return;
      }
    }
    this.activeItemId.set(item.id);
    this.itemSelected.emit(item);
    if (this.effectiveMode() === 'drawer') {
      this.closeDrawer();
    }
  }

  protected onSubItemClick(subItem: DsSidebarSubItem): void {
    if (subItem.disabled) {
      return;
    }
    this.activeItemId.set(subItem.id);
    this.itemSelected.emit(subItem);
    if (this.effectiveMode() === 'drawer') {
      this.closeDrawer();
    }
  }

  protected showRailTooltip(item: DsSidebarItem): void {
    if (!item.disabled) {
      this.hoveredRailItem.set(item);
    }
  }

  protected hideRailTooltip(): void {
    this.hoveredRailItem.set(null);
  }

  protected onEscape(): void {
    if (this.mode() === 'drawer' && this.drawerOpen()) {
      this.closeDrawer();
    }
  }
}
