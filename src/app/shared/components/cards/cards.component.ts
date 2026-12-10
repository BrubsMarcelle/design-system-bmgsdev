import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type CardVariant = 'standard' | 'elevated' | 'horizontal';

@Component({
  selector: 'ds-cards',
  templateUrl: './cards.component.html',
  styleUrl: './cards.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsCardsComponent {
  readonly variant = input<CardVariant>('standard');
  readonly title = input<string | null>(null);
  readonly subtitle = input<string | null>(null);
  readonly mediaIcon = input<string | null>(null);
  readonly interactive = input<boolean>(false);

  protected readonly cardClass = computed(() => {
    const classes = ['ds-card'];
    if (this.variant() === 'elevated') {
      classes.push('ds-card--elevated');
    } else if (this.variant() === 'horizontal') {
      classes.push('ds-card--horizontal');
    }
    if (this.interactive()) {
      classes.push('ds-card--interactive');
    }
    return classes.join(' ');
  });
}
