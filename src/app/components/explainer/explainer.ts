import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { CollapsiblePanel } from '../collapsible-panel/collapsible-panel';

@Component({
  selector: 'app-explainer',
  imports: [TranslocoPipe, CollapsiblePanel],
  templateUrl: './explainer.html',
  styleUrl: './explainer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'explainer-host',
  },
})
export class Explainer {
  protected readonly isOpen = signal(false);
}
