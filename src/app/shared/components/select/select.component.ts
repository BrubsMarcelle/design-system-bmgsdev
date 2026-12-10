import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface DsSelectOption {
  readonly value: string;
  readonly label: string;
  readonly icon?: string;
  readonly disabled?: boolean;
}

let nextSelectId = 0;

@Component({
  selector: 'ds-select',
  templateUrl: './select.component.html',
  styleUrl: './select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DsSelectComponent),
      multi: true,
    },
  ],
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class DsSelectComponent implements ControlValueAccessor {
  private readonly hostRef = inject(ElementRef<HTMLElement>);
  private readonly uid = `ds-select-${++nextSelectId}`;

  readonly options = input.required<readonly DsSelectOption[]>();
  readonly multiple = input<boolean>(false);
  readonly searchable = input<boolean>(false);
  readonly label = input<string | null>(null);
  readonly placeholder = input<string>('Selecione…');
  readonly helperText = input<string | null>(null);
  readonly errorText = input<string | null>(null);
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly clearable = input<boolean>(false);

  readonly value = model<string | readonly string[] | null>(null);
  readonly selectionChange = output<string | readonly string[] | null>();

  private readonly formDisabled = signal(false);
  protected readonly open = signal(false);
  protected readonly searchQuery = signal('');

  private readonly optionRefs = viewChildren<ElementRef<HTMLButtonElement>>('optionBtn');

  protected readonly selectId = computed(() => this.uid);
  protected readonly listboxId = computed(() => `${this.uid}-listbox`);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly hasError = computed(() => Boolean(this.errorText()));

  protected readonly selectedValues = computed<readonly string[]>(() => {
    const val = this.value();
    if (Array.isArray(val)) {
      return val;
    }
    return typeof val === 'string' && val.length > 0 ? [val] : [];
  });

  protected readonly selectedOptions = computed<readonly DsSelectOption[]>(() => {
    const selectedSet = new Set(this.selectedValues());
    return this.options().filter((opt) => selectedSet.has(opt.value));
  });

  protected readonly singleLabel = computed(() => this.selectedOptions()[0]?.label ?? '');

  protected readonly filteredOptions = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    if (!query) {
      return this.options();
    }
    return this.options().filter((opt) => opt.label.toLowerCase().includes(query));
  });

  private onChange: (val: string | readonly string[] | null) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: string | readonly string[] | null): void {
    this.value.set(val ?? (this.multiple() ? [] : null));
  }

  registerOnChange(fn: (val: string | readonly string[] | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected isSelected(val: string): boolean {
    return this.selectedValues().includes(val);
  }

  protected toggleOpen(): void {
    if (this.isDisabled()) {
      return;
    }
    const next = !this.open();
    this.open.set(next);
    if (!next) {
      this.onTouched();
      this.searchQuery.set('');
    }
  }

  protected selectOption(option: DsSelectOption): void {
    if (option.disabled || this.isDisabled()) {
      return;
    }

    if (this.multiple()) {
      const current = this.selectedValues();
      const exists = current.includes(option.value);
      const next = exists
        ? current.filter((v) => v !== option.value)
        : [...current, option.value];
      this.commitValue(next);
    } else {
      this.commitValue(option.value);
      this.open.set(false);
      this.searchQuery.set('');
    }
  }

  protected removeChip(val: string, event: MouseEvent): void {
    event.stopPropagation();
    if (this.isDisabled()) {
      return;
    }
    const next = this.selectedValues().filter((v) => v !== val);
    this.commitValue(next);
  }

  protected clearAll(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isDisabled()) {
      return;
    }
    this.commitValue(this.multiple() ? [] : null);
  }

  protected onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) {
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      if (!this.open()) {
        event.preventDefault();
        this.open.set(true);
        queueMicrotask(() => {
          this.optionRefs().find((r) => !r.nativeElement.disabled)?.nativeElement.focus();
        });
      }
    }
  }

  protected onOptionKeydown(event: KeyboardEvent, index: number): void {
    const refs = this.optionRefs();
    const list = this.filteredOptions();
    const enabled = list
      .map((item, idx) => (!item.disabled ? idx : -1))
      .filter((idx) => idx !== -1);

    if (enabled.length === 0) {
      return;
    }

    const pos = enabled.indexOf(index);
    let target: number | null = null;

    if (event.key === 'ArrowDown') {
      target = enabled[(pos + 1) % enabled.length];
    } else if (event.key === 'ArrowUp') {
      target = enabled[(pos - 1 + enabled.length) % enabled.length];
    } else if (event.key === 'Home') {
      target = enabled[0];
    } else if (event.key === 'End') {
      target = enabled[enabled.length - 1];
    }

    if (target !== null) {
      event.preventDefault();
      refs[target]?.nativeElement.focus();
    }
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.open()) {
      return;
    }
    const target = event.target as Node | null;
    if (target && !this.hostRef.nativeElement.contains(target)) {
      this.open.set(false);
      this.searchQuery.set('');
      this.onTouched();
    }
  }

  protected onEscape(): void {
    if (this.open()) {
      this.open.set(false);
      this.searchQuery.set('');
      this.onTouched();
    }
  }

  private commitValue(next: string | readonly string[] | null): void {
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
    this.selectionChange.emit(next);
  }
}
