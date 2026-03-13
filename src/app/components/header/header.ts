import { Component, ChangeDetectionStrategy, inject, computed, output } from '@angular/core';
import { I18n } from '../../services/i18n';
import { State } from '../../services/state';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrl: './header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  protected readonly i18n = inject(I18n);
  protected readonly state = inject(State);

  readonly eddChanged = output<void>();

  protected readonly eddValue = computed(() => {
    const edd = this.state.edd();
    if (!edd) return '';
    const y = edd.getFullYear();
    const m = String(edd.getMonth() + 1).padStart(2, '0');
    const d = String(edd.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });

  protected onEddChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value;
    if (!value) return;
    const parts = value.split('-').map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    if (!isNaN(date.getTime())) {
      this.state.setEdd(date);
      this.eddChanged.emit();
    }
  }
}
