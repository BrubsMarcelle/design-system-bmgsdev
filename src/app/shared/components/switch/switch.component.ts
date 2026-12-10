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

let nextSwitchId = 0;

@Component({
  selector: 'ds-switch',
  templateUrl: './switch.component.html',
  styleUrl: './switch.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DsSwitchComponent),
      multi: true,
    },
  ],
})
export class DsSwitchComponent implements ControlValueAccessor {
  private readonly uid = `ds-switch-${++nextSwitchId}`;

  readonly id = input<string | null>(null);
  readonly label = input<string | null>(null);
  readonly caption = input<string | null>(null);
  readonly disabled = input<boolean>(false);
  readonly ariaLabel = input<string | null>(null);

  readonly value = model<boolean>(false);

  private readonly formDisabled = signal(false);

  protected readonly switchId = computed(() => this.id() ?? this.uid);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  private onChange: (val: boolean) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: boolean | null): void {
    this.value.set(Boolean(val));
  }

  registerOnChange(fn: (val: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected toggle(): void {
    if (this.isDisabled()) {
      return;
    }
    const next = !this.value();
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
  }

  protected onBlur(): void {
    this.onTouched();
  }
}
