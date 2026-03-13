import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { I18n } from '../../services/i18n';
import { Translations } from '../../i18n/translations';

interface LegendItem {
  label: keyof Translations;
  cssClass: string;
}

@Component({
  selector: 'app-legend',
  templateUrl: './legend.html',
  styleUrl: './legend.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Legend {
  protected readonly i18n = inject(I18n);

  protected readonly items: LegendItem[] = [
    { label: 'passed', cssClass: 'swatch-passed' },
    { label: 'today', cssClass: 'swatch-today' },
    { label: 'dueDateLegend', cssClass: 'swatch-due-date' },
  ];

  protected readonly tiers: { label: string; cssClass: string }[] = [
    { label: '<1%', cssClass: 'swatch-tier-very-low' },
    { label: '1\u20132%', cssClass: 'swatch-tier-low' },
    { label: '2\u20134%', cssClass: 'swatch-tier-medium' },
    { label: '4\u20136%', cssClass: 'swatch-tier-high' },
    { label: '6\u20138%', cssClass: 'swatch-tier-very-high' },
    { label: '8%+', cssClass: 'swatch-tier-peak' },
  ];
}
