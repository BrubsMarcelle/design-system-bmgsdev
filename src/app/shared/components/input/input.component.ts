import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type InputType = 'text' | 'email' | 'password' | 'number' | 'search' | 'tel' | 'url';

let nextInputId = 0;

@Component({
  selector: 'ds-input',
  templateUrl: './input.component.html',
  styleUrl: './input.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DsInputComponent),
      multi: true,
    },
  ],
})
export class DsInputComponent implements ControlValueAccessor {
  private readonly uid = `ds-input-${++nextInputId}`;

  readonly id = input<string | null>(null);
  readonly type = input<InputType>('text');
  readonly label = input<string | null>(null);
  readonly placeholder = input<string>('');
  readonly helperText = input<string | null>(null);
  readonly errorText = input<string | null>(null);
  readonly required = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly clearable = input<boolean>(false);
  readonly iconLeft = input<string | null>(null);
  readonly iconRight = input<string | null>(null);
  readonly autocomplete = input<string | null>(null);
  readonly maxLength = input<number | null>(null);

  readonly value = model<string>('');

  readonly cleared = output<void>();
  readonly focused = output<FocusEvent>();
  readonly blurred = output<FocusEvent>();

  private readonly formDisabled = signal(false);
  protected readonly isFocused = signal(false);

  protected readonly inputId = computed(() => this.id() ?? this.uid);
  protected readonly messageId = computed(() => `${this.inputId()}-msg`);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly hasError = computed(() => Boolean(this.errorText()));
  protected readonly showClear = computed(
    () => this.clearable() && !this.isDisabled() && !this.readonly() && this.value().length > 0,
  );

  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: string | null): void {
    this.value.set(val ?? '');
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

  protected onNativeInput(event: Event): void {
    const next = (event.target as HTMLInputElement).value;
    this.value.set(next);
    this.onChange(next);
  }

  protected onFocus(event: FocusEvent): void {
    this.isFocused.set(true);
    this.focused.emit(event);
  }

  protected onBlur(event: FocusEvent): void {
    this.isFocused.set(false);
    this.onTouched();
    this.blurred.emit(event);
  }

  protected clearValue(): void {
    if (this.isDisabled() || this.readonly()) {
      return;
    }
    this.value.set('');
    this.onChange('');
    this.onTouched();
    this.cleared.emit();
  }
}
