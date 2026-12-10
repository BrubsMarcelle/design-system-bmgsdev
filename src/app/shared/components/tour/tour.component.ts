import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { DsBadgeComponent } from '../badge/badge.component';
import { DsButtonComponent } from '../button/button.component';

export type TourDisplayMode = 'inline' | 'overlay';

export interface DsTourStep {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly targetLabel?: string;
}

@Component({
  selector: 'ds-tour',
  imports: [DsButtonComponent, DsBadgeComponent],
  templateUrl: './tour.component.html',
  styleUrl: './tour.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class DsTourComponent {
  readonly steps = input.required<readonly DsTourStep[]>();
  readonly open = model<boolean>(false);
  readonly currentStep = model<number>(0);
  readonly displayMode = input<TourDisplayMode>('overlay');
  readonly skippable = input<boolean>(true);
  readonly prevLabel = input<string>('Anterior');
  readonly nextLabel = input<string>('Próximo');
  readonly finishLabel = input<string>('Concluir');
  readonly skipLabel = input<string>('Pular');

  readonly stepChange = output<number>();
  readonly completed = output<void>();
  readonly skipped = output<void>();

  protected readonly clampedIndex = computed(() => {
    const total = this.steps().length;
    if (total === 0) {
      return 0;
    }
    return Math.min(Math.max(0, this.currentStep()), total - 1);
  });

  protected readonly activeStep = computed<DsTourStep | null>(
    () => this.steps()[this.clampedIndex()] ?? null,
  );

  protected readonly isFirst = computed(() => this.clampedIndex() <= 0);
  protected readonly isLast = computed(() => this.clampedIndex() >= this.steps().length - 1);
  protected readonly counterLabel = computed(
    () => `Passo ${this.clampedIndex() + 1} de ${Math.max(1, this.steps().length)}`,
  );

  protected prev(): void {
    if (this.isFirst()) {
      return;
    }
    const nextIdx = this.clampedIndex() - 1;
    this.currentStep.set(nextIdx);
    this.stepChange.emit(nextIdx);
  }

  protected next(): void {
    if (this.isLast()) {
      this.open.set(false);
      this.completed.emit();
      return;
    }
    const nextIdx = this.clampedIndex() + 1;
    this.currentStep.set(nextIdx);
    this.stepChange.emit(nextIdx);
  }

  protected skip(): void {
    this.open.set(false);
    this.skipped.emit();
  }

  protected onEscape(): void {
    if (this.open() && this.displayMode() === 'overlay' && this.skippable()) {
      this.skip();
    }
  }
}
