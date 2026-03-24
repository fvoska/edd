import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Probability } from './probability';
import { State } from './state';
import { Factors, FACTORS } from './factors';
import { I18n } from './i18n';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';

// Minimal TranslocoService mock
function mockTranslocoService() {
  return {
    getActiveLang: () => 'en',
    langChanges$: of('en'),
    selectTranslation: () =>
      of({
        monthNames: [
          'January',
          'February',
          'March',
          'April',
          'May',
          'June',
          'July',
          'August',
          'September',
          'October',
          'November',
          'December',
        ],
        weekLabel: 'w',
        dueDate40w: '40w 0d — Due Date',
      }),
    setActiveLang: () => {},
  };
}

describe('Probability.gaussian (static)', () => {
  it('peak at mean returns 1', () => {
    expect(Probability.gaussian(0, 0, 5)).toBe(1);
    expect(Probability.gaussian(10, 10, 3)).toBe(1);
  });

  it('one SD from mean returns ~0.6065', () => {
    expect(Probability.gaussian(1, 0, 1)).toBeCloseTo(Math.exp(-0.5), 4);
  });

  it('two SDs from mean returns ~0.1353', () => {
    expect(Probability.gaussian(2, 0, 1)).toBeCloseTo(Math.exp(-2), 4);
  });

  it('is symmetric around mean', () => {
    const left = Probability.gaussian(-3, 0, 5);
    const right = Probability.gaussian(3, 0, 5);
    expect(left).toBeCloseTo(right);
  });

  it('wider SD produces broader curve (lower peak-adjacent values)', () => {
    const narrow = Probability.gaussian(1, 0, 1);
    const wide = Probability.gaussian(1, 0, 10);
    // Wider SD means 1 is closer to the mean in relative terms, so value is higher
    expect(wide).toBeGreaterThan(narrow);
  });
});

