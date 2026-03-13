import { ApplicationConfig, isDevMode, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideTransloco } from '@jsverse/transloco';

import { routes } from './app.routes';
import { TranslocoHttpLoader } from './i18n/transloco-loader';
import { provideServiceWorker } from '@angular/service-worker';

function detectLang(): string {
  try {
    const saved = localStorage.getItem('birthCalendar_lang');
    if (saved && ['en', 'hr', 'sr', 'sl'].includes(saved)) return saved;
  } catch {}
  const langs = navigator.languages || [navigator.language || 'en'];
  for (const tag of langs) {
    const code = tag.toLowerCase().split('-')[0];
    if (['en', 'hr', 'sr', 'sl'].includes(code)) return code;
    if (code === 'bs') return 'hr';
  }
  return 'en';
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideHttpClient(),
    provideTransloco({
      config: {
        availableLangs: ['en', 'hr', 'sr', 'sl'],
        defaultLang: detectLang(),
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: TranslocoHttpLoader,
    }),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
