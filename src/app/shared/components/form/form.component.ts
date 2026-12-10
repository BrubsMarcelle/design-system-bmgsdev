import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

export type FormLayout = 'vertical' | 'inline';
export type FormGap = 'sm' | 'md' | 'lg';

@Component({
  selector: 'ds-form-field',
  template: `
    <div class="ds-field" [class.ds-field--inline]="layout() === 'inline'">
      @if (label(); as labelText) {
        <label class="ds-label" [attr.for]="forId()">
          <span>{{ labelText }}</span>
          @if (required()) {
            <span class="ds-required" aria-hidden="true">*</span>
          }
        </label>
      }

      <div class="ds-field__control">
        <ng-content />
      </div>

      @if (errorText(); as err) {
        <span class="ds-helper ds-helper--error" role="alert">{{ err }}</span>
      } @else if (helperText(); as hint) {
        <span class="ds-helper">{{ hint }}</span>
      }
    </div>
  `,
  styleUrl: './form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsFormFieldComponent {
  readonly label = input<string | null>(null);
  readonly forId = input<string | null>(null);
  readonly required = input<boolean>(false);
  readonly helperText = input<string | null>(null);
  readonly errorText = input<string | null>(null);
  readonly layout = input<FormLayout>('vertical');
}

@Component({
  selector: 'ds-form',
  templateUrl: './form.component.html',
  styleUrl: './form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsFormComponent {
  readonly layout = input<FormLayout>('vertical');
  readonly gap = input<FormGap>('md');
  readonly novalidate = input<boolean>(true);

  readonly submitted = output<SubmitEvent>();
  readonly resetForm = output<Event>();

  protected readonly formClass = computed(
    () => `ds-form ds-form--${this.layout()} ds-form--gap-${this.gap()}`,
  );

  protected onSubmit(event: SubmitEvent): void {
    event.preventDefault();
    this.submitted.emit(event);
  }

  protected onReset(event: Event): void {
    this.resetForm.emit(event);
  }
}
