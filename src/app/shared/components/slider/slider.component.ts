import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  forwardRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type SliderValue = number | readonly [number, number];

@Component({
  selector: 'ds-slider',
  templateUrl: './slider.component.html',
  styleUrl: './slider.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DsSliderComponent),
      multi: true,
    },
  ],
  host: {
    '(document:pointermove)': 'onPointerMove($event)',
    '(document:pointerup)': 'onPointerUp()',
  },
})
export class DsSliderComponent implements ControlValueAccessor {
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly step = input<number>(1);
  readonly range = input<boolean>(false);
  readonly label = input<string | null>(null);
  readonly unit = input<string>('');
  readonly showLabels = input<boolean>(true);
  readonly disabled = input<boolean>(false);

  readonly value = model<SliderValue>(0);

  private readonly formDisabled = signal(false);
  private readonly draggingThumb = signal<0 | 1 | null>(null);
  private readonly trackRef = viewChild<ElementRef<HTMLDivElement>>('trackEl');

  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  protected readonly pairValue = computed<readonly [number, number]>(() => {
    const minVal = this.min();
    const maxVal = this.max();
    const raw = this.value();

    if (this.range()) {
      if (Array.isArray(raw)) {
        const a = this.clampAndSnap(raw[0]);
        const b = this.clampAndSnap(raw[1]);
        return a <= b ? [a, b] : [b, a];
      }
      return [minVal, this.clampAndSnap(typeof raw === 'number' ? raw : maxVal)];
    }

    const num = typeof raw === 'number' ? raw : Array.isArray(raw) ? raw[0] : minVal;
    return [minVal, this.clampAndSnap(num)];
  });

  protected readonly fillLeftPercent = computed(() => {
    if (!this.range()) {
      return 0;
    }
    return this.toPercent(this.pairValue()[0]);
  });

  protected readonly fillWidthPercent = computed(() => {
    const [start, end] = this.pairValue();
    return this.range() ? this.toPercent(end) - this.toPercent(start) : this.toPercent(end);
  });

  protected readonly currentDisplay = computed(() => {
    const u = this.unit();
    const [start, end] = this.pairValue();
    return this.range() ? `${start}${u} – ${end}${u}` : `${end}${u}`;
  });

  private onChange: (val: SliderValue) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: SliderValue | null): void {
    if (val === null || val === undefined) {
      this.value.set(this.range() ? [this.min(), this.max()] : this.min());
      return;
    }
    this.value.set(val);
  }

  registerOnChange(fn: (val: SliderValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected toPercent(val: number): number {
    const span = this.max() - this.min();
    if (span <= 0) {
      return 0;
    }
    return Math.min(100, Math.max(0, ((val - this.min()) / span) * 100));
  }

  protected onTrackPointerDown(event: PointerEvent): void {
    if (this.isDisabled()) {
      return;
    }
    const nextVal = this.valueFromClientX(event.clientX);
    if (this.range()) {
      const [start, end] = this.pairValue();
      const thumbIndex: 0 | 1 = Math.abs(nextVal - start) <= Math.abs(nextVal - end) ? 0 : 1;
      this.draggingThumb.set(thumbIndex);
      this.updateRangeThumb(thumbIndex, nextVal);
    } else {
      this.draggingThumb.set(1);
      this.commitValue(nextVal);
    }
  }

  protected onThumbPointerDown(thumbIndex: 0 | 1, event: PointerEvent): void {
    event.stopPropagation();
    if (this.isDisabled()) {
      return;
    }
    this.draggingThumb.set(thumbIndex);
  }

  protected onPointerMove(event: PointerEvent): void {
    const active = this.draggingThumb();
    if (active === null || this.isDisabled()) {
      return;
    }
    const nextVal = this.valueFromClientX(event.clientX);
    if (this.range()) {
      this.updateRangeThumb(active, nextVal);
    } else {
      this.commitValue(nextVal);
    }
  }

  protected onPointerUp(): void {
    if (this.draggingThumb() !== null) {
      this.draggingThumb.set(null);
      this.onTouched();
    }
  }

  protected onThumbKeydown(thumbIndex: 0 | 1, event: KeyboardEvent): void {
    if (this.isDisabled()) {
      return;
    }
    const stepSize = Math.max(0.0001, this.step());
    const current = this.range() ? this.pairValue()[thumbIndex] : this.pairValue()[1];
    let next: number | null = null;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        next = current + stepSize;
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        next = current - stepSize;
        break;
      case 'Home':
        next = this.min();
        break;
      case 'End':
        next = this.max();
        break;
      default:
        return;
    }

    event.preventDefault();
    const clamped = this.clampAndSnap(next);
    if (this.range()) {
      this.updateRangeThumb(thumbIndex, clamped);
    } else {
      this.commitValue(clamped);
    }
    this.onTouched();
  }

  private valueFromClientX(clientX: number): number {
    const rect = this.trackRef()?.nativeElement.getBoundingClientRect();
    if (!rect || rect.width <= 0) {
      return this.min();
    }
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return this.clampAndSnap(this.min() + ratio * (this.max() - this.min()));
  }

  private updateRangeThumb(thumbIndex: 0 | 1, nextVal: number): void {
    const [start, end] = this.pairValue();
    if (thumbIndex === 0) {
      this.commitValue([Math.min(nextVal, end), end]);
    } else {
      this.commitValue([start, Math.max(nextVal, start)]);
    }
  }

  private clampAndSnap(raw: number): number {
    const minVal = this.min();
    const maxVal = this.max();
    const stepSize = Math.max(0.0001, this.step());
    const clamped = Math.min(maxVal, Math.max(minVal, raw));
    const snapped = Math.round((clamped - minVal) / stepSize) * stepSize + minVal;
    return Number(Math.min(maxVal, Math.max(minVal, snapped)).toFixed(4));
  }

  private commitValue(next: SliderValue): void {
    this.value.set(next);
    this.onChange(next);
  }
}