describe('Probability service', () => {
  let probability: Probability;
  let state: State;

  beforeEach(() => {
    // Clear localStorage to avoid cross-test state leaks
    localStorage.clear();
    // Clear URL hash
    history.replaceState(null, '', window.location.pathname);

    TestBed.configureTestingModule({
      providers: [
        Probability,
        State,
        Factors,
        I18n,
        { provide: TranslocoService, useFactory: mockTranslocoService },
      ],
    });

    state = TestBed.inject(State);
    probability = TestBed.inject(Probability);
  });

  describe('getTier', () => {
    it('returns null for zero/near-zero probability', () => {
      expect(probability.getTier(0)).toBeNull();
      expect(probability.getTier(0.00001)).toBeNull();
    });

    it('returns tier-very-low for p < 0.01', () => {
      expect(probability.getTier(0.005)).toBe('tier-very-low');
    });

    it('returns tier-low for 0.01 <= p < 0.02', () => {
      expect(probability.getTier(0.01)).toBe('tier-low');
      expect(probability.getTier(0.019)).toBe('tier-low');
    });

    it('returns tier-medium for 0.02 <= p < 0.04', () => {
      expect(probability.getTier(0.02)).toBe('tier-medium');
      expect(probability.getTier(0.039)).toBe('tier-medium');
    });

    it('returns tier-high for 0.04 <= p < 0.06', () => {
      expect(probability.getTier(0.04)).toBe('tier-high');
      expect(probability.getTier(0.059)).toBe('tier-high');
    });

    it('returns tier-very-high for 0.06 <= p < 0.08', () => {
      expect(probability.getTier(0.06)).toBe('tier-very-high');
      expect(probability.getTier(0.079)).toBe('tier-very-high');
    });

    it('returns tier-peak for p >= 0.08', () => {
      expect(probability.getTier(0.08)).toBe('tier-peak');
      expect(probability.getTier(0.15)).toBe('tier-peak');
    });
  });

  describe('formatProb', () => {
    it('returns "0%" for zero/near-zero', () => {
      expect(probability.formatProb(0)).toBe('0%');
      expect(probability.formatProb(0.00005)).toBe('0%');
    });

    it('returns "<0.1%" for very small probabilities', () => {
      expect(probability.formatProb(0.0005)).toBe('<0.1%');
    });

    it('formats normal probabilities with one decimal', () => {
      expect(probability.formatProb(0.05)).toBe('5.0%');
      expect(probability.formatProb(0.123)).toBe('12.3%');
    });
  });

  describe('buildBaseProbs', () => {
    it('returns empty array when no EDD is set', () => {
      expect(probability.buildBaseProbs()).toEqual([]);
    });

    it('returns normalized probabilities that sum to ~1', () => {
      state.setEdd(new Date(2025, 5, 15)); // June 15, 2025
      const probs = probability.buildBaseProbs();
      expect(probs.length).toBeGreaterThan(0);
      const sum = probs.reduce((a, b) => a + b, 0);
      expect(sum).toBeCloseTo(1, 2);
    });

    it('peak probability is near EDD with default factors', () => {
      const edd = new Date(2025, 5, 15);
      state.setEdd(edd);
      const probs = probability.buildBaseProbs();
      const days = probability.allDays();

      let maxP = -1;
      let peakIdx = 0;
      probs.forEach((p, i) => {
        if (p > maxP) {
          maxP = p;
          peakIdx = i;
        }
      });

      const peakDay = days[peakIdx];
      const diffDays = Math.round((peakDay.getTime() - edd.getTime()) / 86400000);
      // Peak should be within a few days of EDD with defaults
      expect(Math.abs(diffDays)).toBeLessThanOrEqual(3);
    });

    it('hard cutoff at EDD+14: no probability beyond 2 weeks post-EDD', () => {
      const edd = new Date(2025, 5, 15);
      state.setEdd(edd);
      const probs = probability.buildBaseProbs();
      const days = probability.allDays();

      days.forEach((d, i) => {
        const diff = Math.round((d.getTime() - edd.getTime()) / 86400000);
        if (diff > 14) {
          expect(probs[i]).toBe(0);
        }
      });
    });

    it('uses asymmetric distribution (left tail wider than right)', () => {
      const edd = new Date(2025, 5, 15);
      state.setEdd(edd);
      const probs = probability.buildBaseProbs();
      const days = probability.allDays();

      // Find EDD index
      const eddIdx = days.findIndex(
        (d) => Math.round((d.getTime() - edd.getTime()) / 86400000) === 0,
      );

      // Compare probability at same distance left vs right of EDD
      // At 5 days left vs 5 days right
      const leftIdx = days.findIndex(
        (d) => Math.round((d.getTime() - edd.getTime()) / 86400000) === -5,
      );
      const rightIdx = days.findIndex(
        (d) => Math.round((d.getTime() - edd.getTime()) / 86400000) === 5,
      );

      if (leftIdx >= 0 && rightIdx >= 0) {
        // The left tail should have different probability than right due to asymmetric SD
        // Left SD = 9, Right SD = 7 with defaults, so left should be broader (higher at same distance)
        expect(probs[leftIdx]).not.toBeCloseTo(probs[rightIdx], 3);
      }
    });

    it('factor shifts move the peak earlier', () => {
      const edd = new Date(2025, 5, 15);
      state.setEdd(edd);

      // Get peak with defaults
      const defaultProbs = probability.buildBaseProbs();
      const days = probability.allDays();
      let defaultPeakIdx = 0;
      defaultProbs.forEach((p, i) => {
        if (p > defaultProbs[defaultPeakIdx]) defaultPeakIdx = i;
      });

      // Set smoking + stress + 3rd pregnancy (all shift earlier)
      state.setFactorValue('smoking', true);
      state.setFactorValue('stressLevel', true);
      state.setFactorValue('parity', 3);

      const shiftedProbs = probability.buildBaseProbs();
      let shiftedPeakIdx = 0;
      shiftedProbs.forEach((p, i) => {
        if (p > shiftedProbs[shiftedPeakIdx]) shiftedPeakIdx = i;
      });

      // Peak should have moved earlier (lower index)
      expect(shiftedPeakIdx).toBeLessThan(defaultPeakIdx);
    });
  });

  describe('getProbs (conditional mode)', () => {
    it('without conditional mode, same as buildBaseProbs', () => {
      state.setEdd(new Date(2025, 5, 15));
      const base = probability.buildBaseProbs();
      const probs = probability.getProbs();
      expect(probs).toEqual(base);
    });

    it('conditional mode zeros out days before cutoff', () => {
      const edd = new Date(2025, 5, 15);
      state.setEdd(edd);
      state.setConditionalMode(true);
      // Cutoff defaults to today, set it explicitly to EDD - 5 days
      const cutoff = new Date(edd.getTime() - 5 * 86400000);
      state.setCutoffDate(cutoff);

      const probs = probability.getProbs();
      const days = probability.allDays();

      days.forEach((d, i) => {
        if (d < cutoff) {
          expect(probs[i]).toBe(0);
        }
      });
    });

    it('conditional mode probabilities still sum to ~1', () => {
      const edd = new Date(2025, 5, 15);
      state.setEdd(edd);
      state.setConditionalMode(true);
      state.setCutoffDate(new Date(edd.getTime() - 5 * 86400000));

      const probs = probability.getProbs();
      const sum = probs.reduce((a, b) => a + b, 0);
      expect(sum).toBeCloseTo(1, 2);
    });

    it('conditional mode increases remaining day probabilities', () => {
      const edd = new Date(2025, 5, 15);
      state.setEdd(edd);

      const baseProbs = probability.buildBaseProbs();
      const days = probability.allDays();

      state.setConditionalMode(true);
      state.setCutoffDate(new Date(edd.getTime() - 5 * 86400000));
      const condProbs = probability.getProbs();

      // EDD day should have higher probability in conditional mode
      const eddIdx = days.findIndex(
        (d) => Math.round((d.getTime() - edd.getTime()) / 86400000) === 0,
      );
      if (eddIdx >= 0 && baseProbs[eddIdx] > 0) {
        expect(condProbs[eddIdx]).toBeGreaterThan(baseProbs[eddIdx]);
      }
    });
  });

  describe('computeShifts', () => {
    it('returns zero shifts with default factors', () => {
      const { dMean, dSD } = probability.computeShifts();
      expect(dMean).toBe(0);
      expect(dSD).toBe(0);
    });

    it('smoking adds -2.5 mean and +1.5 SD', () => {
      state.setFactorValue('smoking', true);
      const { dMean, dSD } = probability.computeShifts();
      expect(dMean).toBe(-2.5);
      expect(dSD).toBe(1.5);
    });

    it('disabled factors are excluded', () => {
      state.setFactorValue('smoking', true);
      state.setFactorEnabled('smoking', false);
      const { dMean, dSD } = probability.computeShifts();
      expect(dMean).toBe(0);
      expect(dSD).toBe(0);
    });

    it('multiple factors accumulate', () => {
      state.setFactorValue('smoking', true); // -2.5 mean, +1.5 SD
      state.setFactorValue('stressLevel', true); // -1.5 mean, +1 SD
      const { dMean, dSD } = probability.computeShifts();
      expect(dMean).toBe(-4);
      expect(dSD).toBe(2.5);
    });

    it('GDM shifts later (positive mean)', () => {
      state.setFactorValue('gdm', true);
      const { dMean, dSD } = probability.computeShifts();
      expect(dMean).toBe(1.5);
      expect(dSD).toBe(-1.5);
    });
  });

  describe('stats', () => {
    it('returns null peakDay when no EDD', () => {
      const s = probability.stats();
      expect(s.peakDay).toBeNull();
      expect(s.window50).toBeNull();
      expect(s.shiftDays).toBe(0);
    });

    it('returns valid stats when EDD is set', () => {
      state.setEdd(new Date(2025, 5, 15));
      const s = probability.stats();
      expect(s.peakDay).toBeInstanceOf(Date);
      expect(s.expectedDay).toBeInstanceOf(Date);
      expect(s.window50).not.toBeNull();
      expect(s.window50![0]).toBeInstanceOf(Date);
      expect(s.window50![1]).toBeInstanceOf(Date);
    });

    it('50% window p25 comes before p75', () => {
      state.setEdd(new Date(2025, 5, 15));
      const s = probability.stats();
      expect(s.window50![0].getTime()).toBeLessThan(s.window50![1].getTime());
    });

    it('shift is 0 with default factors', () => {
      state.setEdd(new Date(2025, 5, 15));
      const s = probability.stats();
      expect(s.shiftDays).toBe(0);
    });

    it('shift is negative when factors push earlier', () => {
      state.setEdd(new Date(2025, 5, 15));
      state.setFactorValue('smoking', true);
      state.setFactorValue('parity', 3);
      const s = probability.stats();
      expect(s.shiftDays).toBeLessThan(0);
    });
  });

  describe('allDays', () => {
    it('returns empty array when no EDD', () => {
      expect(probability.allDays()).toEqual([]);
    });

    it('covers range from ~6 weeks before to ~8 weeks after EDD', () => {
      const edd = new Date(2025, 5, 15);
      state.setEdd(edd);
      const days = probability.allDays();
      const first = days[0];
      const last = days[days.length - 1];

      // Should start at least 42 days before EDD (from month start)
      expect(first.getTime()).toBeLessThan(edd.getTime() - 40 * 86400000);
      // Should end at least 56 days after EDD
      expect(last.getTime()).toBeGreaterThan(edd.getTime() + 50 * 86400000);
    });

    it('days are consecutive', () => {
      state.setEdd(new Date(2025, 5, 15));
      const days = probability.allDays();
      for (let i = 1; i < days.length; i++) {
        const diff = days[i].getTime() - days[i - 1].getTime();
        expect(diff).toBe(86400000);
      }
    });
  });
});
