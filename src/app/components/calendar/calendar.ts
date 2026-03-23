import {
  Component,
  ChangeDetectionStrategy,
  inject,
  computed,
} from '@angular/core';
import { Probability } from '../../services/probability';
import { State } from '../../services/state';
import { MonthCalendar } from '../month-calendar/month-calendar';

@Component({
  selector: 'app-calendar',
  imports: [MonthCalendar],
  templateUrl: './calendar.html',
  styleUrl: './calendar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Calendar {
  private readonly prob = inject(Probability);
  private readonly state = inject(State);

  readonly probLookup = computed<Map<string, number>>(() => {
    const days = this.prob.allDays();
    const probs = this.prob.probabilities();
    const map = new Map<string, number>();
    days.forEach((d, i) => {
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      map.set(key, probs[i] ?? 0);
    });
    return map;
  });

  /** Base (pre-conditional) probability lookup — used to decide which months to show */
  private readonly baseProbLookup = computed<Map<string, number>>(() => {
    const days = this.prob.allDays();
    const probs = this.prob.buildBaseProbs();
    const map = new Map<string, number>();
    days.forEach((d, i) => {
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      map.set(key, probs[i] ?? 0);
    });
    return map;
  });

  readonly months = computed<{ year: number; month: number }[]>(() => {
    const days = this.prob.allDays();
    // Use base probabilities so conditional mode doesn't hide entire months
    const lookup = this.baseProbLookup();

    // Collect unique year-month combos
    const seen = new Set<string>();
    const result: { year: number; month: number }[] = [];

    for (const d of days) {
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (seen.has(key)) continue;
      seen.add(key);

      // Check if this month has any meaningful base probability
      const y = d.getFullYear();
      const m = d.getMonth();
      const daysInMonth = new Date(y, m + 1, 0).getDate();
      let hasProb = false;
      for (let day = 1; day <= daysInMonth; day++) {
        const p = lookup.get(`${y}-${m}-${day}`);
        if (p && p > 0.001) {
          hasProb = true;
          break;
        }
      }
      if (hasProb) {
        result.push({ year: y, month: m });
      }
    }

    return result;
  });

  onDayClicked(date: Date): void {
    this.state.setCutoffDate(date);
  }
}
