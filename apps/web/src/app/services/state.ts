import { Injectable, inject, signal } from '@angular/core';
import { Factors } from './factors';

const LS_KEY = 'birthCalendar_factors_v1';
const URL_VERSION = 'v1';
const DAY_MS = 86400000;

export interface StateSnapshot {
  factorValues: Record<string, number | boolean>;
  factorEnabled: Record<string, boolean>;
  edd: Date | null;
  conditionalMode: boolean;
  cutoffDate: Date;
}

export interface StateConflict {
  local: StateSnapshot;
  url: StateSnapshot;
}

@Injectable({
  providedIn: 'root',
})
export class State {
  private readonly factorsService = inject(Factors);

  readonly today = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());

  readonly edd = signal<Date | null>(null);
  readonly factorValues = signal<Record<string, number | boolean>>(this.buildDefaults());
  readonly factorEnabled = signal<Record<string, boolean>>(this.buildEnabledDefaults());
  readonly conditionalMode = signal(false);
  readonly cutoffDate = signal<Date>(new Date(this.today));
  readonly conflict = signal<StateConflict | null>(null);

  constructor() {
    this.loadState();
    this.checkForConflict();
    this.syncUrlFromState();
  }

  setEdd(date: Date | null): void {
    this.edd.set(date);
    this.saveState();
  }

  setFactorValue(id: string, value: number | boolean): void {
    this.factorValues.update((current) => ({ ...current, [id]: value }));
    this.saveState();
  }

  setFactorEnabled(id: string, enabled: boolean): void {
    this.factorEnabled.update((current) => ({ ...current, [id]: enabled }));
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

  resolveConflict(choice: 'local' | 'url'): void {
    const c = this.conflict();
    if (!c) return;
    const snapshot = choice === 'local' ? c.local : c.url;
    this.applySnapshot(snapshot);
    this.conflict.set(null);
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
      const enabled = this.factorEnabled();
      const disabledIds = this.factorsService.factors
        .filter((f) => enabled[f.id] === false)
        .map((f) => f.id);
      if (disabledIds.length > 0) {
        toSave['__disabled'] = disabledIds;
      }
      localStorage.setItem(LS_KEY, JSON.stringify(toSave));
    } catch (e) {
      // localStorage unavailable
    }
    this.syncUrlFromState();
  }

  loadState(): void {
    const defaults = this.buildDefaults();
    const enabledDefaults = this.buildEnabledDefaults();
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) {
        this.factorValues.set(defaults);
        this.factorEnabled.set(enabledDefaults);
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
        if (Array.isArray(saved['__disabled'])) {
          for (const id of saved['__disabled']) {
            if (id in enabledDefaults) {
              enabledDefaults[id] = false;
            }
          }
        }
      }
    } catch (e) {
      // parse error, use defaults
    }
    this.factorValues.set(defaults);
    this.factorEnabled.set(enabledDefaults);
  }

  resetState(): void {
    this.factorValues.set(this.buildDefaults());
    this.factorEnabled.set(this.buildEnabledDefaults());
    this.saveState();
  }

  clearEdd(): void {
    this.edd.set(null);
    this.saveState();
  }

  encodeStateToUrl(): string {
    const values = this.factorValues();
    const enabled = this.factorEnabled();
    const edd = this.edd();
    const vals = this.factorsService.factors.map((f) => {
      const v = values[f.id];
      return f.type === 'toggle' ? (v ? 1 : 0) : v;
    });
    const eddStr = edd ? this.eddToISO(edd).replace(/-/g, '') : '';
    const condStr = this.conditionalMode()
      ? '1,' + this.eddToISO(this.cutoffDate()).replace(/-/g, '')
      : '0';
    const enabledBits = this.factorsService.factors
      .map((f) => (enabled[f.id] === false ? '0' : '1'))
      .join('');
    const allEnabled = !enabledBits.includes('0');
    const enabledStr = allEnabled ? '' : enabledBits;
    const raw =
      URL_VERSION + ':' + vals.join(',') + '|' + eddStr + '|' + condStr + '|' + enabledStr;
    return btoa(raw);
  }

  decodeUrlToSnapshot(encoded: string): StateSnapshot | null {
    try {
      const raw = atob(encoded);
      const colonIdx = raw.indexOf(':');
      if (colonIdx === -1) return null;
      const version = raw.slice(0, colonIdx);
      const rest = raw.slice(colonIdx + 1);
      if (version !== URL_VERSION) {
        console.warn('birthCalendar: unknown URL version', version);
        return null;
      }

      const segments = rest.split('|');
      const payload = segments[0] ?? '';
      const eddSuffix = segments[1] ?? null;
      const condSuffix = segments[2] ?? null;

      const factorValues = this.buildDefaults();
      const parts = payload.split(',');
      this.factorsService.factors.forEach((f, i) => {
        if (i >= parts.length) return;
        const p = parts[i];
        if (p === '' || p === undefined) return;
        if (f.type === 'toggle') {
          factorValues[f.id] = p === '1';
        } else {
          const num = parseFloat(p);
          if (!isNaN(num) && num >= f.min! && num <= f.max!) {
            factorValues[f.id] = num;
          }
        }
      });

      let edd: Date | null = null;
      if (eddSuffix && /^\d{8}$/.test(eddSuffix)) {
        const y = parseInt(eddSuffix.slice(0, 4));
        const m = parseInt(eddSuffix.slice(4, 6)) - 1;
        const d = parseInt(eddSuffix.slice(6, 8));
        const parsed = new Date(y, m, d);
        if (!isNaN(parsed.getTime())) edd = parsed;
      }

      let conditionalMode = false;
      let cutoffDate = new Date(this.today);
      if (condSuffix) {
        const condParts = condSuffix.split(',');
        conditionalMode = condParts[0] === '1';
        if (conditionalMode && condParts[1] && /^\d{8}$/.test(condParts[1])) {
          const y = parseInt(condParts[1].slice(0, 4));
          const m = parseInt(condParts[1].slice(4, 6)) - 1;
          const d = parseInt(condParts[1].slice(6, 8));
          const parsed = new Date(y, m, d);
          if (!isNaN(parsed.getTime())) cutoffDate = parsed;
        }
      }

      const enabledSuffix = segments[3] ?? null;
      const factorEnabled = this.buildEnabledDefaults();
      if (enabledSuffix) {
        this.factorsService.factors.forEach((f, i) => {
          if (i < enabledSuffix.length && enabledSuffix[i] === '0') {
            factorEnabled[f.id] = false;
          }
        });
      }

      return { factorValues, factorEnabled, edd, conditionalMode, cutoffDate };
    } catch (e) {
      return null;
    }
  }

  currentSnapshot(): StateSnapshot {
    return {
      factorValues: { ...this.factorValues() },
      factorEnabled: { ...this.factorEnabled() },
      edd: this.edd(),
      conditionalMode: this.conditionalMode(),
      cutoffDate: new Date(this.cutoffDate()),
    };
  }

  applySnapshot(s: StateSnapshot): void {
    this.factorValues.set({ ...s.factorValues });
    this.factorEnabled.set({ ...s.factorEnabled });
    this.edd.set(s.edd);
    this.conditionalMode.set(s.conditionalMode);
    this.cutoffDate.set(s.cutoffDate);
  }

  formatDate(d: Date): string {
    return this.eddToISO(d);
  }

  private checkForConflict(): void {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    const match = hash.match(/(?:^|[?&])s=([^&]+)/);
    const encoded = match ? match[1] : hash;

    const urlSnapshot = this.decodeUrlToSnapshot(encoded);
    if (!urlSnapshot) return;

    const hasLocalStorage = (() => {
      try {
        return !!localStorage.getItem(LS_KEY);
      } catch {
        return false;
      }
    })();

    if (!hasLocalStorage) {
      // No local data — just apply URL state
      this.applySnapshot(urlSnapshot);
      this.saveState();
      return;
    }

    const localSnapshot = this.currentSnapshot();

    if (this.snapshotsEqual(localSnapshot, urlSnapshot)) {
      // Same state — no conflict, sync URL to localStorage
      this.saveState();
      return;
    }

    // Conflict: show dialog, keep local state active for now
    this.conflict.set({ local: localSnapshot, url: urlSnapshot });
  }

  snapshotsEqual(a: StateSnapshot, b: StateSnapshot): boolean {
    // Compare EDD
    const aEdd = a.edd?.getTime() ?? 0;
    const bEdd = b.edd?.getTime() ?? 0;
    if (aEdd !== bEdd) return false;

    // Compare factors
    for (const f of this.factorsService.factors) {
      if (a.factorValues[f.id] !== b.factorValues[f.id]) return false;
      if (a.factorEnabled[f.id] !== b.factorEnabled[f.id]) return false;
    }

    // Compare conditional mode
    if (a.conditionalMode !== b.conditionalMode) return false;
    if (a.conditionalMode && b.conditionalMode) {
      if (a.cutoffDate.getTime() !== b.cutoffDate.getTime()) return false;
    }

    return true;
  }

  private syncUrlFromState(): void {
    const hash = window.location.hash.slice(1);
    const langMatch = hash.match(/(?:^|&)(l=[^&]+)/);
    const langParam = langMatch ? langMatch[1] : null;

    const edd = this.edd();
    if (edd) {
      const encoded = this.encodeStateToUrl();
      const parts = langParam ? [langParam, 's=' + encoded] : ['s=' + encoded];
      history.replaceState(null, '', '#' + parts.join('&'));
    } else if (langParam) {
      history.replaceState(null, '', '#' + langParam);
    }
  }

  private buildDefaults(): Record<string, number | boolean> {
    const defaults: Record<string, number | boolean> = {};
    for (const f of this.factorsService.factors) {
      defaults[f.id] = f.default;
    }
    return defaults;
  }

  private buildEnabledDefaults(): Record<string, boolean> {
    const enabled: Record<string, boolean> = {};
    for (const f of this.factorsService.factors) {
      enabled[f.id] = true;
    }
    return enabled;
  }

  eddToISO(d: Date): string {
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
