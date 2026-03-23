import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Factors, FactorDefinition } from '../../services/factors';
import { I18n } from '../../services/i18n';
import { State } from '../../services/state';
import { FactorItem } from '../factor-item/factor-item';
import { CollapsiblePanel } from '../collapsible-panel/collapsible-panel';

interface DisplayGroup {
  id: string;
  name: string;
  factors: FactorDefinition[];
}

@Component({
  selector: 'app-factors-panel',
  imports: [TranslocoPipe, FactorItem, CollapsiblePanel],
  templateUrl: './factors-panel.html',
  styleUrl: './factors-panel.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FactorsPanel {
  readonly factorsService = inject(Factors);
  private readonly i18n = inject(I18n);
  private readonly state = inject(State);

  readonly isPanelOpen = signal(window.innerWidth > 760);

  readonly panelTitle = computed(() => this.i18n.t('clinicalFactors') as string);
  readonly resetTitle = computed(() => this.i18n.t('resetTitle') as string);
  readonly showLabel = computed(() => this.i18n.t('panelShow') as string);
  readonly hideLabel = computed(() => this.i18n.t('panelHide') as string);

  readonly toggleLabel = computed(() =>
    this.isPanelOpen() ? this.hideLabel() : this.showLabel()
  );

  readonly displayGroups = computed<DisplayGroup[]>(() => {
    // Trigger on language changes so group names re-translate
    this.i18n.currentLang();
    const factorMap = new Map(this.factorsService.factors.map(f => [f.id, f]));
    return this.factorsService.groups.map(g => {
      const key = 'factorGroupNames.' + g.id;
      const translated = this.i18n.t(key);
      return {
        id: g.id,
        name: translated !== key ? translated as string : g.name,
        factors: g.factorIds.map(id => factorMap.get(id)!).filter(Boolean),
      };
    });
  });

  onReset(): void {
    this.state.resetState();
  }
}
