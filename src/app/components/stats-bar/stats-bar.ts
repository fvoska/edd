import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { I18n } from '../../services/i18n';
import { Probability } from '../../services/probability';

@Component({
  selector: 'app-stats-bar',
  templateUrl: './stats-bar.html',
  styleUrl: './stats-bar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatsBar {
  protected readonly i18n = inject(I18n);
  protected readonly probability = inject(Probability);

  protected readonly stats = computed(() => this.probability.stats());

  protected readonly peakDayStr = computed(() => {
    const s = this.stats();
    return s.peakDay ? this.probability.shortDate(s.peakDay) : '\u2014';
  });

  protected readonly expectedDayStr = computed(() => {
    const s = this.stats();
    return this.probability.shortDate(s.expectedDay);
  });

  protected readonly windowStr = computed(() => {
    const s = this.stats();
    if (!s.window50) return '\u2014';
    return `${this.probability.shortDate(s.window50[0])} \u2013 ${this.probability.shortDate(s.window50[1])}`;
  });

  protected readonly shiftStr = computed(() => {
    const days = this.stats().shiftDays;
    if (days === 0) return this.i18n.t('baseDist') as string;
    const sign = days > 0 ? '+' : '';
    return `${sign}${days}d`;
  });

  protected readonly shiftColor = computed(() => {
    const days = this.stats().shiftDays;
    if (days === 0) return 'var(--mauve, #8e6c72)';
    if (days < 0) return 'var(--rose, #d4826a)';
    return '#5a7a52';
  });
}
