import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  effect,
  viewChild,
  ElementRef,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

let nextId = 0;

@Component({
  selector: 'app-date-picker',
  imports: [TranslocoPipe],
  templateUrl: './date-picker.html',
  styleUrl: './date-picker.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatePicker {
  readonly label = input.required<string>();
  readonly value = input<Date | null>(null);
  readonly clearable = input(false);

  readonly dateChange = output<Date>();
  readonly cleared = output<void>();

  protected readonly inputId = `date-picker-${nextId++}`;
  protected readonly dateInput = viewChild.required<ElementRef<HTMLInputElement>>('dateInput');

  constructor() {
    effect(() => {
      const d = this.value();
      const el = this.dateInput().nativeElement;
      if (document.activeElement === el) return;
      if (!d) {
        el.value = '';
        return;
      }
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      el.value = `${y}-${m}-${day}`;
    });
  }

  protected onChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const utc = input.valueAsDate;
    if (!utc) return;
    if (utc.getUTCFullYear() < 1000) return;
    const date = new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
    this.dateChange.emit(date);
  }

  protected onClear(): void {
    this.cleared.emit();
  }
}
