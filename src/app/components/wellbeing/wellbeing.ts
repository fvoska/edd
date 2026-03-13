import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { I18n } from '../../services/i18n';
import { WellbeingLink } from '../../i18n/translations';

@Component({
  selector: 'app-wellbeing',
  imports: [TranslocoPipe],
  templateUrl: './wellbeing.html',
  styleUrl: './wellbeing.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Wellbeing {
  private readonly i18n = inject(I18n);

  protected readonly links = computed<WellbeingLink[]>(() => {
    return this.i18n.t('wellbeingLinks') as WellbeingLink[];
  });
}
