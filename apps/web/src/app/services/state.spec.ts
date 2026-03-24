import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { State, StateSnapshot } from './state';
import { Factors, FACTORS } from './factors';

describe('State service', () => {
  let state: State;

  beforeEach(() => {
    localStorage.clear();
    history.replaceState(null, '', window.location.pathname);

    TestBed.configureTestingModule({
      providers: [State, Factors],
    });

    state = TestBed.inject(State);
  });

  describe('defaults', () => {
    it('EDD is null initially', () => {
      expect(state.edd()).toBeNull();
    });

    it('all factors have their default values', () => {
      const values = state.factorValues();
      for (const f of FACTORS) {
        expect(values[f.id]).toBe(f.default);
      }
    });

    it('all factors are enabled by default', () => {
      const enabled = state.factorEnabled();
      for (const f of FACTORS) {
        expect(enabled[f.id]).toBe(true);
      }
    });

    it('conditional mode is off by default', () => {
      expect(state.conditionalMode()).toBe(false);
    });
  });

  describe('setters', () => {
    it('setEdd updates the EDD signal', () => {
      const date = new Date(2025, 5, 15);
      state.setEdd(date);
      expect(state.edd()!.getTime()).toBe(date.getTime());
    });

    it('setFactorValue updates a factor', () => {
      state.setFactorValue('parity', 3);
      expect(state.factorValues()['parity']).toBe(3);
    });

    it('setFactorValue preserves other factor values', () => {
      state.setFactorValue('parity', 3);
      expect(state.factorValues()['maternalAge']).toBe(28);
    });

    it('setFactorEnabled toggles a factor', () => {
      state.setFactorEnabled('smoking', false);
      expect(state.factorEnabled()['smoking']).toBe(false);
    });

    it('setConditionalMode enables conditional mode and resets cutoff to today', () => {
      state.setConditionalMode(true);
      expect(state.conditionalMode()).toBe(true);
      const cutoff = state.cutoffDate();
      const today = state.today;
      expect(cutoff.getFullYear()).toBe(today.getFullYear());
      expect(cutoff.getMonth()).toBe(today.getMonth());
      expect(cutoff.getDate()).toBe(today.getDate());
    });

    it('setCutoffDate updates the cutoff', () => {
      const date = new Date(2025, 5, 10);
      state.setCutoffDate(date);
      expect(state.cutoffDate().getTime()).toBe(date.getTime());
    });

    it('clearEdd sets edd to null', () => {
      state.setEdd(new Date(2025, 5, 15));
      state.clearEdd();
      expect(state.edd()).toBeNull();
    });
  });

  describe('resetState', () => {
    it('resets all factor values to defaults', () => {
      state.setFactorValue('parity', 4);
      state.setFactorValue('smoking', true);
      state.setFactorEnabled('gdm', false);
      state.resetState();

      const values = state.factorValues();
      const enabled = state.factorEnabled();
      for (const f of FACTORS) {
        expect(values[f.id]).toBe(f.default);
        expect(enabled[f.id]).toBe(true);
      }
    });
  });

  describe('URL encoding/decoding', () => {
    it('encode and decode round-trips factor values', () => {
      state.setEdd(new Date(2025, 5, 15));
      state.setFactorValue('parity', 3);
      state.setFactorValue('smoking', true);

      const encoded = state.encodeStateToUrl();
      const decoded = state.decodeUrlToSnapshot(encoded);

      expect(decoded).not.toBeNull();
      expect(decoded!.factorValues['parity']).toBe(3);
      expect(decoded!.factorValues['smoking']).toBe(true);
    });

    it('encode and decode round-trips EDD', () => {
      const edd = new Date(2025, 5, 15);
      state.setEdd(edd);

      const encoded = state.encodeStateToUrl();
      const decoded = state.decodeUrlToSnapshot(encoded);

      expect(decoded!.edd).not.toBeNull();
      expect(decoded!.edd!.getFullYear()).toBe(2025);
      expect(decoded!.edd!.getMonth()).toBe(5);
      expect(decoded!.edd!.getDate()).toBe(15);
    });

    it('encode and decode round-trips conditional mode', () => {
      state.setEdd(new Date(2025, 5, 15));
      state.setConditionalMode(true);
      const cutoff = new Date(2025, 5, 10);
      state.setCutoffDate(cutoff);

      const encoded = state.encodeStateToUrl();
      const decoded = state.decodeUrlToSnapshot(encoded);

      expect(decoded!.conditionalMode).toBe(true);
      expect(decoded!.cutoffDate.getFullYear()).toBe(2025);
      expect(decoded!.cutoffDate.getMonth()).toBe(5);
      expect(decoded!.cutoffDate.getDate()).toBe(10);
    });

    it('encode and decode round-trips disabled factors', () => {
      state.setEdd(new Date(2025, 5, 15));
      state.setFactorEnabled('smoking', false);
      state.setFactorEnabled('gdm', false);

      const encoded = state.encodeStateToUrl();
      const decoded = state.decodeUrlToSnapshot(encoded);

      expect(decoded!.factorEnabled['smoking']).toBe(false);
      expect(decoded!.factorEnabled['gdm']).toBe(false);
      expect(decoded!.factorEnabled['parity']).toBe(true);
    });

    it('returns null for invalid base64', () => {
      expect(state.decodeUrlToSnapshot('not-valid-base64!!!')).toBeNull();
    });

    it('returns null for wrong version', () => {
      const raw = 'v99:1,2,3|20250615|0|';
      const encoded = btoa(raw);
      expect(state.decodeUrlToSnapshot(encoded)).toBeNull();
    });

    it('decodes without EDD when edd segment is empty', () => {
      state.setEdd(null);
      const encoded = state.encodeStateToUrl();
      const decoded = state.decodeUrlToSnapshot(encoded);
      expect(decoded!.edd).toBeNull();
    });

    it('all enabled factors produce no enabledBits segment', () => {
      state.setEdd(new Date(2025, 5, 15));
      const encoded = state.encodeStateToUrl();
      const raw = atob(encoded);
      const segments = raw.split('|');
      // 4th segment (index 3) should be empty when all enabled
      expect(segments[3]).toBe('');
    });

    it('clamps decoded slider values to valid range', () => {
      // Manually create a URL with out-of-range parity (min 1, max 4)
      const raw = 'v1:99,35,0,40,28,0,0,0,0,23,0,22|20250615|0|';
      const encoded = btoa(raw);
      const decoded = state.decodeUrlToSnapshot(encoded);
      // Value 99 is > max 4, so parity should stay at default
      expect(decoded!.factorValues['parity']).toBe(1);
    });
  });

  describe('eddToISO', () => {
    it('formats date as YYYY-MM-DD', () => {
      expect(state.eddToISO(new Date(2025, 0, 5))).toBe('2025-01-05');
      expect(state.eddToISO(new Date(2025, 11, 25))).toBe('2025-12-25');
    });

    it('zero-pads month and day', () => {
      expect(state.eddToISO(new Date(2025, 0, 1))).toBe('2025-01-01');
    });
  });

  describe('localStorage persistence', () => {
    it('persists factor values to localStorage', () => {
      state.setFactorValue('parity', 3);
      const raw = localStorage.getItem('birthCalendar_factors_v1');
      expect(raw).not.toBeNull();
      const saved = JSON.parse(raw!);
      expect(saved['parity']).toBe(3);
    });

    it('persists EDD to localStorage', () => {
      state.setEdd(new Date(2025, 5, 15));
      const raw = localStorage.getItem('birthCalendar_factors_v1');
      const saved = JSON.parse(raw!);
      expect(saved['__edd']).toBe('2025-06-15');
    });

    it('persists conditional mode and cutoff', () => {
      state.setConditionalMode(true);
      state.setCutoffDate(new Date(2025, 5, 10));
      const raw = localStorage.getItem('birthCalendar_factors_v1');
      const saved = JSON.parse(raw!);
      expect(saved['__cond']).toBe(true);
      expect(saved['__cutoff']).toBe('2025-06-10');
    });

    it('persists disabled factor IDs', () => {
      state.setFactorEnabled('smoking', false);
      const raw = localStorage.getItem('birthCalendar_factors_v1');
      const saved = JSON.parse(raw!);
      expect(saved['__disabled']).toContain('smoking');
    });

    it('loads state from localStorage on init', () => {
      // Pre-set localStorage
      localStorage.setItem(
        'birthCalendar_factors_v1',
        JSON.stringify({
          parity: 3,
          smoking: true,
          __edd: '2025-06-15',
          __disabled: ['gdm'],
        }),
      );

      // Re-create service to trigger loadState
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [State, Factors],
      });
      const freshState = TestBed.inject(State);

      expect(freshState.factorValues()['parity']).toBe(3);
      expect(freshState.factorValues()['smoking']).toBe(true);
      expect(freshState.edd()!.getDate()).toBe(15);
      expect(freshState.factorEnabled()['gdm']).toBe(false);
    });
  });

  describe('snapshots', () => {
    it('currentSnapshot captures current state', () => {
      state.setEdd(new Date(2025, 5, 15));
      state.setFactorValue('parity', 2);
      state.setFactorEnabled('smoking', false);
      state.setConditionalMode(true);

      const snap = state.currentSnapshot();
      expect(snap.edd!.getDate()).toBe(15);
      expect(snap.factorValues['parity']).toBe(2);
      expect(snap.factorEnabled['smoking']).toBe(false);
      expect(snap.conditionalMode).toBe(true);
    });

    it('applySnapshot restores state', () => {
      state.setEdd(new Date(2025, 5, 15));
      state.setFactorValue('parity', 3);
      const snap = state.currentSnapshot();

      state.resetState();
      state.setEdd(null);
      expect(state.factorValues()['parity']).toBe(1);

      state.applySnapshot(snap);
      expect(state.factorValues()['parity']).toBe(3);
      expect(state.edd()!.getDate()).toBe(15);
    });
  });

  describe('snapshotsEqual', () => {
    it('identical snapshots are equal', () => {
      state.setEdd(new Date(2025, 5, 15));
      const a = state.currentSnapshot();
      const b = state.currentSnapshot();
      expect(state.snapshotsEqual(a, b)).toBe(true);
    });

    it('different EDD makes snapshots unequal', () => {
      state.setEdd(new Date(2025, 5, 15));
      const a = state.currentSnapshot();
      state.setEdd(new Date(2025, 5, 20));
      const b = state.currentSnapshot();
      expect(state.snapshotsEqual(a, b)).toBe(false);
    });

    it('different factor values make snapshots unequal', () => {
      const a = state.currentSnapshot();
      state.setFactorValue('parity', 3);
      const b = state.currentSnapshot();
      expect(state.snapshotsEqual(a, b)).toBe(false);
    });

    it('different factorEnabled make snapshots unequal', () => {
      const a = state.currentSnapshot();
      state.setFactorEnabled('smoking', false);
      const b = state.currentSnapshot();
      expect(state.snapshotsEqual(a, b)).toBe(false);
    });

    it('different conditional mode makes snapshots unequal', () => {
      const a = state.currentSnapshot();
      state.setConditionalMode(true);
      const b = state.currentSnapshot();
      expect(state.snapshotsEqual(a, b)).toBe(false);
    });

    it('both null EDD are equal', () => {
      const a = state.currentSnapshot();
      const b = state.currentSnapshot();
      expect(state.snapshotsEqual(a, b)).toBe(true);
    });
  });

  describe('conflict resolution', () => {
    it('resolveConflict with "url" applies URL snapshot', () => {
      state.setEdd(new Date(2025, 5, 15));
      const localSnap = state.currentSnapshot();

      state.setFactorValue('parity', 4);
      const urlSnap = state.currentSnapshot();

      // Manually set conflict
      state.applySnapshot(localSnap);
      (state as any).conflict.set({ local: localSnap, url: urlSnap });

      state.resolveConflict('url');
      expect(state.factorValues()['parity']).toBe(4);
      expect(state.conflict()).toBeNull();
    });

    it('resolveConflict with "local" keeps local state', () => {
      state.setEdd(new Date(2025, 5, 15));
      const localSnap = state.currentSnapshot();

      state.setFactorValue('parity', 4);
      const urlSnap = state.currentSnapshot();

      state.applySnapshot(localSnap);
      (state as any).conflict.set({ local: localSnap, url: urlSnap });

      state.resolveConflict('local');
      expect(state.factorValues()['parity']).toBe(1);
      expect(state.conflict()).toBeNull();
    });

    it('resolveConflict does nothing when no conflict', () => {
      state.setFactorValue('parity', 3);
      state.resolveConflict('url');
      // Should not crash, parity unchanged
      expect(state.factorValues()['parity']).toBe(3);
    });
  });
});
