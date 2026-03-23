import {
  Component,
  ChangeDetectionStrategy,
  inject,
  computed,
  signal,
  ElementRef,
  viewChild,
  afterNextRender,
} from '@angular/core';
import { Probability } from '../../services/probability';
import { State } from '../../services/state';
import { I18n } from '../../services/i18n';
import { Theme } from '../../services/theme';

interface DataPoint {
  date: Date;
  prob: number;
  x: number;
  y: number;
  tier: string | null;
  weekStr: string;
}

const DAY_MS = 86400000;


@Component({
  selector: 'app-timeline',
  imports: [],
  templateUrl: './timeline.html',
  styleUrl: './timeline.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Timeline {
  private readonly prob = inject(Probability);
  private readonly state = inject(State);
  private readonly i18n = inject(I18n);
  private readonly theme = inject(Theme);

  private readonly containerRef = viewChild<ElementRef<HTMLDivElement>>('container');

  protected readonly hovered = signal<DataPoint | null>(null);
  protected readonly tooltipX = signal(0);
  protected readonly tooltipY = signal(0);

  // Chart dimensions
  private readonly PADDING_LEFT = 48;
  private readonly PADDING_RIGHT = 16;
  private readonly PADDING_TOP = 24;
  private readonly PADDING_BOTTOM = 56;
  private readonly chartWidth = signal(600);
  private readonly chartHeight = 260;

  protected readonly svgWidth = computed(() => this.chartWidth() + this.PADDING_LEFT + this.PADDING_RIGHT);
  protected readonly svgHeight = this.chartHeight + this.PADDING_TOP + this.PADDING_BOTTOM;

  /** Only days with meaningful probability, plus 1 day padding on each side */
  protected readonly points = computed<DataPoint[]>(() => {
    const days = this.prob.allDays();
    const probs = this.prob.probabilities();
    if (days.length === 0) return [];

    // Find the range of days with > 0.0001 probability
    let first = 0;
    let last = days.length - 1;
    for (let i = 0; i < days.length; i++) {
      if (probs[i] > 0.0001) { first = Math.max(0, i - 1); break; }
    }
    for (let i = days.length - 1; i >= 0; i--) {
      if (probs[i] > 0.0001) { last = Math.min(days.length - 1, i + 1); break; }
    }

    const subset = days.slice(first, last + 1);
    const subProbs = probs.slice(first, last + 1);
    const maxP = Math.max(...subProbs, 0.001);
    const w = this.chartWidth();
    const h = this.chartHeight;

    return subset.map((d, i) => ({
      date: d,
      prob: subProbs[i],
      x: this.PADDING_LEFT + (i / Math.max(subset.length - 1, 1)) * w,
      y: this.PADDING_TOP + h - (subProbs[i] / maxP) * h,
      tier: this.prob.getTier(subProbs[i]),
      weekStr: this.prob.weekStr(d),
    }));
  });

  /** Build a smooth SVG cubic bezier path through points (Catmull-Rom → Bezier) */
  private smoothPath(pts: DataPoint[]): string {
    if (pts.length < 2) return '';
    if (pts.length === 2) return `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y}`;

    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(i - 1, 0)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(i + 2, pts.length - 1)];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return d;
  }

  /** SVG path for the filled area */
  protected readonly areaPath = computed(() => {
    const pts = this.points();
    if (pts.length < 2) return '';

    const baseline = this.PADDING_TOP + this.chartHeight;
    const curvePath = this.smoothPath(pts);
    return `M ${pts[0].x} ${baseline} L ${pts[0].x} ${pts[0].y} ${curvePath.slice(curvePath.indexOf('C'))} L ${pts[pts.length - 1].x} ${baseline} Z`;
  });

  /** SVG path for just the curve line */
  protected readonly linePath = computed(() => {
    return this.smoothPath(this.points());
  });

  /** Read a CSS variable from :root */
  private cssVar(name: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  /** Gradient stops matching tier colors */
  protected readonly gradientStops = computed(() => {
    const pts = this.points();
    if (pts.length === 0) return [];
    // Subscribe to theme changes so gradient recomputes
    this.theme.resolved();

    const maxP = Math.max(...pts.map(p => p.prob), 0.001);
    const stops: { offset: string; color: string }[] = [];

    const tierVeryLow = this.cssVar('--tier-very-low');
    const tierLow = this.cssVar('--tier-low');
    const tierMedium = this.cssVar('--tier-medium');
    const tierHigh = this.cssVar('--tier-high');
    const tierVeryHigh = this.cssVar('--tier-very-high');
    const tierPeak = this.cssVar('--tier-peak');

    // Map probability tiers to vertical positions (SVG gradient goes top-to-bottom)
    const tiers = [
      { p: 0, color: tierVeryLow },
      { p: 0.01, color: tierVeryLow },
      { p: 0.01, color: tierLow },
      { p: 0.02, color: tierLow },
      { p: 0.02, color: tierMedium },
      { p: 0.04, color: tierMedium },
      { p: 0.04, color: tierHigh },
      { p: 0.06, color: tierHigh },
      { p: 0.06, color: tierVeryHigh },
      { p: 0.08, color: tierVeryHigh },
      { p: 0.08, color: tierPeak },
      { p: maxP, color: tierPeak },
    ];

    for (const t of tiers) {
      const ratio = Math.min(t.p / maxP, 1);
      // SVG gradient: 0% is top (high prob), 100% is bottom (low prob)
      const offset = ((1 - ratio) * 100).toFixed(1);
      stops.push({ offset: offset + '%', color: t.color });
    }

    return stops;
  });

  /** Y-axis tick labels */
  protected readonly yTicks = computed(() => {
    const pts = this.points();
    if (pts.length === 0) return [];

    const maxP = Math.max(...pts.map(p => p.prob), 0.001);
    const h = this.chartHeight;
    const ticks: { y: number; label: string }[] = [];

    // Nice round percentages
    const maxPct = maxP * 100;
    let step = 1;
    if (maxPct > 8) step = 2;
    if (maxPct > 16) step = 5;
    if (maxPct < 2) step = 0.5;

    for (let pct = 0; pct <= maxPct + step; pct += step) {
      const ratio = (pct / 100) / maxP;
      if (ratio > 1.05) break;
      const y = this.PADDING_TOP + h - ratio * h;
      ticks.push({ y, label: pct % 1 === 0 ? pct + '%' : pct.toFixed(1) + '%' });
    }

    return ticks;
  });

  /** X-axis date labels (e.g. "Mar 5", "Mar 12") — one per ~7 days */
  protected readonly xDateLabels = computed(() => {
    const pts = this.points();
    if (pts.length === 0) return [];

    const labels: { x: number; label: string }[] = [];
    // Place a label roughly every 7 days
    const step = Math.max(1, Math.round(7 * pts.length / Math.max(pts.length, 1)));
    const minGap = this.chartWidth() / 10;

    let lastX = -Infinity;
    for (let i = 0; i < pts.length; i += step) {
      const pt = pts[i];
      if (pt.x - lastX < minGap) continue;
      labels.push({
        x: pt.x,
        label: this.prob.shortDate(pt.date),
      });
      lastX = pt.x;
    }

    return labels;
  });

  /** X-axis week labels (e.g. "37w", "38w") — one per full week */
  protected readonly xWeekLabels = computed(() => {
    const pts = this.points();
    const edd = this.state.edd();
    if (pts.length === 0 || !edd) return [];

    const wLabel = this.i18n.t('weekLabel') as string;
    const labels: { x: number; label: string }[] = [];
    const seen = new Set<number>();
    const minGap = this.chartWidth() / 10;
    let lastX = -Infinity;

    for (const pt of pts) {
      const diff = Math.round((pt.date.getTime() - edd.getTime()) / DAY_MS);
      const totalDays = 280 + diff;
      const w = Math.floor(totalDays / 7);
      const dayInWeek = totalDays % 7;

      // Place label at first day of each week (day 0)
      if (dayInWeek === 0 && !seen.has(w) && pt.x - lastX >= minGap) {
        seen.add(w);
        labels.push({
          x: pt.x,
          label: `${w}${wLabel}`,
        });
        lastX = pt.x;
      }
    }

    return labels;
  });

  /** Localized EDD label */
  protected readonly eddLabel = computed(() => this.i18n.t('dueDate') as string);

  /** EDD marker position */
  protected readonly eddMarker = computed<{ x: number; y: number } | null>(() => {
    const edd = this.state.edd();
    if (!edd) return null;
    const pts = this.points();
    for (const pt of pts) {
      if (pt.date.getFullYear() === edd.getFullYear() &&
          pt.date.getMonth() === edd.getMonth() &&
          pt.date.getDate() === edd.getDate()) {
        return { x: pt.x, y: pt.y };
      }
    }
    return null;
  });

  /** Today marker position */
  protected readonly todayMarker = computed<{ x: number; y: number } | null>(() => {
    const today = this.state.today;
    const pts = this.points();
    for (const pt of pts) {
      if (pt.date.getFullYear() === today.getFullYear() &&
          pt.date.getMonth() === today.getMonth() &&
          pt.date.getDate() === today.getDate()) {
        return { x: pt.x, y: pt.y };
      }
    }
    return null;
  });

  /** Cutoff marker position */
  protected readonly cutoffMarker = computed<{ x: number } | null>(() => {
    if (!this.state.conditionalMode()) return null;
    const cutoff = this.state.cutoffDate();
    const pts = this.points();
    for (const pt of pts) {
      if (pt.date.getFullYear() === cutoff.getFullYear() &&
          pt.date.getMonth() === cutoff.getMonth() &&
          pt.date.getDate() === cutoff.getDate()) {
        return { x: pt.x };
      }
    }
    return null;
  });

  protected readonly baseline = this.PADDING_TOP + this.chartHeight;

  constructor() {
    afterNextRender(() => this.measureWidth());
    if (typeof window !== 'undefined') {
      const ro = new ResizeObserver(() => this.measureWidth());
      afterNextRender(() => {
        const el = this.containerRef()?.nativeElement;
        if (el) ro.observe(el);
      });
    }
  }

  private measureWidth(): void {
    const el = this.containerRef()?.nativeElement;
    if (!el) return;
    const w = el.clientWidth - this.PADDING_LEFT - this.PADDING_RIGHT;
    if (w > 100) this.chartWidth.set(w);
  }

  protected onMouseMove(event: MouseEvent): void {
    const pts = this.points();
    if (pts.length === 0) return;

    const svg = (event.currentTarget as SVGElement);
    const rect = svg.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;

    // Find closest point
    let closest = pts[0];
    let minDist = Math.abs(mouseX - pts[0].x);
    for (let i = 1; i < pts.length; i++) {
      const dist = Math.abs(mouseX - pts[i].x);
      if (dist < minDist) {
        minDist = dist;
        closest = pts[i];
      }
    }

    this.hovered.set(closest);
    this.tooltipX.set(closest.x);
    this.tooltipY.set(closest.y);
  }

  protected onMouseLeave(): void {
    this.hovered.set(null);
  }

  protected formatDate(d: Date): string {
    return this.prob.shortDate(d);
  }

  protected formatProb(p: number): string {
    return this.prob.formatProb(p);
  }
}
