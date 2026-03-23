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
    '[class.excluded]': '!isEnabled()',
  },
})
export class FactorItem {
  readonly factor = input.required<FactorDefinition>();

  private readonly i18n = inject(I18n);
  private readonly state = inject(State);

  readonly isDetailOpen = signal(false);

  readonly isEnabled = computed(() => {
    const f = this.factor();
    return this.state.factorEnabled()[f.id] !== false;
  });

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
    const name = this.i18n.t('factorNames.' + f.id);
    return name !== 'factorNames.' + f.id ? name : f.name;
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

    if (f.id === 'parity') {
      const idx = Math.round(numVal) - (f.min ?? 0);
      const val = this.i18n.t('displayFns.parity.' + idx);
      if (val !== 'displayFns.parity.' + idx) return val;
    }

    if (f.id === 'fetalSex') {
      const idx = Math.round(numVal);
      const val = this.i18n.t('displayFns.fetalSex.' + idx);
      if (val !== 'displayFns.fetalSex.' + idx) return val;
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
    const localized = f.labels.map((lbl, i) => {
      const key = 'sliderLabels.' + f.id + '.' + i;
      const val = this.i18n.t(key);
      return val !== key ? val : lbl;
    });
    return localized;
  });

  readonly yesLabel = computed(() => this.i18n.t('yes') as string);
  readonly noLabel = computed(() => this.i18n.t('no') as string);
  readonly evidenceLabel = computed(() => this.i18n.t('evidenceRef') as string);

  readonly localizedDetail = computed(() => {
    const f = this.factor();
    const key = 'factorDetails.' + f.id;
    const val = this.i18n.t(key);
    return val !== key ? val : f.detail;
  });

  readonly localizedNote = computed(() => {
    const f = this.factor();
    if (!f.note) return null;
    const v = this.value();
    const s = this.state.factorValues();
    const noteKey = f.note(v, s);
    if (!noteKey) return null;
    const translated = this.i18n.t('factorNotes.' + noteKey);
    return translated !== 'factorNotes.' + noteKey ? translated : noteKey;
  });

  onSliderInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const val = parseFloat(target.value);
    const f = this.factor();
    this.state.setFactorValue(f.id, val);

    if (f.id === 'prevPTB') {
      this.state.saveState();
    }
  }

  onToggle(val: boolean): void {
    const f = this.factor();
    this.state.setFactorValue(f.id, val);
  }

  onToggleEnabled(): void {
    const f = this.factor();
    this.state.setFactorEnabled(f.id, !this.isEnabled());
  }

  toggleDetail(): void {
    this.isDetailOpen.update(v => !v);
  }
}
