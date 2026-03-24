import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { CollapsiblePanel } from '../collapsible-panel/collapsible-panel';

@Component({
  selector: 'app-faq',
  imports: [RouterLink, TranslocoPipe, CollapsiblePanel],
  templateUrl: './faq.html',
  styleUrl: './faq.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Faq {
  protected readonly items = Array.from({ length: 8 }, (_, i) => ({
    q: `faqQ${i + 1}`,
    a: `faqA${i + 1}`,
    open: signal(false),
  }));
}
