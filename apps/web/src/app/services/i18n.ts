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

  constructor() {
    const lang = this.transloco.getActiveLang();
    // Persist URL language to localStorage (for when opening a shared link)
    try {
      localStorage.setItem('birthCalendar_lang', lang);
    } catch {}
    this.syncLangToUrl(lang);
  }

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
    this.syncLangToUrl(lang);
  }

  syncLangToUrl(lang: string): void {
    const hash = window.location.hash.slice(1);
    const params = hash.split('&').filter((p) => p && !p.startsWith('l='));
    params.unshift('l=' + lang);
    history.replaceState(null, '', '#' + params.join('&'));
  }

  private bl(key: string): string {
    return this.t('badgeLabels.' + key) as string;
  }

  translateBadge(factorId: string, value: any, state: Record<string, number | boolean>): string {
    switch (factorId) {
      case 'parity':
        if (value > 1) {
          const n = [3, 4, 4.5][Math.round(value) - 2]?.toFixed(0) || '4';
          return (this.bl('earlier') as string).replace('{n}', n);
        }
        return this.bl('baseline');
      case 'cervixLength': {
        const week = (state['cervixMeasureWeek'] as number) ?? 22;
        const ref = 38 - (week - 16) / 2;
        return value < ref - 20
          ? this.bl('highRisk')
          : value < ref - 10
            ? this.bl('short')
            : value < ref
              ? this.bl('belowAvg')
              : this.bl('normal');
      }
      case 'prevPTB':
        return value ? this.bl('risk25') : this.bl('noHistory');
      case 'prevGestAge':
        if (!state['prevPTB']) return this.bl('na');
        return value < 28
          ? this.bl('veryEarly')
          : value < 34
            ? this.bl('early')
            : value < 37
              ? this.bl('latePreterm')
              : this.bl('term');
      case 'maternalAge':
        return value >= 40
          ? this.bl('ama40')
          : value >= 35
            ? this.bl('ama')
            : value < 18
              ? this.bl('teen')
              : this.bl('normal');
      case 'smoking':
        return value ? this.bl('or14') : this.bl('none');
      case 'gdm':
        return value ? this.bl('induction38w') : this.bl('none');
      case 'progesterone': {
        if (!value) return this.bl('notUsed');
        const cl = (state['cervixLength'] as number) ?? 35;
        const pw = (state['cervixMeasureWeek'] as number) ?? 22;
        const pref = 38 - (pw - 16) / 2;
        return cl < pref - 10 ? this.bl('rr06') : this.bl('noEffect');
      }
      case 'stressLevel':
        return value ? this.bl('or13') : this.bl('notElevated');
      case 'bmi':
        return value < 18.5
          ? this.bl('underweight')
          : value < 25
            ? this.bl('normal')
            : value < 30
              ? this.bl('overweight')
              : this.bl('obese');
      case 'fetalSex':
        return value === 0
          ? this.bl('unknown')
          : value === 1
            ? this.bl('femaleSex')
            : this.bl('maleSex');
      case 'cervixMeasureWeek': {
        const wk = value as number;
        const refMm = Math.round(38 - (wk - 16) / 2);
        return `ref ${refMm} mm`;
      }
      default:
        return '';
    }
  }
}
