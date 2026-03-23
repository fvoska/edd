import { ApplicationConfig, isDevMode, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideTransloco } from '@jsverse/transloco';
import { TourService } from 'ngx-ui-tour-core';

import { routes } from './app.routes';
import { TranslocoHttpLoader } from './i18n/transloco-loader';
import { provideServiceWorker } from '@angular/service-worker';

const AVAILABLE_LANGS = ['en', 'hr', 'sr', 'sl'];

function detectLang(): string {
  // 1. Check URL hash for language param (highest priority — shared links)
  try {
    const hash = window.location.hash.slice(1);
    const match = hash.match(/(?:^|&)l=([^&]+)/);
    if (match && AVAILABLE_LANGS.includes(match[1])) return match[1];
  } catch {}
  // 2. Check localStorage
  try {
    const saved = localStorage.getItem('birthCalendar_lang');
    if (saved && AVAILABLE_LANGS.includes(saved)) return saved;
  } catch {}
  // 3. Browser language preference
  const langs = navigator.languages || [navigator.language || 'en'];
  for (const tag of langs) {
    const code = tag.toLowerCase().split('-')[0];
    if (AVAILABLE_LANGS.includes(code)) return code;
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
    TourService,
  ],
};
