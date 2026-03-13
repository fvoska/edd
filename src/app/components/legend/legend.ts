import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

interface LegendItem {
  label: string;
  cssClass: string;
}

@Component({
  selector: 'app-legend',
  imports: [TranslocoPipe],
  templateUrl: './legend.html',
  styleUrl: './legend.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Legend {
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
