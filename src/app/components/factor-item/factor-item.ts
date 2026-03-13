import {
  Component,
  ChangeDetectionStrategy,
  input,
  inject,
  computed,
  signal,
} from '@angular/core';
import { FactorDefinition } from '../../services/factors';
import { I18n } from '../../services/i18n';
import { State } from '../../services/state';

@Component({
  selector: 'app-factor-item',
  imports: [],
  templateUrl: './factor-item.html',
  styleUrl: './factor-item.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.disabled]': 'isDisabled()',
  },
})
export class FactorItem {
  readonly factor = input.required<FactorDefinition>();

  private readonly i18n = inject(I18n);
  private readonly state = inject(State);

  readonly isDetailOpen = signal(false);

  readonly value = computed(() => {
    const f = this.factor();
    return this.state.factorValues()[f.id];
  });

  readonly badgeType = computed(() => {
    const f = this.factor();
    const v = this.value();
    const s = this.state.factorValues();
    return f.badge(v, s);
  });

  readonly localizedBadge = computed(() => {
    const f = this.factor();
    const v = this.value();
    const s = this.state.factorValues();
    return this.i18n.translateBadge(f.id, v, s);
  });

  readonly localizedName = computed(() => {
    const f = this.factor();
    const names = this.i18n.t('factorNames') as Record<string, string>;
    return names[f.id] ?? f.name;
  });

  readonly isDisabled = computed(() => {
    const f = this.factor();
    if (!f.dependsOn) return false;
    const depValue = this.state.factorValues()[f.dependsOn];
    return !depValue;
  });

  readonly displayValue = computed(() => {
    const f = this.factor();
    const v = this.value();
    if (f.type === 'toggle') return '';
    const numVal = v as number;

    // Try localized display functions
    const displayFns = this.i18n.t('displayFns') as Record<string, string[]> | undefined;
    if (displayFns && displayFns[f.id]) {
      const arr = displayFns[f.id];
      if (f.id === 'parity') {
        const idx = Math.round(numVal) - (f.min ?? 0);
        if (arr[idx] !== undefined) return arr[idx];
      }
    }

    if (f.displayFn) return f.displayFn(numVal);
    return `${numVal}${f.unit ?? ''}`;
  });

  readonly sliderPct = computed(() => {
    const f = this.factor();
    if (f.type !== 'slider') return 0;
    const v = this.value() as number;
    const min = f.min ?? 0;
    const max = f.max ?? 100;
    return ((v - min) / (max - min)) * 100;
  });

  readonly sliderLabels = computed(() => {
    const f = this.factor();
    if (!f.labels) return [];
    // Try localized slider labels
    const localized = this.i18n.t('sliderLabels') as Record<string, string[]> | undefined;
    if (localized && localized[f.id]) return localized[f.id];
    return f.labels;
  });

  readonly yesLabel = computed(() => this.i18n.t('yes') as string);
  readonly noLabel = computed(() => this.i18n.t('no') as string);
  readonly evidenceLabel = computed(() => this.i18n.t('evidenceRef') as string);

  onSliderInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const val = parseFloat(target.value);
    const f = this.factor();
    this.state.setFactorValue(f.id, val);

    // If prevPTB changed, refresh dependents
    if (f.id === 'prevPTB') {
      this.state.saveState();
    }
  }

  onToggle(val: boolean): void {
    const f = this.factor();
    this.state.setFactorValue(f.id, val);
  }

  toggleDetail(): void {
    this.isDetailOpen.update(v => !v);
  }
}
