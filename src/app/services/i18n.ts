import { Injectable, signal, computed } from '@angular/core';
import { TRANSLATIONS, Translations } from '../i18n/translations';

@Injectable({
  providedIn: 'root',
})
export class I18n {
  readonly currentLang = signal(this.detectLang());

  readonly translations = computed<Translations>(
    () => TRANSLATIONS[this.currentLang()] ?? TRANSLATIONS['en']
  );

  t(key: keyof Translations): any {
    const trans = this.translations();
    return (trans as any)[key] ?? (TRANSLATIONS['en'] as any)[key] ?? key;
  }

  setLang(lang: string): void {
    if (!TRANSLATIONS[lang]) return;
    this.currentLang.set(lang);
    try {
      localStorage.setItem('birthCalendar_lang', lang);
    } catch (e) {
      // localStorage unavailable
    }
  }

  detectLang(): string {
    // Check localStorage first
    try {
      const saved = localStorage.getItem('birthCalendar_lang');
      if (saved && TRANSLATIONS[saved]) return saved;
    } catch (e) {
      // localStorage unavailable
    }
    // Check browser/OS language
    const langs = navigator.languages || [navigator.language || 'en'];
    for (const tag of langs) {
      const code = tag.toLowerCase().split('-')[0];
      if (TRANSLATIONS[code]) return code;
      // Map regional variants
      if (code === 'bs') return 'hr'; // Bosnian -> Croatian (very close)
    }
    return 'en';
  }

  translateBadge(factorId: string, value: any, state: Record<string, number | boolean>): string {
    const bl = this.t('badgeLabels');
    switch (factorId) {
      case 'parity':
        if (value > 1) {
          const n = [3, 4, 4.5][Math.round(value) - 2]?.toFixed(0) || '4';
          return bl.earlier.replace('{n}', n);
        }
        return bl.baseline;
      case 'cervixLength':
        return value < 15 ? bl.highRisk : value < 25 ? bl.short : value < 35 ? bl.belowAvg : bl.normal;
      case 'prevPTB':
        return value ? bl.risk25 : bl.noHistory;
      case 'prevGestAge':
        if (!state['prevPTB']) return bl.na;
        return value < 28 ? bl.veryEarly : value < 34 ? bl.early : value < 37 ? bl.latePreterm : bl.term;
      case 'maternalAge':
        return value >= 40 ? bl.ama40 : value >= 35 ? bl.ama : value < 18 ? bl.teen : bl.normal;
      case 'smoking':
        return value ? bl.or14 : bl.none;
      case 'gdm':
        return value ? bl.induction38w : bl.none;
      case 'progesterone':
        return value ? bl.rr062 : bl.notUsed;
      case 'stressLevel':
        return value ? bl.or13 : bl.notElevated;
      default:
        return '';
    }
  }
}
