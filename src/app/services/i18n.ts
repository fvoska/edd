import { Injectable, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { toSignal } from '@angular/core/rxjs-interop';

@Injectable({
  providedIn: 'root',
})
export class I18n {
  private readonly transloco = inject(TranslocoService);

  readonly currentLang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  private readonly translation = toSignal(this.transloco.selectTranslation(), {
    initialValue: {} as Record<string, any>,
  });

  t(key: string): any {
    const map = this.translation();
    return map[key] ?? key;
  }

  setLang(lang: string): void {
    this.transloco.setActiveLang(lang);
    try {
      localStorage.setItem('birthCalendar_lang', lang);
    } catch {
      // localStorage unavailable
    }
  }

  translateBadge(factorId: string, value: any, state: Record<string, number | boolean>): string {
    const bl = this.t('badgeLabels');
    if (!bl || typeof bl === 'string') return '';
    switch (factorId) {
      case 'parity':
        if (value > 1) {
          const n = [3, 4, 4.5][Math.round(value) - 2]?.toFixed(0) || '4';
          return bl['earlier'].replace('{n}', n);
        }
        return bl['baseline'];
      case 'cervixLength':
        return value < 15 ? bl['highRisk'] : value < 25 ? bl['short'] : value < 35 ? bl['belowAvg'] : bl['normal'];
      case 'prevPTB':
        return value ? bl['risk25'] : bl['noHistory'];
      case 'prevGestAge':
        if (!state['prevPTB']) return bl['na'];
        return value < 28 ? bl['veryEarly'] : value < 34 ? bl['early'] : value < 37 ? bl['latePreterm'] : bl['term'];
      case 'maternalAge':
        return value >= 40 ? bl['ama40'] : value >= 35 ? bl['ama'] : value < 18 ? bl['teen'] : bl['normal'];
      case 'smoking':
        return value ? bl['or14'] : bl['none'];
      case 'gdm':
        return value ? bl['induction38w'] : bl['none'];
      case 'progesterone':
        return value ? bl['rr062'] : bl['notUsed'];
      case 'stressLevel':
        return value ? bl['or13'] : bl['notElevated'];
      default:
        return '';
    }
  }
}
