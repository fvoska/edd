import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  inject,
  computed,
} from '@angular/core';
import { I18n } from '../../services/i18n';
import { Probability } from '../../services/probability';
import { State } from '../../services/state';
import { TooltipDirective } from '../../directives/tooltip';

@Component({
  selector: 'app-day-cell',
  imports: [TooltipDirective],
  templateUrl: './day-cell.html',
  styleUrl: './day-cell.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'cssClasses()',
    '[style.animation-delay]': 'animationDelay()',
  },
})
export class DayCell {
  readonly date = input.required<Date>();
  readonly probability = input.required<number>();
  readonly isEdd = input.required<boolean>();
  readonly isToday = input.required<boolean>();
  readonly isZeroed = input.required<boolean>();
  readonly isCutoff = input.required<boolean>();
  readonly isClickable = input.required<boolean>();
  readonly animationDelay = input.required<string>();

  readonly dayClicked = output<Date>();

  private readonly i18n = inject(I18n);
  private readonly prob = inject(Probability);
  private readonly state = inject(State);

  readonly tier = computed(() => {
    if (this.isZeroed()) return null;
    return this.prob.getTier(this.probability());
  });

  readonly formattedProb = computed(() => {
    return this.prob.formatProb(this.probability());
  });

  readonly dayNum = computed(() => this.date().getDate());

  readonly cssClasses = computed(() => {
    const classes = ['day-cell'];
    const p = this.probability();
    const t = this.tier();

    if (this.isZeroed()) {
      classes.push('zeroed');
    } else if (p > 0.0001 && t) {
      classes.push('has-prob', t);
    } else {
      classes.push('no-prob');
    }

    if (this.isEdd()) classes.push('due-date');
    if (this.isToday()) classes.push('today-day');
    if (this.isCutoff()) classes.push('cutoff-day');
    if (this.isClickable()) classes.push('clickable');

    return classes.join(' ');
  });

  readonly tooltipHtml = computed(() => {
    const d = this.date();
    const dateStr = this.prob.shortDate(d);
    const weekInfo = this.prob.weekStr(d);
    const parts = [dateStr];
    if (weekInfo) parts.push(weekInfo);

    if (this.isZeroed()) {
      const passedLabel = this.i18n.t('alreadyPassed') as string;
      parts.push(passedLabel);
    } else {
      const p = this.probability();
      if (p > 0.0001) {
        const probLabel = this.i18n.t('probability') as string;
        parts.push(`${probLabel}: ${this.formattedProb()}`);
      }
    }

    if (this.isClickable()) {
      const clickHint = this.i18n.t('clickSetCutoff') as string;
      parts.push(clickHint);
    }

    return parts.join('\n');
  });

  onClick(): void {
    if (this.isClickable()) {
      this.dayClicked.emit(this.date());
    }
  }
}
