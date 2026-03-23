import { Component, ChangeDetectionStrategy, ElementRef, inject, computed } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { I18n } from '../../services/i18n';
import { Probability } from '../../services/probability';
import { Toast } from '../../services/toast';
import { TooltipDirective } from '../../directives/tooltip';

@Component({
  selector: 'app-stats-bar',
  imports: [TranslocoPipe, TooltipDirective],
  templateUrl: './stats-bar.html',
  styleUrl: './stats-bar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatsBar {
  protected readonly i18n = inject(I18n);
  protected readonly probability = inject(Probability);
  private readonly el = inject(ElementRef);
  private readonly toast = inject(Toast);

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

  protected async copyStats(): Promise<void> {
    const peakLabel = this.i18n.t('peakDay') as string;
    const expectedLabel = this.i18n.t('expectedDay') as string;
    const windowLabel = this.i18n.t('window50') as string;
    const shiftLabel = this.i18n.t('shiftBaseline') as string;

    const text = [
      `${peakLabel}: ${this.peakDayStr()}`,
      `${expectedLabel}: ${this.expectedDayStr()}`,
      `${windowLabel}: ${this.windowStr()}`,
      `${shiftLabel}: ${this.shiftStr()}`,
      '',
      window.location.href,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    this.toast.show(
      this.i18n.t('statsCopied') as string,
      this.el.nativeElement.querySelector('.copy-stats-btn'),
    );
  }
}
