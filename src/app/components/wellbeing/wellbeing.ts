import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { I18n } from '../../services/i18n';
import { WellbeingLink } from '../../i18n/translations';

@Component({
  selector: 'app-wellbeing',
  templateUrl: './wellbeing.html',
  styleUrl: './wellbeing.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Wellbeing {
  protected readonly i18n = inject(I18n);

  protected get links(): WellbeingLink[] {
    return this.i18n.t('wellbeingLinks') as WellbeingLink[];
  }
}
