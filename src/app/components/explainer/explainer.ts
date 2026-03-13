import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { I18n } from '../../services/i18n';

@Component({
  selector: 'app-explainer',
  templateUrl: './explainer.html',
  styleUrl: './explainer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'explainer-host',
  },
})
export class Explainer {
  protected readonly i18n = inject(I18n);
  protected readonly isOpen = signal(false);

  protected toggle(): void {
    this.isOpen.update(v => !v);
  }
}
