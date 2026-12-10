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

export type TextareaResize = 'none' | 'vertical' | 'horizontal' | 'both';

let nextTextareaId = 0;

@Component({
  selector: 'ds-text-area',
  templateUrl: './text-area.component.html',
  styleUrl: './text-area.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DsTextAreaComponent),
      multi: true,
    },
  ],
})
export class DsTextAreaComponent implements ControlValueAccessor {
  private readonly uid = `ds-textarea-${++nextTextareaId}`;

  readonly id = input<string | null>(null);
  readonly label = input<string | null>(null);
  readonly placeholder = input<string>('');
  readonly helperText = input<string | null>(null);
  readonly errorText = input<string | null>(null);
  readonly rows = input<number>(4);
  readonly maxLength = input<number | null>(null);
  readonly showCount = input<boolean>(true);
  readonly resize = input<TextareaResize>('vertical');
  readonly required = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly disabled = input<boolean>(false);

  readonly value = model<string>('');

  private readonly formDisabled = signal(false);

  protected readonly textareaId = computed(() => this.id() ?? this.uid);
  protected readonly messageId = computed(() => `${this.textareaId()}-msg`);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly charCount = computed(() => this.value().length);
  protected readonly isOverLimit = computed(() => {
    const cap = this.maxLength();
    return cap !== null && this.charCount() > cap;
  });
  protected readonly hasError = computed(() => Boolean(this.errorText()) || this.isOverLimit());
  protected readonly counterLabel = computed(() => {
    const cap = this.maxLength();
    return cap !== null ? `${this.charCount()} / ${cap}` : `${this.charCount()}`;
  });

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
    const next = (event.target as HTMLTextAreaElement).value;
    this.value.set(next);
    this.onChange(next);
  }

  protected onBlur(): void {
    this.onTouched();
  }
}
