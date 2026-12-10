import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ds-empty',
  templateUrl: './empty.component.html',
  styleUrl: './empty.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsEmptyComponent {
  readonly icon = input<string>('inbox');
  readonly title = input<string>('Nenhum dado disponível');
  readonly description = input<string | null>(null);
  readonly compact = input<boolean>(false);
}
