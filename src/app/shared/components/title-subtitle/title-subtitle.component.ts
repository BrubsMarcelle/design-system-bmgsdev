import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type TitleSubtitleVariant = 'display' | 'page' | 'section';
export type TitleSubtitleHeadingLevel = 1 | 2 | 3 | 4;
export type TitleSubtitleAlign = 'start' | 'center' | 'end';

@Component({
  selector: 'ds-title-subtitle',
  templateUrl: './title-subtitle.component.html',
  styleUrl: './title-subtitle.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
  },
})
export class DsTitleSubtitleComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string | null>(null);
  readonly kicker = input<string | null>(null);
  readonly variant = input<TitleSubtitleVariant>('display');
  readonly headingLevel = input<TitleSubtitleHeadingLevel>(2);
  readonly align = input<TitleSubtitleAlign>('start');

  protected readonly hostClass = computed(
    () => `ds-title-subtitle ds-title-subtitle--${this.variant()} ds-title-subtitle--align-${this.align()}`,
  );
}
