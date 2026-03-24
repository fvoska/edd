import {
  Component,
  ChangeDetectionStrategy,
  inject,
  computed,
  viewChild,
  ElementRef,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { I18n } from '../../services/i18n';
import { State } from '../../services/state';
import { Probability } from '../../services/probability';

@Component({
  selector: 'app-conditional-toggle',
  imports: [TranslocoPipe],
  templateUrl: './conditional-toggle.html',
  styleUrl: './conditional-toggle.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConditionalToggle {
  protected readonly i18n = inject(I18n);
  protected readonly state = inject(State);
  protected readonly probability = inject(Probability);

  private readonly datePickerRef = viewChild<ElementRef<HTMLInputElement>>('datePicker');

  protected readonly isActive = computed(() => this.state.conditionalMode());

  protected readonly cutoffStr = computed(() => {
    return this.probability.shortDate(this.state.cutoffDate());
  });

  protected readonly cutoffISO = computed(() => {
    return this.state.formatDate(this.state.cutoffDate());
  });

  protected readonly isCutoffToday = computed(() => {
    const cutoff = this.state.cutoffDate();
    const today = this.state.today;
    return (
      cutoff.getFullYear() === today.getFullYear() &&
      cutoff.getMonth() === today.getMonth() &&
      cutoff.getDate() === today.getDate()
    );
  });

  protected readonly hintText = computed(() => {
    if (!this.state.conditionalMode()) {
      return this.i18n.t('cutoffHintOffAlt') as string;
    }
    const hint = this.i18n.t('cutoffHintOn') as string;
    return hint.replace('{date}', this.cutoffStr());
  });

  protected onToggle(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.state.setConditionalMode(input.checked);
  }

  protected setToday(): void {
    this.state.setCutoffDate(new Date(this.state.today));
  }

  protected openDatePicker(): void {
    if (!this.isActive()) return;
    const el = this.datePickerRef()?.nativeElement;
    if (el) {
      el.showPicker();
    }
  }

  protected onDatePicked(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.value) return;
    const [y, m, d] = input.value.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    if (!isNaN(date.getTime())) {
      this.state.setCutoffDate(date);
    }
  }
}
