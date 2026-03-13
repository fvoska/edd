import { Component, ChangeDetectionStrategy, inject, output } from '@angular/core';
import { I18n } from '../../services/i18n';

@Component({
  selector: 'app-empty-state',
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyState {
  protected readonly i18n = inject(I18n);

  readonly eddSelected = output<Date>();

  protected onEddChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value;
    if (!value) return;
    const parts = value.split('-').map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    if (!isNaN(date.getTime())) {
      this.eddSelected.emit(date);
    }
  }
}
