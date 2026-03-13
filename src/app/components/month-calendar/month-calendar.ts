import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  inject,
  computed,
} from '@angular/core';
import { I18n } from '../../services/i18n';
import { State } from '../../services/state';
import { Probability } from '../../services/probability';
import { DayCell } from '../day-cell/day-cell';

interface DayData {
  date: Date | null;
  probability: number;
  isEdd: boolean;
  isToday: boolean;
  isZeroed: boolean;
  isCutoff: boolean;
  isClickable: boolean;
  animationDelay: string;
  empty: boolean;
}

@Component({
  selector: 'app-month-calendar',
  imports: [DayCell],
  templateUrl: './month-calendar.html',
  styleUrl: './month-calendar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonthCalendar {
  readonly year = input.required<number>();
  readonly month = input.required<number>();
  readonly probLookup = input.required<Map<string, number>>();

  readonly dayClicked = output<Date>();

  private readonly i18n = inject(I18n);
  private readonly state = inject(State);
  private readonly prob = inject(Probability);

  readonly monthLabel = computed(() => {
    const names = this.i18n.t('monthNames') as string[];
    return `${names[this.month()]} ${this.year()}`;
  });

  readonly weekdays = computed(() => {
    return this.i18n.t('weekdaysShort') as string[];
  });

  readonly days = computed<DayData[]>(() => {
    const y = this.year();
    const m = this.month();
    const lookup = this.probLookup();
    const edd = this.state.edd();
    const today = this.state.today;
    const cutoff = this.state.cutoffDate();
    const conditionalMode = this.state.conditionalMode();

    const firstDay = new Date(y, m, 1);
    // Monday-based offset: 0=Mon, 6=Sun
    let offset = firstDay.getDay() - 1;
    if (offset < 0) offset = 6;

    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const result: DayData[] = [];

    // Leading empty slots
    for (let i = 0; i < offset; i++) {
      result.push({
        date: null,
        probability: 0,
        isEdd: false,
        isToday: false,
        isZeroed: false,
        isCutoff: false,
        isClickable: false,
        animationDelay: '0ms',
        empty: true,
      });
    }

    // Actual days
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(y, m, d);
      const key = `${y}-${m}-${d}`;
      const probability = lookup.get(key) ?? 0;

      const isEdd = edd
        ? date.getFullYear() === edd.getFullYear() &&
          date.getMonth() === edd.getMonth() &&
          date.getDate() === edd.getDate()
        : false;

      const isToday =
        date.getFullYear() === today.getFullYear() &&
        date.getMonth() === today.getMonth() &&
        date.getDate() === today.getDate();

      const cutoffEOD = new Date(cutoff);
      cutoffEOD.setHours(23, 59, 59, 999);
      const isZeroed = conditionalMode && date <= cutoffEOD;

      const isCutoff = conditionalMode
        ? date.getFullYear() === cutoff.getFullYear() &&
          date.getMonth() === cutoff.getMonth() &&
          date.getDate() === cutoff.getDate()
        : false;

      const isClickable = conditionalMode && !isZeroed && probability > 0.0001;

      const cellIndex = offset + d - 1;
      const animationDelay = `${cellIndex * 15}ms`;

      result.push({
        date,
        probability,
        isEdd,
        isToday,
        isZeroed,
        isCutoff,
        isClickable,
        animationDelay,
        empty: false,
      });
    }

    // Trailing empty slots to fill last row
    const totalCells = result.length;
    const remainder = totalCells % 7;
    if (remainder > 0) {
      for (let i = 0; i < 7 - remainder; i++) {
        result.push({
          date: null,
          probability: 0,
          isEdd: false,
          isToday: false,
          isZeroed: false,
          isCutoff: false,
          isClickable: false,
          animationDelay: '0ms',
          empty: true,
        });
      }
    }

    return result;
  });

  onDayClicked(date: Date): void {
    this.dayClicked.emit(date);
  }

  trackDay(_index: number, day: DayData): string {
    if (day.empty || !day.date) return `empty-${_index}`;
    return `${day.date.getFullYear()}-${day.date.getMonth()}-${day.date.getDate()}`;
  }
}
