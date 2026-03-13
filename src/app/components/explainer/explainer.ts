import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-explainer',
  imports: [TranslocoPipe],
  templateUrl: './explainer.html',
  styleUrl: './explainer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'explainer-host',
  },
})
export class Explainer {
  protected readonly isOpen = signal(false);

  protected toggle(): void {
    this.isOpen.update(v => !v);
  }
}
