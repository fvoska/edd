import { Injectable, inject, signal } from '@angular/core';
import { Factors } from './factors';

const LS_KEY = 'birthCalendar_factors_v1';
const URL_VERSION = 'v1';
const DAY_MS = 86400000;

@Injectable({
  providedIn: 'root',
})
export class State {
  private readonly factorsService = inject(Factors);

  readonly today = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    new Date().getDate()
  );

  readonly edd = signal<Date | null>(null);
  readonly factorValues = signal<Record<string, number | boolean>>(this.buildDefaults());
  readonly conditionalMode = signal(false);
  readonly cutoffDate = signal<Date>(new Date(this.today));

  constructor() {
    this.loadState();
    this.applyUrlParams();
    this.syncUrlFromState();
  }

  setEdd(date: Date | null): void {
    this.edd.set(date);
    this.saveState();
  }

  setFactorValue(id: string, value: number | boolean): void {
    this.factorValues.update(current => ({ ...current, [id]: value }));
    this.saveState();
  }

  setConditionalMode(on: boolean): void {
    this.conditionalMode.set(on);
    if (on) {
      this.cutoffDate.set(new Date(this.today));
    }
    this.saveState();
  }

  setCutoffDate(date: Date): void {
    this.cutoffDate.set(date);
    this.saveState();
  }

  saveState(): void {
    try {
      const values = this.factorValues();
      const edd = this.edd();
      const toSave: Record<string, any> = { ...values };
      if (edd) {
        toSave['__edd'] = this.eddToISO(edd);
      }
      if (this.conditionalMode()) {
        toSave['__cond'] = true;
        toSave['__cutoff'] = this.eddToISO(this.cutoffDate());
      }
      localStorage.setItem(LS_KEY, JSON.stringify(toSave));
    } catch (e) {
      // localStorage unavailable
    }
    this.syncUrlFromState();
  }

  loadState(): void {
    const defaults = this.buildDefaults();
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) {
        this.factorValues.set(defaults);
        return;
      }
      const saved = JSON.parse(raw);
      if (saved && typeof saved === 'object') {
        for (const f of this.factorsService.factors) {
          if (f.id in saved) {
            defaults[f.id] = saved[f.id];
          }
        }
        if (saved['__edd']) {
          const parsed = this.isoToEDD(saved['__edd']);
          if (parsed) this.edd.set(parsed);
        }
        if (saved['__cond']) {
          this.conditionalMode.set(true);
          if (saved['__cutoff']) {
            const parsed = this.isoToEDD(saved['__cutoff']);
            if (parsed) this.cutoffDate.set(parsed);
          }
        }
      }
    } catch (e) {
      // parse error, use defaults
    }
    this.factorValues.set(defaults);
  }

  resetState(): void {
    const defaults = this.buildDefaults();
    this.factorValues.set(defaults);
    this.saveState();
  }

  clearEdd(): void {
    this.edd.set(null);
    this.saveState();
  }

  encodeStateToUrl(): string {
    const values = this.factorValues();
    const edd = this.edd();
    const vals = this.factorsService.factors.map(f => {
      const v = values[f.id];
      return f.type === 'toggle' ? (v ? 1 : 0) : v;
    });
    const eddStr = edd ? this.eddToISO(edd).replace(/-/g, '') : '';
    const condStr = this.conditionalMode()
      ? '1,' + this.eddToISO(this.cutoffDate()).replace(/-/g, '')
      : '0';
    const raw = URL_VERSION + ':' + vals.join(',') + '|' + eddStr + '|' + condStr;
    return btoa(raw);
  }

  decodeStateFromUrl(encoded: string): boolean {
    try {
      const raw = atob(encoded);
      const colonIdx = raw.indexOf(':');
      if (colonIdx === -1) return false;
      const version = raw.slice(0, colonIdx);
      const rest = raw.slice(colonIdx + 1);
      if (version !== URL_VERSION) {
        console.warn('birthCalendar: unknown URL version', version);
        return false;
      }

      const segments = rest.split('|');
      const payload = segments[0] ?? '';
      const eddSuffix = segments[1] ?? null;
      const condSuffix = segments[2] ?? null;

      // Restore factors
      const parts = payload.split(',');
      const current = { ...this.factorValues() };
      this.factorsService.factors.forEach((f, i) => {
        if (i >= parts.length) return;
        const p = parts[i];
        if (p === '' || p === undefined) return;
        if (f.type === 'toggle') {
          current[f.id] = p === '1';
        } else {
          const num = parseFloat(p);
          if (!isNaN(num) && num >= f.min! && num <= f.max!) {
            current[f.id] = num;
          }
        }
      });
      this.factorValues.set(current);

      // Restore EDD
      if (eddSuffix && /^\d{8}$/.test(eddSuffix)) {
        const y = parseInt(eddSuffix.slice(0, 4));
        const m = parseInt(eddSuffix.slice(4, 6)) - 1;
        const d = parseInt(eddSuffix.slice(6, 8));
        const parsed = new Date(y, m, d);
        if (!isNaN(parsed.getTime())) this.edd.set(parsed);
      }

      // Restore conditional mode
      if (condSuffix) {
        const condParts = condSuffix.split(',');
        const isOn = condParts[0] === '1';
        this.conditionalMode.set(isOn);
        if (isOn && condParts[1] && /^\d{8}$/.test(condParts[1])) {
          const y = parseInt(condParts[1].slice(0, 4));
          const m = parseInt(condParts[1].slice(4, 6)) - 1;
          const d = parseInt(condParts[1].slice(6, 8));
          const parsed = new Date(y, m, d);
          if (!isNaN(parsed.getTime())) this.cutoffDate.set(parsed);
        }
      }

      return true;
    } catch (e) {
      return false;
    }
  }

  applyUrlParams(): boolean {
    const hash = window.location.hash.slice(1);
    if (!hash) return false;
    const match = hash.match(/(?:^|[?&])s=([^&]+)/);
    const encoded = match ? match[1] : hash;
    const applied = this.decodeStateFromUrl(encoded);
    if (applied) {
      this.saveState();
    }
    return applied;
  }

  private syncUrlFromState(): void {
    const edd = this.edd();
    if (edd) {
      const encoded = this.encodeStateToUrl();
      history.replaceState(null, '', '#s=' + encoded);
    }
  }

  private buildDefaults(): Record<string, number | boolean> {
    const defaults: Record<string, number | boolean> = {};
    for (const f of this.factorsService.factors) {
      defaults[f.id] = f.default;
    }
    return defaults;
  }

  private eddToISO(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  private isoToEDD(s: string): Date | null {
    const parts = s.split('-').map(Number);
    if (parts.length < 3 || !parts[0]) return null;
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    return isNaN(date.getTime()) ? null : date;
  }
}
