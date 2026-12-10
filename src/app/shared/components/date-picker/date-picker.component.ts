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

export interface DsDateRange {
  readonly start: string | null;
  readonly end: string | null;
}

export type DatePickerValue = string | DsDateRange | null;

interface CalendarDay {
  readonly iso: string;
  readonly day: number;
  readonly inCurrentMonth: boolean;
  readonly isToday: boolean;
  readonly isSelected: boolean;
  readonly isInRange: boolean;
  readonly disabled: boolean;
}

@Component({
  selector: 'ds-date-picker',
  templateUrl: './date-picker.component.html',
  styleUrl: './date-picker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DsDatePickerComponent),
      multi: true,
    },
  ],
})
export class DsDatePickerComponent implements ControlValueAccessor {
  readonly range = input<boolean>(false);
  readonly label = input<string | null>(null);
  readonly minDate = input<string | null>(null);
  readonly maxDate = input<string | null>(null);
  readonly disabled = input<boolean>(false);
  readonly locale = input<string>('pt-BR');

  readonly value = model<DatePickerValue>(null);

  private readonly formDisabled = signal(false);
  private readonly viewDate = signal<Date>(new Date());

  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly weekdayLabels = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;

  protected readonly monthTitle = computed(() => {
    const d = this.viewDate();
    const formatted = new Intl.DateTimeFormat(this.locale(), {
      month: 'long',
      year: 'numeric',
    }).format(d);
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  });

  protected readonly daysGrid = computed<readonly CalendarDay[]>(() => {
    const view = this.viewDate();
    const year = view.getFullYear();
    const month = view.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = firstOfMonth.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);

    const todayIso = this.toIso(new Date());
    const min = this.minDate();
    const max = this.maxDate();
    const current = this.value();

    let singleIso: string | null = null;
    let rangeStart: string | null = null;
    let rangeEnd: string | null = null;

    if (this.range() && current && typeof current === 'object') {
      rangeStart = current.start;
      rangeEnd = current.end;
    } else if (!this.range() && typeof current === 'string') {
      singleIso = current;
    }

    const result: CalendarDay[] = [];
    for (let i = 0; i < 42; i++) {
      const cellDate = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      const iso = this.toIso(cellDate);
      const isSelected = this.range()
        ? iso === rangeStart || iso === rangeEnd
        : iso === singleIso;
      const isInRange = Boolean(
        this.range() && rangeStart && rangeEnd && iso > rangeStart && iso < rangeEnd,
      );
      const outOfBounds = Boolean((min && iso < min) || (max && iso > max));

      result.push({
        iso,
        day: cellDate.getDate(),
        inCurrentMonth: cellDate.getMonth() === month,
        isToday: iso === todayIso,
        isSelected,
        isInRange,
        disabled: this.isDisabled() || outOfBounds,
      });
    }
    return result;
  });

  private onChange: (val: DatePickerValue) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: DatePickerValue): void {
    this.value.set(val ?? null);
    if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
      const [y, m] = val.split('-').map(Number);
      this.viewDate.set(new Date(y, m - 1, 1));
    } else if (val && typeof val === 'object' && val.start && /^\d{4}-\d{2}-\d{2}$/.test(val.start)) {
      const [y, m] = val.start.split('-').map(Number);
      this.viewDate.set(new Date(y, m - 1, 1));
    }
  }

  registerOnChange(fn: (val: DatePickerValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected changeMonth(delta: number): void {
    if (this.isDisabled()) {
      return;
    }
    const current = this.viewDate();
    this.viewDate.set(new Date(current.getFullYear(), current.getMonth() + delta, 1));
  }

  protected selectDay(day: CalendarDay): void {
    if (day.disabled || this.isDisabled()) {
      return;
    }

    if (!this.range()) {
      this.commitValue(day.iso);
      return;
    }

    const current = this.value();
    const activeRange: DsDateRange =
      current && typeof current === 'object' ? current : { start: null, end: null };

    if (!activeRange.start || (activeRange.start && activeRange.end)) {
      this.commitValue({ start: day.iso, end: null });
    } else if (day.iso < activeRange.start) {
      this.commitValue({ start: day.iso, end: activeRange.start });
    } else {
      this.commitValue({ start: activeRange.start, end: day.iso });
    }
  }

  private commitValue(next: DatePickerValue): void {
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
  }

  private toIso(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
