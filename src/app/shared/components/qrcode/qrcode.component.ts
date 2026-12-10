import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

interface QrCell {
  readonly x: number;
  readonly y: number;
}

@Component({
  selector: 'ds-qrcode',
  templateUrl: './qrcode.component.html',
  styleUrl: './qrcode.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsQrcodeComponent {
  readonly value = input.required<string>();
  readonly size = input<number>(132);
  readonly badgeIcon = input<string | null>('qr_code_2');
  readonly ariaLabel = input<string>('Código QR');
  readonly modules = input<number>(21);

  protected readonly gridSize = computed(() => {
    const raw = Math.max(9, Math.floor(this.modules()));
    return raw % 2 === 0 ? raw + 1 : raw;
  });

  protected readonly viewBox = computed(() => `0 0 ${this.gridSize()} ${this.gridSize()}`);

  protected readonly activeCells = computed<readonly QrCell[]>(() => {
    const n = this.gridSize();
    const matrix: boolean[][] = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
    const reserved: boolean[][] = Array.from({ length: n }, () => Array<boolean>(n).fill(false));

    const placeFinder = (startX: number, startY: number): void => {
      for (let dy = -1; dy <= 7; dy++) {
        for (let dx = -1; dx <= 7; dx++) {
          const x = startX + dx;
          const y = startY + dy;
          if (x < 0 || x >= n || y < 0 || y >= n) {
            continue;
          }
          reserved[y][x] = true;
          if (dx === -1 || dx === 7 || dy === -1 || dy === 7) {
            matrix[y][x] = false;
            continue;
          }
          const isBorder = dx === 0 || dx === 6 || dy === 0 || dy === 6;
          const isCenter = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
          matrix[y][x] = isBorder || isCenter;
        }
      }
    };

    placeFinder(0, 0);
    placeFinder(n - 7, 0);
    placeFinder(0, n - 7);

    // Timing patterns
    for (let i = 8; i < n - 8; i++) {
      reserved[6][i] = true;
      reserved[i][6] = true;
      const on = i % 2 === 0;
      matrix[6][i] = on;
      matrix[i][6] = on;
    }

    // Reserve center badge quiet region if badgeIcon is enabled
    const hasBadge = Boolean(this.badgeIcon());
    const center = Math.floor(n / 2);

    let seed = this.hashString(this.value());
    const nextBit = (): boolean => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return ((seed >>> 24) & 1) === 1;
    };

    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (reserved[y][x]) {
          continue;
        }
        if (hasBadge && Math.abs(x - center) <= 2 && Math.abs(y - center) <= 2) {
          matrix[y][x] = false;
          continue;
        }
        matrix[y][x] = nextBit();
      }
    }

    const cells: QrCell[] = [];
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (matrix[y][x]) {
          cells.push({ x, y });
        }
      }
    }
    return cells;
  });

  private hashString(inputText: string): number {
    let hash = 2166136261;
    for (let i = 0; i < inputText.length; i++) {
      hash ^= inputText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }
}
