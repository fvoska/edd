import { Component, ChangeDetectionStrategy, inject, effect, signal } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { SwUpdate } from '@angular/service-worker';
import { I18n } from './services/i18n';
import { LanguagePicker } from './components/language-picker/language-picker';
import { StateConflictDialog } from './components/state-conflict-dialog/state-conflict-dialog';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterOutlet,
    RouterLink,
    LanguagePicker,
    StateConflictDialog,
    TranslocoPipe,
  ],
})
export class App {
  private readonly i18n = inject(I18n);
  private readonly swUpdate = inject(SwUpdate);

  protected readonly updateAvailable = signal(false);

  constructor() {
    effect(() => {
      const lang = this.i18n.currentLang();
      document.documentElement.lang = lang!;
      document.title = this.i18n.t('pageTitle') as string;
    });

    this.swUpdate.versionUpdates.subscribe((event) => {
      if (event.type === 'VERSION_READY') {
        this.updateAvailable.set(true);
      }
    });
  }

  protected reload(): void {
    document.location.reload();
  }
}
