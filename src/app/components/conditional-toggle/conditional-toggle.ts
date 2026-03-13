import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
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

  protected readonly isActive = computed(() => this.state.conditionalMode());

  protected readonly cutoffStr = computed(() => {
    if (!this.state.conditionalMode()) return '';
    return this.probability.shortDate(this.state.cutoffDate());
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
}
