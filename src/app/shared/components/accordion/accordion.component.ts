import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';

export interface DsAccordionItem {
  readonly id: string;
  readonly title: string;
  readonly content: string;
  readonly icon?: string;
  readonly disabled?: boolean;
}

@Component({
  selector: 'ds-accordion',
  templateUrl: './accordion.component.html',
  styleUrl: './accordion.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsAccordionComponent {
  readonly items = input.required<readonly DsAccordionItem[]>();
  readonly multiple = input<boolean>(false);
  readonly expandedIds = model<readonly string[]>([]);

  readonly itemToggled = output<{ readonly id: string; readonly expanded: boolean }>();

  protected isExpanded(id: string): boolean {
    return this.expandedIds().includes(id);
  }

  protected toggleItem(item: DsAccordionItem): void {
    if (item.disabled) {
      return;
    }

    const current = this.expandedIds();
    const currentlyOpen = current.includes(item.id);
    let next: readonly string[];

    if (this.multiple()) {
      next = currentlyOpen ? current.filter((x) => x !== item.id) : [...current, item.id];
    } else {
      next = currentlyOpen ? [] : [item.id];
    }

    this.expandedIds.set(next);
    this.itemToggled.emit({ id: item.id, expanded: !currentlyOpen });
  }
}
