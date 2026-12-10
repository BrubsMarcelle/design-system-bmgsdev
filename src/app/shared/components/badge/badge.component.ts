import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type BadgeVariant = 'pill' | 'count' | 'dot';
export type BadgeTone = 'neutral' | 'primary' | 'danger' | 'success' | 'warning' | 'info';

@Component({
  selector: 'ds-badge',
  templateUrl: './badge.component.html',
  styleUrl: './badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsBadgeComponent {
  readonly variant = input<BadgeVariant>('pill');
  readonly tone = input<BadgeTone>('neutral');
  readonly value = input<string | number | null>(null);
  readonly max = input<number>(99);
  readonly ariaLabel = input<string | null>(null);
  readonly hidden = input<boolean>(false);

  protected readonly displayValue = computed(() => {
    const val = this.value();
    if (val === null || val === undefined) {
      return '';
    }
    if (typeof val === 'number') {
      const cap = this.max();
      return val > cap ? `${cap}+` : String(val);
    }
    return val;
  });

  protected readonly badgeClass = computed(() => {
    const v = this.variant();
    const t = this.tone();
    const classes = ['ds-badge'];

    if (v === 'count') {
      classes.push('ds-badge--count', `ds-badge--tone-${t}`);
    } else if (v === 'dot') {
      classes.push('ds-badge--dot', `ds-badge--tone-${t}`);
    } else {
      classes.push('ds-badge--pill', `ds-badge--pill-${t}`);
    }

    return classes.join(' ');
  });
}
