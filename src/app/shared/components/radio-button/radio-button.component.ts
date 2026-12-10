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

export type RadioOrientation = 'horizontal' | 'vertical';

export interface DsRadioOption {
  readonly value: string;
  readonly label: string;
  readonly caption?: string;
  readonly disabled?: boolean;
}

let nextRadioGroupId = 0;

@Component({
  selector: 'ds-radio-button',
  templateUrl: './radio-button.component.html',
  styleUrl: './radio-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DsRadioButtonComponent),
      multi: true,
    },
  ],
})
export class DsRadioButtonComponent implements ControlValueAccessor {
  private readonly uid = `ds-radio-group-${++nextRadioGroupId}`;

  readonly options = input.required<readonly DsRadioOption[]>();
  readonly name = input<string | null>(null);
  readonly orientation = input<RadioOrientation>('horizontal');
  readonly label = input<string | null>(null);
  readonly disabled = input<boolean>(false);
  readonly required = input<boolean>(false);
  readonly errorText = input<string | null>(null);

  readonly value = model<string | null>(null);

  private readonly formDisabled = signal(false);

  protected readonly groupName = computed(() => this.name() ?? this.uid);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  private onChange: (val: string | null) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: string | null): void {
    this.value.set(val ?? null);
  }

  registerOnChange(fn: (val: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected selectOption(option: DsRadioOption): void {
    if (this.isDisabled() || option.disabled) {
      return;
    }
    this.value.set(option.value);
    this.onChange(option.value);
    this.onTouched();
  }

  protected onBlur(): void {
    this.onTouched();
  }
}
