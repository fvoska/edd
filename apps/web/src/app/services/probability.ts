import { Injectable, inject, computed } from '@angular/core';
import { State } from './state';
import { Factors } from './factors';
import { I18n } from './i18n';

const DAY_MS = 86400000;

export interface ProbStats {
  peakDay: Date | null;
  expectedDay: Date;
  window50: [Date, Date] | null;
  shiftDays: number;
}

@Injectable({
  providedIn: 'root',
})
export class Probability {
  private readonly state = inject(State);
  private readonly factorsService = inject(Factors);
  private readonly i18n = inject(I18n);

  readonly allDays = computed<Date[]>(() => {
    const edd = this.state.edd();
    if (!edd) return [];
    const start = new Date(edd.getTime() - 42 * DAY_MS);
    const end = new Date(edd.getTime() + 56 * DAY_MS);
    const cur = new Date(start.getFullYear(), start.getMonth(), 1);
    const days: Date[] = [];
    while (cur <= end) {
      days.push(new Date(cur));
      cur.setDate(cur.getDate() + 1);
    }
    return days;
  });

  readonly probabilities = computed<number[]>(() => {
    return this.getProbs();
  });

  readonly stats = computed<ProbStats>(() => {
    const probs = this.probabilities();
    const days = this.allDays();
    const edd = this.state.edd();

    if (!edd || days.length === 0) {
      return {
        peakDay: null,
        expectedDay: new Date(),
        window50: null,
        shiftDays: 0,
      };
    }

    // Peak day
    let maxP = -1;
    let peakDay: Date | null = null;
    days.forEach((d, i) => {
      if (probs[i] > maxP) {
        maxP = probs[i];
        peakDay = d;
      }
    });

    // Expected (probability-weighted mean)
    let sumP = 0;
    let sumPD = 0;
    days.forEach((d, i) => {
      sumP += probs[i];
      sumPD += probs[i] * Math.round((d.getTime() - edd.getTime()) / DAY_MS);
    });
    const meanDiff = sumP > 0 ? sumPD / sumP : 0;
    const expectedDay = new Date(edd.getTime() + meanDiff * DAY_MS);

    // 50% central window (25th-75th percentile)
    let cumP = 0;
    let p25: Date | null = null;
    let p75: Date | null = null;
    for (let i = 0; i < days.length; i++) {
      cumP += probs[i];
      if (!p25 && cumP >= 0.25) p25 = days[i];
      if (!p75 && cumP >= 0.75) {
        p75 = days[i];
        break;
      }
    }

    // Shift vs baseline
    const { dMean } = this.computeShifts();
    const shiftDays = Math.round(dMean);

    return {
      peakDay,
      expectedDay,
      window50: p25 && p75 ? [p25, p75] : null,
      shiftDays,
    };
  });

  computeShifts(): { dMean: number; dSD: number } {
    let dMean = 0;
    let dSD = 0;
    const values = this.state.factorValues();
    const enabled = this.state.factorEnabled();
    for (const f of this.factorsService.factors) {
      if (enabled[f.id] === false) continue;
      const v = values[f.id];
      dMean += f.meanShiftFn(v, values);
      dSD += f.sdShiftFn(v, values);
    }
    return { dMean, dSD };
  }

  buildBaseProbs(): number[] {
    const edd = this.state.edd();
    const days = this.allDays();
    if (!edd || days.length === 0) return [];

    const { dMean, dSD } = this.computeShifts();
    const meanFromEDD = dMean;
    // Cap cumulative SD shifts to prevent distribution blowup / collapse
    const cappedSD = dSD > 0 ? Math.min(dSD, 6) : Math.max(dSD, -4);
    const baseSDLeft = 9 + cappedSD;
    const baseSDRight = 7 + cappedSD * 0.5;

    const raws = days.map((d) => {
      const x = Math.round((d.getTime() - edd.getTime()) / DAY_MS);
      const sd = x < meanFromEDD ? Math.max(baseSDLeft, 3) : Math.max(baseSDRight, 3);
      let p = Probability.gaussian(x, meanFromEDD, sd);
      // Soft taper before 37w (EDD-21) — allows preterm probability for high-risk profiles
      if (x < -21) p *= Math.exp(-0.3 * (-21 - x));
      // Taper after 41w0d (EDD+7)
      if (x > 7) p *= Math.exp(-0.3 * (x - 7));
      // Hard cutoff at extreme boundaries
      if (x > 14) p = 0;
      return p;
    });

    const tot = raws.reduce((a, b) => a + b, 0);
    return tot > 0 ? raws.map((r) => r / tot) : raws;
  }

  getProbs(): number[] {
    const base = this.buildBaseProbs();
    if (!this.state.conditionalMode()) return base;

    const cutoff = this.state.cutoffDate();
    const cutSOD = new Date(cutoff.getFullYear(), cutoff.getMonth(), cutoff.getDate());

    const days = this.allDays();
    // "Still pregnant as of X" means birth didn't happen before X, but could happen on X
    const adj = days.map((d, i) => (d < cutSOD ? 0 : base[i]));
    const tot = adj.reduce((a, b) => a + b, 0);
    return tot > 0 ? adj.map((p) => p / tot) : adj;
  }

  getTier(p: number): string | null {
    if (!p || p < 0.0001) return null;
    if (p < 0.01) return 'tier-very-low';
    if (p < 0.02) return 'tier-low';
    if (p < 0.04) return 'tier-medium';
    if (p < 0.06) return 'tier-high';
    if (p < 0.08) return 'tier-very-high';
    return 'tier-peak';
  }

  formatProb(p: number): string {
    if (!p || p < 0.0001) return '0%';
    if (p < 0.001) return '<0.1%';
    return (p * 100).toFixed(1) + '%';
  }

  shortDate(d: Date): string {
    const mn = this.i18n.t('monthNames') as string[];
    return `${mn[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
  }

  weekStr(d: Date): string {
    const edd = this.state.edd();
    if (!edd) return '';
    const diff = Math.round((d.getTime() - edd.getTime()) / DAY_MS);
    if (diff === 0) return this.i18n.t('dueDate40w') as string;
    const totalDays = 280 + diff;
    const w = Math.floor(totalDays / 7);
    const r = totalDays % 7;
    const wLabel = this.i18n.t('weekLabel') as string;
    return `${w}${wLabel} ${r}d`;
  }

  static gaussian(x: number, mean: number, sd: number): number {
    return Math.exp(-0.5 * ((x - mean) / sd) ** 2);
  }
}
