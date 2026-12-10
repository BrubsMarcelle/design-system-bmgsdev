import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type TimelineTone = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';

export interface DsTimelineItem {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly timestamp?: string;
  readonly tone?: TimelineTone;
  readonly icon?: string;
}

@Component({
  selector: 'ds-timeline',
  templateUrl: './timeline.component.html',
  styleUrl: './timeline.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsTimelineComponent {
  readonly items = input.required<readonly DsTimelineItem[]>();
  readonly ariaLabel = input<string>('Linha do tempo');
}
