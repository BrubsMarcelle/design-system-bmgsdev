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

let nextCheckboxId = 0;

@Component({
  selector: 'ds-checkbox',
  templateUrl: './checkbox.component.html',
  styleUrl: './checkbox.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DsCheckboxComponent),
      multi: true,
    },
  ],
})
export class DsCheckboxComponent implements ControlValueAccessor {
  private readonly uid = `ds-checkbox-${++nextCheckboxId}`;

  readonly id = input<string | null>(null);
  readonly label = input<string | null>(null);
  readonly caption = input<string | null>(null);
  readonly disabled = input<boolean>(false);
  readonly required = input<boolean>(false);
  readonly error = input<boolean>(false);

  readonly value = model<boolean>(false);
  readonly indeterminate = model<boolean>(false);

  private readonly formDisabled = signal(false);

  protected readonly inputId = computed(() => this.id() ?? this.uid);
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

  protected onNativeChange(event: Event): void {
    if (this.isDisabled()) {
      return;
    }
    const checked = (event.target as HTMLInputElement).checked;
    this.indeterminate.set(false);
    this.value.set(checked);
    this.onChange(checked);
    this.onTouched();
  }

  protected onBlur(): void {
    this.onTouched();
  }
}
