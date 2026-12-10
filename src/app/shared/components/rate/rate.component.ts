import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

type StarFill = 'full' | 'half' | 'empty';

@Component({
  selector: 'ds-rate',
  templateUrl: './rate.component.html',
  styleUrl: './rate.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DsRateComponent),
      multi: true,
    },
  ],
})
export class DsRateComponent implements ControlValueAccessor {
  readonly max = input<number>(5);
  readonly allowHalf = input<boolean>(false);
  readonly showValue = input<boolean>(true);
  readonly readonly = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly label = input<string | null>(null);
  readonly ariaLabel = input<string>('Avaliação');

  readonly value = model<number>(0);

  private readonly formDisabled = signal(false);
  protected readonly hoverValue = signal<number | null>(null);

  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly isInteractive = computed(() => !this.isDisabled() && !this.readonly());
  protected readonly activeDisplayValue = computed(() => this.hoverValue() ?? this.value());

  protected readonly stars = computed(() => {
    const count = Math.max(1, Math.floor(this.max()));
    const current = this.activeDisplayValue();
    return Array.from({ length: count }, (_, idx) => {
      const starNum = idx + 1;
      let fill: StarFill = 'empty';
      if (current >= starNum) {
        fill = 'full';
      } else if (this.allowHalf() && current >= starNum - 0.5) {
        fill = 'half';
      }
      return { index: starNum, fill };
    });
  });

  private onChange: (val: number) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: number | null): void {
    this.value.set(typeof val === 'number' && Number.isFinite(val) ? val : 0);
  }

  registerOnChange(fn: (val: number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected onStarPointerMove(starNum: number, event: MouseEvent): void {
    if (!this.isInteractive()) {
      return;
    }
    this.hoverValue.set(this.computeStarValue(starNum, event));
  }

  protected onStarLeave(): void {
    this.hoverValue.set(null);
  }

  protected onStarClick(starNum: number, event: MouseEvent): void {
    if (!this.isInteractive()) {
      return;
    }
    const picked = this.computeStarValue(starNum, event);
    const next = picked === this.value() ? 0 : picked;
    this.commitValue(next);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.isInteractive()) {
      return;
    }
    const step = this.allowHalf() ? 0.5 : 1;
    const maxVal = Math.max(1, Math.floor(this.max()));
    let next: number | null = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      next = Math.min(maxVal, this.value() + step);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      next = Math.max(0, this.value() - step);
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = maxVal;
    }

    if (next !== null) {
      event.preventDefault();
      this.commitValue(next);
    }
  }

  private computeStarValue(starNum: number, event: MouseEvent): number {
    if (!this.allowHalf()) {
      return starNum;
    }
    const target = event.currentTarget as HTMLElement | null;
    if (!target) {
      return starNum;
    }
    const rect = target.getBoundingClientRect();
    const isLeftHalf = rect.width > 0 && event.clientX - rect.left < rect.width / 2;
    return isLeftHalf ? starNum - 0.5 : starNum;
  }

  private commitValue(next: number): void {
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
  }
}
