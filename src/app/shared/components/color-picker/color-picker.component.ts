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

export const DEFAULT_ATELIER_SWATCHES = [
  '#f2e3c6',
  '#ffc6a5',
  '#e6324b',
  '#30143A',
  '#064ef8',
  '#2555e8',
  '#E2D6F3',
  '#2b2b2b',
] as const;

@Component({
  selector: 'ds-color-picker',
  templateUrl: './color-picker.component.html',
  styleUrl: './color-picker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DsColorPickerComponent),
      multi: true,
    },
  ],
  host: {
    '(document:pointermove)': 'onPointerMove($event)',
    '(document:pointerup)': 'onPointerUp()',
  },
})
export class DsColorPickerComponent implements ControlValueAccessor {
  readonly label = input<string | null>(null);
  readonly swatches = input<readonly string[]>(DEFAULT_ATELIER_SWATCHES);
  readonly disabled = input<boolean>(false);
  readonly showHexInput = input<boolean>(true);

  readonly value = model<string>('#064ef8');

  private readonly formDisabled = signal(false);
  private readonly draggingHue = signal(false);
  protected readonly huePercent = signal(62);
  private readonly hueBarRef = viewChild<ElementRef<HTMLDivElement>>('hueBarEl');

  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: string | null): void {
    if (val && /^#[0-9a-fA-F]{6}$/.test(val)) {
      this.value.set(val);
    }
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected selectSwatch(hex: string): void {
    if (this.isDisabled()) {
      return;
    }
    this.commitColor(hex);
  }

  protected isSwatchActive(hex: string): boolean {
    return this.value().toLowerCase() === hex.toLowerCase();
  }

  protected onHexInput(event: Event): void {
    if (this.isDisabled()) {
      return;
    }
    const raw = (event.target as HTMLInputElement).value.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(raw)) {
      this.commitColor(raw);
    }
  }

  protected onHuePointerDown(event: PointerEvent): void {
    if (this.isDisabled()) {
      return;
    }
    this.draggingHue.set(true);
    this.updateHueFromClientX(event.clientX);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (this.draggingHue() && !this.isDisabled()) {
      this.updateHueFromClientX(event.clientX);
    }
  }

  protected onPointerUp(): void {
    if (this.draggingHue()) {
      this.draggingHue.set(false);
      this.onTouched();
    }
  }

  protected onHueKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) {
      return;
    }
    let next = this.huePercent();
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      next = Math.min(100, next + 4);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      next = Math.max(0, next - 4);
    } else {
      return;
    }
    event.preventDefault();
    this.huePercent.set(next);
    this.commitColor(this.hslToHex(Math.round((next / 100) * 360), 85, 50));
  }

  private updateHueFromClientX(clientX: number): void {
    const rect = this.hueBarRef()?.nativeElement.getBoundingClientRect();
    if (!rect || rect.width <= 0) {
      return;
    }
    const pct = Math.round(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
    this.huePercent.set(pct);
    this.commitColor(this.hslToHex(Math.round((pct / 100) * 360), 85, 50));
  }

  private commitColor(hex: string): void {
    this.value.set(hex);
    this.onChange(hex);
    this.onTouched();
  }

  private hslToHex(h: number, s: number, l: number): string {
    const sat = s / 100;
    const light = l / 100;
    const a = sat * Math.min(light, 1 - light);
    const f = (n: number): string => {
      const k = (n + h / 30) % 12;
      const color = light - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color)
        .toString(16)
        .padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  }
}
