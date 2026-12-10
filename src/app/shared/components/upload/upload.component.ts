import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  forwardRef,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { DsButtonComponent } from '../button/button.component';

export interface DsUploadFile {
  readonly id: string;
  readonly name: string;
  readonly size: number;
  readonly type: string;
  readonly progress: number;
  readonly status: 'ready' | 'uploading' | 'done' | 'error';
  readonly error?: string;
  readonly file?: File;
}

@Component({
  selector: 'ds-upload',
  imports: [DsButtonComponent],
  templateUrl: './upload.component.html',
  styleUrl: './upload.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DsUploadComponent),
      multi: true,
    },
  ],
})
export class DsUploadComponent implements ControlValueAccessor {
  readonly label = input<string | null>(null);
  readonly accept = input<string>('');
  readonly multiple = input<boolean>(true);
  readonly maxSizeMb = input<number>(10);
  readonly compact = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly title = input<string>('Arraste arquivos aqui ou selecione do dispositivo');
  readonly hint = input<string | null>(null);
  readonly buttonLabel = input<string>('Selecionar arquivo');

  readonly value = model<readonly DsUploadFile[]>([]);

  readonly filesAdded = output<readonly DsUploadFile[]>();
  readonly fileRemoved = output<DsUploadFile>();
  readonly validationError = output<string>();

  private readonly formDisabled = signal(false);
  protected readonly isDragging = signal(false);
  private readonly fileInputRef = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly computedHint = computed(
    () => this.hint() ?? `Máximo ${this.maxSizeMb()} MB${this.accept() ? ' • ' + this.accept() : ''}`,
  );

  private onChange: (val: readonly DsUploadFile[]) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: readonly DsUploadFile[] | null): void {
    this.value.set(Array.isArray(val) ? val : []);
  }

  registerOnChange(fn: (val: readonly DsUploadFile[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected openFileDialog(): void {
    if (!this.isDisabled()) {
      this.fileInputRef()?.nativeElement.click();
    }
  }

  protected onInputChange(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    if (inputEl.files) {
      this.processFiles(inputEl.files);
      inputEl.value = '';
    }
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (!this.isDisabled()) {
      this.isDragging.set(true);
    }
  }

  protected onDragLeave(): void {
    this.isDragging.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    if (!this.isDisabled() && event.dataTransfer?.files) {
      this.processFiles(event.dataTransfer.files);
    }
  }

  protected removeFile(target: DsUploadFile): void {
    if (this.isDisabled()) {
      return;
    }
    const next = this.value().filter((item) => item.id !== target.id);
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
    this.fileRemoved.emit(target);
  }

  protected formatSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  private processFiles(fileList: FileList): void {
    const maxBytes = this.maxSizeMb() * 1024 * 1024;
    const added: DsUploadFile[] = [];

    for (const file of Array.from(fileList)) {
      if (file.size > maxBytes) {
        this.validationError.emit(`O arquivo "${file.name}" excede o limite de ${this.maxSizeMb()} MB.`);
        continue;
      }
      added.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        size: file.size,
        type: file.type,
        progress: 100,
        status: 'done',
        file,
      });
    }

    if (added.length === 0) {
      return;
    }

    const next = this.multiple() ? [...this.value(), ...added] : [added[0]];
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
    this.filesAdded.emit(added);
  }
}
