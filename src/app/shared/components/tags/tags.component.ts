import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';

export type TagTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

@Component({
  selector: 'ds-tags',
  templateUrl: './tags.component.html',
  styleUrl: './tags.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsTagsComponent {
  readonly label = input<string>('');
  readonly tone = input<TagTone>('neutral');
  readonly selectable = input<boolean>(false);
  readonly selected = model<boolean>(false);
  readonly removable = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly icon = input<string | null>(null);
  readonly removeAriaLabel = input<string>('Remover tag');

  readonly removed = output<void>();

  protected readonly tagClass = computed(() => {
    const classes = ['ds-tag', `ds-tag--${this.tone()}`];
    if (this.selected()) {
      classes.push('ds-tag--selected');
    }
    if (this.selectable()) {
      classes.push('ds-tag--selectable');
    }
    if (this.disabled()) {
      classes.push('ds-tag--disabled');
    }
    return classes.join(' ');
  });

  protected toggleSelect(): void {
    if (!this.selectable() || this.disabled()) {
      return;
    }
    this.selected.update((prev) => !prev);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.selectable() || this.disabled()) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.toggleSelect();
    }
  }

  protected onRemove(event: MouseEvent): void {
    event.stopPropagation();
    if (this.disabled()) {
      return;
    }
    this.removed.emit();
  }
}
