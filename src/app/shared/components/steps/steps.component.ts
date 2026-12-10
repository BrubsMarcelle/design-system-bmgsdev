import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';

export type StepStatus = 'completed' | 'active' | 'upcoming' | 'error';
export type StepsOrientation = 'horizontal' | 'vertical';

export interface DsStepItem {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  readonly status?: StepStatus;
  readonly disabled?: boolean;
}

@Component({
  selector: 'ds-steps',
  templateUrl: './steps.component.html',
  styleUrl: './steps.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsStepsComponent {
  readonly items = input.required<readonly DsStepItem[]>();
  readonly activeIndex = model<number>(0);
  readonly orientation = input<StepsOrientation>('horizontal');
  readonly clickable = input<boolean>(false);
  readonly ariaLabel = input<string>('Etapas do processo');

  readonly stepSelected = output<number>();

  protected readonly resolvedSteps = computed(() => {
    const active = this.activeIndex();
    return this.items().map((item, idx) => {
      const status: StepStatus =
        item.status ?? (idx < active ? 'completed' : idx === active ? 'active' : 'upcoming');
      return {
        ...item,
        index: idx,
        resolvedStatus: status,
      };
    });
  });

  protected selectStep(index: number, disabled?: boolean): void {
    if (!this.clickable() || disabled) {
      return;
    }
    this.activeIndex.set(index);
    this.stepSelected.emit(index);
  }
}
